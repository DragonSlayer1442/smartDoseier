import io
import re
from datetime import date

import qrcode

from app.constants.workflows import get_phase_name, get_phases


def qr_payload_for_dossier(dossier_id: str) -> str:
    """Plain dossier ID — works with mobile QR parser and printed contracts."""
    return dossier_id


def _make_qr(data: str, *, fill: str = "#0B1F3A") -> str:
    import base64

    qr = qrcode.QRCode(version=1, box_size=8, border=2, error_correction=qrcode.constants.ERROR_CORRECT_M)
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color=fill, back_color="white")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return base64.b64encode(buf.getvalue()).decode("utf-8")


def _wrap_official_html(
    *,
    title: str,
    subtitle: str,
    body_html: str,
    dossier_id: str,
    qr_b64: str,
    footer_note: str,
    institution: str,
) -> str:
    today = date.today().strftime("%d.%m.%Y")
    return f"""<!DOCTYPE html>
<html lang="sq">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>{title} — {dossier_id}</title>
  <style>
    @page {{ size: A4; margin: 18mm; }}
    * {{ box-sizing: border-box; }}
    body {{
      font-family: "Times New Roman", Georgia, serif;
      color: #0B1F3A;
      margin: 0;
      background: #E8EDF3;
    }}
    .page {{
      max-width: 210mm;
      min-height: 297mm;
      margin: 16px auto;
      background: #fff;
      border: 1px solid #CBD5E1;
      box-shadow: 0 8px 32px rgba(15, 23, 42, 0.12);
      padding: 22mm 20mm 18mm;
      position: relative;
    }}
    .page::before {{
      content: "";
      position: absolute;
      inset: 10mm;
      border: 2px double #1E3A5F;
      pointer-events: none;
    }}
    .header {{
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 16px;
      border-bottom: 3px solid #1E3A5F;
      padding-bottom: 14px;
      margin-bottom: 18px;
    }}
    .emblem {{
      width: 56px;
      height: 56px;
      border: 2px solid #1E3A5F;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 700;
      text-align: center;
      line-height: 1.1;
      color: #1E3A5F;
    }}
    .institution {{
      font-size: 11px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #475569;
    }}
    .title {{
      font-size: 20px;
      font-weight: 700;
      margin: 6px 0 2px;
      letter-spacing: 0.02em;
    }}
    .subtitle {{
      font-size: 13px;
      color: #64748B;
    }}
    .meta {{
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      margin-bottom: 20px;
      color: #334155;
    }}
    .meta strong {{ color: #0B1F3A; }}
    .content {{
      font-size: 14px;
      line-height: 1.65;
      text-align: justify;
    }}
    .content h3 {{
      font-size: 15px;
      margin: 18px 0 8px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }}
    .content table {{
      width: 100%;
      border-collapse: collapse;
      margin: 12px 0;
      font-size: 13px;
    }}
    .content td {{
      border: 1px solid #CBD5E1;
      padding: 8px 10px;
      vertical-align: top;
    }}
    .content td.label {{
      width: 34%;
      background: #F8FAFC;
      font-weight: 600;
      color: #475569;
    }}
    .qr-panel {{
      float: right;
      width: 148px;
      margin: 0 0 16px 18px;
      border: 1px solid #CBD5E1;
      padding: 10px;
      text-align: center;
      background: #F8FAFC;
    }}
    .qr-panel img {{
      width: 112px;
      height: 112px;
      display: block;
      margin: 0 auto 8px;
    }}
    .qr-panel p {{
      font-size: 10px;
      line-height: 1.35;
      color: #475569;
      margin: 0;
    }}
    .signature {{
      margin-top: 36px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      font-size: 12px;
    }}
    .sig-line {{
      border-top: 1px solid #334155;
      padding-top: 8px;
      margin-top: 48px;
    }}
    .footer {{
      margin-top: 28px;
      padding-top: 12px;
      border-top: 1px solid #E2E8F0;
      font-size: 10px;
      color: #64748B;
      line-height: 1.5;
    }}
    .stamp {{
      display: inline-block;
      border: 2px dashed #94A3B8;
      color: #64748B;
      padding: 8px 14px;
      font-size: 10px;
      letter-spacing: 0.08em;
      transform: rotate(-8deg);
      margin-top: 12px;
    }}
    @media print {{
      body {{ background: #fff; }}
      .page {{ margin: 0; box-shadow: none; border: none; }}
    }}
  </style>
</head>
<body>
  <article class="page">
    <header class="header">
      <div>
        <div class="institution">Republika e Shqipërisë</div>
        <div class="institution">{institution}</div>
        <h1 class="title">{title}</h1>
        <p class="subtitle">{subtitle}</p>
      </div>
      <div class="emblem">RF<br/>SHQIPËRI</div>
    </header>

    <div class="meta">
      <span><strong>Nr. Protokolli:</strong> {dossier_id}</span>
      <span><strong>Data:</strong> {today}</span>
    </div>

    <aside class="qr-panel">
      <img src="data:image/png;base64,{qr_b64}" alt="QR Dosja"/>
      <p><strong>DOSJA DIGJITALE</strong><br/>Skanoni me aplikacionin PropertyFlow AI për statusin e dosjes.</p>
      <p style="margin-top:6px;font-family:monospace;font-size:9px;">{dossier_id}</p>
    </aside>

    <div class="content">{body_html}</div>

    <div class="signature">
      <div>
        <div class="sig-line">Nënshkrimi i autorizuar</div>
      </div>
      <div>
        <div class="stamp">VULË ZYRTARE</div>
      </div>
    </div>

    <footer class="footer">
      {footer_note}<br/>
      Dokument i gjeneruar nga PropertyFlow AI — Dosja Inteligjente. Ky dokument shërben për qëllime demonstruese.
    </footer>
  </article>
</body>
</html>"""


