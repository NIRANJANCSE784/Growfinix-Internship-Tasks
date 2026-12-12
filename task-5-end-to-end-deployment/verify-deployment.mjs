/**
 * End-to-End Deployment Verification Script (Task 5)
 * Usage: node verify-deployment.mjs [backendBaseUrl] [frontendDistPath]
 */
import fs from "node:fs";
import path from "node:path";

const backendUrl = (process.argv[2] || "http://localhost:5002").replace(/\/+$/, "");
const distDir =
  process.argv[3] ||
  path.resolve(process.cwd(), "../task-2-tour-enquiry-platform/frontend/dist");

async function runChecks() {
  const results = [];

  // 1. Verify production frontend build artifacts
  const indexHtml = path.join(distDir, "index.html");
  const buildOk = fs.existsSync(indexHtml);
  results.push({
    check: "Frontend Production Bundle (dist/index.html)",
    ok: buildOk,
    detail: buildOk ? indexHtml : "Missing dist/index.html (run npm run build)",
  });

  // 2. Verify backend /health endpoint
  try {
    const healthRes = await fetch(`${backendUrl}/health`);
    const healthJson = await healthRes.json();
    results.push({
      check: "Backend Health Endpoint (/health)",
      ok: healthRes.ok && healthJson.status === "ok",
      detail: `HTTP ${healthRes.status} • DB mode: ${healthJson.dbMode}`,
    });
  } catch (err) {
    results.push({
      check: "Backend Health Endpoint (/health)",
      ok: false,
      detail: err.message,
    });
  }

  // 3. Verify CORS headers for Vercel origin
  try {
    const corsRes = await fetch(`${backendUrl}/api/enquiries`, {
      headers: { Origin: "http://localhost:5172" },
    });
    const allowOrigin = corsRes.headers.get("access-control-allow-origin");
    results.push({
      check: "CORS Origin Header Verification",
      ok: corsRes.ok && Boolean(allowOrigin),
      detail: `Access-Control-Allow-Origin: ${allowOrigin || "missing"}`,
    });
  } catch (err) {
    results.push({
      check: "CORS Origin Header Verification",
      ok: false,
      detail: err.message,
    });
  }

  // 4. Verify live REST API Read
  try {
    const listRes = await fetch(`${backendUrl}/api/enquiries`);
    const listJson = await listRes.json();
    results.push({
      check: "REST API Data Flow (GET /api/enquiries)",
      ok: listRes.ok && Array.isArray(listJson.enquiries),
      detail: `Returned ${listJson.enquiries?.length ?? 0} enquiries`,
    });
  } catch (err) {
    results.push({
      check: "REST API Data Flow (GET /api/enquiries)",
      ok: false,
      detail: err.message,
    });
  }

  console.log("\n=== Growfinix Task 5 Deployment Verification Report ===");
  for (const r of results) {
    console.log(`${r.ok ? "[PASS]" : "[FAIL]"} ${r.check} -> ${r.detail}`);
  }
  const allPassed = results.every((r) => r.ok);
  process.exit(allPassed ? 0 : 1);
}

runChecks();
