import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import multer from "multer";
import { getActiveProvider, UPLOADS_DIR, uploadImageToBucket } from "./storage.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../data");
const DATA_FILE = path.join(DATA_DIR, "properties.json");

const app = express();
const PORT = Number(process.env.PORT) || 5003;
const PUBLIC_BACKEND_URL = process.env.PUBLIC_BACKEND_URL || `http://localhost:${PORT}`;

app.use(
  cors({
    origin: (process.env.CLIENT_ORIGIN || "http://localhost:3003").split(",").map((s) => s.trim()),
  })
);
app.use(express.json());
app.use("/uploads", express.static(UPLOADS_DIR));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed."));
    }
    cb(null, true);
  },
});

function createSvgPreview(filename, title, gradientA, gradientB, accentLabel) {
  const fullPath = path.join(UPLOADS_DIR, filename);
  if (fs.existsSync(fullPath)) return;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600" viewBox="0 0 960 600">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${gradientA}"/>
      <stop offset="100%" stop-color="${gradientB}"/>
    </linearGradient>
  </defs>
  <rect width="960" height="600" fill="url(#bg)"/>
  <circle cx="780" cy="120" r="140" fill="#ffffff" fill-opacity="0.08"/>
  <rect x="130" y="210" width="700" height="270" rx="18" fill="#0f172a" fill-opacity="0.55" stroke="#ffffff" stroke-opacity="0.22"/>
  <polygon points="100,225 480,90 860,225" fill="#1e293b" fill-opacity="0.85" stroke="#ffffff" stroke-opacity="0.25"/>
  <rect x="200" y="270" width="140" height="120" rx="10" fill="#38bdf8" fill-opacity="0.35" stroke="#bae6fd" stroke-opacity="0.5"/>
  <rect x="390" y="270" width="180" height="210" rx="10" fill="#f59e0b" fill-opacity="0.25" stroke="#fde68a" stroke-opacity="0.5"/>
  <rect x="620" y="270" width="140" height="120" rx="10" fill="#38bdf8" fill-opacity="0.35" stroke="#bae6fd" stroke-opacity="0.5"/>
  <text x="480" y="530" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="700" fill="#f8fafc">${title}</text>
  <text x="480" y="562" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="16" fill="#cbd5e1">${accentLabel}</text>
</svg>`;
  fs.writeFileSync(fullPath, svg, "utf8");
}

function initStorage() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  createSvgPreview("seed-villa.svg", "Skyline Horizon Villa", "#0f172a", "#1e3a8a", "Bengaluru • Private Infinity Pool");
  createSvgPreview("seed-penthouse.svg", "Marine Drive Penthouse", "#1e1b4b", "#701a75", "Mumbai • Panoramic Sea View");
  createSvgPreview("seed-loft.svg", "Emerald Tech Loft", "#064e3b", "#0f766e", "Hyderabad • Smart Home Ready");

  if (!fs.existsSync(DATA_FILE)) {
    const seed = [
      {
        id: 1,
        title: "Skyline Horizon Villa",
        location: "Whitefield, Bengaluru",
        price: "₹3.45 Cr",
        type: "Villa",
        bedrooms: 4,
        bathrooms: 4,
        areaSqft: 3650,
        description:
          "Contemporary 4BHK independent villa featuring double-height living spaces, landscaped courtyard, solar roofing, and smart home automation.",
        imageUrl: `${PUBLIC_BACKEND_URL}/uploads/seed-villa.svg`,
        storageProvider: "Local Storage Bucket",
        createdAt: "2026-12-08T10:00:00.000Z",
      },
      {
        id: 2,
        title: "Marine Drive Sky Penthouse",
        location: "Worli Sea Face, Mumbai",
        price: "₹6.80 Cr",
        type: "Penthouse",
        bedrooms: 5,
        bathrooms: 5,
        areaSqft: 4400,
        description:
          "Duplex luxury penthouse with wrap-around Arabian Sea deck, private elevator lobby, chef kitchen, and concierge access.",
        imageUrl: `${PUBLIC_BACKEND_URL}/uploads/seed-penthouse.svg`,
        storageProvider: "Local Storage Bucket",
        createdAt: "2026-12-09T09:30:00.000Z",
      },
      {
        id: 3,
        title: "Emerald Terrace Apartment",
        location: "Jubilee Hills, Hyderabad",
        price: "₹1.65 Cr",
        type: "Apartment",
        bedrooms: 3,
        bathrooms: 3,
        areaSqft: 2150,
        description:
          "Sunlit 3BHK corner residence overlooking KBR Park with EV charging bay, co-working lounge, and modular Italian kitchen.",
        imageUrl: `${PUBLIC_BACKEND_URL}/uploads/seed-loft.svg`,
        storageProvider: "Local Storage Bucket",
        createdAt: "2026-12-09T14:20:00.000Z",
      },
    ];
    fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), "utf8");
  }
}

function readProperties() {
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function writeProperties(list) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), "utf8");
}

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "task-3-real-estate-listing",
    activeStorageProvider: getActiveProvider(),
  });
});

app.get("/api/properties", (req, res) => {
  const { type, search } = req.query;
  let list = readProperties();
  if (type && type !== "All") {
    list = list.filter((p) => p.type.toLowerCase() === String(type).toLowerCase());
  }
  if (search && String(search).trim()) {
    const q = String(search).trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }
  res.json({
    properties: list.sort((a, b) => b.id - a.id),
    activeStorageProvider: getActiveProvider(),
  });
});

app.post("/api/properties", upload.single("image"), async (req, res) => {
  try {
    const { title, location, price, type, bedrooms, bathrooms, areaSqft, description } = req.body;
    if (!title?.trim() || !location?.trim() || !price?.trim()) {
      return res.status(400).json({ error: "Title, location, and price are required." });
    }
    if (!req.file) {
      return res.status(400).json({ error: "Property image file is required." });
    }

    const uploaded = await uploadImageToBucket(req.file, PUBLIC_BACKEND_URL);
    const list = readProperties();
    const nextId = list.length > 0 ? Math.max(...list.map((p) => Number(p.id) || 0)) + 1 : 1;

    const property = {
      id: nextId,
      title: title.trim(),
      location: location.trim(),
      price: price.trim(),
      type: (type || "Apartment").trim(),
      bedrooms: Number(bedrooms) || 3,
      bathrooms: Number(bathrooms) || 2,
      areaSqft: Number(areaSqft) || 1800,
      description: (description || "").trim(),
      imageUrl: uploaded.imageUrl,
      storageProvider: uploaded.storageProvider,
      createdAt: new Date().toISOString(),
    };

    list.push(property);
    writeProperties(list);
    return res.status(201).json({ property });
  } catch (err) {
    console.error("Upload property error:", err);
    return res.status(500).json({ error: err.message || "Failed to upload property." });
  }
});

app.delete("/api/properties/:id", (req, res) => {
  const list = readProperties();
  const filtered = list.filter((p) => String(p.id) !== String(req.params.id));
  if (filtered.length === list.length) {
    return res.status(404).json({ error: "Property not found." });
  }
  writeProperties(filtered);
  return res.json({ deleted: true });
});

initStorage();
app.listen(PORT, () => {
  console.log(
    `Task 3 Real Estate API running on http://localhost:${PORT} (Storage: ${getActiveProvider()})`
  );
});
