import hashlib

from app.services.blockchain_service import get_contract_context


def _get_contract():
    w3, _, contract, private_key, contract_address = get_contract_context(
        "RECRUITER_VERIFICATION_CONTRACT_ADDRESS",
        "RecruiterVerification.json",
    )
    return w3, contract, private_key, contract_address


# ============================================================
# COMPANY HASH
# ============================================================

def generate_company_hash(
    company_name: str,
    registration_id: str,
    email: str
) -> str:

    data = (
        f"{company_name.strip().lower()}|"
        f"{registration_id.strip().lower()}|"
        f"{email.strip().lower()}"
    )

    return hashlib.sha256(
        data.encode("utf-8")
    ).hexdigest()


# ============================================================
# REGISTER RECRUITER
# ============================================================

def register_recruiter(
    recruiter_id: int,
    company_name: str,
    registration_id: str,
    email: str
):
    w3, contract, private_key, contract_address = _get_contract()

    company_hash = generate_company_hash(
        company_name,
        registration_id,
        email
    )

    account = w3.eth.account.from_key(private_key)
    nonce = w3.eth.get_transaction_count(account.address)

    transaction = contract.functions.registerRecruiter(
        recruiter_id,
        company_name,
        registration_id,
        company_hash
    ).build_transaction(
        {
            "from": account.address,
            "nonce": nonce,
            "gas": 500000,
            "gasPrice": w3.eth.gas_price,
            "chainId": w3.eth.chain_id,
        }
    )

    signed_transaction = account.sign_transaction(transaction)
    tx_hash = w3.eth.send_raw_transaction(signed_transaction.raw_transaction)
    receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
    record = contract.functions.getRecruiter(recruiter_id).call()

    return {
        "success": True,
        "recruiter_id": recruiter_id,
        "company_name": record[1],
        "registration_id": record[2],
        "company_hash": record[3],
        "verified": record[4],
        "verified_at": record[5],
        "active": record[6],
        "transaction_hash": tx_hash.hex(),
        "block_number": receipt.blockNumber,
        "contract_address": contract_address,
    }


# ============================================================
# VERIFY RECRUITER
# ============================================================

def verify_recruiter(
    recruiter_id: int,
    company_name: str,
    registration_id: str,
    email: str
):
    _, contract, _, contract_address = _get_contract()

    company_hash = generate_company_hash(
        company_name,
        registration_id,
        email
    )

    result = contract.functions.verifyRecruiter(
        recruiter_id,
        company_hash
    ).call()

    return {
        "verified": result[0],
        "company_name": result[1],
        "registration_id": result[2],
        "verified_at": result[3],
        "company_hash": company_hash,
        "contract_address": contract_address,
    }


# ============================================================
# GET RECRUITER
# ============================================================

def get_recruiter(
    recruiter_id: int
):
    _, contract, _, contract_address = _get_contract()

    record = contract.functions.getRecruiter(
        recruiter_id
    ).call()

    return {
        "recruiter_id": record[0],
        "company_name": record[1],
        "registration_id": record[2],
        "company_hash": record[3],
        "verified": record[4],
        "verified_at": record[5],
        "active": record[6],
        "contract_address": contract_address,
    }
