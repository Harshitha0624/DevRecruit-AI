
import hashlib
import json
import mimetypes
import uuid
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import JSONResponse, Response

from app.auth.dependencies import require_role
from app.models.user import User
from app.services.blockchain_service import (
    register_certificate,
    verify_certificate,
    get_certificate
)
from app.services.ipfs_service import (
    upload_encrypted_document,
    download_and_decrypt_document,
    get_gateway_url
)

router = APIRouter(
    prefix="/api/blockchain/certificates",
    tags=["Blockchain Certificates"]
)

BACKEND_ROOT = Path(__file__).resolve().parents[2]
UPLOAD_DIR = BACKEND_ROOT / "uploads" / "certificates"

MAX_FILE_SIZE = 10 * 1024 * 1024
ALLOWED_EXTENSIONS = {".pdf", ".png", ".jpg", ".jpeg"}


def get_candidate_folder(candidate_id: int) -> Path:
    folder = UPLOAD_DIR / str(candidate_id)
    folder.mkdir(parents=True, exist_ok=True)
    return folder


def save_metadata(path: Path, metadata: dict):
    temporary_path = path.with_suffix(".tmp")
    temporary_path.write_text(
        json.dumps(metadata, indent=2),
        encoding="utf-8"
    )
    temporary_path.replace(path)


def read_metadata(candidate_id: int, certificate_id: str):
    folder = get_candidate_folder(candidate_id)
    metadata_path = folder / f"{certificate_id}.json"

    if not metadata_path.is_file():
        raise HTTPException(404, "Certificate not found")

    try:
        metadata = json.loads(
            metadata_path.read_text(encoding="utf-8")
        )
        return metadata_path, metadata
    except (OSError, json.JSONDecodeError):
        raise HTTPException(
            500, "Certificate metadata could not be read"
        )


def get_certificate_content(candidate_id: int, metadata: dict) -> bytes:
    cid = metadata.get("ipfs_cid")

    # New certificates: retrieve and decrypt from IPFS.
    if cid:
        try:
            return download_and_decrypt_document(cid)
        except Exception as exc:
            raise HTTPException(
                502,
                f"Could not retrieve certificate from IPFS: {exc}"
            )

    # Backward compatibility for older local certificates.
    stored_path_value = metadata.get("stored_path")

    if not stored_path_value:
        raise HTTPException(
            404, "Certificate storage reference is missing"
        )

    stored_path = (BACKEND_ROOT / stored_path_value).resolve()
    candidate_folder = get_candidate_folder(candidate_id).resolve()

    if not stored_path.is_relative_to(candidate_folder):
        raise HTTPException(403, "Invalid certificate file reference")

    if not stored_path.is_file():
        raise HTTPException(404, "Stored certificate file is missing")

    return stored_path.read_bytes()


def register_metadata_on_blockchain(metadata: dict):
    return register_certificate(
        certificate_id=metadata["certificate_id"],
        candidate_id=metadata["candidate_id"],
        certificate_hash=metadata["certificate_hash"],
        ipfs_cid=metadata["ipfs_cid"],
        issuer="DevRecruit AI"
    )


@router.post("/upload")
async def upload_certificate(
    file: UploadFile = File(...),
    current_user: User = Depends(require_role("candidate"))
):
    original_name = Path(file.filename or "").name
    extension = Path(original_name).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            400, "Only PDF, PNG and JPG certificates are allowed"
        )

    try:
        content = await file.read(MAX_FILE_SIZE + 1)

        if not content:
            raise HTTPException(400, "The uploaded file is empty")

        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(
                413, "Certificate must be 10 MB or smaller"
            )

        certificate_hash = hashlib.sha256(content).hexdigest()
        certificate_id = f"DRC-{uuid.uuid4().hex[:16].upper()}"

        # First: encrypt and upload the original document to Pinata.
        try:
            cid = upload_encrypted_document(content, original_name)
        except Exception as exc:
            raise HTTPException(
                502, f"Pinata upload failed: {exc}"
            )

        metadata = {
            "certificate_id": certificate_id,
            "candidate_id": current_user.id,
            "filename": original_name,
            "stored_path": None,
            "certificate_hash": certificate_hash,
            "ipfs_cid": cid,
            "storage_reference": f"ipfs://{cid}",
            "storage_provider": "Pinata",
            "encrypted_on_ipfs": True,
            "gateway_url": get_gateway_url(cid),
            "blockchain_verified": False,
            "registration_status": "pending",
            "transaction_hash": None,
            "block_number": None,
            "contract_address": None,
            "created_at": datetime.now(timezone.utc).isoformat()
        }

        folder = get_candidate_folder(current_user.id)
        metadata_path = folder / f"{certificate_id}.json"

        # Save CID before blockchain registration.
        save_metadata(metadata_path, metadata)

        # Second: register the actual CID and hash on Ethereum.
        try:
            chain_result = register_metadata_on_blockchain(metadata)

            metadata.update({
                "transaction_hash": chain_result["transaction_hash"],
                "block_number": chain_result["block_number"],
                "contract_address": chain_result["contract_address"],
                "registration_status": "registered"
            })

            save_metadata(metadata_path, metadata)

            return {
                "message": "Certificate uploaded to Pinata and registered on blockchain",
                **metadata
            }

        except Exception as exc:
            metadata["registration_status"] = "pending_review"
            metadata["registration_error"] = str(exc)
            save_metadata(metadata_path, metadata)

            return JSONResponse(
                status_code=202,
                content={
                    "message": "Certificate uploaded to IPFS. Blockchain registration is pending.",
                    **metadata
                }
            )

    finally:
        await file.close()


