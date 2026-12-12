import React, { useCallback, useEffect, useMemo, useState } from "react";
import { marked } from "marked";
import {
  BookOpen,
  Clock,
  Eye,
  FileEdit,
  PenTool,
  Sparkles,
  Tag,
  Trash2,
  User,
  X,
  CheckCircle2,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "";

const SAMPLE_MARKDOWN = `## Building AI-Ready Fullstack Apps

Modern web applications combine **React** interfaces with **Node.js** APIs and **HuggingFace** zero-shot NLP classification.

### Pipeline Architecture
1. Author writes a rich Markdown draft
2. Express intercepts the submission
3. AI model extracts semantic categories & tags
4. Database persists the post with generated metadata`;

export default function App() {
  const [posts, setPosts] = useState([]);
  const [allTags, setAllTags] = useState([]);
  const [selectedTag, setSelectedTag] = useState("All");
  const [activeTab, setActiveTab] = useState("feed"); // "feed" | "write"
  const [selectedPost, setSelectedPost] = useState(null);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("Niranjan Kumar");
  const [markdownContent, setMarkdownContent] = useState(SAMPLE_MARKDOWN);
  const [editorMode, setEditorMode] = useState("split"); // "write" | "preview" | "split"
  const [publishing, setPublishing] = useState(false);
  const [banner, setBanner] = useState("");
  const [error, setError] = useState("");

  const loadPosts = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (selectedTag !== "All") params.set("tag", selectedTag);
      const res = await fetch(`${API_BASE}/api/posts?${params.toString()}`);
      const data = await res.json();
      setPosts(data.posts || []);
      setAllTags(["All", ...(data.allTags || [])]);
    } catch {
      setError("Could not load blog posts from backend.");
    }
  }, [selectedTag]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const previewHtml = useMemo(() => marked.parse(markdownContent || ""), [markdownContent]);

  async function handlePublish(e) {
    e.preventDefault();
    setError("");
    setBanner("");
    if (!title.trim() || !markdownContent.trim()) {
      setError("Please enter both a post title and Markdown content.");
      return;
    }

    setPublishing(true);
    try {
      const res = await fetch(`${API_BASE}/api/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, author, markdownContent }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to publish post.");
        return;
      }

      setBanner(
        `AI tagged "${data.post.title}" as [${data.post.category}] with tags: ${data.post.tags.join(", ")}`
      );
      setTitle("");
      setActiveTab("feed");
      setSelectedTag("All");
      await loadPosts();
    } catch {
      setError("Network error while publishing post.");
    } finally {
      setPublishing(false);
    }
  }

  async function handleDelete(id) {
    await fetch(`${API_BASE}/api/posts/${id}`, { method: "DELETE" });
    setSelectedPost(null);
    await loadPosts();
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/75 backdrop-blur-md sticky top-0 z-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-fuchsia-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-fuchsia-500/20">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Growfinix AI Blog CMS</h1>
              <p className="text-xs text-slate-400">
                Markdown Editor • Backend HuggingFace Auto-Tagging Pipeline
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-slate-950 p-1 border border-slate-800">
            <button
              onClick={() => setActiveTab("feed")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition ${
                activeTab === "feed"
                  ? "bg-fuchsia-600 text-white"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <BookOpen className="h-4 w-4" />
              Published ({posts.length})
            </button>
            <button
              onClick={() => setActiveTab("write")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition ${
                activeTab === "write"
                  ? "bg-fuchsia-600 text-white"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <PenTool className="h-4 w-4" />
              Write Markdown
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
        {banner && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{banner}</span>
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        {activeTab === "write" ? (
          <form onSubmit={handlePublish} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-300 mb-1">Post Title</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Securing Express APIs with JWT & Docker"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-fuchsia-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Author</label>
                <input
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 bg-slate-900">
                <span className="text-xs font-semibold text-slate-300">
                  Markdown Content (AI auto-generates tags on submit)
                </span>
                <div className="flex gap-1">
                  {[
                    { id: "split", label: "Split" },
                    { id: "write", label: "Edit" },
                    { id: "preview", label: "Preview" },
                  ].map((m) => (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => setEditorMode(m.id)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                        editorMode === m.id ? "bg-fuchsia-600 text-white" : "text-slate-400"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className={`grid ${
                  editorMode === "split" ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
                }`}
              >
                {editorMode !== "preview" && (
                  <textarea
                    rows={12}
                    value={markdownContent}
                    onChange={(e) => setMarkdownContent(e.target.value)}
                    className="w-full bg-slate-950 p-4 font-mono text-sm text-slate-200 focus:outline-none border-b md:border-b-0 md:border-r border-slate-800"
                  />
                )}
                {editorMode !== "write" && (
                  <div
                    className="markdown-body p-5 bg-slate-900/40 overflow-auto max-h-96"
                    dangerouslySetInnerHTML={{ __html: previewHtml }}
                  />
                )}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-400 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" />
                Do not add tags manually — the backend AI pipeline assigns category & tags automatically.
              </p>
              <button
                type="submit"
                disabled={publishing}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/20 hover:from-fuchsia-500 hover:to-indigo-500 disabled:opacity-60"
              >
                <FileEdit className="h-4 w-4" />
                {publishing ? "Analyzing with AI & Saving..." : "Publish & Auto-Tag"}
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Tag Filter Bar */}
            <section className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
              <span className="text-xs font-semibold text-slate-400 mr-1 flex items-center gap-1">
                <Tag className="h-3.5 w-3.5 text-fuchsia-400" /> AI Tags:
              </span>
              {allTags.map((t) => (
                <button
                  key={t}
                  onClick={() => setSelectedTag(t)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    selectedTag === t
                      ? "bg-fuchsia-600 text-white"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {t}
                </button>
              ))}
            </section>

            {/* Posts Grid */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900/75 p-6 flex flex-col justify-between space-y-4 hover:border-fuchsia-500/50 transition"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-fuchsia-500/15 border border-fuchsia-500/30 px-3 py-0.5 text-xs font-semibold text-fuchsia-300">
                        {post.category}
                      </span>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> {post.readingTimeMinutes} min read
                      </span>
                    </div>
                    <h2
                      onClick={() => setSelectedPost(post)}
                      className="text-xl font-bold text-white cursor-pointer hover:text-fuchsia-300 transition"
                    >
                      {post.title}
                    </h2>
                    <p className="text-xs text-slate-400 flex items-center gap-2">
                      <User className="h-3.5 w-3.5" /> {post.author} •{" "}
                      <span className="text-indigo-300">{post.aiEngine}</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(post.tags || []).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-slate-950 border border-slate-800 px-2 py-0.5 text-xs text-cyan-300"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                    <button
                      onClick={() => setSelectedPost(post)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-fuchsia-300 hover:text-fuchsia-200"
                    >
                      <Eye className="h-4 w-4" /> Read Rendered Markdown
                    </button>
                    <button
                      onClick={() => handleDelete(post.id)}
                      className="rounded-lg p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10"
                      aria-label="Delete post"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              ))}
            </section>
          </>
        )}
      </main>

      {selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4 mb-4">
              <div>
                <span className="text-xs font-semibold text-fuchsia-300">
                  {selectedPost.category} • {selectedPost.aiEngine}
                </span>
                <h2 className="text-2xl font-bold text-white mt-1">{selectedPost.title}</h2>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {(selectedPost.tags || []).map((t) => (
                    <span key={t} className="rounded bg-slate-950 px-2 py-0.5 text-xs text-cyan-300">
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
              <button
                onClick={() => setSelectedPost(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div
              className="markdown-body"
              dangerouslySetInnerHTML={{ __html: marked.parse(selectedPost.markdownContent || "") }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
