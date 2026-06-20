# PropertyFlow AI — User Guide

## Quick Start (same as before)

```powershell
# Backend — MUST use 0.0.0.0 for mobile
cd backend
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --port 8080 --host 0.0.0.0

# Web (government dashboard)
cd web
npm run dev

# Mobile
cd mobile
npx expo start -c
```

Web: http://localhost:3000  
Backend: http://localhost:8080

---

## Web — Government Portal

### 1. Orbit Home (`/`)
- **PropertyFlow AI** landing with 6 floating folders
- Click any folder → animated transition → opens workspace
- Folders: Expropriation, EKB, Active, Delayed, Completed, AI Insights

### 2. Dashboard (`/dashboard`)
- **KPI cards**: Active, Delayed, Completed, Deadlines
- **Kanban board**: drag dossiers between columns (Created → Verification → Valuation → Approval → Compensation → Completed)
- **Admin notifications**: citizen uploads appear here
- **Approve** pending documents directly on cards

### 3. Dossier Detail (`/dossiers/DOS-2026-EKB-001`)
- **Left**: timeline, documents, owner info, sample doc + QR download
- **Right**: AI co-pilot (summary, missing docs, risks, next step)
- **Tabs**: Upload scan, Legal audit, Generate contract (download HTML → Print to PDF)

### 4. AI Command Center (`/command`)
- 5 AI modules with one-click prompts
- Global or per-dossier chat with Gemini

### Demo credentials (web — no login required)

---

## Mobile — Citizen + Admin

### Home
- Orbiting folder animation
- **Citizen Portal** or **Admin Panel**

### Citizen flow
1. **Login** (`Citizen Portal` → NID + password)
   - Demo: `J40115022K` / `citizen123` (Sokol Rama, DOS-2026-EKB-001)
2. **Track dossier** — timeline, AI plain language, documents list
3. **Upload missing docs** — tap cloud icon on Missing documents
4. Status → `PendingReview` → admin gets notification
5. Or **Skano tab** — scan QR `DOS-2026-EKB-001` without login

### Admin flow (mobile)
1. **PIN**: `1234` or biometric
2. **Inbox tab** — notifications + urgent dossiers
3. **Mirato** (Approve) citizen uploads → urgency drops from CRITICAL
4. **Camera tab** — admin document scan
5. **AI tab** — mobile assistant

---

## Full Demo Workflow

1. Open citizen dossier `DOS-2026-EKB-001` — missing **Çertifikatë Familjare**, urgency **HIGH**
2. Citizen uploads family certificate photo
3. Web dashboard + mobile admin show notification
4. Admin clicks **Approve** on kanban or mobile inbox
5. Document → Verified, urgency → **MEDIUM**, AI warning cleared
6. Generate contract on web → Download HTML → browser Print → Save as PDF
7. Download **Sample Doc + QR** for citizen tracking link

---

## AI Features (all working)

| Feature | Web | Mobile |
|---------|-----|--------|
| Chat assistant | Dossier + Command Center | Help + Admin chat |
| Document extraction | Dropzone | Citizen upload + Admin camera |
| Legal audit | Audit tab | — |
| Contract generation | Generate tab + PDF | — |
| Bottleneck analytics | Analytics page | Admin inbox |

Gemini key: `backend/.env` → `GEMINI_API_KEY=your_key`
