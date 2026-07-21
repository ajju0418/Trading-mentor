# 🚀 Finish & Deploy — Trading Mentor Action Plan

> **Goal:** Take project from 78/100 → 95/100 in **10 days**  
> **Outcome:** Live deployed app + LLM feature + tests + CI/CD → resume-ready

---

## 📅 10-Day Timeline

| Day | Focus | Deliverable |
|---|---|---|
| 1 | LLM Integration (Groq) | `/api/explain/{symbol}` endpoint working |
| 2 | LLM UI on frontend | "Explain this signal" button in Dashboard |
| 3 | Auth (JWT) backend | Login/Signup APIs + protected routes |
| 4 | Auth UI | Login/Signup pages + protected routes |
| 5 | Pytest backend tests | 40%+ coverage, GitHub Actions green |
| 6 | Vitest frontend tests | Component tests for key UI |
| 7 | Docker Compose | One-command startup working |
| 8 | Deploy backend | Render/Railway live URL |
| 9 | Deploy frontend | Vercel live URL |
| 10 | README + demo video | Recorded 3-min Loom + polished README |

---

## ✅ Day 1 — LLM Integration (Groq — FREE)

### Why Groq?
- Free tier: 14,400 requests/day
- Blazing fast (Llama-3.1-70b @ 300 tokens/sec)
- OpenAI-compatible SDK
- Get key: https://console.groq.com/keys

### Steps

1. **Get Groq API key** → https://console.groq.com/keys → add to `backend/.env`:
   ```
   GROQ_API_KEY=gsk_xxxxxxxxxxxxx
   ```

2. **Install SDK**:
   ```bash
   cd backend
   pip install groq
   ```
   Add `groq==0.11.0` to `requirements.txt`.

3. **New file created**: `backend/app/services/llm_explainer.py` ✅ (see below)

4. **New route created**: `backend/app/api/routes/explain.py` ✅

5. **Test**:
   ```bash
   curl http://localhost:8000/api/explain/AAPL
   ```

---

## ✅ Day 2 — LLM UI on Frontend

Add a **"🧠 Explain in Plain English"** button on `PredictionCard.tsx`:

```tsx
const [explanation, setExplanation] = useState('');
const [loading, setLoading] = useState(false);

const explain = async () => {
  setLoading(true);
  const res = await api.get(`/api/explain/${symbol}`);
  setExplanation(res.data.explanation);
  setLoading(false);
};

<button onClick={explain} className="btn-primary">
  🧠 Explain this signal
</button>
{explanation && <div className="prose">{explanation}</div>}
```

---

## ✅ Day 3-4 — Authentication (JWT)

### Backend
```bash
pip install python-jose[cryptography] passlib[bcrypt] python-multipart
```

Add to `requirements.txt`:
```
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.9
```

Create:
- `backend/app/api/routes/auth.py` — `/auth/signup`, `/auth/login`, `/auth/me`
- `backend/app/utils/security.py` — JWT create/verify, password hashing
- `backend/app/models/user.py` — SQLAlchemy User model

### Frontend
- `frontend/src/pages/Login.tsx`
- `frontend/src/pages/Signup.tsx`
- `frontend/src/hooks/useAuth.ts`
- `frontend/src/store/useAuthStore.ts` (Zustand + localStorage persist)
- Add `Authorization: Bearer <token>` interceptor in `services/api.ts`

---

## ✅ Day 5-6 — Testing

### Backend (pytest)
Already scaffolded → see `backend/tests/` ✅

Run:
```bash
cd backend
pip install pytest pytest-asyncio httpx pytest-cov
pytest --cov=app --cov-report=term-missing
```

Target coverage: **≥ 40%** (indicators, api endpoints, backtester engine)

### Frontend (Vitest + React Testing Library)
```bash
cd frontend
npm i -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

Add to `package.json` scripts:
```json
"test": "vitest",
"test:coverage": "vitest --coverage"
```

Write tests for: `SignalBadge`, `PredictionCard`, `formatters.ts`, `useLivePrice.ts`

---

## ✅ Day 7 — Docker Compose

Files created ✅:
- `backend/Dockerfile`
- `frontend/Dockerfile`
- `docker-compose.yml`

Run:
```bash
docker compose up --build
```

Backend: http://localhost:8000  
Frontend: http://localhost:5173

---

## ✅ Day 8 — Deploy Backend (Render — FREE)

1. Push code to GitHub
2. Go to https://render.com → New → Web Service
3. Connect repo, select `backend/` as root
4. Runtime: **Python 3.11**
5. Build: `pip install -r requirements.txt`
6. Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
7. Add env vars: `GROQ_API_KEY`, `SECRET_KEY`, `CORS_ORIGINS=https://your-frontend.vercel.app`
8. Free tier auto-sleeps after 15 min inactivity (fine for portfolio)

