
import json
import os
from pathlib import Path

from dotenv import load_dotenv

try:
    from web3 import Web3
except ImportError:
    Web3 = None


# =======================================================
# PROJECT PATHS
# =======================================================

BACKEND_ROOT = Path(__file__).resolve().parents[2]
PROJECT_ROOT = Path(__file__).resolve().parents[3]

load_dotenv(BACKEND_ROOT / ".env")


# =======================================================
# BLOCKCHAIN CONFIGURATION
# =======================================================

RPC_URL = os.getenv(
    "BLOCKCHAIN_RPC_URL",
    "http://127.0.0.1:8545"
)

PRIVATE_KEY = os.getenv("BLOCKCHAIN_PRIVATE_KEY")
CONTRACT_ADDRESS = os.getenv("CERTIFICATE_CONTRACT_ADDRESS")


ARTIFACT_PATH = (
    PROJECT_ROOT
    / "blockchain"
    / "artifacts-local"
    / "CertificateVerification.json"
)


# =======================================================
# BLOCKCHAIN OBJECTS
# =======================================================

def get_contract_context(
    contract_env_var: str,
    artifact_filename: str,
    require_deployed_code: bool = False,
):
    """Lazily initialize Web3, signer account, and contract ABI when called."""
    if os.getenv("BLOCKCHAIN_ENABLED", "true").strip().lower() in {"0", "false", "no"}:
        raise RuntimeError("Blockchain integration is currently disabled.")

    if Web3 is None:
        raise RuntimeError("web3 package is not installed.")

    load_dotenv(BACKEND_ROOT / ".env")

    rpc_url = os.getenv("BLOCKCHAIN_RPC_URL", "http://127.0.0.1:8545")
    private_key = os.getenv("BLOCKCHAIN_PRIVATE_KEY")
    contract_address = os.getenv(contract_env_var)
    artifact_path = PROJECT_ROOT / "blockchain" / "artifacts-local" / artifact_filename

    if not private_key:
        raise RuntimeError("BLOCKCHAIN_PRIVATE_KEY is not configured.")

    if not contract_address:
        raise RuntimeError(f"{contract_env_var} is not configured.")

    if not artifact_path.exists():
        raise FileNotFoundError(f"Contract artifact not found: {artifact_path}")

    with artifact_path.open("r", encoding="utf-8") as file:
        artifact = json.load(file)

    web3 = Web3(Web3.HTTPProvider(rpc_url))

    if not web3.is_connected():
        raise ConnectionError(f"Unable to connect to blockchain at {rpc_url}")

    account = web3.eth.account.from_key(private_key)
    checksum_address = Web3.to_checksum_address(contract_address)
    contract = web3.eth.contract(address=checksum_address, abi=artifact["abi"])

    if require_deployed_code and not web3.eth.get_code(checksum_address):
        raise RuntimeError("No smart contract found at the configured address.")

    return web3, account, contract, private_key, contract_address


def _get_blockchain_objects():
    web3, account, contract, _, _ = get_contract_context(
        "CERTIFICATE_CONTRACT_ADDRESS",
        "CertificateVerification.json",
        require_deployed_code=True,
    )
    return web3, account, contract


# =======================================================
# REGISTER CERTIFICATE
# =======================================================

def register_certificate(
    certificate_id,
    candidate_id,
    certificate_hash,
    ipfs_cid,
    issuer
):

    web3, account, contract, private_key, contract_address = get_contract_context(
        "CERTIFICATE_CONTRACT_ADDRESS",
        "CertificateVerification.json",
        require_deployed_code=True,
    )

    nonce = web3.eth.get_transaction_count(
        account.address,
        "pending"
    )

    transaction = contract.functions.registerCertificate(
        certificate_id,
        int(candidate_id),
        certificate_hash,
        ipfs_cid,
        issuer
    ).build_transaction({
        "from": account.address,
        "nonce": nonce,
        "chainId": web3.eth.chain_id,
        "gas": 500000,
        "gasPrice": web3.eth.gas_price
    })

    signed_transaction = web3.eth.account.sign_transaction(
        transaction,
        private_key
    )

    transaction_hash = web3.eth.send_raw_transaction(
        signed_transaction.raw_transaction
    )

    receipt = web3.eth.wait_for_transaction_receipt(
        transaction_hash,
        timeout=120
    )

    if receipt.status != 1:
        raise RuntimeError(
            "Blockchain transaction failed. "
            "The certificate was not registered."
        )

    return {
        "transaction_hash": transaction_hash.hex(),
        "block_number": receipt.blockNumber,
        "contract_address": contract_address,
        "certificate_id": certificate_id
    }


# =======================================================
# VERIFY CERTIFICATE
# =======================================================

def verify_certificate(
    certificate_id,
    certificate_hash
):

    _, _, contract = _get_blockchain_objects()

    result = contract.functions.verifyCertificate(
        certificate_id,
        certificate_hash
    ).call()

    return {
        "verified": result[0],
        "ipfs_cid": result[1],
        "issuer": result[2],
        "issued_at": result[3]
    }


# =======================================================
# GET CERTIFICATE
# =======================================================

def get_certificate(certificate_id):

    _, _, contract = _get_blockchain_objects()

    result = contract.functions.getCertificate(
        certificate_id
    ).call()

    return {
        "certificate_id": result[0],
        "candidate_id": result[1],
        "certificate_hash": result[2],
        "ipfs_cid": result[3],
        "issuer": result[4],
        "issued_at": result[5],
        "active": result[6]
    }
