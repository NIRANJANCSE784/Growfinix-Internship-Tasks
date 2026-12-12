import "dotenv/config";
import express from "express";
import cors from "cors";
import { createEnquiry, deleteEnquiry, initDb, listEnquiries, updateEnquiry } from "./db.js";

const app = express();
const PORT = Number(process.env.PORT) || 5002;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5172";
const ALLOWED_STATUSES = ["New", "Contacted", "Quoted", "Booked", "Cancelled"];

app.use(
  cors({
    origin: CLIENT_ORIGIN.split(",").map((s) => s.trim()),
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  })
);
app.use(express.json());

let dbMode = "initializing";

function validateEnquiry(body) {
  const errors = [];
  if (!body.customerName?.trim()) errors.push("Customer name is required.");
  if (!body.email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
    errors.push("Valid email address is required.");
  }
  if (!body.phone?.trim()) errors.push("Phone number is required.");
  if (!body.destination?.trim()) errors.push("Tour destination is required.");
  if (!body.travelDate) errors.push("Travel date is required.");
  if (body.status && !ALLOWED_STATUSES.includes(body.status)) {
    errors.push(`Status must be one of: ${ALLOWED_STATUSES.join(", ")}`);
  }
  return errors;
}

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "task-2-tour-enquiry-platform", dbMode });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "task-2-tour-enquiry-platform", dbMode });
});

app.get("/api/enquiries", async (req, res) => {
  try {
    const { status, search } = req.query;
    const allItems = await listEnquiries({});
    const filtered = await listEnquiries({ status, search });
    const summary = {
      total: allItems.length,
      newCount: allItems.filter((e) => e.status === "New").length,
      bookedCount: allItems.filter((e) => e.status === "Booked").length,
      totalGuests: allItems.reduce((sum, e) => sum + (Number(e.guests) || 0), 0),
    };
    res.json({ enquiries: filtered, summary });
  } catch (err) {
    console.error("GET /api/enquiries error:", err);
    res.status(500).json({ error: "Failed to fetch enquiries." });
  }
});

app.post("/api/enquiries", async (req, res) => {
  try {
    const errors = validateEnquiry(req.body || {});
    if (errors.length > 0) {
      return res.status(400).json({ error: errors[0], errors });
    }
    const created = await createEnquiry(req.body);
    res.status(201).json({ enquiry: created });
  } catch (err) {
    console.error("POST /api/enquiries error:", err);
    res.status(500).json({ error: "Failed to create enquiry." });
  }
});

app.patch("/api/enquiries/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (req.body?.status && !ALLOWED_STATUSES.includes(req.body.status)) {
      return res.status(400).json({ error: "Invalid status value." });
    }
    const updated = await updateEnquiry(id, req.body || {});
    if (!updated) {
      return res.status(404).json({ error: "Enquiry not found." });
    }
    res.json({ enquiry: updated });
  } catch (err) {
    console.error("PATCH /api/enquiries/:id error:", err);
    res.status(500).json({ error: "Failed to update enquiry." });
  }
});

app.delete("/api/enquiries/:id", async (req, res) => {
  try {
    const deleted = await deleteEnquiry(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Enquiry not found." });
    }
    res.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/enquiries/:id error:", err);
    res.status(500).json({ error: "Failed to delete enquiry." });
  }
});

initDb()
  .then((info) => {
    dbMode = info.mode;
    app.listen(PORT, () => {
      console.log(`Task 2 Tour Enquiry API running on http://localhost:${PORT} (DB: ${dbMode})`);
    });
  })
  .catch((err) => {
    console.error("Failed to initialize Task 2 DB:", err);
    process.exit(1);
  });
