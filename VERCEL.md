# Deploy në Vercel (Web) + Backend

Vercel hoston **vetëm frontend-in Next.js** (`web/`). Backend-i FastAPI duhet hostuar veçmas (Render rekomandohet — falas).

---

## Hapi 1 — Backend në Render (5 min)

1. Hap [render.com](https://render.com) → **New +** → **Web Service**
2. Lidhe repo-n GitHub: `DragonSlayer1442/smartDoseier`
3. Vendos:
   | Fushë | Vlera |
   |-------|-------|
   | **Root Directory** | `backend` |
   | **Runtime** | Python 3 |
   | **Build Command** | `pip install -r requirements.txt` |
   | **Start Command** | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |

4. **Environment Variables** (kopjo nga `backend/.env` lokal):
   ```
   GEMINI_API_KEY=...
   CORS_ORIGINS=*
   TWILIO_ACCOUNT_SID=...
   TWILIO_AUTH_TOKEN=...
   TWILIO_VERIFY_SERVICE_SID=...
   TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
   DEMO_TARGET_PHONE=+355688446464
   ```

5. Deploy → merr URL-n, p.sh. `https://smartdossier-api.onrender.com`

> **Shënim:** Plani falas Render “fjet” pas 15 min — thirrja e parë merr ~30s.

---

## Hapi 2 — Web në Vercel

### Opsioni A — Dashboard (më i lehtë)

1. Hap [vercel.com/new](https://vercel.com/new)
2. Import `DragonSlayer1442/smartDoseier`
3. **Root Directory** → klik **Edit** → zgjidh **`web`**
4. Framework: **Next.js** (auto)
5. **Environment Variables:**
   ```
   NEXT_PUBLIC_API_URL=https://smartdossier-api.onrender.com
   ```
   (pa `/` në fund — URL e backend-it nga Render)

6. **Deploy**

### Opsioni B — CLI

```bash
npm i -g vercel
cd web
vercel login
vercel --prod
# Kur pyet për env: NEXT_PUBLIC_API_URL=https://...onrender.com
```

---

## Hapi 3 — Verifiko

- Web: `https://projekti-yt.vercel.app` → splash → dashboard
- API health: `https://smartdossier-api.onrender.com/api/health` → `{"status":"ok",...}`

Nëse dashboard është bosh → kontrollo `NEXT_PUBLIC_API_URL` në Vercel → **Settings → Environment Variables** → **Redeploy**.

---

## Mobile pas deploy

Në `mobile/.env`:
```
EXPO_PUBLIC_API_URL=https://smartdossier-api.onrender.com
```
(Jo URL e Vercel — mobile lidhet direkt me backend.)

---

## CORS

Me `CORS_ORIGINS=*` në backend, web në Vercel funksionon menjëherë. Për prod më të sigurt:
```
CORS_ORIGINS=https://projekti-yt.vercel.app,http://localhost:3000
```

---

## Troubleshooting

| Problem | Zgjidhje |
|---------|----------|
| Dashboard pa të dhëna | `NEXT_PUBLIC_API_URL` gabim ose backend offline |
| ChunkLoadError | Redeploy Vercel; pastro cache browser |
| Upload foto dështon | Backend duhet disk persistent — Render free ka disk, por `uploads/` resetohet në redeploy |
| OTP/SMS nuk vjen | Twilio env vars në Render |
