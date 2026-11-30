# SmritiSetu (স্মৃতি সেতু) - PS26003 Platform

> **AI-Based Cognitive Gaming and Memory Assistance Platform for Elderly in the North Eastern Region**  
> *Smart India Hackathon Problem Statement PS26003*

---

## Quick Start (One-Command Setup)

### Option A: Local Development (Fastest, zero-dependency SQLite fallback)

1. **Activate Python Virtual Environment & Run Backend:**
   ```powershell
   # Install dependencies (already completed in .venv)
   .\.venv\Scripts\python -m alembic -c apps/api/alembic.ini upgrade head
   .\.venv\Scripts\python -m apps.api.seed
   .\.venv\Scripts\uvicorn apps.api.main:app --port 8000 --reload
   ```

2. **Run Frontend Web PWA:**
   ```powershell
   cd apps/web
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser (or tablet viewport).

### Option B: Docker Compose (Full Stack with PostgreSQL + pgvector)

```bash
docker compose up --build
```
- Web PWA: `http://localhost:3000`
- API & Swagger Docs: `http://localhost:8000/docs`

---

## Demo Household Credentials

A realistic demo household is pre-seeded:
- **Elder User:** Borun Gogoi (Assam Region, 74 yrs)
  - **Pairing Code:** `7890`
  - Pre-seeded with 14 daily sessions of game trials and culturally grounded memory cards (Ananya, Arunabh, Jorhat Tea Garden, Rongali Bihu).
- **Caregiver User:** Ananya Gogoi (Daughter)
  - **Phone:** `9876543210`
  - **PIN:** `1234`

---

## Key Features Built in Stage 1

1. **Monorepo Architecture:**
   - `/apps/web`: Next.js 14 App Router, TypeScript strict, Tailwind CSS elderly-first tokens, Dexie IndexedDB client, PWA manifest & service worker.
   - `/apps/api`: Python FastAPI, SQLAlchemy 2.0, Alembic migrations, JWT authentication, DPDP 2023 consent, idempotent batch telemetry sync.
   - `/packages/i18n`: Script-native language packs for English, हिन्दी, অসমীয়া, and Mizo ṭawng.
   - `/packages/ml`: Foundation for Stage 3 baseline engine and population priors.
   - `/content`: Culturally grounded North Eastern reminiscence card definitions.
2. **Elderly-First Design System:**
   - Minimum font size: **20px**
   - Minimum touch target: **64px**
   - WCAG AA high-contrast palette
   - Base components: `BigButton`, `IconTile`, `Card`, `ProgressDots`, `WarmFeedback`, `ConsentSheet`, `Disclaimer`.
3. **Non-Diagnostic Ethics:**
   - Prominent disclaimer on every screen: *"Support and monitoring only, not a medical diagnosis."*
4. **Offline-First PWA:**
   - Service worker precaching and runtime fallback.
   - Dexie IndexedDB local database mirroring sessions, game runs, trials, and sync queue.

---

## Running Automated Tests

```powershell
$env:PYTHONPATH="."
.\.venv\Scripts\pytest apps/api
```
All API tests verify health, caregiver login, elder tablet pairing, DPDP consent, memory item retrieval, and 14 days of session telemetry ingestion.
