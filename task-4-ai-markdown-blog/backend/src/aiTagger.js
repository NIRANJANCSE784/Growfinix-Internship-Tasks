const CANDIDATE_CATEGORIES = [
  "Web Development",
  "Artificial Intelligence",
  "Cloud & DevOps",
  "Database Design",
  "Cybersecurity",
  "UI/UX Design",
  "System Architecture",
];

const TOPIC_KEYWORDS = {
  "Web Development": ["react", "next", "express", "node", "javascript", "typescript", "api", "frontend", "backend", "tailwind", "html", "css", "rest"],
  "Artificial Intelligence": ["ai", "llm", "huggingface", "machine learning", "nlp", "model", "prompt", "neural", "classification", "embedding", "transformer"],
  "Cloud & DevOps": ["vercel", "render", "docker", "aws", "s3", "cloudinary", "deploy", "ci/cd", "kubernetes", "cloud", "heroku", "nginx"],
  "Database Design": ["postgres", "postgresql", "sql", "mongodb", "supabase", "schema", "query", "index", "crud", "database"],
  "Cybersecurity": ["jwt", "auth", "bcrypt", "cookie", "httponly", "xss", "csrf", "cors", "token", "encryption", "password", "security"],
  "UI/UX Design": ["responsive", "layout", "mobile", "design", "tailwind", "accessibility", "card", "table", "dashboard", "animation"],
  "System Architecture": ["microservice", "cache", "redis", "queue", "scale", "latency", "architecture", "pipeline"],
};

const TAG_LEXICON = [
  "React", "Node.js", "Express", "PostgreSQL", "Next.js", "TailwindCSS", "JWT",
  "Security", "AI", "HuggingFace", "NLP", "Docker", "Vercel", "Render",
  "Cloud", "AWS", "Cloudinary", "REST API", "Markdown", "Fullstack",
];

function localNlpClassify(text) {
  const lower = text.toLowerCase();
  const scores = CANDIDATE_CATEGORIES.map((cat) => {
    const keywords = TOPIC_KEYWORDS[cat] || [];
    const hits = keywords.reduce((acc, kw) => acc + (lower.includes(kw) ? 1 : 0), 0);
    return { cat, hits };
  }).sort((a, b) => b.hits - a.hits);

  const primaryCategory = scores[0]?.hits > 0 ? scores[0].cat : "Web Development";

  const matchedTags = TAG_LEXICON.filter((tag) =>
    lower.includes(tag.toLowerCase().replace(".js", "").replace("css", ""))
  );
  const topCategories = scores
    .filter((s) => s.hits > 0)
    .slice(0, 2)
    .map((s) => s.cat);

  const tags = Array.from(new Set([...topCategories, ...matchedTags])).slice(0, 5);
  if (tags.length === 0) tags.push("Fullstack", "Engineering");

  return {
    category: primaryCategory,
    tags,
    aiEngine: "Local NLP Zero-Shot Fallback",
  };
}

/**
 * Intercepts submitted blog text and sends it to HuggingFace Inference API
 * (facebook/bart-large-mnli) to generate relevant category & tags.
 * Falls back gracefully to local NLP keyword scoring if HF_API_TOKEN is missing/offline.
 */
export async function generateAiTags(title, markdownContent) {
  const combinedText = `${title}\n\n${markdownContent}`.slice(0, 2000);
  const hfToken = process.env.HF_API_TOKEN;
  const hfModel = process.env.HF_MODEL || "facebook/bart-large-mnli";

  if (hfToken) {
    try {
      const response = await fetch(`https://api-inference.huggingface.co/models/${hfModel}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${hfToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: combinedText,
          parameters: {
            candidate_labels: CANDIDATE_CATEGORIES,
            multi_label: true,
          },
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data?.labels) && Array.isArray(data?.scores)) {
          const primaryCategory = data.labels[0];
          const highScoringLabels = data.labels
            .filter((_, idx) => data.scores[idx] >= 0.35)
            .slice(0, 3);
          const localExtra = localNlpClassify(combinedText).tags;
          const tags = Array.from(new Set([...highScoringLabels, ...localExtra])).slice(0, 5);
          return {
            category: primaryCategory,
            tags,
            aiEngine: `HuggingFace (${hfModel})`,
          };
        }
      }
    } catch (err) {
      console.warn("HuggingFace API unreachable, using local NLP fallback:", err.message);
    }
  }

  return localNlpClassify(combinedText);
}
