/*
  Token -> SCSS generator

  - Input:
    - src/client/tokens/tokens.json (may contain {references})
    - src/client/tokens/tokens.resolved.json (values resolved)

  - Output:
    - src/client/scss/abstracts/_variables.refs.scss (flat vars from tokens.json)
    - src/client/scss/abstracts/_variables.scss (flat vars from tokens.resolved.json)
    - src/client/scss/abstracts/_responsive-maps.scss (responsive maps for semantic tokens)

  Notes:
  - This repo uses Tokens Studio-like JSON where token sets are top-level keys.
  - We keep output deterministic by sorting keys.
*/

const fs = require("node:fs");
const path = require("node:path");

const repoRoot = path.join(__dirname, "..", "..", "..");

const TOKENS_DIR = path.join(repoRoot, "src", "client", "tokens");
const TOKENS_RAW = path.join(TOKENS_DIR, "tokens.json");
const TOKENS_RESOLVED = path.join(TOKENS_DIR, "tokens.resolved.json");

const OUT_DIR = path.join(repoRoot, "src", "client", "scss", "abstracts");
const OUT_REFS = path.join(OUT_DIR, "_variables.refs.scss");
const OUT_VARS = path.join(OUT_DIR, "_variables.scss");
const OUT_RESP = path.join(OUT_DIR, "_responsive-maps.scss");
const OUT_TOKENS_CSS = path.join(repoRoot, "src", "public", "css", "tokens.css");

function readJson(p) {
  const txt = fs.readFileSync(p, "utf8");
  return JSON.parse(txt);
}

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

function ensureParentDir(filePath) {
  ensureDir(path.dirname(filePath));
}

function isTokenLeaf(v) {
  return Boolean(v && typeof v === "object" && !Array.isArray(v) && "value" in v && "type" in v);
}

function isPlainObject(v) {
  return Boolean(v && typeof v === "object" && !Array.isArray(v));
}

