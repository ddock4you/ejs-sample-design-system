import fs from "node:fs";
import path from "node:path";
import type { Request, Response } from "express";

type IconEntry = {
  name: string;
  svg: string;
  dataUri: string;
};

type IconsJson = {
  generatedAt: string;
  source: string;
  count: number;
  icons: IconEntry[];
};

function readIconsJson(): IconsJson {
  let repoRoot = __dirname;
  for (let i = 0; i < 8; i += 1) {
    const pkg = path.join(repoRoot, "package.json");
    if (fs.existsSync(pkg)) break;
    const next = path.dirname(repoRoot);
    if (next === repoRoot) break;
    repoRoot = next;
  }
  const p = path.join(repoRoot, "src", "server", "generated", "icons.json");

  try {
    const raw = fs.readFileSync(p, "utf8");
    return JSON.parse(raw) as IconsJson;
  } catch {
    return {
      generatedAt: "",
      source: "",
      count: 0,
      icons: []
    };
  }
}

export const guideController = {
  icons: (req: Request, res: Response) => {
    const data = readIconsJson();
    res.render("pages/guide/icons", {
      title: "Icons Guide",
      icons: data.icons,
      generatedAt: data.generatedAt,
      source: data.source
    });
  }
};
