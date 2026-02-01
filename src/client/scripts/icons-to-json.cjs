/*
  SCSS icon registry -> JSON

  Source of truth: src/client/scss/icons/_icons.scss
  Output: src/server/generated/icons.json

  This keeps the guide page in sync with the SCSS registry.
*/

const fs = require("node:fs");
const path = require("node:path");

const repoRoot = path.join(__dirname, "..", "..", "..");
const ICONS_SCSS = path.join(repoRoot, "src", "client", "scss", "icons", "_icons.scss");
const OUT_JSON = path.join(repoRoot, "src", "server", "generated", "icons.json");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function encodeSvgDataUri(svg) {
  // Keep it simple and robust.
  // - Normalize quotes to reduce escaping issues.
  // - encodeURIComponent is safe for data URIs.
  const normalized = String(svg).replace(/\"/g, "'").replace(/\s+/g, " ").trim();
  const encoded = encodeURIComponent(normalized)
    .replace(/%0A/g, "")
    .replace(/%0D/g, "")
    // encodeURIComponent does not escape apostrophes.
    .replace(/'/g, "%27");
  return `data:image/svg+xml,${encoded}`;
}

function parseIconsScss(scss) {
  const icons = [];

  // Matches:
  // @include icon.ds-register-icon(
  //   "name",
  //   "<svg ...>..."
  // );
  //
  // Assumptions:
  // - name is a double-quoted string
  // - svg is a double-quoted string (no unescaped double quotes inside)
  const re = /ds-register-icon\(\s*"([^"]+)"\s*,\s*"([\s\S]*?)"\s*\)\s*;/g;
  let m;
  while ((m = re.exec(scss))) {
    const name = m[1];
    const svg = m[2];
    icons.push({
      name,
      svg,
      dataUri: encodeSvgDataUri(svg)
    });
  }

  // Deterministic order.
  icons.sort((a, b) => a.name.localeCompare(b.name));
  return icons;
}

function main() {
  if (!fs.existsSync(ICONS_SCSS)) {
    throw new Error(`Missing ${ICONS_SCSS}`);
  }

  const scss = fs.readFileSync(ICONS_SCSS, "utf8");
  const icons = parseIconsScss(scss);

  ensureDir(path.dirname(OUT_JSON));
  fs.writeFileSync(
    OUT_JSON,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        source: "src/client/scss/icons/_icons.scss",
        count: icons.length,
        icons
      },
      null,
      2
    ) + "\n",
    "utf8"
  );
}

main();
