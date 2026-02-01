import type { Express } from "express";
import { homeController } from "../controllers/homeController";
import { guideController } from "../controllers/guideController";
import { componentsGuideController } from "../controllers/componentsGuideController";
import { todoController } from "../controllers/todoController";

export function registerRoutes(app: Express) {
  app.get("/", homeController.index);

  app.get("/guide/icons", guideController.icons);
  app.get("/guide/components", componentsGuideController.index);

  app.get("/todos", todoController.index);
  app.post("/todos", todoController.create);
  app.get("/todos/:id", todoController.show);
  app.get("/todos/:id/edit", todoController.edit);
  app.post("/todos/:id", todoController.update);
  app.post("/todos/:id/delete", todoController.remove);
}
