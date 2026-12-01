
import os
import re
from io import BytesIO
from pathlib import Path

import requests
from dotenv import load_dotenv
from cryptography.fernet import Fernet, InvalidToken


# ======================================================
# CONFIGURATION
# ======================================================

BACKEND_ROOT = Path(__file__).resolve().parents[2]

load_dotenv(BACKEND_ROOT / ".env")

PINATA_JWT = os.getenv("PINATA_JWT")
ENCRYPTION_KEY = os.getenv("IPFS_ENCRYPTION_KEY")

PINATA_UPLOAD_URL = (
    "https://api.pinata.cloud/pinning/pinFileToIPFS"
)

PINATA_UNPIN_URL = (
    "https://api.pinata.cloud/pinning/unpin"
)

PINATA_GATEWAY = (
    "https://gateway.pinata.cloud/ipfs"
)

REQUEST_TIMEOUT = 90
MAX_DOCUMENT_SIZE = 10 * 1024 * 1024


# ======================================================
# CONFIGURATION VALIDATION
# ======================================================

def validate_configuration():
    if not PINATA_JWT:
        raise RuntimeError(
            "PINATA_JWT is missing from backend/.env"
        )

    if not ENCRYPTION_KEY:
        raise RuntimeError(
            "IPFS_ENCRYPTION_KEY is missing from backend/.env"
        )

    _fernet()


# ======================================================
# ENCRYPTION
# ======================================================

def _fernet():
    if not ENCRYPTION_KEY:
        raise RuntimeError(
            "IPFS_ENCRYPTION_KEY is not configured."
        )

    try:
        return Fernet(ENCRYPTION_KEY.encode())

    except Exception as exc:
        raise RuntimeError(
            "Invalid IPFS_ENCRYPTION_KEY."
        ) from exc


def encrypt_document(content: bytes) -> bytes:
    if not content:
        raise ValueError("Document is empty.")

    return _fernet().encrypt(content)


def decrypt_document(encrypted_content: bytes) -> bytes:
    try:
        return _fernet().decrypt(encrypted_content)

    except InvalidToken as exc:
        raise RuntimeError(
            "Document decryption failed. "
            "Check the encryption key."
        ) from exc


# ======================================================
# PINATA AUTHENTICATION
# ======================================================

def _headers():
    if not PINATA_JWT:
        raise RuntimeError(
            "PINATA_JWT is not configured."
        )

    return {
        "Authorization": f"Bearer {PINATA_JWT}"
    }


# ======================================================
# CID VALIDATION
# ======================================================

def is_valid_cid(cid: str) -> bool:
    if not isinstance(cid, str):
        return False

    cid = cid.strip()

    if re.fullmatch(
        r"Qm[1-9A-HJ-NP-Za-km-z]{44}",
        cid
    ):
        return True

    if re.fullmatch(
        r"b[a-z2-7]{20,}",
        cid,
        re.IGNORECASE
    ):
        return True

    return False


# ======================================================
# UPLOAD ENCRYPTED DOCUMENT TO PINATA
# ======================================================

def upload_encrypted_document(
    content: bytes,
    filename: str
) -> str:

    if not content:
        raise ValueError("Cannot upload an empty document.")

    if len(content) > MAX_DOCUMENT_SIZE:
        raise ValueError(
            "Document exceeds the 10 MB upload limit."
        )

    if not filename:
        filename = "certificate"

    validate_configuration()

    encrypted_content = encrypt_document(content)

    files = {
        "file": (
            f"{Path(filename).name}.encrypted",
            BytesIO(encrypted_content),
            "application/octet-stream"
        )
    }

    data = {
        "pinataMetadata": (
            '{"name":"DevRecruit AI Encrypted Certificate"}'
        ),
        "pinataOptions": (
            '{"cidVersion":1}'
        )
    }

    try:
        response = requests.post(
            PINATA_UPLOAD_URL,
            headers=_headers(),
            files=files,
            data=data,
            timeout=REQUEST_TIMEOUT
        )

        response.raise_for_status()

        result = response.json()

        cid = result.get("IpfsHash")

        if not is_valid_cid(cid):
            raise RuntimeError(
                "Pinata returned an invalid IPFS CID."
            )

        return cid

    except requests.RequestException as exc:
        raise RuntimeError(
            f"Pinata upload failed: {exc}"
        ) from exc


# ======================================================
# DOWNLOAD AND DECRYPT DOCUMENT
# ======================================================

def download_and_decrypt_document(
    cid: str
) -> bytes:

    if not is_valid_cid(cid):
        raise ValueError("Invalid IPFS CID.")

    validate_configuration()

    try:
        response = requests.get(
            f"{PINATA_GATEWAY}/{cid}",
            headers=_headers(),
            timeout=REQUEST_TIMEOUT
        )

        response.raise_for_status()

        if not response.content:
            raise RuntimeError(
                "Retrieved IPFS document is empty."
            )

        return decrypt_document(response.content)

    except requests.RequestException as exc:
        raise RuntimeError(
            f"IPFS document retrieval failed: {exc}"
        ) from exc


# ======================================================
# UNPIN DOCUMENT
# ======================================================

def unpin_document(cid: str) -> bool:

    if not is_valid_cid(cid):
        return False

    if not PINATA_JWT:
        return False

    try:
        response = requests.delete(
            f"{PINATA_UNPIN_URL}/{cid}",
            headers=_headers(),
            timeout=30
        )

        response.raise_for_status()

        return True

    except requests.RequestException:
        return False


# ======================================================
# IPFS GATEWAY URL
# ======================================================

def get_gateway_url(cid: str) -> str:

    if not is_valid_cid(cid):
        raise ValueError("Invalid IPFS CID.")

    return f"{PINATA_GATEWAY}/{cid}"


# ======================================================
# CONNECTION TEST
# ======================================================

def test_pinata_configuration() -> dict:

    validate_configuration()

    return {
        "configured": True,
        "provider": "Pinata",
        "encryption_enabled": True,
        "gateway": PINATA_GATEWAY
    }
