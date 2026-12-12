# LinkedIn Post Wording, Mentions & Hashtags (All 5 Tasks)

Upload each corresponding `.mp4` video from the `videos/` folder directly to your LinkedIn profile as a **public post**, tag **`@GrowfinixTechnology`**, and paste the post wording + hashtags below.

> **Important**: Type `@GrowfinixTechnology` manually in the LinkedIn post editor and select the official **Growfinix Technology** company page from the dropdown so the mention links properly!

---

## Task 1: Secure Authentication System
- **Video File**: `videos/task1-secure-auth-demo.mp4`
- **Post Wording & Tags (Copy-Paste)**:

```text
Excited to share Task 1 of my 1-Month Fullstack Development Internship at @GrowfinixTechnology! 🚀

Project: Secure Authentication System

🔹 What I Built:
A complete end-to-end registration and login flow featuring a modern responsive UI with real-time form & password strength validation, paired with a hardened Node.js/Express REST API.

🔹 Implementation Process:
• Built the frontend using React, Vite, and Tailwind CSS with live validation feedback.
• Implemented password hashing using bcryptjs (10 salt rounds) so raw passwords are never stored.
• Generated HS256 JWT tokens and stored them inside httpOnly, SameSite cookies to protect user sessions against XSS attacks.
• Added a protected /api/auth/me endpoint and an interactive Session Inspector to verify token claims and cookie isolation.

🔹 Final Output:
Users can securely register, log in, inspect verified JWT claims, confirm document.cookie cannot access the httpOnly token, and sign out cleanly.

GitHub Repository: https://github.com/NIRANJANCSE784/Growfinix-Internship-Tasks

@GrowfinixTechnology #Growfinix #GrowfinixTechnology #FullStackDevelopment #WebDevelopment #ReactJS #NodeJS #ExpressJS #TailwindCSS #JWT #CyberSecurity #Internship #100DaysOfCode
```

---

## Task 2: Tour Enquiry Management Platform
- **Video File**: `videos/task2-tour-enquiry-demo.mp4`
- **Post Wording & Tags (Copy-Paste)**:

```text
Completed Task 2 of my Fullstack Development Internship with @GrowfinixTechnology! 🌍✈️

Project: Tour Enquiry Management Platform

🔹 What I Built:
A full-stack travel operations dashboard to capture, track, filter, and manage customer tour enquiries end-to-end.

🔹 Implementation Process:
• Designed a PostgreSQL schema (tour_enquiries) and built a complete REST API (GET, POST, PATCH, DELETE) with Express and pg.
• Added search and status filtering (New, Contacted, Quoted, Booked, Cancelled) alongside live KPI summary metrics.
• Engineered a responsive Tailwind CSS frontend that transitions seamlessly from a structured data table on desktop screens to touch-friendly cards on mobile viewports.

🔹 Final Output:
Travel teams can create, edit, filter, update lead statuses inline, and delete enquiries smoothly across both desktop and mobile devices.

GitHub Repository: https://github.com/NIRANJANCSE784/Growfinix-Internship-Tasks

@GrowfinixTechnology #Growfinix #GrowfinixTechnology #FullStackDevelopment #PostgreSQL #ReactJS #NodeJS #ExpressJS #TailwindCSS #ResponsiveDesign #WebDev #Internship
```

---

## Task 3: Dynamic Real Estate Property Listing
- **Video File**: `videos/task3-real-estate-demo.mp4`
- **Post Wording & Tags (Copy-Paste)**:

```text
Sharing Task 3 of my Fullstack Development Internship at @GrowfinixTechnology! 🏡✨

Project: Dynamic Real Estate Property Listing

🔹 What I Built:
A dynamic real estate portal where admins can upload property details and photos to a storage bucket, and users can browse, search, and filter listings in real time.

🔹 Implementation Process:
• Built the frontend with Next.js (App Router) and Tailwind CSS featuring a dynamic property grid, type filters, search bar, and detail modal.
• Created a Node.js + Express backend using Multer memory storage connected to a cloud storage bucket adapter supporting Cloudinary and AWS S3 (with local bucket fallback for testing).
• Streamed uploaded property images to storage and persisted listing metadata for instant dynamic rendering.

🔹 Final Output:
Admins can publish new properties with photo previews, and visitors can immediately explore listings with pricing, specs, and location details.

GitHub Repository: https://github.com/NIRANJANCSE784/Growfinix-Internship-Tasks

@GrowfinixTechnology #Growfinix #GrowfinixTechnology #NextJS #NodeJS #Cloudinary #AWSS3 #FullStackDevelopment #RealEstateTech #WebDevelopment #Internship
```

---

## Task 4: Markdown Blog with AI Auto-Tagging
- **Video File**: `videos/task4-ai-blog-demo.mp4`
- **Post Wording & Tags (Copy-Paste)**:

```text
Just completed Task 4 of my Fullstack Development Internship with @GrowfinixTechnology! 🤖📝

Project: Markdown Blog CMS with AI Auto-Tagging

🔹 What I Built:
A full-stack Markdown blogging platform where an AI backend automatically analyzes submitted articles and assigns relevant categories and hashtags before saving.

🔹 Implementation Process:
• Built a split-pane Markdown editor with live HTML preview using React, Tailwind CSS, and marked.
• Implemented a Node.js + Express backend interception pipeline that sends submitted article text to the HuggingFace Inference API (facebook/bart-large-mnli zero-shot classification) with an NLP fallback.
• Automatically persisted the AI-generated primary category, tags, and reading time before displaying the post in the feed.

🔹 Final Output:
Authors simply write in Markdown and publish—the backend handles intelligent categorization, tagging, and tag-based filtering automatically.

GitHub Repository: https://github.com/NIRANJANCSE784/Growfinix-Internship-Tasks

@GrowfinixTechnology #Growfinix #GrowfinixTechnology #AI #HuggingFace #Markdown #ReactJS #NodeJS #FullStackDevelopment #ArtificialIntelligence #WebDev #Internship
```

---

## Task 5: End-to-End App Deployment
- **Video File**: `videos/task5-deployment-demo.mp4`
- **Post Wording & Tags (Copy-Paste)**:

```text
Wrapped up all 5 tasks of my 1-Month Fullstack Development Internship at @GrowfinixTechnology! 🚀☁️

Project: End-to-End Production App Deployment

🔹 What I Built & Deployed:
Configured and verified a full production deployment pipeline for the Tour Enquiry Management Platform across Vercel (Frontend), Render/Heroku (Backend), and Supabase PostgreSQL (Database).

🔹 Implementation Process:
• Added vercel.json SPA rewrites, render.yaml Infrastructure-as-Code Blueprint, Dockerfile, and production environment variable templates.
• Configured CORS origin allowlists, SSL-enabled PostgreSQL pooling, and /health readiness checks.
• Built an automated deployment verification script (verify-deployment.mjs) and an interactive Deployment Monitor dashboard to debug CORS, build-time Vite env variables, and database SSL errors.

🔹 Final Output:
A fully verified, production-ready full-stack deployment pipeline ready for live internet traffic!

GitHub Repository: https://github.com/NIRANJANCSE784/Growfinix-Internship-Tasks

@GrowfinixTechnology #Growfinix #GrowfinixTechnology #DevOps #Vercel #Render #Supabase #PostgreSQL #FullStackDevelopment #CloudDeployment #InternshipCompleted
```
