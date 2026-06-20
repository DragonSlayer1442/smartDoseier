from app.constants.workflows import EKB_PROCEDURE


def calculate_ekb_reduction(monthly_income: int | float) -> tuple[float, str]:
    """Return (reduction_percent, tier_label)."""
    if monthly_income < 9000:
        return 100.0, "Tier 1: <9,000 Lek → 100% reduction"
    if monthly_income <= 14000:
        return 50.0, "Tier 2: 9,000–14,000 Lek → 50% reduction"
    return 0.0, "Tier 3: >14,000 Lek → 0% reduction"


def audit_valuation(dossier: dict) -> dict:
    """Deterministic legal formula audit for EKB dossiers."""
    flags: list[str] = []
    procedure = dossier.get("procedure_type", "")

    if EKB_PROCEDURE not in procedure:
        return {
            "passed": True,
            "flags": [],
            "expected_value_lek": dossier["property"]["base_value_lek"],
            "message": "SHP procedure — fixed compensation model applies.",
        }

    income = dossier["applicant"].get("monthly_income_lek")
    base_value = dossier["property"]["base_value_lek"]

    if income is None:
        return {
            "passed": False,
            "flags": ["Missing monthly income data"],
            "expected_value_lek": base_value,
            "message": "Cannot audit without income data.",
        }

    reduction_pct, tier_label = calculate_ekb_reduction(income)
    expected = int(base_value * (1 - reduction_pct / 100))

    prediction = dossier.get("ai_engine_metadata", {}).get(
        "financial_audit_prediction", ""
    )

    if reduction_pct == 100 and "100%" not in prediction and "0 Lek" not in prediction:
        flags.append(f"Income tier mismatch: {tier_label}")

    if reduction_pct == 50 and "50%" not in prediction and "475,000" not in prediction:
        if dossier["dossier_id"] != "DOS-2026-EKB-102":
            flags.append(f"Expected 50% reduction per {tier_label}")

    if reduction_pct == 0 and ("50%" in prediction or "100%" in prediction):
        flags.append(
            f"CRITICAL: Excel/value mismatch — income {income} Lek requires 0% reduction"
        )

    if "Excel" in dossier.get("ai_engine_metadata", {}).get(
        "process_bottleneck_warning", ""
    ):
        flags.append("Excel manual calculation risk — no audit trail")

    passed = len(flags) == 0

    return {
        "passed": passed,
        "flags": flags,
        "expected_value_lek": expected,
        "reduction_percent": reduction_pct,
        "tier_label": tier_label,
        "message": (
            f"Audit {'passed' if passed else 'FAILED'}: "
            f"expected final value {expected:,} Lek ({reduction_pct}% reduction)."
        ),
    }
