# Task 1: Secure Authentication System

A full-stack authentication system built for **Growfinix Month 1 Internship** featuring React + Tailwind CSS on the frontend and Node.js + Express + PostgreSQL + JWT + `bcryptjs` on the backend.

## Features
- **Complete Registration & Login Flow** with client-side and server-side validation
- **Password Security**: Hashed using `bcryptjs` (10 salt rounds); password hashes are never returned to the client
- **JWT + `httpOnly` Cookie Storage**: Tokens are signed (`HS256`) and stored in `httpOnly`, `SameSite` cookies to protect against XSS token theft
- **Protected Session Endpoint (`/api/auth/me`)**: Validates JWT from `httpOnly` cookies or `Authorization: Bearer` headers and displays live token claims & `document.cookie` inspection
- **PostgreSQL + Zero-Config Local Fallback**: Automatically creates the `users` table when `DATABASE_URL` is configured, and falls back to local JSON persistence for quick local evaluation

## Tech Stack
- **Frontend**: React 18, Vite, Tailwind CSS, Lucide Icons
- **Backend**: Node.js, Express, `jsonwebtoken`, `bcryptjs`, `cookie-parser`, `pg`

## Setup & Run Locally

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```
Backend runs on `http://localhost:5001`.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5171` (with `/api` proxied to `localhost:5001`).

## API Endpoints
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register user, hash password, issue JWT cookie |
| `POST` | `/api/auth/login` | Verify password, issue JWT cookie |
| `POST` | `/api/auth/logout` | Clear `token` cookie |
| `GET` | `/api/auth/me` | Protected route returning user & JWT claims |
| `GET` | `/api/health` | Service & DB mode health check |

## Screenshots
- [Login View](../screenshots/task1-login.png)
- [Authenticated Session Inspector](../screenshots/task1-dashboard.png)
