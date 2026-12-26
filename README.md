# NutriFit AI

AI-powered personal diet, fitness, and medical report analysis platform built with **FastAPI**, **SQLite**, **Next.js 16 (React 19 + Tailwind v4 + Three.js)**, **Tesseract OCR**, **FAISS RAG**, and **Gemini / OpenAI**.

> **Medical Disclaimer:** NutriFit AI is an educational/prototype application and is **not** intended for clinical diagnosis, treatment, or medical advice. Always consult a qualified healthcare professional.

## Key Features

- **Medical Report OCR & Risk Analysis** — Upload PDF/image lab reports, extract health metrics via Tesseract OCR / `pdfplumber`, flag abnormal values, and compute risk scores.
- **Personalized 7-Day Diet & Workout Plans** — Generated from extracted health metrics, user goals, and activity level.
- **RAG Health Assistant Chatbot** — Grounded in a FAISS vector index (`data/faiss_index`) with safety filters and voice capture support.
- **Food Recognition & Calorie Tracking** — Search foods or log meals with daily macro breakdowns.
- **Emergency Health Card & QR Code** — Public mobile-first emergency page (`/emergency/[id]`) with blood group, allergies, medications, and emergency contacts.
- **Disease Outbreak Map** — Interactive Leaflet map with simulated outbreak reporting and alerts.
- **Gamification & Admin Dashboard** — XP/streaks/leaderboard, health calculators, PDF health summary export, and system analytics.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend (`frontend-new/`)** | Next.js 16, React 19, TypeScript, Tailwind CSS v4, Framer Motion, Three.js (`@react-three/fiber`), Recharts, Leaflet, PWA (`next-pwa`) |
| **Backend (`backend/`)** | FastAPI, Pydantic v2, JWT Auth (`python-jose` + `bcrypt`), SQLite (`sqlite3` adapter in `backend/database.py`), ReportLab / fpdf2 |
| **AI / OCR / ML** | Google Gemini (`google-genai`), OpenAI, Tesseract OCR, `pdfplumber`, FAISS, Sentence Transformers, TensorFlow / MobileNetV2 |
| **DevOps** | Docker, Docker Compose, GitHub Actions CI, Render (`render.yaml`), Vercel |

## Project Structure

```text
Nutrifit-Ai-AI-Powered-Personal-Diet/
├── backend/
│   ├── main.py                # FastAPI app, lifespan, CORS, security headers, routers
│   ├── config.py              # Pydantic settings (reads .env)
│   ├── database.py            # SQLite persistence layer
│   ├── auth.py                # JWT & password hashing helpers
│   ├── schemas.py             # Request/response models
│   ├── Dockerfile             # Production backend container (with Tesseract + Poppler)
│   ├── routers/               # auth, health, food, admin, calculators, gamification, pdf_export, outbreak, health_card
│   ├── ml/                    # plan_generator, rag_chatbot, report_analyzer, outbreak_detector, food_recognition
│   ├── ocr/                   # medical_ocr
│   └── utils/                 # health_analyzer, pdf_generator
├── frontend-new/
│   ├── src/
│   │   ├── app/               # Landing, (auth), (dashboard), emergency/[id]
│   │   ├── components/        # UI primitives, landing, layout, 3D (Three.js), dashboard
│   │   └── lib/
│   │       ├── api.ts         # Centralized API base URL, Axios instance & error helper
│   │       └── utils.ts       # Tailwind class merging helper
│   ├── Dockerfile             # Multi-stage standalone Next.js container
│   └── .env.example
├── data/                      # FAISS index & nutrition dataset (SQLite DB is gitignored)
├── tests/                     # pytest test suite
├── uploads/                   # Uploaded reports/images (gitignored)
├── .github/workflows/ci.yml   # GitHub Actions CI (lint, typecheck, build, syntax/unit tests)
├── docker-compose.yml         # Full-stack local container orchestration
├── render.yaml                # Render Blueprint for backend deployment
├── .env.example               # Backend environment template
├── DEPLOYMENT.md              # Step-by-step Development → Deployment guide
└── requirements.txt
```

## Quick Start (Local Development)

### 1. Backend

```bash
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env and set SECRET_KEY + GEMINI_API_KEY (or OPENAI_API_KEY) + TESSERACT_CMD

uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

- API: `http://127.0.0.1:8000`
- Swagger UI: `http://127.0.0.1:8000/docs`
- Health Check: `http://127.0.0.1:8000/health`

### 2. Frontend

```bash
cd frontend-new
npm ci
cp .env.example .env.local
npm run dev
```

- App: `http://localhost:3000`

### 3. Docker Compose (One-Command Full Stack)

```bash
cp .env.example .env
docker compose up --build
```

## Quality Checks

```bash
# Frontend
cd frontend-new
npm run lint
npx tsc --noEmit
npm run build

# Backend
python -m compileall -q backend tests
pytest
```

## Deployment

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for the full step-by-step **Development → Testing → Security → Containerization → CI/CD → Production Deployment** guide (covering **Vercel + Render** and **Docker Compose / VPS**).
