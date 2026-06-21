# Si e "trajnuam" AI-n — skript për jurinë

> **Mesazhi kryesor:** Nuk kemi fine-tuar GPU një model të ri. Kemi ndërtuar një **asistent të specializuar në domen** duke kombinuar dataset-in tonë shqiptar, few-shot examples, RAG-style context injection, dhe **Google Gemini 2.5 Flash** për chat + vision.

---

## 1. Çfarë thoni me gojë (30 sekonda)

*"Krijuam një dataset të kuruar me 12 dosje reale-simuluese EKB/SHP, pyetje-përgjigje ligjore, dhe rregulla VKM. Ky kontekst injektohet në system prompt — si RAG pa vektor-database. Gemini 2.5 Flash përdoret si motor gjenerues; auditimi financiar VKM bëhet deterministik në Python. Asistenti refuzon pyetje jashtë fushës së pronës."*

---

## 2. Stack teknik (tregon ekranin / kodin)

| Shtresë | Skedari | Roli |
|---------|---------|------|
| Dataset dosjesh | `backend/dossiers.json` | Burimi i vetëm i të dhënave për dosjet |
| Q&A ligjor | `backend/data/qa_knowledge.json` | Shembuj procedurash & scope |
| System prompt + few-shot | `backend/app/constants/chat_examples.py` | "Trajnimi" = udhëzime + shembuj |
| Motor AI | `backend/app/services/gemini_service.py` | Gemini 2.5 Flash chat + vision |
| Audit VKM | `backend/app/services/legal_audit.py` | Rregulla të fiksuara, jo LLM |
| Guard jashtë-scope | `gemini_service._is_likely_out_of_scope()` | Refuzim para thirrjes së modelit |

---

## 3. Snippet kodi — si ndërtohet prompti (RAG-style)

```python
# backend/app/services/gemini_service.py (thjeshtuar)

from app.constants.chat_examples import SYSTEM_TEMPLATE, FEW_SHOT_BLOCK
from app.services.dossier_store import load_dataset_string

def chat(user_message: str, dossier_id: str | None = None) -> str:
    dataset = load_dataset_string()  # i gjithë dossiers.json → kontekst

    system = SYSTEM_TEMPLATE.format(
        dataset_json=dataset,
        few_shot_examples=FEW_SHOT_BLOCK,
    )

    return gemini.generate(
        model="gemini-2.5-flash",
        system_instruction=system,
        user_message=user_message,
        temperature=0.2,  # përgjigje të qëndrueshme, jo kreative
    )
```

**Pse e quajmë "domain-trained":** Modeli bazë (Gemini) mbetet i njëjtë; **domeni** vjen nga dataset + few-shot + rregulla strikte refuzimi — jo nga weight update.

---

## 4. Snippet — refuzimi jashtë temës

```python
# Nëse pyetja është e qartë off-topic (p.sh. "Si gatuhet byrek?"):
if _is_likely_out_of_scope(message):
    return (
        "Nuk mund t'ju ndihmoj me këtë temë. Unë mbështes vetëm dosjet e pronës "
        "(EKB/SHP), dokumentet dhe VKM 179/2020 / 898/2020."
    )
```

Few-shot shembull në `chat_examples.py`:

```
USER: Si gatuhet byrek?
ASSISTANT: Nuk mund t'ju ndihmoj me këtë temë. Unë jam asistent i Dosjes Inteligjente...
```

---

## 5. Vision (skanim dokumentesh)

```python
# Gemini vision — nxjerr JSON nga foto e çertifikatës
extract_document_fields(image_bytes) → {
  "document_type", "registration_number", "owner_name", ...
}
```

Human-in-the-loop: qytetari ngarkon → AI nxjerr metadata → **zyrtari aprovon** në mobile/web.

---

## 6. Pyetje të zakonshme nga juria

**P: A e fine-tuat modelin?**  
**P:** Jo me GPU. Përdorim **context engineering**: dataset i plotë + few-shot + temperaturë e ulët + guardrails.

**P: Si garantoni që nuk shpik të dhëna?**  
**P:** Rregulla #5 në prompt: "Never invent dossier data". Burimi = `dossiers.json`. VKM = `legal_audit.py`.

**P: Çfarë ndodh nëse pyes për diçka jashtë pronës?**  
**P:** Refuzon — shiko demo live: "Si gatuhet byrek?" → përgjigje refuzimi.

**P: Pse Gemini dhe jo model lokal?**  
**P:** Shpejtësi demo, vision i integruar, dhe fokus hackathon në **produkt qeveritar** jo infrastrukturë ML.

---

## 7. Demo live (rendi)

1. Hap **AI Command Center** → pyet për `DOS-2026-EKB-001` → përgjigje me fazë + bllokim dokumenti.
2. Pyet off-topic → refuzim.
3. Ngarko foto dokumenti → extraction JSON.
4. Trego `dossiers.json` + `chat_examples.py` në editor.

---

## 8. Çfarë të MOS thuash

- ❌ "E trajnuam LLM-in tonë me 10M parametra"
- ❌ "RAG me Pinecone/Weaviate" (nuk kemi — konteksti është inline JSON)
- ✅ "Dataset i kuruar + Gemini + rregulla deterministike VKM + human approval"
