import path from "node:path";
import fs from "node:fs";
import express from "express";
import morgan from "morgan";
import { registerRoutes } from "./routes";

function findRepoRoot(fromDir: string) {
  let dir = fromDir;
  for (let i = 0; i < 8; i += 1) {
    const pkg = path.join(dir, "package.json");
    if (fs.existsSync(pkg)) return dir;
    const next = path.dirname(dir);
    if (next === dir) break;
    dir = next;
  }
  return fromDir;
}

export function createApp() {
  const app = express();

  // Use an absolute path derived from the compiled file location (or a parent)
  // so the app works no matter what the current working directory is.
  const repoRoot = findRepoRoot(__dirname);
  const viewsDir = path.join(repoRoot, "src", "client", "views");
  const publicDir = path.join(repoRoot, "src", "public");

  app.set("view engine", "ejs");
  app.set("views", viewsDir);

  app.locals.appName = "EJS + Express MVC (TS)";

  app.use(morgan("dev"));
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());
  app.use(express.static(publicDir));

  registerRoutes(app);

  app.use((req, res) => {
    res.status(404).render("pages/error", {
      title: "Not found",
      message: "Page not found",
      status: 404
    });
  });

  app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
    const message = err instanceof Error ? err.message : "Unexpected error";
    res.status(500).render("pages/error", {
      title: "Error",
      message,
      status: 500
    });
  });

  return app;
}
