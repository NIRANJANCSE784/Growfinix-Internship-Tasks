import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import { generateAiTags } from "./aiTagger.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../data");
const POSTS_FILE = path.join(DATA_DIR, "posts.json");

const app = express();
const PORT = Number(process.env.PORT) || 5004;

app.use(
  cors({
    origin: (process.env.CLIENT_ORIGIN || "http://localhost:5174").split(",").map((s) => s.trim()),
  })
);
app.use(express.json());

const SEED_POSTS = [
  {
    id: 1,
    title: "Why httpOnly Cookies Beat localStorage for JWT Sessions",
    author: "Growfinix Engineering",
    markdownContent: `## Securing Modern React + Express Apps\n\nStoring JSON Web Tokens in \`localStorage\` exposes sessions to **Cross-Site Scripting (XSS)**. By issuing JWTs inside an \`httpOnly\`, \`SameSite\` cookie from Express, browser JavaScript can never read the token.\n\n### Key Takeaways\n- Hash passwords with **bcrypt** before persistence\n- Enable \`credentials: true\` in CORS\n- Validate token signatures on every protected API route`,
    category: "Cybersecurity",
    tags: ["Cybersecurity", "JWT", "Security", "React", "Express"],
    aiEngine: "Local NLP Zero-Shot Fallback",
    readingTimeMinutes: 2,
    createdAt: "2026-12-08T11:30:00.000Z",
  },
  {
    id: 2,
    title: "Zero-Downtime Full-Stack Deployments with Vercel & Render",
    author: "Growfinix Engineering",
    markdownContent: `## From Localhost to Live Production\n\nShipping a full-stack application requires aligning **CORS origins**, environment variables, and managed PostgreSQL SSL settings.\n\n1. Deploy the React/Next.js frontend to **Vercel**\n2. Host the Express API on **Render** with \`/health\` checks\n3. Connect **Supabase** PostgreSQL via \`DATABASE_URL\``,
    category: "Cloud & DevOps",
    tags: ["Cloud & DevOps", "Vercel", "Render", "PostgreSQL", "Express"],
    aiEngine: "Local NLP Zero-Shot Fallback",
    readingTimeMinutes: 2,
    createdAt: "2026-12-09T10:15:00.000Z",
  },
];

function initData() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(POSTS_FILE)) {
    fs.writeFileSync(POSTS_FILE, JSON.stringify(SEED_POSTS, null, 2), "utf8");
  }
}

function readPosts() {
  return JSON.parse(fs.readFileSync(POSTS_FILE, "utf8"));
}

function writePosts(posts) {
  fs.writeFileSync(POSTS_FILE, JSON.stringify(posts, null, 2), "utf8");
}

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "task-4-ai-markdown-blog",
    hfConfigured: Boolean(process.env.HF_API_TOKEN),
  });
});

app.get("/api/posts", (req, res) => {
  const { tag, search } = req.query;
  let posts = readPosts();
  const allTags = Array.from(new Set(posts.flatMap((p) => p.tags || [])));

  if (tag && tag !== "All") {
    posts = posts.filter((p) => (p.tags || []).includes(tag));
  }
  if (search && String(search).trim()) {
    const q = String(search).trim().toLowerCase();
    posts = posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.markdownContent.toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q))
    );
  }

  res.json({
    posts: posts.sort((a, b) => b.id - a.id),
    allTags,
  });
});

app.post("/api/posts", async (req, res) => {
  try {
    const { title, author, markdownContent } = req.body || {};
    if (!title?.trim() || !markdownContent?.trim()) {
      return res.status(400).json({ error: "Post title and markdown content are required." });
    }

    // Intercept submitted post and auto-generate category + tags via AI API
    const aiResult = await generateAiTags(title, markdownContent);
    const wordCount = markdownContent.trim().split(/\s+/).length;
    const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 180));

    const posts = readPosts();
    const nextId = posts.length > 0 ? Math.max(...posts.map((p) => Number(p.id) || 0)) + 1 : 1;

    const savedPost = {
      id: nextId,
      title: title.trim(),
      author: (author || "Niranjan Kumar").trim(),
      markdownContent: markdownContent.trim(),
      category: aiResult.category,
      tags: aiResult.tags,
      aiEngine: aiResult.aiEngine,
      readingTimeMinutes,
      createdAt: new Date().toISOString(),
    };

    posts.push(savedPost);
    writePosts(posts);
    return res.status(201).json({ post: savedPost });
  } catch (err) {
    console.error("POST /api/posts error:", err);
    return res.status(500).json({ error: "Failed to publish and tag blog post." });
  }
});

app.delete("/api/posts/:id", (req, res) => {
  const posts = readPosts();
  const filtered = posts.filter((p) => String(p.id) !== String(req.params.id));
  if (filtered.length === posts.length) {
    return res.status(404).json({ error: "Post not found." });
  }
  writePosts(filtered);
  return res.json({ deleted: true });
});

initData();
app.listen(PORT, () => {
  console.log(`Task 4 AI Markdown Blog API running on http://localhost:${PORT}`);
});
