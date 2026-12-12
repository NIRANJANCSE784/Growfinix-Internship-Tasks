# Task 2: Tour Enquiry Management Platform

A responsive full-stack tour operations dashboard built with **React**, **Tailwind CSS**, **Node.js**, **Express**, and **PostgreSQL**.

## Features
- **Full CRUD REST API**: Create, Read, Update, and Delete tour enquiries (`POST`, `GET`, `PATCH`, `DELETE`)
- **Responsive Layout Transition**: Automatically renders a full data table on desktop (`md+`) and transitions smoothly into touch-friendly cards on mobile viewports
- **Search & Status Filtering**: Real-time search by customer/destination/email and status filter pills (`New`, `Contacted`, `Quoted`, `Booked`, `Cancelled`)
- **PostgreSQL Schema + Zero-Config Fallback**: Includes `backend/schema.sql` and automatic table creation + sample seeding when `DATABASE_URL` is configured

## Tech Stack
- **Frontend**: React 18, Vite, Tailwind CSS, Lucide Icons
- **Backend**: Node.js, Express, `pg` (PostgreSQL)

## Setup & Run Locally

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```
Backend runs on `http://localhost:5002`.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5172`.

## Screenshots
- [Desktop Table Dashboard](../screenshots/task2-desktop.png)
- [Mobile Card Layout](../screenshots/task2-mobile.png)
