import { spawn, spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(scriptDir, "..");
const port = process.env.PORT || "3070";
const baseUrl = `http://localhost:${port}`;
const skipBuild = process.argv.includes("--no-build");

const browserHeaders = {
  accept: "text/html,application/xhtml+xml",
  "sec-fetch-dest": "document",
};

// Non-browser (API-style) requests never trigger Clerk's dev-instance
// handshake, so public routes resolve directly and protected routes exercise
// our redirect logic without the handshake getting in the way.
const apiHeaders = { accept: "*/*" };

const checks = [
  { path: "/", mode: "api", expect: [200] },
  { path: "/login", mode: "api", expect: [200] },
  { path: "/signup", mode: "api", expect: [200] },
  { path: "/app", mode: "api", expect: [307], locationIncludes: "/login" },
  { path: "/onboarding", mode: "api", expect: [307], locationIncludes: "/login" },
  // Browser navigations may be intercepted by Clerk's dev-instance handshake
  // before reaching the app; assert a redirect happens either way.
  { path: "/app", mode: "browser", expect: [307] },
];

function runBuild() {
  console.log("› next build");
  const build = spawnSync("npx", ["next", "build"], {
    cwd: appDir,
    stdio: "inherit",
    shell: true,
  });
  if (build.status !== 0) {
    throw new Error("next build failed");
  }
}

function startServer() {
  console.log(`› next start -p ${port}`);
  const server = spawn("npx", ["next", "start", "-p", port], {
    cwd: appDir,
    shell: true,
    stdio: ["ignore", "pipe", "pipe"],
  });

  let output = "";
  server.stdout.on("data", (chunk) => {
    output += chunk.toString();
  });
  server.stderr.on("data", (chunk) => {
    output += chunk.toString();
  });

  let exited = false;
  server.on("exit", () => {
    exited = true;
  });

  const isExited = () => exited;
  const getOutput = () => output;
  const stop = () => {
    if (exited || !server.pid) return;
    if (process.platform === "win32") {
      spawnSync("taskkill", ["/pid", String(server.pid), "/T", "/F"], {
        stdio: "ignore",
      });
    } else {
      try {
        process.kill(-server.pid);
      } catch {
        server.kill();
      }
    }
  };

  return { isExited, getOutput, stop };
}

async function waitForReady(isExited, timeoutMs = 60000) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    if (isExited()) {
      throw new Error("server exited before becoming ready");
    }
    try {
      const res = await fetch(`${baseUrl}/`, { redirect: "manual" });
      if (res.status > 0) return;
    } catch {
      // server not accepting connections yet
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(`server did not become ready within ${timeoutMs}ms`);
}

async function probe() {
  const rows = [];
  for (const check of checks) {
    const headers = check.mode === "browser" ? browserHeaders : apiHeaders;
    const res = await fetch(`${baseUrl}${check.path}`, {
      redirect: "manual",
      headers,
    });
    const location = res.headers.get("location") || "";
    const statusOk = check.expect.includes(res.status);
    const locationOk =
      !check.locationIncludes || location.includes(check.locationIncludes);
    rows.push({
      path: check.path,
      mode: check.mode,
      status: res.status,
      location,
      ok: statusOk && locationOk,
    });
  }
  return rows;
}

let exitCode = 0;
let server;

try {
  if (!skipBuild) {
    runBuild();
  }

  server = startServer();
  await waitForReady(server.isExited);

  const rows = await probe();
  let failed = 0;
  for (const row of rows) {
    if (!row.ok) failed += 1;
    const mark = row.ok ? "PASS" : "FAIL";
    const suffix = row.location ? ` ${row.location}` : "";
    console.log(`${mark} [${row.mode}] ${row.path} -> ${row.status}${suffix}`);
  }

  if (failed > 0) {
    console.error(`\n✖ ${failed} route check(s) failed`);
    exitCode = 1;
  } else {
    console.log("\n✔ all route checks passed");
  }
} catch (error) {
  console.error(`✖ verification error: ${error.message}`);
  if (server) {
    const output = server.getOutput();
    if (output.trim()) console.error(output.trim());
  }
  exitCode = 1;
} finally {
  if (server) server.stop();
}

process.exit(exitCode);
