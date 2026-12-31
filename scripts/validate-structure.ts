/**
 * Structure & functional-first audit (Aldeon Laws 7 & 8).
 * Enforces <= 100 LOC on new TS/JS files (with a no-growth ratchet for legacy
 * files in scripts/structure-legacy-caps.json) and zero disallowed classes.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SCAN_DIRS = ["app", "scripts", "tests"];
const SKIP_SEGMENTS = new Set(["node_modules", "build", ".react-router", "generated"]);
const EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx"]);
const MAX_NEW_LOC = 100;
const CAPS_PATH = path.join(ROOT, "scripts", "structure-legacy-caps.json");

const CLASS_RE =
  /^\s*(?:export\s+(?:default\s+)?)?(?:abstract\s+)?class\s+(\w+)(?:\s+extends\s+([\w.]+))?/;
const ALLOWED_BASE_RE = /^(?:Error|Component|React\.Component)$/;

function walkFiles(dir: string, acc: string[]): void {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_SEGMENTS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, acc);
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      acc.push(full);
    }
  }
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, (m) => "\n".repeat(m.split("\n").length - 1));
}

function loadLegacyCaps(): Record<string, number> {
  if (!fs.existsSync(CAPS_PATH)) return {};
  return JSON.parse(fs.readFileSync(CAPS_PATH, "utf-8")) as Record<string, number>;
}

function checkFile(filePath: string, legacyCaps: Record<string, number>, errors: string[]): void {
  const rel = path.relative(ROOT, filePath).replaceAll(path.sep, "/");
  const raw = fs.readFileSync(filePath, "utf-8");
  const lines = raw.split(/\r?\n/);
  const loc = raw.endsWith("\n") ? lines.length - 1 : lines.length;
  const maxAllowed = Object.hasOwn(legacyCaps, rel) ? legacyCaps[rel] : MAX_NEW_LOC;

  if (loc > maxAllowed) {
    const kind = Object.hasOwn(legacyCaps, rel) ? "legacy cap" : "new-file limit";
    errors.push(`${rel}: ${loc} LOC exceeds ${kind} (${maxAllowed} LOC).`);
  }

  const cleaned = stripComments(raw).split(/\r?\n/);
  cleaned.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("//")) return;
    const match = CLASS_RE.exec(line);
    if (!match) return;
    const [, name, base] = match;
    if (base && ALLOWED_BASE_RE.test(base)) return;
    errors.push(
      `${rel}:${idx + 1}: disallowed class "${name}" — use functions or closure factories.`,
    );
  });
}

function main(): void {
  const files: string[] = [];
  for (const dir of SCAN_DIRS) {
    walkFiles(path.join(ROOT, dir), files);
  }
  const legacyCaps = loadLegacyCaps();
  const errors: string[] = [];
  for (const file of files.sort()) {
    checkFile(file, legacyCaps, errors);
  }
  if (errors.length > 0) {
    console.error("Structure audit failed:");
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
  }
  console.log(`OK: Structure audit passed (${files.length} files checked, 0 violations).`);
}

main();
