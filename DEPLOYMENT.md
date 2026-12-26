# NutriFit AI — Step-by-Step Development to Deployment Guide

This guide walks you from a clean machine all the way to a secure, automated production deployment of **NutriFit AI** (FastAPI + SQLite backend & Next.js 16 frontend).

---

## Phase 1: Repository Hygiene & Security Cleanup (Do This First!)

> **Important:** The repository previously had no `.gitignore`, so `.env`, `data/nutrifit.db`, and an uploaded PDF in `uploads/` were committed to Git. A `.gitignore` is now in place — untrack those files and rotate any real API keys/secrets before deploying publicly.

```bash
# 1. Remove sensitive/runtime files from Git tracking (keeps your local copies intact)
git rm --cached .env
git rm --cached data/nutrifit.db
git rm --cached uploads/698848e3ec15d28df2ef301e_20260219_105025.pdf

# 2. Commit the cleanup
git commit -m "chore: untrack env, local sqlite db, and user uploads"

# 3. Rotate any API keys (GEMINI_API_KEY / OPENAI_API_KEY) and generate a new SECRET_KEY:
python -c "import secrets; print(secrets.token_hex(32))"
```

---

## Phase 2: Local Development Setup

### Prerequisites
- **Python 3.11+**
- **Node.js 20+** and **npm**
- **Tesseract OCR** (required for medical report OCR)
  - Windows: [UB Mannheim Tesseract installer](https://github.com/UB-Mannheim/tesseract/wiki)
  - macOS: `brew install tesseract poppler`
  - Ubuntu/Debian: `sudo apt install tesseract-ocr poppler-utils`
- **Git** and (optional) **Docker Desktop**

### 2.1 Configure & Start the Backend (FastAPI)

```bash
# From the project root
python -m venv venv

# Activate virtual environment
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# macOS / Linux:
source venv/bin/activate

# Install dependencies
pip install --upgrade pip
pip install -r requirements.txt

# Create your local .env
cp .env.example .env
```

Update `.env` with your local values:
```env
DEBUG=True
PORT=8000
SECRET_KEY=<paste-output-from-secrets.token_hex(32)>
GEMINI_API_KEY=<your-gemini-api-key>
# Optional: OPENAI_API_KEY=<your-openai-key>
# Windows only (adjust if installed elsewhere):
TESSERACT_CMD=C:\\Program Files\\Tesseract-OCR\\tesseract.exe
FRONTEND_URL=http://localhost:3000
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

Start the API server:
```bash
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

Verify:
- `http://127.0.0.1:8000/health` returns `{"status": "healthy", ...}`
- `http://127.0.0.1:8000/docs` opens interactive Swagger documentation

### 2.2 Configure & Start the Frontend (Next.js 16)

In a second terminal:
```bash
cd frontend-new
npm ci
cp .env.example .env.local
# Confirm NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
npm run dev
```

Verify:
- Open `http://localhost:3000`
- Register an account at `/register`, sign in at `/login`, and explore `/dashboard`

---

## Phase 3: Testing & Quality Verification (Before Every Push)

```bash
# Backend checks (from project root with venv active)
python -m compileall -q backend tests
pytest -v

# Frontend checks
cd frontend-new
npm run lint
npx tsc --noEmit
npm run build
```

All three frontend commands and backend checks run automatically in GitHub Actions (`.github/workflows/ci.yml`) on every push and pull request to `main`.

---

## Phase 4: Local Containerized Testing (Docker Compose)

Test the exact production build locally before deploying to the cloud:

```bash
# Make sure .env exists in the project root
docker compose up --build
```

Verify:
- Backend health check passes: `http://localhost:8000/health`
- Frontend loads: `http://localhost:3000`
- Logs stay clean: `docker compose logs -f`

Stop containers:
```bash
docker compose down
```

---

## Phase 5: Production Deployment (Recommended: Render + Vercel)

### 5.1 Deploy the Backend to Render

1. Push your cleaned code to GitHub (`main` branch).
2. Sign in to [Render](https://render.com) → **New** → **Blueprint** → select your GitHub repo.
3. Render automatically reads [`render.yaml`](./render.yaml) and configures:
   - Docker build from `backend/Dockerfile` (includes Tesseract OCR + Poppler)
   - Persistent 1 GB disk mounted at `/app/data` (keeps SQLite DB safe across deploys)
   - Auto-generated secure `SECRET_KEY`
   - Health check endpoint `/health`
4. Fill in the prompted environment variables:
   - `GEMINI_API_KEY` (and/or `OPENAI_API_KEY`)
   - `FRONTEND_URL`: temporarily set to `https://your-app.vercel.app` (update right after Step 5.2)
   - `CORS_ORIGINS`: same Vercel URL (comma-separated if you add a custom domain)
5. Deploy and copy your live backend URL (e.g. `https://nutrifit-ai-backend.onrender.com`).
6. Verify `https://nutrifit-ai-backend.onrender.com/health`.

> **Scaling Note:** SQLite with a persistent disk is ideal for MVPs and low-to-medium traffic. When scaling to multiple backend instances, migrate `backend/database.py` to PostgreSQL (e.g. Neon / Supabase / Render Postgres) and store uploaded reports in S3 / Cloudflare R2.

### 5.2 Deploy the Frontend to Vercel

1. Sign in to [Vercel](https://vercel.com) → **Add New Project** → import your GitHub repo.
2. Configure the project:
   - **Framework Preset:** Next.js
   - **Root Directory:** `frontend-new`
3. Add the Environment Variable:
   - `NEXT_PUBLIC_API_URL` = `https://nutrifit-ai-backend.onrender.com/api`
4. Click **Deploy**.
5. Copy your live Vercel URL (e.g. `https://nutrifit-ai.vercel.app`).
6. Go back to **Render → Environment** and update:
   - `FRONTEND_URL` = `https://nutrifit-ai.vercel.app`
   - `CORS_ORIGINS` = `https://nutrifit-ai.vercel.app`
   (Render will redeploy automatically with locked-down CORS.)

---

## Phase 6: Alternative Deployment (Single VPS with Docker Compose + HTTPS)

If deploying on a Linux VPS (DigitalOcean / AWS EC2 / Hetzner):

```bash
git clone <your-repo-url>
cd Nutrifit-Ai-AI-Powered-Personal-Diet
cp .env.example .env
# Edit .env with strong SECRET_KEY, AI keys, and your domain URLs:
# FRONTEND_URL=https://yourdomain.com
# CORS_ORIGINS=https://yourdomain.com

NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api docker compose up -d --build
```

Place **Caddy** or **Nginx + Certbot** in front to terminate TLS (HTTPS) and proxy:
- `yourdomain.com` → `localhost:3000`
- `api.yourdomain.com` → `localhost:8000`

---

## Phase 7: Post-Deployment Verification Checklist

- [ ] `GET /health` returns HTTP `200` on backend
- [ ] Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) present on API responses
- [ ] CORS allows your Vercel/custom domain and blocks unknown origins
- [ ] Register → Login → Dashboard flow works end-to-end (JWT saved & attached via `src/lib/api.ts`)
- [ ] Medical report PDF upload + OCR + plan generation works
- [ ] Food tracker logging & AI chatbot respond properly
- [ ] Emergency health card QR link (`/emergency/<id>`) opens on mobile without login
- [ ] GitHub Actions CI passes green on `main`
- [ ] Daily backups enabled for `/app/data` (SQLite DB) and `/app/uploads`
- [ ] API usage caps/budget alerts set on Gemini / OpenAI dashboards
