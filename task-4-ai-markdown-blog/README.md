# Task 4: Markdown Blog with AI Auto-Tagging

A full-stack Markdown blog CMS where the Node.js/Express backend intercepts submitted posts, calls a Free AI API (HuggingFace `facebook/bart-large-mnli` zero-shot classifier with deterministic NLP fallback), and persists the generated category + tags before rendering.

## Features
- **Split-Pane Markdown Editor & Live HTML Preview** powered by `marked`
- **Backend AI Interception Pipeline (`src/aiTagger.js`)**: Automatically classifies each blog post into categories & tags on submission
- **Tag-Based Filtering & Post Reader Modal**

## Setup & Run Locally

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```
Backend runs on `http://localhost:5004`.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5174`.

## Screenshots
- [Published AI-Tagged Blog Feed](../screenshots/task4-feed.png)
- [Markdown Editor & Live Preview](../screenshots/task4-editor.png)
