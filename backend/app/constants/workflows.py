EKB_PROCEDURE = "Privatizimi i Banesave (EKB)"
SHP_PROCEDURE = "Shpronësimi për Interes Publik"

EKB_PHASES = [
    "Njoftimi Publik",
    "Dorëzimi i Aplikimit",
    "Verifikimi Ligjor",
    "Llogaritja e Vlerës",
    "Miratimi Hierarkik",
    "Kontrata & Pagesa",
    "Regjistrimi Final",
]

SHP_PHASES = [
    "Identifikimi i Nevojës",
    "VKM Interesi Publik",
    "Inventarizimi",
    "Vlerësimi Teknik",
    "Akti i Rivlerësimit",
    "Afati Njoftimit/Ankimimit",
    "Gjykata Administrative",
    "Regjistrimi Kadastral",
]


def get_phases(procedure_type: str) -> list[str]:
    if EKB_PROCEDURE in procedure_type:
        return EKB_PHASES
    return SHP_PHASES


def get_phase_name(procedure_type: str, phase: int) -> str:
    phases = get_phases(procedure_type)
    if 1 <= phase <= len(phases):
        return phases[phase - 1]
    return "E panjohur"
