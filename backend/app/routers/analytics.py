from collections import Counter

from fastapi import APIRouter

from app.services import dossier_store

router = APIRouter()


@router.get("/analytics/bottlenecks")
def get_bottlenecks():
    dossiers = dossier_store.list_dossiers()

    urgency_counts = Counter(d["urgency_level"] for d in dossiers)
    phase_stuck = [
        {
            "dossier_id": d["dossier_id"],
            "applicant": d["applicant"]["full_name"],
            "procedure_type": d["procedure_type"],
            "current_phase": d["current_phase"],
            "phase_name": d["phase_name"],
            "days_stuck": d["days_stuck"],
            "urgency_level": d["urgency_level"],
        }
        for d in sorted(dossiers, key=lambda x: x["days_stuck"], reverse=True)
    ]

    appeal_deadlines = [
        {
            "dossier_id": d["dossier_id"],
            "applicant": d["applicant"]["full_name"],
            "appeal_days_remaining": d["appeal_days_remaining"],
            "urgency_level": d["urgency_level"],
        }
        for d in dossiers
        if d.get("appeal_days_remaining") is not None
    ]

    procedure_counts = Counter(d["procedure_type"] for d in dossiers)
    avg_stuck = sum(d["days_stuck"] for d in dossiers) / len(dossiers) if dossiers else 0

    return {
        "total_dossiers": len(dossiers),
        "urgency_counts": dict(urgency_counts),
        "procedure_counts": dict(procedure_counts),
        "average_days_stuck": round(avg_stuck, 1),
        "phase_stuck_ranking": phase_stuck,
        "appeal_deadlines": appeal_deadlines,
        "critical_count": urgency_counts.get("CRITICAL", 0),
        "high_count": urgency_counts.get("HIGH", 0),
    }
