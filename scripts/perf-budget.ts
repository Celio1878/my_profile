import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const ASSETS_DIR = path.resolve(process.cwd(), "build/client/assets");

// Tight realistic ceilings (~15-25% above baseline: JS total 1029 KB, max chunk 143 KB, CSS 15.4 KB)
const BUDGETS = {
  totalJsGzipBytes: 1250 * 1024,
  maxJsChunkGzipBytes: 185 * 1024,
  totalCssGzipBytes: 30 * 1024,
};

function walk(dir: string): string[] {
  const files: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

if (!fs.existsSync(ASSETS_DIR)) {
  console.error(`Missing ${ASSETS_DIR}. Run "bun run build" before "bun run perf:budget".`);
  process.exit(1);
}

let totalJsGz = 0;
let totalCssGz = 0;
let maxJsChunkGz = 0;
let maxJsChunkName = "";

for (const file of walk(ASSETS_DIR)) {
  const buf = fs.readFileSync(file);
  const gz = zlib.gzipSync(buf, { level: 9 }).length;
  const rel = path.relative(ASSETS_DIR, file);
  if (file.endsWith(".js")) {
    totalJsGz += gz;
    if (gz > maxJsChunkGz) {
      maxJsChunkGz = gz;
      maxJsChunkName = rel;
    }
  } else if (file.endsWith(".css")) {
    totalCssGz += gz;
  }
}

const kb = (n: number) => `${(n / 1024).toFixed(1)} KB`;
console.log("=== Performance Budget Report (gzip level 9) ===");
console.log(`Total JS gz : ${kb(totalJsGz)} / ${kb(BUDGETS.totalJsGzipBytes)}`);
console.log(
  `Max JS chunk: ${kb(maxJsChunkGz)} (${maxJsChunkName}) / ${kb(BUDGETS.maxJsChunkGzipBytes)}`,
);
console.log(`Total CSS gz: ${kb(totalCssGz)} / ${kb(BUDGETS.totalCssGzipBytes)}`);

const failures: string[] = [];
if (totalJsGz > BUDGETS.totalJsGzipBytes) {
  failures.push(`Total JS gz ${kb(totalJsGz)} exceeds ${kb(BUDGETS.totalJsGzipBytes)}`);
}
if (maxJsChunkGz > BUDGETS.maxJsChunkGzipBytes) {
  failures.push(
    `Max JS chunk ${maxJsChunkName} (${kb(maxJsChunkGz)}) exceeds ${kb(BUDGETS.maxJsChunkGzipBytes)}`,
  );
}
if (totalCssGz > BUDGETS.totalCssGzipBytes) {
  failures.push(`Total CSS gz ${kb(totalCssGz)} exceeds ${kb(BUDGETS.totalCssGzipBytes)}`);
}

if (failures.length > 0) {
  console.error("\nPerformance budget violations:");
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log("\nAll performance budgets passed.");
