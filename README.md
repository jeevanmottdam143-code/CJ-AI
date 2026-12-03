# CJ AI - All-in-One Smart Life Assistant

A full-stack AI web app (and Android app via Capacitor) with six modules:

| Module | What it does |
|---|---|
| AI Assistant | Chat with memory, summarize, translate, write, document Q&A |
| Student | Notes, study planner, AI quiz generator, progress charts |
| Career | Resume builder (print to PDF), remote job search, interview prep, skill advice |
| Money | Income and expense tracking, monthly budget, charts, AI spending insights |
| Information Centre | Weather + map, country info, book search, Wikipedia, tech news |
| Developer Hub | GitHub profile and repos, project tracker, coding help |

## Architecture

```
React (Vite + Tailwind)  --HTTPS + Socket.IO-->  Node/Express API  --->  MongoDB
                                                      |
                                                      +--->  FastAPI AI service  --->  Ollama (local LLM)
                                                      +--->  Free public APIs (Open-Meteo, REST Countries, Open Library,
                                                             Wikipedia, GitHub, Hacker News, Remotive)
```

- The browser only talks to the Node API. The AI service is never exposed publicly.
- If Ollama or an external API is down, the app shows a friendly message instead of crashing.

```
CJ-AI/
├── client/       React + Vite + Tailwind + Chart.js + React Router
├── server/       Express, Mongoose, JWT, bcryptjs, Socket.IO
│   └── src/ config, models, routes, middleware, services, sockets
└── ai-service/   FastAPI + Ollama client
    └── app/ routers, services, schemas, core
```

## Run it on your computer (Windows PowerShell)

You need: Node.js 18+, Python 3.10+, Git, and MongoDB (local) **or** a free MongoDB Atlas cluster.
AI features also need [Ollama](https://ollama.com). Everything else works without it.

### 1. Backend (Node)
```powershell
cd server
copy .env.example .env
# open .env and set MONGODB_URI and a long random JWT_SECRET
npm install
npm run dev
```
Check: http://localhost:5000/api/health should show `{"success":true,...}`

### 2. Frontend (React)
```powershell
cd client
copy .env.example .env
npm install
npm run dev
```
Open http://localhost:5173, create an account, and explore.

### 3. AI service (optional, needed for AI features)
```powershell
ollama pull llama3.2
cd ai-service
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```
Check: http://localhost:8000/health should show `"ollama":"online"`.
If PowerShell blocks the activate script, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once.

## Push to GitHub
1. On github.com click **New repository**, name it `CJ-AI`, leave it empty (no README), and create it.
2. In PowerShell, inside the `CJ-AI` folder:
```powershell
git init
git add .
git commit -m "Initial commit: CJ AI"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/CJ-AI.git
git push -u origin main
```
`.env` files are git-ignored, so your secrets are never uploaded. Only `.env.example` is committed.

## Get a live link (all free tiers)

**1. Database - MongoDB Atlas**
Create a free M0 cluster, add a database user, and under *Network Access* allow `0.0.0.0/0`. Copy the connection string (it looks like `mongodb+srv://user:pass@cluster.mongodb.net/cj-ai`).

**2. Backend - Render**
New > Web Service > connect your GitHub repo.
- Root Directory: `server`
- Build Command: `npm install`
- Start Command: `npm start`
- Environment variables: `MONGODB_URI`, `JWT_SECRET` (long random text), `CLIENT_URL` (set after step 3)
- Your API link will be like `https://cj-ai-api.onrender.com` (free services sleep after inactivity, so the first request can take ~50 seconds).

**3. Frontend - Vercel**
New Project > import the repo.
- Root Directory: `client`
- Framework: Vite
- Environment variable: `VITE_API_URL` = `https://cj-ai-api.onrender.com/api`
- Deploy. Your live link will be like `https://cj-ai.vercel.app`.

**4. Finish** - go back to Render and set `CLIENT_URL` to your Vercel link (no trailing slash), then redeploy the backend.

**About AI on the live site:** Ollama runs models on your own computer, so it cannot run on free hosting. On the live link everything works except the AI features, which show "AI service is offline". To demo AI, run all three services locally. Developers who want hosted AI can point `AI_SERVICE_URL` at a machine that runs Ollama.

## Android app (Capacitor)
Build against your **deployed** backend, because a phone cannot reach `localhost`.
```powershell
cd client
npm install @capacitor/core @capacitor/cli @capacitor/android
# set VITE_API_URL in client/.env to your Render URL, then:
npm run build
npx cap add android
npx cap sync
npx cap open android      # opens Android Studio, then Build > Build APK
```
Add `https://localhost` to `CLIENT_URL` on Render (comma separated) so the app is allowed by CORS.

## Security notes
- Passwords hashed with bcrypt (bcryptjs, same algorithm, no native build needed on Windows), JWT sessions, rate limiting, Helmet headers.
- Every database query is filtered by the logged-in user's id.
- No keys or passwords are hardcoded. All config comes from environment variables.
- Only free APIs are used, with caching to respect rate limits.

## Free services used
Open-Meteo, REST Countries, OpenStreetMap, Wikipedia, Open Library, GitHub REST API, Hacker News API, Remotive, Ollama (Llama 3.2 by default, check the model's license before commercial use).
