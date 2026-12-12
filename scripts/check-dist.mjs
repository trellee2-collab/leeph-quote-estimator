import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const distDir = join(root, "dist");
const pattern = /charlotte|founding/i;
const allowedExt = new Set([".js", ".html", ".css", ".json"]);

function walk(dir) {
  let failed = false;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (walk(path)) failed = true;
      continue;
    }
    const ext = extname(name);
    if (!allowedExt.has(ext)) continue;
    const text = readFileSync(path, "utf8");
    if (pattern.test(text)) {
      console.error(`Forbidden string in ${path}`);
      failed = true;
    }
  }
  return failed;
}

if (!statSync(distDir).isDirectory()) {
  console.error(`Missing dist directory: ${distDir}`);
  process.exit(1);
}

process.exit(walk(distDir) ? 1 : 0);