function kebab(s) {
  const raw = String(s).trim();
  // Convert camelCase/PascalCase to kebab.
  const withDashes = raw.replace(/([a-z0-9])([A-Z])/g, "$1-$2");
  return withDashes
    .toLowerCase()
    .replace(/[\s/_]+/g, "-")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function toSassMapKey(raw) {
  const s = String(raw).trim();
  if (/^\d+$/.test(s)) return s; // numeric keys: 12

  const k = kebab(s);
  // Quote keys that start with a digit (e.g. 2xl) or end up empty.
  if (!k || /^\d/.test(k)) return `'${k.replace(/'/g, "\\'")}'`;
  return k;
}

function escapeSingleQuotes(s) {
  return String(s).replace(/'/g, "\\'");
}

function formatScssValue(v, typeHint) {
  if (v === null || v === undefined) return "null";
  if (typeof v === "number") {
    if (typeHint === "fontSizes") return v === 0 ? "0" : `${v}px`;
    if (typeHint === "letterSpacing") return v === 0 ? "0" : `${v}px`;
    return String(v);
  }
  if (typeof v === "boolean") return v ? "true" : "false";

  // Token value may be an object/array (e.g., shadows). Caller should expand.
  if (Array.isArray(v) || isPlainObject(v)) {
    return null;
  }

  const s = String(v);

  // Keep {references} as strings.
  if (s.includes("{") && s.includes("}")) return `'${escapeSingleQuotes(s)}'`;

  // Type-specific shaping for common design-token primitives.
  if (typeHint === "fontFamilies") return `'${escapeSingleQuotes(s)}'`;

  if (typeHint === "fontSizes") {
    if (s === "0" || s === "0.0") return "0";
    if (/^-?\d+(\.\d+)?$/.test(s)) return `${s}px`;
  }

  if (typeHint === "letterSpacing") {
    if (s === "0" || s === "0.0") return "0";
    if (/^-?\d+(\.\d+)?$/.test(s)) return `${s}px`;
  }

  if (typeHint === "lineHeights") {
    // Tokens Studio sometimes exports line-heights as percentages.
    const m = s.match(/^(-?\d+(?:\.\d+)?)%$/);
    if (m) return String(Number(m[1]) / 100);
    if (/^-?\d+(\.\d+)?$/.test(s)) return s;
  }

  if (typeHint === "fontWeights") {
    const k = s.toLowerCase();
    const map = {
      thin: 100,
      extralight: 200,
      ultralight: 200,
      light: 300,
      regular: 400,
      normal: 400,
      medium: 500,
      semibold: 600,
      demibold: 600,
      bold: 700,
      extrabold: 800,
      ultrabold: 800,
      black: 900,
      extrablack: 950
    };
    const normalized = k.replace(/\s+/g, "");
    if (Object.prototype.hasOwnProperty.call(map, normalized)) return String(map[normalized]);
  }

  if (typeHint === "textCase" || typeHint === "textDecoration") {
    // CSS keywords should be emitted without quotes.
    if (/^[a-z-]+$/i.test(s)) return s;
  }

  // Text tokens should be quoted.
  if (typeHint === "text") return `'${escapeSingleQuotes(s)}'`;

  // Looks like a number.
  if (/^-?\d+(\.\d+)?$/.test(s)) return s;

  // Colors and dimensions are fine as-is.
  if (
    /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(s) ||
    /^-?\d+(\.\d+)?(px|rem|em|%|vh|vw|vmin|vmax)$/.test(s) ||
    /^(rgb|rgba|hsl|hsla)\(/.test(s)
  ) {
    return s;
  }

  // Fallback: quote unknown strings to keep SCSS valid.
  return `'${escapeSingleQuotes(s)}'`;
}

function formatCssValue(v, typeHint) {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") {
    if (typeHint === "fontSizes") return v === 0 ? "0" : `${v}px`;
    if (typeHint === "letterSpacing") return v === 0 ? "0" : `${v}px`;
    return String(v);
  }
  if (typeof v === "boolean") return v ? "true" : "false";

  const s = String(v);

  if (typeHint === "fontFamilies") return `'${escapeSingleQuotes(s)}'`;

  if (typeHint === "fontWeights") {
    const k = s.toLowerCase().replace(/\s+/g, "");
    const map = {
      thin: 100,
      extralight: 200,
      ultralight: 200,
      light: 300,
      regular: 400,
      normal: 400,
      medium: 500,
      semibold: 600,
      demibold: 600,
      bold: 700,
      extrabold: 800,
      ultrabold: 800,
      black: 900,
      extrablack: 950
    };
    if (Object.prototype.hasOwnProperty.call(map, k)) return String(map[k]);
  }

  if (typeHint === "lineHeights") {
    const m = s.match(/^(-?\d+(?:\.\d+)?)%$/);
    if (m) return String(Number(m[1]) / 100);
    return s;
  }

  // Keep dimensions/colors/keywords as-is.
  return s;
}

function sortKeys(keys) {
  // Numbers first (numeric sort), then strings.
  return [...keys].sort((a, b) => {
    const as = String(a);
    const bs = String(b);
    const an = /^\d+$/.test(as);
    const bn = /^\d+$/.test(bs);
    if (an && bn) return Number(as) - Number(bs);
    if (an) return -1;
    if (bn) return 1;
    return as.localeCompare(bs);
  });
}

function flattenTokenSet(setName, obj, out, opts) {
  const prefix = setName && setName !== "" ? [kebab(setName)] : [];

  function walk(node, segs, typeHint) {
    if (isTokenLeaf(node)) {
      const v = node.value;
      const t = node.type;

      // Expand complex values (arrays/objects) into leaf variables.
      if (Array.isArray(v)) {
        v.forEach((item, idx) => walk(item, [...segs, String(idx)], null));
        return;
      }
      if (isPlainObject(v)) {
        for (const k of sortKeys(Object.keys(v))) {
          walk(v[k], [...segs, String(k)], null);
        }
        return;
      }

      const name = [
        ...prefix,
        ...segs.map((x) => kebab(x)).filter(Boolean)
      ]
        .join("-")
        .replace(/-+/g, "-");

      const scssValue = formatScssValue(v, t);
      if (scssValue == null) return;
      out.push(`$${name}: ${scssValue};`);
      return;
    }

    if (!isPlainObject(node)) return;

    for (const k of sortKeys(Object.keys(node))) {
      walk(node[k], [...segs, String(k)], typeHint);
    }
  }

  walk(obj, [], null);
}

function writeFlatScss({ json, outPath, header }) {
  const lines = [];
  lines.push("// Do not edit directly, this file was auto-generated.");
  lines.push(`// ${header}`);
  lines.push("");

  for (const setName of sortKeys(Object.keys(json))) {
    const setObj = json[setName];
    if (!isPlainObject(setObj)) continue;
    flattenTokenSet(setName, setObj, lines, { forceRefs: outPath.endsWith(".refs.scss") });
  }

  lines.push("");
  fs.writeFileSync(outPath, lines.join("\n"), "utf8");
}

function extractLeafValues(obj) {
  if (isTokenLeaf(obj)) return obj.value;
  return undefined;
}

function mergeResponsive(baseObj, mdObj) {
  // Returns a nested structure where leaf tokens are { base: ..., md: ... }
  // and branches are plain objects.
  const out = {};

  const keys = new Set();
  if (isPlainObject(baseObj)) for (const k of Object.keys(baseObj)) keys.add(k);
  if (isPlainObject(mdObj)) for (const k of Object.keys(mdObj)) keys.add(k);

  for (const k of sortKeys([...keys])) {
    const b = baseObj ? baseObj[k] : undefined;
    const m = mdObj ? mdObj[k] : undefined;

    const bv = extractLeafValues(b);
    const mv = extractLeafValues(m);

    if (bv !== undefined || mv !== undefined) {
      out[k] = { base: bv, md: mv };
      continue;
    }

    if (isPlainObject(b) || isPlainObject(m)) {
      out[k] = mergeResponsive(isPlainObject(b) ? b : undefined, isPlainObject(m) ? m : undefined);
    }
  }

  return out;
}

function renderSassMap(obj, indent) {
  const pad = " ".repeat(indent);
  const pad2 = " ".repeat(indent + 2);
  const lines = [];

  lines.push("(");
  for (const k of sortKeys(Object.keys(obj))) {
    const v = obj[k];
    const key = toSassMapKey(k);

    if (isPlainObject(v) && ("base" in v || "md" in v) && Object.keys(v).every((x) => x === "base" || x === "md")) {
      const base = v.base;
      const md = v.md;

      const baseStr = base === undefined ? null : formatScssValue(base);
      const mdStr = md === undefined ? null : formatScssValue(md);

      lines.push(`${pad2}${key}: (`);
      if (baseStr != null) lines.push(`${pad2}  base: ${baseStr},`);
      if (mdStr != null) lines.push(`${pad2}  md: ${mdStr},`);
      lines.push(`${pad2}),`);
      continue;
    }

    if (isPlainObject(v)) {
      const nested = renderSassMap(v, indent + 2);
      lines.push(`${pad2}${key}: ${nested},`);
      continue;
    }
  }
  lines.push(`${pad})`);
  return lines.join("\n");
}

function writeResponsiveMaps(resolvedJson) {
  const semNumMobile = resolvedJson["semantic-number/mobile"];
  const semNumTablet = resolvedJson["semantic-number/tablet"];
  const semTypoMobile = resolvedJson["semantic-typography/mobile"];
  const semTypoTablet = resolvedJson["semantic-typography/tablet"];

  const lines = [];
  lines.push("// Do not edit directly, this file was auto-generated.");
  lines.push("// Generated from src/client/tokens/tokens.resolved.json");
  lines.push("");

  if (isPlainObject(semNumMobile) || isPlainObject(semNumTablet)) {
    const merged = mergeResponsive(isPlainObject(semNumMobile) ? semNumMobile : undefined, isPlainObject(semNumTablet) ? semNumTablet : undefined);
    lines.push("$semantic-number: " + renderSassMap(merged, 0) + ";");
    lines.push("");
  }

  if (isPlainObject(semTypoMobile) || isPlainObject(semTypoTablet)) {
    const merged = mergeResponsive(isPlainObject(semTypoMobile) ? semTypoMobile : undefined, isPlainObject(semTypoTablet) ? semTypoTablet : undefined);
    lines.push("$semantic-typography: " + renderSassMap(merged, 0) + ";");
    lines.push("");
  }

  fs.writeFileSync(OUT_RESP, lines.join("\n"), "utf8");
}

function flattenCssVarsFromTokenSet(prefix, obj, out) {
  function walk(node, segs) {
    if (isTokenLeaf(node)) {
      const v = node.value;
      const t = node.type;
      if (Array.isArray(v) || isPlainObject(v)) return;

      const name = [prefix, ...segs.map((x) => kebab(x)).filter(Boolean)].filter(Boolean).join("-");
      const cssValue = formatCssValue(v, t);
      if (cssValue == null) return;
      out.push(`  --${name}: ${cssValue};`);
      return;
    }

    if (!isPlainObject(node)) return;
    for (const k of sortKeys(Object.keys(node))) {
      walk(node[k], [...segs, String(k)]);
    }
  }

  walk(obj, []);
}

function readTokenSet(json, name) {
  const v = json[name];
  return isPlainObject(v) ? v : null;
}

function writeTokensCss(resolvedJson) {
  const root = readTokenSet(resolvedJson, "");
  const colorLight = readTokenSet(resolvedJson, "semantic-color/light");
  const colorDark = readTokenSet(resolvedJson, "semantic-color/dark");
  const numMobile = readTokenSet(resolvedJson, "semantic-number/mobile");
  const numTablet = readTokenSet(resolvedJson, "semantic-number/tablet");

  const tabletMin = numTablet && numTablet.breakpoint && numTablet.breakpoint["min-width"] && isTokenLeaf(numTablet.breakpoint["min-width"])
    ? String(numTablet.breakpoint["min-width"].value)
    : "52rem";

  const lines = [];
  lines.push("/* Auto-generated. Do not edit directly. */");
  lines.push("/* Source: src/client/tokens/tokens.resolved.json */");
  lines.push("");
  lines.push(":root {");
  lines.push("  --ds-font-sans: 'IBM Plex Sans KR', system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;");
  lines.push("  --ds-font-mono: 'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;");
  lines.push("}");
  lines.push("");

  // Base token vars (colors, etc.)
  if (root) {
    const base = [];
    flattenCssVarsFromTokenSet("ds", root, base);
    if (base.length) {
      lines.push(":root {");
      lines.push(...base);
      lines.push("}");
      lines.push("");
    }
  }

  // Theme vars from semantic-color sets.
  // These token sets are complementary (one is dark-ink, one is light-ink). We pair them:
  // - data-theme=light: background from semantic-color/dark, text/border/icon from semantic-color/light
  // - data-theme=dark: background from semantic-color/light, text/border/icon from semantic-color/dark
  function themeBlock(theme, bgSet, inkSet) {
    const out = [];
    if (inkSet && inkSet.text) flattenCssVarsFromTokenSet("ds-color-text", inkSet.text, out);
    if (inkSet && inkSet.border) flattenCssVarsFromTokenSet("ds-color-border", inkSet.border, out);
    if (inkSet && inkSet.icon) flattenCssVarsFromTokenSet("ds-color-icon", inkSet.icon, out);
    if (bgSet && bgSet.bg) flattenCssVarsFromTokenSet("ds-color-bg", bgSet.bg, out);
    if (!out.length) return;
    lines.push(`[data-theme="${theme}"] {`);
    lines.push(...out);
    lines.push("}");
    lines.push("");
  }

  themeBlock("light", colorDark, colorLight);
  themeBlock("dark", colorLight, colorDark);

  // Responsive number vars (gap/padding/radius) using semantic-number.
  if (numMobile) {
    const mobileLines = [];
    if (numMobile.gap) flattenCssVarsFromTokenSet("ds-gap", numMobile.gap, mobileLines);
    if (numMobile.padding) flattenCssVarsFromTokenSet("ds-padding", numMobile.padding, mobileLines);
    if (numMobile.radius) flattenCssVarsFromTokenSet("ds-radius", numMobile.radius, mobileLines);

    if (mobileLines.length) {
      lines.push(":root {");
      lines.push(...mobileLines);
      lines.push("}");
      lines.push("");
    }
  }

  if (numTablet) {
    const tabletLines = [];
    if (numTablet.gap) flattenCssVarsFromTokenSet("ds-gap", numTablet.gap, tabletLines);
    if (numTablet.padding) flattenCssVarsFromTokenSet("ds-padding", numTablet.padding, tabletLines);
    if (numTablet.radius) flattenCssVarsFromTokenSet("ds-radius", numTablet.radius, tabletLines);

    if (tabletLines.length) {
      lines.push(`@media (min-width: ${tabletMin}) {`);
      lines.push("  :root {");
      lines.push(...tabletLines.map((l) => "  " + l));
      lines.push("  }");
      lines.push("}");
      lines.push("");
    }
  }

  // Convenience aliases used by components.
  lines.push(":root {");
  lines.push("  --ds-surface: var(--ds-color-bg-faint, #0c1116);");
  lines.push("  --ds-surface-2: var(--ds-color-bg-tertiary, rgba(255, 255, 255, 0.06));");
  lines.push("  --ds-text: var(--ds-color-text-primary, rgba(255, 255, 255, 0.92));");
  lines.push("  --ds-muted: var(--ds-color-text-secondary, rgba(255, 255, 255, 0.65));");
  lines.push("  --ds-line: var(--ds-color-border-tertiary, rgba(255, 255, 255, 0.12));");
  lines.push("}");
  lines.push("");

  ensureParentDir(OUT_TOKENS_CSS);
  fs.writeFileSync(OUT_TOKENS_CSS, lines.join("\n"), "utf8");
}

function main() {
  ensureDir(OUT_DIR);

  if (!fs.existsSync(TOKENS_RAW)) {
    throw new Error(`Missing ${TOKENS_RAW}`);
  }
  if (!fs.existsSync(TOKENS_RESOLVED)) {
    throw new Error(`Missing ${TOKENS_RESOLVED}`);
  }

  const raw = readJson(TOKENS_RAW);
  const resolved = readJson(TOKENS_RESOLVED);

  writeFlatScss({
    json: raw,
    outPath: OUT_REFS,
    header: "Generated from src/client/tokens/tokens.json"
  });

  writeFlatScss({
    json: resolved,
    outPath: OUT_VARS,
    header: "Generated from src/client/tokens/tokens.resolved.json"
  });

  writeResponsiveMaps(resolved);

  writeTokensCss(resolved);
}

main();
