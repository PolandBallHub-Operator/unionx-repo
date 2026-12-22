import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";

const PACKAGE_DIR = "package";
const OUTPUT_FILE = "index.json";
const BASE_URL =
  process.env.BASE_URL ||
  "https://raw.githubusercontent.com/PolandBallHub-Operator/unionx-repo/refs/heads/main/";

const MANIFEST_NAMES = ["manifest.json", "wpk.json", "package.json"];

function readManifestFromWpk(filePath) {
  const buf = fs.readFileSync(filePath);

  // ZIP 形式 (.wpk): unionx.js と同じくルートまたは1階層下のマニフェストを探す
  if (
    buf.length >= 4 &&
    buf[0] === 0x50 &&
    buf[1] === 0x4b &&
    buf[2] === 0x03 &&
    buf[3] === 0x04
  ) {
    try {
      const listing = execFileSync("unzip", ["-Z1", filePath], {
        encoding: "utf8",
      })
        .split(/\r?\n/)
        .filter(Boolean);

      for (const target of MANIFEST_NAMES) {
        const hit = listing.find((entry) => {
          const clean = entry.replace(/^\.\//, "");
          const parts = clean.split("/");
          return parts.length <= 2 && parts[parts.length - 1] === target;
        });
        if (hit) {
          const text = execFileSync("unzip", ["-p", filePath, hit], {
            encoding: "utf8",
          });
          return JSON.parse(text);
        }
      }
    } catch {
      return null;
    }
    return null;
  }

  // gzip 圧縮 JSON または生 JSON 形式
  try {
    const raw =
      buf.length >= 2 && buf[0] === 0x1f && buf[1] === 0x8b
        ? zlib.gunzipSync(buf)
        : buf;
    return JSON.parse(raw.toString("utf8"));
  } catch {
    return null;
  }
}

function collectWpkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectWpkFiles(full));
    } else if (entry.isFile() && entry.name.endsWith(".wpk")) {
      results.push(full.split(path.sep).join("/"));
    }
  }
  return results.sort((a, b) => a.localeCompare(b));
}

let previousPackages = {};
try {
  const previousIndex = JSON.parse(fs.readFileSync(OUTPUT_FILE, "utf8"));
  if (previousIndex && previousIndex.packages && typeof previousIndex.packages === "object") {
    previousPackages = previousIndex.packages;
  }
} catch {
  // A missing or invalid old index should not block a clean rebuild.
}

const files = collectWpkFiles(PACKAGE_DIR);
const packages = {};

for (const relPath of files) {
  const fallbackName = path.basename(relPath, ".wpk");
  const manifest = readManifestFromWpk(relPath);
  const pkgName =
    manifest && typeof manifest.name === "string" && manifest.name.trim()
      ? manifest.name.trim()
      : fallbackName;

  const item = {
    version:
      manifest && manifest.version ? String(manifest.version) : "1.0.0",
    file: relPath,
  };

  const manifestDepends = manifest && (manifest.depends ?? manifest.dependencies);
  if (Array.isArray(manifestDepends) && manifestDepends.length > 0) {
    item.depends = manifestDepends.map(String);
  } else if (
    !Array.isArray(manifestDepends) &&
    previousPackages[pkgName] &&
    Array.isArray(previousPackages[pkgName].depends) &&
    previousPackages[pkgName].depends.length > 0
  ) {
    // Preserve dependencies maintained in index.json until they are added to the WPK manifest.
    item.depends = previousPackages[pkgName].depends.map(String);
  }
  if (manifest && manifest.description) {
    item.description = String(manifest.description);
  }

  packages[pkgName] = item;
}

const indexData = {
  format: "unionx-repo-v1",
  base_url: BASE_URL.endsWith("/") ? BASE_URL : `${BASE_URL}/`,
  packages,
};

fs.writeFileSync(OUTPUT_FILE, `${JSON.stringify(indexData, null, 2)}\n`, "utf8");
console.log(`Generated ${OUTPUT_FILE} with ${Object.keys(packages).length} package(s).`);
