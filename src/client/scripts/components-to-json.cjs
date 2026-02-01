/*
  EJS components registry -> JSON

  Source of truth: src/client/views/components/*.ejs
  Output: src/server/generated/components.json

  Goal: keep /guide/components in sync with actual components.
*/

const fs = require("node:fs");
const path = require("node:path");

const repoRoot = path.join(__dirname, "..", "..", "..");
const COMPONENTS_DIR = path.join(repoRoot, "src", "client", "views", "components");
const CASES_JSON = path.join(repoRoot, "src", "client", "guide", "components.cases.json");
const OUT_JSON = path.join(repoRoot, "src", "server", "generated", "components.json");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function readJsonIfExists(p) {
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

function listComponentNames() {
  if (!fs.existsSync(COMPONENTS_DIR)) return [];
  return fs
    .readdirSync(COMPONENTS_DIR)
    .filter((f) => f.endsWith(".ejs"))
    .map((f) => f.replace(/\.ejs$/, ""))
    .sort((a, b) => a.localeCompare(b));
}

function defaultExamplesFor(name) {
  if (name === "button") {
    return [
      { title: "Default", props: { label: "Button" } },
      { title: "Primary", props: { label: "Primary", variant: "primary" } },
      { title: "Danger", props: { label: "Danger", variant: "danger" } },
      { title: "Ghost sm", props: { label: "Ghost", variant: "ghost", size: "sm" } },
      { title: "As link", props: { label: "Link", href: "/todos" } }
    ];
  }

  if (name === "badge") {
    return [
      { title: "Default", props: { label: "Badge" } },
      { title: "Ok", props: { label: "done", tone: "ok" } },
      { title: "Open", props: { label: "open", tone: "open" } }
    ];
  }

  // Safe fallback: render with no props.
  return [{ title: "Default", props: {} }];
}

function buildCopySnippet(componentName, props) {
  // Keep the snippet readable and stable (single quotes).
  const entries = Object.entries(props || {});
  const obj =
    entries.length === 0
      ? "{}"
      :
        "{ " +
        entries
          .map(([k, v]) => {
            if (typeof v === "string") return `${k}: '${v.replace(/'/g, "\\'")}'`;
            if (typeof v === "number") return `${k}: ${v}`;
            if (typeof v === "boolean") return `${k}: ${v}`;
            return `${k}: ${JSON.stringify(v)}`;
          })
          .join(", ") +
        " }";

  return `<%- include('../../components/${componentName}.ejs', ${obj}) %>`;
}

function main() {
  const names = listComponentNames();
  const overrides = readJsonIfExists(CASES_JSON) || {};

  const components = names.map((name) => {
    const examples = Array.isArray(overrides[name]) ? overrides[name] : defaultExamplesFor(name);
    const normalized = examples.map((ex, idx) => {
      const title = typeof ex.title === "string" ? ex.title : `Example ${idx + 1}`;
      const props = ex && typeof ex.props === "object" && ex.props ? ex.props : {};
      return {
        id: `${name}-${idx + 1}`,
        title,
        props,
        copy: buildCopySnippet(name, props)
      };
    });

    return { name, examples: normalized };
  });

  ensureDir(path.dirname(OUT_JSON));
  fs.writeFileSync(
    OUT_JSON,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        source: "src/client/views/components/*.ejs",
        count: components.length,
        components
      },
      null,
      2
    ) + "\n",
    "utf8"
  );
}

main();
