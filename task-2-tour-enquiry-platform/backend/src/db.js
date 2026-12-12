import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../data");
const DATA_FILE = path.join(DATA_DIR, "enquiries.json");

const SEED_ENQUIRIES = [
  {
    id: 1,
    customerName: "Aarav Sharma",
    email: "aarav.sharma@example.com",
    phone: "+91 98201 44120",
    destination: "Kerala Backwaters & Munnar",
    travelDate: "2026-12-22",
    guests: 4,
    budget: "₹85,000",
    status: "New",
    notes: "Looking for 5N/6D family package with houseboat stay in Alleppey.",
    createdAt: "2026-12-08T09:15:00.000Z",
    updatedAt: "2026-12-08T09:15:00.000Z",
  },
  {
    id: 2,
    customerName: "Priya Nair",
    email: "priya.nair@example.com",
    phone: "+91 98450 22911",
    destination: "Jaipur - Udaipur Royal Circuit",
    travelDate: "2027-01-10",
    guests: 2,
    budget: "₹60,000",
    status: "Quoted",
    notes: "Prefers heritage boutique hotels and private cab transfers.",
    createdAt: "2026-12-07T14:30:00.000Z",
    updatedAt: "2026-12-09T11:10:00.000Z",
  },
  {
    id: 3,
    customerName: "Rohan Verma",
    email: "rohan.v@example.com",
    phone: "+91 99102 77834",
    destination: "Manali & Kasol Winter Trek",
    travelDate: "2026-12-28",
    guests: 6,
    budget: "₹1,10,000",
    status: "Booked",
    notes: "Group adventure trip; confirmed Volvo + chalet booking.",
    createdAt: "2026-12-05T16:45:00.000Z",
    updatedAt: "2026-12-09T17:00:00.000Z",
  },
  {
    id: 4,
    customerName: "Sneha Patel",
    email: "sneha.patel@example.com",
    phone: "+91 97250 88319",
    destination: "Andaman Island Hopping",
    travelDate: "2027-02-04",
    guests: 2,
    budget: "₹95,000",
    status: "Contacted",
    notes: "Honeymoon package with Havelock scuba session.",
    createdAt: "2026-12-09T08:00:00.000Z",
    updatedAt: "2026-12-09T10:20:00.000Z",
  },
];

let pool = null;

