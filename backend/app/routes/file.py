from pathlib import Path
import re
import sys
from types import SimpleNamespace
from pydantic import BaseModel, Field

from fastapi import (
    APIRouter,
    Depends,
    File as FastAPIFile,
    HTTPException,
    UploadFile,
    status,
)

from fastapi.responses import FileResponse as FastAPIFileResponse
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.config.database import get_db
from app.models.file import File
from app.models.user import User
from app.schemas.file import FileResponse
from app.services.file_service import save_resume
from app.services.resume_analysis_service import analyze_resume


router = APIRouter(
    prefix="/api/files",
    tags=["Files"]
)


# =======================================================
# UPLOAD RESUME
# =======================================================

@router.post(
    "/resume",
    status_code=status.HTTP_201_CREATED
)
async def upload_resume(
    resume: UploadFile = FastAPIFile(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Only candidates can upload resumes
    if current_user.role != "candidate":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only candidates can upload resumes"
        )

    # ---------------------------------------------------
    # Save uploaded resume
    # ---------------------------------------------------

    try:
        file_data = await save_resume(resume)

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc)
        )

    # ---------------------------------------------------
    # Save file record in database
    # ---------------------------------------------------

    new_file = File(
        user_id=current_user.id,
        original_filename=file_data["original_filename"],
        stored_filename=file_data["stored_filename"],
        file_path=file_data["file_path"],
        file_type=file_data["file_type"],
        category="resume",
        file_size=file_data["file_size"],
    )

    db.add(new_file)
    db.commit()
    db.refresh(new_file)

    # ---------------------------------------------------
    # AI RESUME ANALYSIS
    # ---------------------------------------------------

    resume_analysis = None

    try:
        extension = Path(
            new_file.original_filename
        ).suffix.lower()

        # Current AI parser supports PDF and DOCX
        if extension in {".pdf", ".docx"}:

            resume_analysis = analyze_resume(
                new_file.file_path
            )

        else:

            resume_analysis = {
                "status": "not_supported",
                "message": (
                    "AI analysis currently supports "
                    "PDF and DOCX resumes."
                )
            }

    except Exception as exc:

        print(
            f"Resume AI analysis failed: {exc}"
        )

        # Upload should still succeed even if
        # AI analysis fails
        resume_analysis = {
            "status": "analysis_failed",
            "message": (
                "Resume uploaded successfully, "
                "but AI analysis could not be completed."
            )
        }

    # ---------------------------------------------------
    # Response
    # ---------------------------------------------------

    return {
        "id": new_file.id,
        "user_id": new_file.user_id,
        "original_filename": new_file.original_filename,
        "stored_filename": new_file.stored_filename,
        "file_path": new_file.file_path,
        "file_type": new_file.file_type,
        "category": new_file.category,
        "file_size": new_file.file_size,
        "resume_analysis": resume_analysis,
    }


# =======================================================
# GET MY RESUMES
# =======================================================

@router.get(
    "/my-resumes",
    response_model=list[FileResponse]
)
def get_my_resumes(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    files = (
        db.query(File)
        .filter(
            File.user_id == current_user.id,
            File.category == "resume"
        )
        .order_by(File.created_at.desc())
        .all()
    )

    return files


# =======================================================
# DOWNLOAD RESUME
# =======================================================

@router.get(
    "/{file_id}/download"
)
def download_file(
    file_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    file_record = (
        db.query(File)
        .filter(
            File.id == file_id,
            File.user_id == current_user.id
        )
        .first()
    )

    if not file_record:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found"
        )

    file_path = Path(file_record.file_path)

    if not file_path.exists():

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Stored file not found"
        )

    return FastAPIFileResponse(
        path=file_path,
        media_type=file_record.file_type,
        filename=file_record.original_filename
    )


# =======================================================
# DELETE RESUME
# =======================================================