def _doc_rows(dossier: dict) -> str:
    rows = []
    for doc in dossier.get("documents", []):
        status = doc.get("status", "Missing")
        status_sq = {
            "Verified": "Verifikuar",
            "PendingReview": "Në pritje",
            "Missing": "Mungon",
        }.get(status, status)
        rows.append(
            f"<tr><td class='label'>{doc['document_name']}</td>"
            f"<td>{status_sq} · {doc.get('verification_source', '—')}</td></tr>"
        )
    return "".join(rows)


def generate_decision_letter(dossier: dict) -> dict:
    """Official decision/VKM letter with QR for dossier tracking."""
    did = dossier["dossier_id"]
    applicant = dossier["applicant"]["full_name"]
    nid = dossier["applicant"]["nid"]
    address = dossier["property"]["address"]
    procedure = dossier["procedure_type"]
    phase_name = dossier.get("phase_name") or get_phase_name(procedure, dossier["current_phase"])
    legal_basis = dossier.get("ai_engine_metadata", {}).get("legal_basis", "Ligji në fuqi")
    qr_data = qr_payload_for_dossier(did)
    qr_b64 = _make_qr(qr_data)

    if "EKB" in procedure:
        letter_type = "VENDIM PËR PRIVATIZIM"
        institution = "Enti Kombëtar i Banesave"
        body_html = f"""
<h3>Vendim</h3>
<p>Në bazë të {legal_basis}, Komisioni i Privatizimit, pas shqyrtimit të dosjes administrativo-ligjore, vendos:</p>
<table>
  <tr><td class="label">Aplikanti</td><td>{applicant} (NID: {nid})</td></tr>
  <tr><td class="label">Adresa e pronës</td><td>{address}</td></tr>
  <tr><td class="label">Procedura</td><td>{procedure}</td></tr>
  <tr><td class="label">Faza aktuale</td><td>{phase_name} (Faza {dossier['current_phase']})</td></tr>
  <tr><td class="label">Statusi</td><td>Në proces administrativ — dosja është aktive</td></tr>
</table>
<h3>Dokumentacioni</h3>
<table>{_doc_rows(dossier)}</table>
<p>Ky vendim hyn në fuqi pas publikimit në portalin zyrtar dhe njoftimit të aplikantit. Aplikanti mund të ndjekë statusin e dosjes duke skanuar kodin QR në këtë dokument.</p>
"""
    else:
        letter_type = "NJOFTIM VKM — SHPRONËSIM"
        institution = "Këshilli i Ministrave"
        compensation = dossier["property"]["base_value_lek"]
        body_html = f"""
<h3>Njoftim</h3>
<p>Në bazë të {legal_basis}, subjekti i autorizuar njofton:</p>
<table>
  <tr><td class="label">Pronari / i prekur</td><td>{applicant} (NID: {nid})</td></tr>
  <tr><td class="label">Vendndodhja</td><td>{address}</td></tr>
  <tr><td class="label">Kompensimi i propozuar</td><td>{compensation:,} Lek</td></tr>
  <tr><td class="label">Faza</td><td>{phase_name}</td></tr>
</table>
<h3>Dokumentacioni</h3>
<table>{_doc_rows(dossier)}</table>
<p>Afati ligjor për ankim: <strong>30 ditë</strong> nga data e njoftimit. Skanoni QR-në për detaje dhe gjurmim dosjeje.</p>
"""

    html = _wrap_official_html(
        title=letter_type,
        subtitle="Dosja Inteligjente — PropertyFlow AI",
        body_html=body_html,
        dossier_id=did,
        qr_b64=qr_b64,
        footer_note=f"Gjurmim dosjeje: skanoni QR ose shkruani {did} në aplikacion.",
        institution=institution,
    )

    return {
        "letter_type": letter_type,
        "content": re.sub(r"<[^>]+>", " ", body_html),
        "track_url": qr_data,
        "qr_code_base64": qr_b64,
        "dossier_id": did,
        "html": html,
        "download_filename": f"{did}_dosje_zyrtare.html",
    }