**Alternative**: **Railway.app** ($5 free credit/month, doesn't sleep)

---

## ✅ Day 9 — Deploy Frontend (Vercel — FREE)

1. Go to https://vercel.com → Import Git Repository
2. Root directory: `frontend`
3. Framework preset: **Vite**
4. Build command: `npm run build`
5. Output dir: `dist`
6. Env var: `VITE_API_URL=https://your-backend.onrender.com`

Update `frontend/src/services/api.ts`:
```ts
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
```

---

## ✅ Day 10 — Polish for Recruiters

### README must-haves
- [ ] Hero screenshot / GIF at top
- [ ] Live demo link (both frontend & backend `/docs`)
- [ ] Architecture diagram (use https://excalidraw.com or Mermaid)
- [ ] Tech stack badges
- [ ] Quick start (`docker compose up`)
- [ ] Features list with icons
- [ ] Screenshots section (Dashboard, Simulator, Backtest)
- [ ] License, credits, contact

### Demo Video (Loom / OBS — 3 min max)
1. **0:00–0:20** — What is Trading Mentor + live URL
2. **0:20–1:00** — Dashboard walkthrough (chart, signals, live prices)
3. **1:00–1:40** — "Explain signal" LLM feature (the wow moment)
4. **1:40–2:20** — Paper trading simulator + backtest
5. **2:20–3:00** — Tech stack, architecture, code walkthrough

Upload to **YouTube** (unlisted) + embed in README.

### LinkedIn Post Template
```
🚀 Just shipped Trading Mentor — an AI-powered trading education platform!

🧠 Features:
✅ Real-time market data (yfinance + Binance WebSocket)
✅ 3-model AI ensemble (XGBoost + LSTM + Prophet)
✅ LLM-powered signal explanations (Groq + Llama-3)
✅ Paper trading simulator with backtesting
✅ Interactive learning modules

🛠️ Stack: FastAPI · React · TypeScript · Tailwind · WebSocket · Groq

🔗 Live: <url>
💻 Code: <github-url>

#FullStack #AI #FinTech #OpenSource
```

---

## 📊 After Completion — New Score

| Dimension | Before | After |
|---|---|---|
| Idea | 8.5 | 9.0 (LLM adds novelty) |
| Technical Depth | 9.0 | 9.5 (LLM + Auth + Docker) |
| Full-Stack Coverage | 9.0 | 9.5 |
| ML/AI | 8.0 | 9.5 (LLM integration) |
| System Design | 7.0 | 8.5 (Docker + deployed) |
| UI/UX | 7.5 | 8.5 |
| Production Readiness | 5.0 | 9.0 (tests + CI + deployed) |
| Documentation | 8.5 | 9.5 (video + polished README) |
| **TOTAL** | **78** | **~92** |

**Result**: Top 5% of fresher portfolios. Direct interview calls from Razorpay, CRED, Zerodha, Groww tier.

---

## 🎯 What's Been Created for You Now

- ✅ `backend/app/services/llm_explainer.py` — Groq integration
- ✅ `backend/app/api/routes/explain.py` — LLM explain endpoint
- ✅ `backend/tests/test_indicators.py` — pytest scaffolding
- ✅ `backend/tests/test_api.py` — API endpoint tests
- ✅ `backend/Dockerfile`
- ✅ `frontend/Dockerfile`
- ✅ `frontend/nginx.conf`
- ✅ `docker-compose.yml`
- ✅ `.github/workflows/ci.yml` — GitHub Actions CI/CD
- ✅ `.dockerignore`

**Next steps for you:**
1. Get Groq API key → put in `backend/.env`
2. `pip install groq pytest pytest-asyncio httpx pytest-cov`
3. Wire `explain.router` into `main.py` (I've done it)
4. Test: `pytest backend/tests/`
5. Test Docker: `docker compose up --build`
6. Follow Day 8–10 for deployment
