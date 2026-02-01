import fs from "node:fs";
import path from "node:path";
import type { Request, Response } from "express";

type ComponentExample = {
  id: string;
  title: string;
  props: Record<string, unknown>;
  copy: string;
};

type ComponentEntry = {
  name: string;
  examples: ComponentExample[];
};

type ComponentsJson = {
  generatedAt: string;
  source: string;
  count: number;
  components: ComponentEntry[];
};

function findRepoRoot(fromDir: string) {
  let dir = fromDir;
  for (let i = 0; i < 8; i += 1) {
    if (fs.existsSync(path.join(dir, "package.json"))) return dir;
    const next = path.dirname(dir);
    if (next === dir) break;
    dir = next;
  }
  return fromDir;
}

function readComponentsJson(): ComponentsJson {
  const repoRoot = findRepoRoot(__dirname);
  const p = path.join(repoRoot, "src", "server", "generated", "components.json");
  try {
    return JSON.parse(fs.readFileSync(p, "utf8")) as ComponentsJson;
  } catch {
    return { generatedAt: "", source: "", count: 0, components: [] };
  }
}

export const componentsGuideController = {
  index: (req: Request, res: Response) => {
    const data = readComponentsJson();
    res.render("pages/guide/components", {
      title: "Components Guide",
      components: data.components,
      generatedAt: data.generatedAt,
      source: data.source
    });
  }
};
