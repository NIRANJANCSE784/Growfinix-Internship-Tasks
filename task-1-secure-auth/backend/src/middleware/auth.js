import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "growfinix_dev_secret_key_change_me";

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: String(user.id),
      email: user.email,
      name: user.name,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

export function getCookieOptions() {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  };
}

/**
 * Validate JWT from httpOnly cookie first, or fall back to Authorization Bearer header.
 */
export function requireAuth(req, res, next) {
  const cookieToken = req.cookies?.token;
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;

  const token = cookieToken || bearerToken;
  if (!token) {
    return res.status(401).json({
      error: "Authentication required. No valid JWT cookie or Bearer token provided.",
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.auth = decoded;
    req.tokenSource = cookieToken ? "httpOnly-cookie" : "bearer-header";
    next();
  } catch {
    return res.status(401).json({
      error: "Invalid or expired session token. Please sign in again.",
    });
  }
}
