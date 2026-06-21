# Klono projektin — udhëzime të shpejta

## Parakushtet
- **Node.js 20+** (web + mobile)
- **Python 3.11+** (backend)
- **Expo Go** në telefon (mobile demo)

## 1. Backend
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # plotëso GEMINI_API_KEY dhe Twilio (opsionale)
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
SQLite (`smartdossier.db`) krijohet automatikisht me përdorues demo.

## 2. Web
```bash
cd web
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
npm run dev
```
Hap `http://localhost:3000` — splash dosje → paneli.

## 3. Mobile
```bash
cd mobile
npm install
# Në mobile/lib/config.ts ose .env: API_URL = IP e laptopit (jo localhost)
npx expo start
```

## Kredenciale demo

| Roli | Hyrje |
|------|--------|
| Qytetar Sokol (2 dosje) | NID `J40115022K` / `citizen123` |
| Qytetar Ilir (dok. mungon) | NID `H60114099M` / `citizen123` |
| Admin mobile OTP | `+355688446464` → SMS/demo kod |

## Mos harro
- `.env` **nuk** ngarkohet në Git — duhet ta krijosh lokalisht
- Për telefonin fizik, backend duhet `--host 0.0.0.0` dhe firewall i hapur në port 8000
- Nëse web jep `ChunkLoadError`: `cd web && rm -rf .next && npm run dev`
