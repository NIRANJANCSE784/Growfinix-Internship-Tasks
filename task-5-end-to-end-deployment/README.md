# Task 5: End-to-End App Deployment

Production deployment configuration, verification tooling, and troubleshooting guide for deploying **Task 2 (Tour Enquiry Management Platform)** to **Vercel (Frontend)**, **Render / Heroku (Backend)**, and **Supabase PostgreSQL (Database)**.

## Included Deployment Artifacts
- `vercel.json` — Vercel SPA rewrite rules & Vite build config
- `render.yaml` — Render Infrastructure-as-Code Blueprint (`healthCheckPath: /health`)
- `Dockerfile` & `Procfile` — Containerized and Heroku deployment descriptors
- `.env.production.example` — Production environment variables template
- `verify-deployment.mjs` — Automated Node.js verification script checking production bundle, `/health`, CORS headers, and live CRUD API
- `dashboard.html` — Live Deployment Architecture & Endpoint Health Monitor UI

## Step-by-Step Deployment Guide

### 1. Database on Supabase
1. Create a free Supabase project at `https://supabase.com`.
2. Copy the **Transaction Pooler** PostgreSQL connection string (`DATABASE_URL`).
3. The backend automatically executes `backend/schema.sql` on startup and seeds initial tour enquiries.

### 2. Backend on Render (or Heroku)
1. Connect your GitHub repository `Growfinix-Internship-Tasks` to Render.
2. Select **Blueprint** (`task-5-end-to-end-deployment/render.yaml`) or create a Web Service with Root Directory `task-2-tour-enquiry-platform/backend`.
3. Set environment variables:
   - `NODE_ENV=production`
   - `DATABASE_URL=<your-supabase-postgres-url>`
   - `CLIENT_ORIGIN=https://<your-app>.vercel.app`
4. Verify live health at `https://<your-api>.onrender.com/health`.

### 3. Frontend on Vercel
1. Import your GitHub repository on Vercel with Root Directory `task-2-tour-enquiry-platform/frontend`.
2. Set `VITE_API_URL=https://<your-api>.onrender.com`.
3. Deploy — `vercel.json` handles SPA routing automatically.

## Troubleshooting Common Deployment Errors
| Error | Root Cause | Fix Applied |
| --- | --- | --- |
| CORS blocked in browser | Trailing slash or mismatched `CLIENT_ORIGIN` | Configured comma-separated origin list in `server.js` |
| Postgres SSL handshake failure | Managed DB requires SSL in production | Enabled `ssl: { rejectUnauthorized: false }` when `NODE_ENV=production` |
| `VITE_API_URL` undefined | Vite injects `VITE_*` at build time, not runtime | Documented rebuild requirement on Vercel after env changes |
| 404 on deep link refresh | Static host lacks SPA fallback | Added `vercel.json` rewrite to `/index.html` |

## Run Local Production Verification
```bash
# 1. Build Task 2 frontend
cd ../task-2-tour-enquiry-platform/frontend && npm run build

# 2. Start Task 2 backend
cd ../backend && npm start

# 3. Run automated verification
cd ../../task-5-end-to-end-deployment
node verify-deployment.mjs http://localhost:5002
```
