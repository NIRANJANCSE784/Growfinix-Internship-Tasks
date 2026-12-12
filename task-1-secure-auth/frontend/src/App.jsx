import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Cookie,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  User,
  AlertCircle,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "";

function PasswordRule({ met, label }) {
  return (
    <div className={`flex items-center gap-2 text-xs ${met ? "text-emerald-400" : "text-slate-400"}`}>
      <CheckCircle2 className={`h-3.5 w-3.5 ${met ? "opacity-100" : "opacity-30"}`} />
      <span>{label}</span>
    </div>
  );
}

export default function App() {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [user, setUser] = useState(null);
  const [sessionInfo, setSessionInfo] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [documentCookieSnapshot, setDocumentCookieSnapshot] = useState("");

  const passwordChecks = useMemo(
    () => ({
      length: password.length >= 8,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
    }),
    [password]
  );

  async function fetchCurrentSession() {
    setCheckingSession(true);
    setErrorMessage("");
    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        credentials: "include",
      });
      setDocumentCookieSnapshot(document.cookie || "(empty — httpOnly JWT hidden from JS!)");
      if (!res.ok) {
        setUser(null);
        setSessionInfo(null);
        return;
      }
      const data = await res.json();
      setUser(data.user);
      setSessionInfo(data.session);
    } catch {
      setErrorMessage("Could not connect to authentication server.");
    } finally {
      setCheckingSession(false);
    }
  }

  useEffect(() => {
    fetchCurrentSession();
  }, []);

  function validateClientForm() {
    const errors = {};
    if (mode === "register" && name.trim().length < 2) {
      errors.name = "Full name must be at least 2 characters.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Enter a valid email address.";
    }
    if (mode === "register") {
      if (!passwordChecks.length || !passwordChecks.upper || !passwordChecks.lower || !passwordChecks.number) {
        errors.password = "Password does not meet all security requirements.";
      }
      if (password !== confirmPassword) {
        errors.confirmPassword = "Passwords do not match.";
      }
    } else if (!password) {
      errors.password = "Password is required.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage("");
    setStatusMessage("");
    if (!validateClientForm()) return;

    setSubmitting(true);
    try {
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "register" ? { name, email, password } : { email, password };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || "Authentication failed.");
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        return;
      }

      setStatusMessage(data.message);
      setPassword("");
      setConfirmPassword("");
      await fetchCurrentSession();
    } catch {
      setErrorMessage("Network error while reaching the auth server.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    setSubmitting(true);
    try {
      await fetch(`${API_BASE}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      setUser(null);
      setSessionInfo(null);
      setStatusMessage("Signed out safely. httpOnly JWT cookie cleared.");
      setDocumentCookieSnapshot(document.cookie || "(empty)");
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setFieldErrors({});
    setErrorMessage("");
    setStatusMessage("");
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="flex items-center gap-3 text-slate-300">
          <RefreshCw className="h-5 w-5 animate-spin text-indigo-400" />
          <span>Verifying secure session cookie...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950/60 via-slate-950 to-slate-950 px-4 py-10 flex items-center justify-center">
      {user ? (
        <div className="w-full max-w-3xl space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 backdrop-blur-xl p-6 sm:p-8 shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800 pb-6">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xl font-bold shadow-lg">
                  {user.name?.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-medium text-emerald-300 mb-1">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Authenticated via httpOnly JWT
                  </div>
                  <h1 className="text-xl sm:text-2xl font-bold text-white">{user.name}</h1>
                  <p className="text-sm text-slate-400">{user.email}</p>
                </div>
              </div>
              <div className="flex gap-2.5">
                <button
                  onClick={fetchCurrentSession}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 transition"
                >
                  <RefreshCw className="h-4 w-4" />
                  Re-validate
                </button>
                <button
                  onClick={handleLogout}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 transition disabled:opacity-60"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </div>

            {statusMessage && (
              <div className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
                {statusMessage}
              </div>
            )}

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-indigo-300">
                  <KeyRound className="h-4 w-4" />
                  Server-Verified JWT Claims
                </div>
                <dl className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Subject (ID):</dt>
                    <dd className="font-mono text-slate-200">{sessionInfo?.subject}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Token Transport:</dt>
                    <dd className="font-mono text-emerald-300">{sessionInfo?.tokenSource}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Issued At:</dt>
                    <dd className="font-mono text-slate-200">
                      {sessionInfo?.issuedAt ? new Date(sessionInfo.issuedAt).toLocaleString() : "-"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Expires At:</dt>
                    <dd className="font-mono text-slate-200">
                      {sessionInfo?.expiresAt ? new Date(sessionInfo.expiresAt).toLocaleString() : "-"}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-purple-300">
                  <Cookie className="h-4 w-4" />
                  httpOnly Cookie Protection
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Your JWT is stored in an <code className="text-slate-200">httpOnly</code> cookie so browser
                  JavaScript cannot steal it via XSS. Inspecting <code className="text-slate-200">document.cookie</code>:
                </p>
                <div className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 font-mono text-xs text-amber-300 break-all">
                  {documentCookieSnapshot}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/85 backdrop-blur-xl p-6 sm:p-8 shadow-2xl">
          <div className="text-center mb-6">
            <div className="mx-auto mb-3 h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <ShieldCheck className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Growfinix Auth</h1>
            <p className="text-sm text-slate-400 mt-1">
              Task 1 • Secure JWT + httpOnly Cookie Authentication
            </p>
          </div>

          <div className="grid grid-cols-2 rounded-xl bg-slate-950 p-1 border border-slate-800 mb-6">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === "login"
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === "register"
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Create Account
            </button>
          </div>

          {errorMessage && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {statusMessage && (
            <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-200">
              {statusMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {mode === "register" && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Niranjan Kumar"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                {fieldErrors.name && <p className="mt-1 text-xs text-rose-400">{fieldErrors.name}</p>}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="developer@growfinix.in"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              {fieldErrors.email && <p className="mt-1 text-xs text-rose-400">{fieldErrors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-10 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && <p className="mt-1 text-xs text-rose-400">{fieldErrors.password}</p>}

              {mode === "register" && (
                <div className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-950/70 p-2.5 border border-slate-800">
                  <PasswordRule met={passwordChecks.length} label="8+ characters" />
                  <PasswordRule met={passwordChecks.upper} label="Uppercase letter" />
                  <PasswordRule met={passwordChecks.lower} label="Lowercase letter" />
                  <PasswordRule met={passwordChecks.number} label="At least 1 number" />
                </div>
              )}
            </div>

            {mode === "register" && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.confirmPassword}</p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-purple-500 transition disabled:opacity-60"
            >
              {submitting
                ? "Processing..."
                : mode === "register"
                  ? "Create Secure Account"
                  : "Sign In Securely"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
