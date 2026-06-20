# Dosja Inteligjente — Smart Dossier

Platformë me AI për menaxhimin e procedurave të pronës (EKB Privatizimi & Shpronësimi për Interes Publik).

## Struktura e Monorepo

```
smartDossier/
├── backend/     # FastAPI + Gemini 2.5 Flash (burimi i vetëm i së vërtetës)
├── web/         # Next.js Admin Dashboard
├── mobile/      # Expo — Pamja e Qytetarit + Panel Admin Mobile
└── README.md
```

## Kërkesat

- Python 3.11+
- Node.js 18+
- `GEMINI_API_KEY` nga [Google AI Studio](https://aistudio.google.com/apikey)

## Nisja e Shpejtë

### 1. Backend (port 8000)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # vendosni GEMINI_API_KEY
uvicorn app.main:app --reload --port 8000
```

Validoni dataset-in:
```bash
python3 scripts/validate_dataset.py
```

### 2. Web Admin (port 3000)

```bash
cd web
npm install
npm run dev
```

Hapni: http://localhost:3000

### 3. Mobile (Expo SDK 54)

```bash
cd mobile
npm install
npx expo start
```

Requires **Expo Go SDK 54** on your device.

**Important:** On a physical phone, `localhost` does not work. Either:
- Leave `EXPO_PUBLIC_API_URL` empty in `mobile/.env` (auto-detects your PC's IP from Metro), or
- Set it to your machine's LAN IP: `http://192.168.x.x:8000`

Ensure backend runs with `CORS_ORIGINS=*` and phone + PC are on the same WiFi.

## API Endpoints

| Method | Path | Përshkrimi |
|--------|------|------------|
| GET | `/api/health` | Health check |
| GET | `/api/dossiers` | Lista e 12 dosjeve |
| GET | `/api/dossiers/{id}` | Detaj dosje |
| PATCH | `/api/dossiers/{id}` | Përditëso dosje |
| POST | `/api/chat` | Smart Router AI (Gemini 2.5 Flash) |
| POST | `/api/documents/extract` | Nxjerrje të dhënash nga skanim |
| POST | `/api/audit/valuation` | Auditori i formulës ligjore |
| POST | `/api/documents/generate` | Gjenerim vendimi + QR |
| GET | `/api/analytics/bottlenecks` | Analitika bllokimesh |

## Teste Smoke (AI Chat)

**Pyetje nga dataset-i** (pa prefix fallback):
```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Ku ndodhet dosja DOS-2026-EKB-101?"}'
```

**Pyetje jashtë domenit** (duhet prefix `Bazuar në njohuritë e mia të përgjithshme:`):
```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Si mund të bëj një aplikim për patentë shoferi?"}'
```

## Dataset

12 dosje sintetike në `backend/dossiers.json` — mbulon të 3 nivelet e të ardhurave EKB, afatet e ankimimit SHP, dokumente të munguara, dhe rrezikun Excel.

## Demo Mobile

- **Qytetari:** Skano QR → `DOS-2026-EKB-001` ose `DOS-2026-SHP-003`
- **Admin PIN:** `1234` ose biometri
