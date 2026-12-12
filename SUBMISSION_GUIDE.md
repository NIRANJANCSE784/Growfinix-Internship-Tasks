# Growfinix Certificate & LOR Submission Guide

To qualify for both the **Internship Certificate** and the **Letter of Recommendation (LOR)**, follow this checklist:

## 1. Push This Repository to GitHub
Make sure your GitHub repository name contains `"Growfinix"` (already named `Growfinix-Internship-Tasks`) and is **Public**.

```powershell
cd C:\Users\niran\.gemini\antigravity\scratch\Growfinix-Internship-Tasks

# Configure git identity (once, if not already set)
git config user.name "Your Full Name"
git config user.email "your-email@example.com"

# Create a public repo named "Growfinix-Internship-Tasks" on https://github.com/new
# Then link and push:
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/Growfinix-Internship-Tasks.git
git branch -M main
git push -u origin main
```

## 2. Upload All 5 Videos on LinkedIn
For each task (`videos/task1-secure-auth-demo.mp4` through `videos/task5-deployment-demo.mp4`):
1. Open LinkedIn -> **Start a post** -> **Video** -> select the `.mp4` file.
2. Copy the wording and hashtags from `LINKEDIN_POSTS.md`.
3. Paste your public GitHub repository URL into `<PASTE_YOUR_GITHUB_REPO_LINK_HERE>`.
4. Type `@GrowfinixTechnology` and select the company page so it turns into a clickable mention.
5. Ensure visibility is set to **Anyone (Public)** and publish.
6. Copy each LinkedIn post URL (via `...` -> **Copy link to post**).

## 3. Deploy Task 5 Live (Optional if submitting live URL)
Follow `task-5-end-to-end-deployment/README.md` to deploy Task 2 onto **Supabase + Render + Vercel** and copy your live Vercel URL.

## 4. Submit on the Official Growfinix Portal
Open `https://www.growfinix.in/task/submit` and submit:
- Your public GitHub repository URL (`https://github.com/<YOUR_GITHUB_USERNAME>/Growfinix-Internship-Tasks`)
- All 5 public LinkedIn post/video links
- Your live deployment URL (from Task 5)