@router.delete(
    "/{file_id}"
)
def delete_file(
    file_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    file_record = (
        db.query(File)
        .filter(
            File.id == file_id,
            File.user_id == current_user.id
        )
        .first()
    )

    if not file_record:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found"
        )

    file_path = Path(file_record.file_path)

    if file_path.exists():
        file_path.unlink()

    db.delete(file_record)
    db.commit()

    return {
        "message": "File deleted successfully",
        "file_id": file_id
    }
# =======================================================
# REAL RESUME ATS ANALYSIS
# =======================================================

PROJECT_ROOT = Path(__file__).resolve().parents[3]
ATS_DIR = PROJECT_ROOT / "ai-engine" / "ats-scoring"
PARSER_DIR = PROJECT_ROOT / "ai-engine" / "resume-parser"

for folder in (ATS_DIR, PARSER_DIR):
    if str(folder) not in sys.path:
        sys.path.insert(0, str(folder))

from ats_score import score_resume_against_job
from skills_extractor import extract_skills


class ATSAnalysisRequest(BaseModel):
    resume_id: int
    job_description: str = Field(min_length=30)


@router.post("/analyze")
def analyze_resume_ats(
    payload: ATSAnalysisRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != "candidate":
        raise HTTPException(status_code=403, detail="Candidate access required")

    resume = (
        db.query(File)
        .filter(
            File.id == payload.resume_id,
            File.user_id == current_user.id,
            File.category == "resume"
        )
        .first()
    )

    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")

    if Path(resume.file_path).suffix.lower() not in {".pdf", ".docx"}:
        raise HTTPException(status_code=400, detail="Only PDF and DOCX are supported")

    try:
        resume_data = analyze_resume(resume.file_path)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Resume parsing failed: {exc}")

    if not resume_data or not resume_data.get("skills"):
        raise HTTPException(
            status_code=422,
            detail="Could not extract skills from this resume. Check that the document contains readable text."
        )

    job_text = payload.job_description
    required_skills = extract_skills(job_text)

    if not required_skills:
        raise HTTPException(
            status_code=422,
            detail="No recognized technical skills found in the job description. Include technologies such as Python, SQL, Java, AWS, etc."
        )

    # Detect minimum experience only when explicitly mentioned.
    experience_match = re.search(
        r"(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)\s+(?:of\s+)?(?:experience|exp)",
        job_text,
        re.IGNORECASE
    )
    minimum_experience = (
        float(experience_match.group(1))
        if experience_match else 0
    )

    # Detect an education requirement only when a degree is mentioned.
    education_match = re.search(
        r"\b(B\.?E\.?|B\.?Tech|M\.?E\.?|M\.?Tech|BCA|MCA|Bachelor(?:'s)?|Master(?:'s)?)\b",
        job_text,
        re.IGNORECASE
    )
    required_education = education_match.group(0) if education_match else None

    job_data = {
        "required_skills": required_skills,
        "preferred_skills": [],
        "experience_min": minimum_experience,
        "education": required_education
    }

    result = score_resume_against_job(
        resume_analysis=resume_data,
        job=job_data
    )

    matched = result.get("matched_required_skills", [])
    missing = result.get("missing_required_skills", [])

    suggestions = [
        f"Consider adding genuine experience or project evidence for {skill}."
        for skill in missing
    ]

    if not missing:
        suggestions.append("Your resume contains all the recognized skills in this job description.")

    return {
        "success": True,
        "resume_id": resume.id,
        "resume_name": resume.original_filename,
        "ats_score": result["ats_score"],
        "keyword_coverage": result["keyword_coverage"],
        "required_skill_score": result["required_skill_score"],
        "experience_score": result["experience_score"],
        "education_score": result["education_score"],
        "matched_skills": matched,
        "missing_skills": missing,
        "detected_job_skills": required_skills,
        "candidate_experience_years": result["candidate_experience_years"],
        "required_experience_years": result["required_experience_years"],
        "education_requirement": required_education or "Not specified",
        "suggestions": suggestions,
        "scoring_note": "Score is calculated from extracted resume data and recognized job-description skills. Preferred skills were not separately identified."
    }