# PropertyFlow AI — Demo & Pitch Guide (Innovation4Albania)

## What to tell the jury (honest AI story)

Your system uses **Gemini 2.5 Flash** with a technique called **Dynamic Context Injection** — not classical fine-tuning, but domain-specialized AI that behaves like a trained assistant:

> "We built a **synthetic dataset of 12 Albanian property dossiers** covering two legal procedures — **EKB privatization** (citizen buys from state) and **SHP expropriation** (state takes for public interest). Each record includes applicant data, 7–8 workflow phases, document statuses, urgency levels, and AI metadata aligned with **VKM 179/2020** and **VKM 898/2020**.
>
> We **engineered the AI** with:
> - Full dataset injection into the system prompt (RAG-style)
> - **Few-shot Albanian examples** for legal Q&A and off-topic fallback
> - **Vision extraction** for scanned certificates (Gemini multimodal)
> - **Deterministic legal audit** for EKB income tiers (9000/14000 Lek thresholds)
>
> This is **prompt-engineered domain adaptation** — production systems often use this before fine-tuning. For a hackathon MVP, it delivers accurate answers on dossier-specific questions without GPU training costs."

### If they ask "Is it trained?"

| Claim | Reality |
|-------|---------|
| "We have a custom dataset" | ✅ 12 dossiers in `dossiers.json`, validated by script |
| "AI knows our procedures" | ✅ System prompt + full JSON context |
| "Fine-tuned model" | ❌ Don't say this — say **"domain-adapted via context injection + few-shot"** |
| "Document AI" | ✅ Gemini vision extracts fields from uploads |
| "Legal formula AI" | ✅ Rule-based VKM audit + AI narrative |

---

## Live demo script (5 minutes)

### 1. Citizen uploads missing document
- Mobile → **I'm a Citizen** → Login `J40115022K` / `citizen123`
- Open dossier **DOS-2026-EKB-001** — see **Çertifikatë Familjare: Missing**
- Tap upload icon → pick photo → status becomes **PendingReview**

### 2. Admin gets notification & approves
- Mobile → **Government Official** → OTP 2FA
- Phone: `+355691234567` → receive demo OTP in alert
- **Inbox** tab → notification appears → **Mirato Çertifikatë Familjare**
- Urgency drops HIGH → MEDIUM; phase auto-advances to **Vlerësimi**

### 3. Web dashboard
- http://localhost:3000 → grid home (spaced folders)
- **Dashboard** → kanban, approve from card
- **Contracts** → EKB vs SHP sections, generate PDF
- **Analytics** → KPIs, procedure pie chart, drill-down links

### 4. SMS notification
- On citizen dossier detail → **SMS** tab → enter phone → **Dërgo SMS**
- With Twilio configured, real SMS sends; otherwise backend logs simulation

---

## OTP 2FA & messaging (Twilio)

### How it works now

| Channel | Purpose | Twilio product |
|---------|---------|----------------|
| **SMS** | OTP login only (admin + citizen 2FA) | **Verify** (`TWILIO_VERIFY_SERVICE_SID`) |
| **WhatsApp** | Dossier state, missing docs, next steps | **Messages API** (`TWILIO_WHATSAPP_FROM`) |

**Demo:** All messages go to **`+35568844646`** via `DEMO_TARGET_PHONE`.

### Where to find Twilio credentials

1. Go to [console.twilio.com](https://console.twilio.com)
2. **Account SID** & **Auth Token** → home page, “Account Info” box
3. **Verify Service SID** (`VA...`) → **Verify** → **Services** → your service  
   Example: `VAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
4. **WhatsApp sender** → **Messaging** → **Try WhatsApp** → sandbox number  
   Usually: `whatsapp:+14155238886`  
   You do **NOT** need `TWILIO_PHONE_NUMBER` for Verify OTP — Verify sends SMS itself.

### WhatsApp sandbox setup (one-time)

From your phone **+35568844646**, send WhatsApp to the Twilio sandbox number:
```
join <your-sandbox-code>
```
The code is shown in Twilio Console → Messaging → Try it out → WhatsApp.

### Add to `backend/.env`

```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_real_auth_token
TWILIO_VERIFY_SERVICE_SID=VAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
DEMO_TARGET_PHONE=+35568844646
```

Restart backend after saving.

### Test

```bash
# OTP (SMS to your phone)
curl -X POST http://localhost:8000/api/auth/otp/send \
  -H 'Content-Type: application/json' \
  -d '{"phone":"+35568844646","purpose":"admin_2fa"}'

# WhatsApp dossier update
curl -X POST http://localhost:8000/api/notifications/whatsapp \
  -H 'Content-Type: application/json' \
  -d '{"phone":"+35568844646","dossier_id":"DOS-2026-EKB-001"}'
```

---

## Two procedure types & contracts

| Type | Albanian | Who gets property | Contract |
|------|----------|-------------------|----------|
| **EKB** | Privatizimi i Banesave | Citizen buys from EKB | Vendim Privatizimi |
| **SHP** | Shpronësimi për Interes Publik | State expropriates | Njoftim VKM + compensation |

Web **Contracts** page (`/contracts`) groups dossiers by type and generates the correct template.

---

## Document workflow state machine

```
Missing → (citizen upload) → PendingReview → (admin approve) → Verified
                                              ↓
                              All verified at phase 3 → auto-advance to phase 4
```

---

## Start commands

```bash
# Backend
cd backend && source .venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Web
cd web && npm run dev

# Mobile
cd mobile && npx expo start -c
```
