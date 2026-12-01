import hashlib

from app.services.blockchain_service import get_contract_context


def _get_contract():
    w3, _, contract, private_key, contract_address = get_contract_context(
        "SKILL_BADGE_CONTRACT_ADDRESS",
        "SkillBadge.json",
    )
    return w3, contract, private_key, contract_address


# ============================================================
# BADGE HASH
# ============================================================

def generate_badge_hash(
    candidate_id: int,
    skill: str,
    score: float
) -> str:

    data = (
        f"{int(candidate_id)}|"
        f"{skill.strip().lower()}|"
        f"{float(score):.2f}"
    )

    return hashlib.sha256(
        data.encode("utf-8")
    ).hexdigest()


# ============================================================
# ISSUE BADGE
# ============================================================

def issue_badge(
    badge_id: int,
    candidate_id: int,
    skill: str,
    score: float
):
    w3, contract, private_key, contract_address = _get_contract()

    badge_hash = generate_badge_hash(
        candidate_id,
        skill,
        score
    )

    account = w3.eth.account.from_key(private_key)
    nonce = w3.eth.get_transaction_count(account.address)

    transaction = contract.functions.issueBadge(
        badge_id,
        candidate_id,
        skill,
        int(score),
        badge_hash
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
    record = contract.functions.getBadge(badge_id).call()

    return {
        "success": True,
        "badge_id": record[0],
        "candidate_id": record[1],
        "skill": record[2],
        "score": record[3],
        "badge_hash": record[4],
        "issued_at": record[5],
        "active": record[6],
        "transaction_hash": tx_hash.hex(),
        "block_number": receipt.blockNumber,
        "contract_address": contract_address,
    }


# ============================================================
# VERIFY BADGE
# ============================================================

def verify_badge(
    badge_id: int,
    candidate_id: int,
    skill: str,
    score: float
):
    _, contract, _, contract_address = _get_contract()

    badge_hash = generate_badge_hash(
        candidate_id,
        skill,
        score
    )

    result = contract.functions.verifyBadge(
        badge_id,
        badge_hash
    ).call()

    return {
        "verified": result[0],
        "candidate_id": result[1],
        "skill": result[2],
        "score": result[3],
        "issued_at": result[4],
        "badge_hash": badge_hash,
        "contract_address": contract_address,
    }


# ============================================================
# GET BADGE
# ============================================================

def get_badge(
    badge_id: int
):
    _, contract, _, contract_address = _get_contract()

    record = contract.functions.getBadge(
        badge_id
    ).call()

    return {
        "badge_id": record[0],
        "candidate_id": record[1],
        "skill": record[2],
        "score": record[3],
        "badge_hash": record[4],
        "issued_at": record[5],
        "active": record[6],
        "contract_address": contract_address,
    }