def generate_sample_packet(dossier: dict) -> dict:
    """Official dossier packet for QR testing and citizen demo."""
    did = dossier["dossier_id"]
    applicant = dossier["applicant"]["full_name"]
    address = dossier["property"]["address"]
    phases = get_phases(dossier["procedure_type"])
    qr_data = qr_payload_for_dossier(did)
    qr_b64 = _make_qr(qr_data, fill="#1E3A5F")

    body_html = f"""
<h3>Përmbledhje dosjeje</h3>
<table>
  <tr><td class="label">Nr. dosje</td><td><strong>{did}</strong></td></tr>
  <tr><td class="label">Aplikanti</td><td>{applicant}</td></tr>
  <tr><td class="label">NID</td><td>{dossier['applicant']['nid']}</td></tr>
  <tr><td class="label">Adresa</td><td>{address}</td></tr>
  <tr><td class="label">Procedura</td><td>{dossier['procedure_type']}</td></tr>
  <tr><td class="label">Faza</td><td>{dossier['current_phase']}/{len(phases)} — {dossier.get('phase_name', '')}</td></tr>
  <tr><td class="label">Urgjenca</td><td>{dossier.get('urgency_level', '—')}</td></tr>
</table>
<h3>Lista e dokumenteve</h3>
<table>{_doc_rows(dossier)}</table>
<h3>Udhëzime</h3>
<ol style="padding-left:18px;margin:8px 0;">
  <li>Hapni aplikacionin <strong>PropertyFlow AI</strong> në telefon.</li>
  <li>Zgjidhni <strong>Skano QR</strong> (qytetar ose administrator).</li>
  <li>Skanoni kodin QR në këtë faqe — dosja {did} hapet automatikisht.</li>
</ol>
<p>Për testim manual, shkruani <strong>{did}</strong> në fushën e skanimit.</p>
"""

    html = _wrap_official_html(
        title="PAKETË DOKUMENTESH ZYRTARE",
        subtitle="Njoftim & gjurmim dosjeje — PropertyFlow AI",
        body_html=body_html,
        dossier_id=did,
        qr_b64=qr_b64,
        footer_note=f"QR përmban identifikuesin e dosjes: {did}",
        institution="Ministria e Ekonomisë — Dosja Inteligjente",
    )

    return {
        "dossier_id": did,
        "title": "Paketë Dokumentesh Zyrtare",
        "content": f"Dosja {did} — {applicant}",
        "track_url": qr_data,
        "qr_code_base64": qr_b64,
        "html": html,
        "download_filename": f"{did}_dosje_zyrtare.html",
    }


def generate_demo_qr_test_document() -> dict:
    """Pre-built demo document for DOS-2026-EKB-001 QR testing."""
    from app.services import dossier_store

    dossier = dossier_store.get_dossier("DOS-2026-EKB-001")
    if not dossier:
        raise ValueError("Demo dossier DOS-2026-EKB-001 not found")
    packet = generate_sample_packet(dossier)
    packet["download_filename"] = "DOS-2026-EKB-001_QR_TEST.html"
    packet["demo"] = True
    return packet