function mapRow(row) {
  return {
    id: row.id,
    customerName: row.customer_name,
    email: row.email,
    phone: row.phone,
    destination: row.destination,
    travelDate:
      row.travel_date instanceof Date
        ? row.travel_date.toISOString().slice(0, 10)
        : String(row.travel_date).slice(0, 10),
    guests: Number(row.guests),
    budget: row.budget,
    status: row.status,
    notes: row.notes || "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function initDb() {
  if (process.env.DATABASE_URL) {
    pool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
    });
    const schemaSql = fs.readFileSync(path.resolve(__dirname, "../schema.sql"), "utf8");
    await pool.query(schemaSql);

    const { rows } = await pool.query("SELECT COUNT(*)::int AS count FROM tour_enquiries");
    if (rows[0].count === 0) {
      for (const item of SEED_ENQUIRIES) {
        await pool.query(
          `INSERT INTO tour_enquiries
            (customer_name, email, phone, destination, travel_date, guests, budget, status, notes)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [
            item.customerName,
            item.email,
            item.phone,
            item.destination,
            item.travelDate,
            item.guests,
            item.budget,
            item.status,
            item.notes,
          ]
        );
      }
    }
    return { mode: "postgresql" };
  }

  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(SEED_ENQUIRIES, null, 2), "utf8");
  }
  return { mode: "local-json" };
}

function readLocal() {
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function writeLocal(items) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), "utf8");
}

export async function listEnquiries({ status, search }) {
  if (pool) {
    const clauses = [];
    const params = [];
    if (status && status !== "All") {
      params.push(status);
      clauses.push(`status = $${params.length}`);
    }
    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      clauses.push(
        `(customer_name ILIKE $${params.length} OR destination ILIKE $${params.length} OR email ILIKE $${params.length})`
      );
    }
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const { rows } = await pool.query(
      `SELECT * FROM tour_enquiries ${where} ORDER BY id DESC`,
      params
    );
    return rows.map(mapRow);
  }

  let items = readLocal();
  if (status && status !== "All") {
    items = items.filter((item) => item.status === status);
  }
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    items = items.filter(
      (item) =>
        item.customerName.toLowerCase().includes(q) ||
        item.destination.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q)
    );
  }
  return items.sort((a, b) => b.id - a.id);
}

export async function createEnquiry(data) {
  if (pool) {
    const { rows } = await pool.query(
      `INSERT INTO tour_enquiries
        (customer_name, email, phone, destination, travel_date, guests, budget, status, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        data.customerName.trim(),
        data.email.trim(),
        data.phone.trim(),
        data.destination.trim(),
        data.travelDate,
        Number(data.guests) || 1,
        (data.budget || "Flexible").trim(),
        data.status || "New",
        (data.notes || "").trim(),
      ]
    );
    return mapRow(rows[0]);
  }

  const items = readLocal();
  const nextId = items.length > 0 ? Math.max(...items.map((i) => Number(i.id) || 0)) + 1 : 1;
  const now = new Date().toISOString();
  const created = {
    id: nextId,
    customerName: data.customerName.trim(),
    email: data.email.trim(),
    phone: data.phone.trim(),
    destination: data.destination.trim(),
    travelDate: data.travelDate,
    guests: Number(data.guests) || 1,
    budget: (data.budget || "Flexible").trim(),
    status: data.status || "New",
    notes: (data.notes || "").trim(),
    createdAt: now,
    updatedAt: now,
  };
  items.push(created);
  writeLocal(items);
  return created;
}

export async function updateEnquiry(id, updates) {
  if (pool) {
    const existingRes = await pool.query("SELECT * FROM tour_enquiries WHERE id = $1", [id]);
    if (existingRes.rows.length === 0) return null;
    const cur = mapRow(existingRes.rows[0]);
    const merged = {
      customerName: updates.customerName ?? cur.customerName,
      email: updates.email ?? cur.email,
      phone: updates.phone ?? cur.phone,
      destination: updates.destination ?? cur.destination,
      travelDate: updates.travelDate ?? cur.travelDate,
      guests: updates.guests !== undefined ? Number(updates.guests) : cur.guests,
      budget: updates.budget ?? cur.budget,
      status: updates.status ?? cur.status,
      notes: updates.notes ?? cur.notes,
    };
    const { rows } = await pool.query(
      `UPDATE tour_enquiries
       SET customer_name=$1, email=$2, phone=$3, destination=$4, travel_date=$5,
           guests=$6, budget=$7, status=$8, notes=$9, updated_at=NOW()
       WHERE id=$10
       RETURNING *`,
      [
        merged.customerName,
        merged.email,
        merged.phone,
        merged.destination,
        merged.travelDate,
        merged.guests,
        merged.budget,
        merged.status,
        merged.notes,
        id,
      ]
    );
    return mapRow(rows[0]);
  }

  const items = readLocal();
  const idx = items.findIndex((i) => String(i.id) === String(id));
  if (idx === -1) return null;
  items[idx] = {
    ...items[idx],
    ...updates,
    guests: updates.guests !== undefined ? Number(updates.guests) : items[idx].guests,
    updatedAt: new Date().toISOString(),
  };
  writeLocal(items);
  return items[idx];
}

export async function deleteEnquiry(id) {
  if (pool) {
    const { rowCount } = await pool.query("DELETE FROM tour_enquiries WHERE id = $1", [id]);
    return rowCount > 0;
  }

  const items = readLocal();
  const filtered = items.filter((i) => String(i.id) !== String(id));
  if (filtered.length === items.length) return false;
  writeLocal(filtered);
  return true;
}
