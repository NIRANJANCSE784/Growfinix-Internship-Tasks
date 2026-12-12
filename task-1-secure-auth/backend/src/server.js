import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import bcrypt from "bcryptjs";
import { createUser, findUserByEmail, findUserById, initDb } from "./db.js";
import { getCookieOptions, requireAuth, signAuthToken } from "./middleware/auth.js";

const app = express();
const PORT = Number(process.env.PORT) || 5001;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5171";

app.use(
  cors({
    origin: CLIENT_ORIGIN.split(",").map((s) => s.trim()),
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

let dbMode = "initializing";

function validateRegistration({ name, email, password }) {
  const errors = {};
  if (!name || name.trim().length < 2) {
    errors.name = "Full name must be at least 2 characters.";
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (!password || password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  } else if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
    errors.password = "Password must include uppercase, lowercase, and a number.";
  }
  return errors;
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "task-1-secure-auth", dbMode });
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    const errors = validateRegistration({ name, email, password });
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ error: "Validation failed", fieldErrors: errors });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({
        error: "An account with this email already exists.",
        fieldErrors: { email: "Email is already registered." },
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await createUser({ name, email, passwordHash });
    const token = signAuthToken(user);

    res.cookie("token", token, getCookieOptions());
    return res.status(201).json({
      message: "Account created successfully",
      user,
      security: {
        cookieHttpOnly: true,
        sameSite: getCookieOptions().sameSite,
        passwordHashing: "bcrypt (10 rounds)",
      },
    });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ error: "Internal server error during registration." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const userRecord = await findUserByEmail(email);
    if (!userRecord) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, userRecord.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const { passwordHash: _removed, ...safeUser } = userRecord;
    const token = signAuthToken(safeUser);

    res.cookie("token", token, getCookieOptions());
    return res.json({
      message: "Signed in successfully",
      user: safeUser,
      security: {
        cookieHttpOnly: true,
        sameSite: getCookieOptions().sameSite,
        tokenType: "JWT (HS256)",
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Internal server error during sign in." });
  }
});

app.post("/api/auth/logout", (_req, res) => {
  res.clearCookie("token", { path: "/" });
  return res.json({ message: "Signed out and httpOnly cookie cleared." });
});

app.get("/api/auth/me", requireAuth, async (req, res) => {
  try {
    const user = await findUserById(req.auth.sub);
    if (!user) {
      return res.status(404).json({ error: "User no longer exists." });
    }
    return res.json({
      user,
      session: {
        tokenSource: req.tokenSource,
        subject: req.auth.sub,
        issuedAt: new Date(req.auth.iat * 1000).toISOString(),
        expiresAt: new Date(req.auth.exp * 1000).toISOString(),
      },
    });
  } catch (err) {
    console.error("Session error:", err);
    return res.status(500).json({ error: "Failed to verify session." });
  }
});

initDb()
  .then((info) => {
    dbMode = info.mode;
    app.listen(PORT, () => {
      console.log(`Task 1 Auth API running on http://localhost:${PORT} (DB: ${dbMode})`);
    });
  })
  .catch((err) => {
    console.error("Failed to initialize database:", err);
    process.exit(1);
  });
