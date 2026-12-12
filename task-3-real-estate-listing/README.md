# Task 3: Dynamic Real Estate Property Listing

A dynamic property listing portal built with **Next.js (App Router)**, **Tailwind CSS**, **Node.js**, **Express**, **Multer**, and **Cloudinary / AWS S3** image bucket integration.

## Features
- **Admin Upload Portal**: Upload property metadata and an image file via `multipart/form-data`
- **Cloud Storage Bucket Adapter (`backend/src/storage.js`)**:
  - Uses **Cloudinary** when `CLOUDINARY_*` env vars are provided
  - Uses **AWS S3** (`@aws-sdk/client-s3`) when `AWS_S3_BUCKET` & keys are provided
  - Falls back to a local `/uploads` storage bucket automatically for zero-config local evaluation
- **Dynamic Property Catalog**: Search by location/title, filter by property type (`Villa`, `Penthouse`, `Apartment`, `Studio`), and inspect full details in a modal

## Setup & Run Locally

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```
Backend runs on `http://localhost:5003`.

### 2. Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:3003`.

## Screenshots
- [Property Listings Gallery](../screenshots/task3-listings.png)
- [Admin Upload Portal](../screenshots/task3-admin-upload.png)
