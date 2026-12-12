import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

let pool = null;

/**
 * Initialize PostgreSQL if DATABASE_URL is configured; otherwise use a zero-config
 * local JSON persistence store so the app runs out-of-the-box during evaluation.
 */
export async function initDb() {
  if (process.env.DATABASE_URL) {
    pool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
    });
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role VARCHAR(40) NOT NULL DEFAULT 'user',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    return { mode: "postgresql" };
  }

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2), "utf8");
  }
  return { mode: "local-json" };
}

function readLocalUsers() {
  try {
    const raw = fs.readFileSync(USERS_FILE, "utf8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeLocalUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
}

export async function findUserByEmail(email) {
  const normalized = email.trim().toLowerCase();
  if (pool) {
    const { rows } = await pool.query(
      "SELECT id, name, email, password_hash AS \"passwordHash\", role, created_at AS \"createdAt\" FROM users WHERE email = $1 LIMIT 1",
      [normalized]
    );
    return rows[0] || null;
  }
  const users = readLocalUsers();
  return users.find((u) => u.email === normalized) || null;
}

export async function findUserById(id) {
  if (pool) {
    const { rows } = await pool.query(
      "SELECT id, name, email, role, created_at AS \"createdAt\" FROM users WHERE id = $1 LIMIT 1",
      [id]
    );
    return rows[0] || null;
  }
  const users = readLocalUsers();
  const found = users.find((u) => String(u.id) === String(id));
  if (!found) return null;
  const { passwordHash: _removed, ...safeUser } = found;
  return safeUser;
}

export async function createUser({ name, email, passwordHash, role = "member" }) {
  const normalized = email.trim().toLowerCase();
  if (pool) {
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at AS "createdAt"`,
      [name.trim(), normalized, passwordHash, role]
    );
    return rows[0];
  }
  const users = readLocalUsers();
  const nextId = users.length > 0 ? Math.max(...users.map((u) => Number(u.id) || 0)) + 1 : 1;
  const user = {
    id: nextId,
    name: name.trim(),
    email: normalized,
    passwordHash,
    role,
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  writeLocalUsers(users);
  const { passwordHash: _removed, ...safeUser } = user;
  return safeUser;
}
