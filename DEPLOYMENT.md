# ATHLETIX — Deployment (MVP)

Architecture: **MongoDB Atlas** ← **Backend (Render)** ← **Frontend (Vercel)**.
The browser talks only to the Vercel domain (`/api/...`). Next.js rewrites those calls to the backend,
so the HttpOnly auth cookie is *first-party* and login works across different hosting domains.

## 1. MongoDB Atlas
1. Create a free **M0** cluster → *Database Access*: create a user with a strong password (avoid special characters, or URL-encode them).
2. *Network Access*: add `0.0.0.0/0` (needed for Render's changing IPs; acceptable for a demo — use a strong DB password).
3. *Connect → Drivers*: copy the connection string, put the DB name `athletix` before `?`:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/athletix?retryWrites=true&w=majority`
4. Never commit this string. It goes only into Render's environment variables.

## 2. Backend → Render (Web Service)
- Root directory: `backend` · Build: `npm ci` · Start: `npm start` · Health check path: `/api/v1/health`
- Environment variables:

| Name | Value |
|---|---|
| `NODE_ENV` | `production` |
| `MONGODB_URI` | your Atlas string |
| `JWT_SECRET` | `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `CLIENT_URL` | your Vercel URL, e.g. `https://athletix.vercel.app` (no trailing slash) |
| `TRUST_PROXY_HOPS` | `2` (Vercel rewrite + Render) — makes rate limiting use the real client IP |

- After first deploy open `https://<backend>.onrender.com/api/v1/health` → must return `"database":"connected"`.
- Demo competitions (optional, run once from your machine with the same `MONGODB_URI` in `backend/.env`): `cd backend && npm run seed`
- Free Render instances sleep after inactivity: **open the health URL ~1 minute before the presentation** to wake it.

## 3. Frontend → Vercel
- Root directory: `frontend` · Framework: Next.js (auto)
- Environment variables:

| Name | Value |
|---|---|
| `BACKEND_URL` | `https://<backend>.onrender.com` (no trailing slash) |
| `NEXT_PUBLIC_API_URL` | leave **empty** |

- Deploy, then put the final Vercel URL into Render's `CLIENT_URL` and redeploy the backend.

## 4. GitHub
```bash
cd ATHLETIX                      # project root (contains backend/ and frontend/)
git init
git add .
git status                       # verify: no .env, no node_modules, no .next in the list
git commit -m "ATHLETIX MVP"
git branch -M main
git remote add origin https://github.com/<you>/athletix.git
git push -u origin main
```

## 5. Smoke test (after deploy)
1. `/api/v1/health` on backend → `database: connected`.
2. Register a new athlete → lands on dashboard with **your** name.
3. Log out, log in again; refresh the page → still logged in.
4. Profile → Edit → choose sport → Save → appears in *Explore*.
5. Achievements → add one → shows on Profile and Dashboard.
6. Competitions → open one → Register.
7. Settings → Security → change password → log out → log in with the new password.

## Local development
```bash
cd backend  && cp .env.example .env   # fill MONGODB_URI + JWT_SECRET
npm install && npm run dev            # http://localhost:5000
cd frontend && cp .env.example .env.local
npm install && npm run dev            # http://localhost:3000  (BACKEND_URL defaults to http://localhost:5000)
```
Tests / checks: `cd backend && npm test` · `cd frontend && npm run typecheck && npm run build`
