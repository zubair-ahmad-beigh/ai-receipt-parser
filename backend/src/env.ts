import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";

function tryLoad(p: string) {
  if (!fs.existsSync(p)) return false;
  dotenv.config({ path: p });
  return true;
}

export function loadEnv() {
  // IMPORTANT: don't depend on process.cwd() because dev runs from repo root
  // via workspaces/concurrently and cwd can end up being `frontend/`.
  // Anchor to backend/ directory relative to this file.
  const backendDir = path.resolve(__dirname, ".."); // backend/src -> backend
  const repoDir = path.resolve(backendDir, ".."); // backend -> repo root

  const candidates = [path.resolve(backendDir, ".env"), path.resolve(repoDir, ".env")];

  for (const c of candidates) {
    if (tryLoad(c)) return;
  }

  // Fall back to dotenv default lookup (cwd/.env)
  dotenv.config();
}