@router.get("/my-certificates")
def get_my_certificates(
    current_user: User = Depends(require_role("candidate"))
):
    folder = get_candidate_folder(current_user.id)
    certificates = []

    for metadata_path in folder.glob("DRC-*.json"):
        try:
            certificates.append(
                json.loads(metadata_path.read_text(encoding="utf-8"))
            )
        except (OSError, json.JSONDecodeError):
            continue

    certificates.sort(
        key=lambda item: item.get("created_at", ""),
        reverse=True
    )

    return certificates


@router.post("/{certificate_id}/register")
def retry_blockchain_registration(
    certificate_id: str,
    current_user: User = Depends(require_role("candidate"))
):
    metadata_path, metadata = read_metadata(
        current_user.id, certificate_id
    )

    if not metadata.get("ipfs_cid"):
        raise HTTPException(
            400, "This certificate does not have an IPFS CID"
        )

    if metadata.get("registration_status") == "registered":
        return {
            "message": "Certificate is already registered",
            **metadata
        }

    try:
        chain_result = register_metadata_on_blockchain(metadata)

        metadata.update({
            "transaction_hash": chain_result["transaction_hash"],
            "block_number": chain_result["block_number"],
            "contract_address": chain_result["contract_address"],
            "registration_status": "registered"
        })
        metadata.pop("registration_error", None)

        save_metadata(metadata_path, metadata)

        return {
            "message": "Certificate registered successfully",
            **metadata
        }

    except Exception as exc:
        metadata["registration_status"] = "pending_review"
        metadata["registration_error"] = str(exc)
        save_metadata(metadata_path, metadata)

        raise HTTPException(
            502, f"Blockchain registration failed: {exc}"
        )


@router.get("/{certificate_id}/download")
def download_certificate(
    certificate_id: str,
    current_user: User = Depends(require_role("candidate"))
):
    _, metadata = read_metadata(current_user.id, certificate_id)
    content = get_certificate_content(current_user.id, metadata)

    filename = Path(
        metadata.get("filename", "certificate")
    ).name

    content_type = (
        mimetypes.guess_type(filename)[0]
        or "application/octet-stream"
    )

    return Response(
        content=content,
        media_type=content_type,
        headers={
            "Content-Disposition": (
                f"attachment; filename*=UTF-8''{quote(filename)}"
            )
        }
    )


@router.post("/{certificate_id}/verify")
def verify_uploaded_certificate(
    certificate_id: str,
    current_user: User = Depends(require_role("candidate"))
):
    metadata_path, metadata = read_metadata(
        current_user.id, certificate_id
    )

    if metadata.get("registration_status") != "registered":
        raise HTTPException(
            409, "Certificate has not been registered on blockchain yet"
        )

    content = get_certificate_content(current_user.id, metadata)
    actual_hash = hashlib.sha256(content).hexdigest()

    chain_result = verify_certificate(
        certificate_id=certificate_id,
        certificate_hash=actual_hash
    )

    verified = bool(chain_result["verified"])

    metadata["blockchain_verified"] = verified
    metadata["last_verified_at"] = (
        datetime.now(timezone.utc).isoformat()
    )
    save_metadata(metadata_path, metadata)

    return {
        "certificate_id": certificate_id,
        "blockchain_verified": verified,
        "verified": verified,
        "issuer": chain_result["issuer"],
        "issued_at": chain_result["issued_at"],
        "ipfs_cid": chain_result["ipfs_cid"]
    }


@router.get("/{certificate_id}")
def get_my_certificate(
    certificate_id: str,
    current_user: User = Depends(require_role("candidate"))
):
    _, metadata = read_metadata(
        current_user.id, certificate_id
    )

    try:
        chain_record = get_certificate(certificate_id)
    except Exception as exc:
        raise HTTPException(
            502, f"Could not read blockchain record: {exc}"
        )

    return {
        **metadata,
        "blockchain_record": chain_record
    }
