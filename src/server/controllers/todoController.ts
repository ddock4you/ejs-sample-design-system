import type { Request, Response } from "express";
import { todoService } from "../services/todoService";

function getId(req: Request) {
  return String(req.params.id ?? "");
}

export const todoController = {
  index: (req: Request, res: Response) => {
    const todos = todoService.list();
    res.render("pages/todos/index", {
      title: "Todos",
      todos
    });
  },

  show: (req: Request, res: Response) => {
    const todo = todoService.get(getId(req));
    if (!todo) {
      return res.status(404).render("pages/error", {
        title: "Not found",
        message: "Todo not found",
        status: 404
      });
    }
    return res.render("pages/todos/show", {
      title: "Todo",
      todo
    });
  },

  edit: (req: Request, res: Response) => {
    const todo = todoService.get(getId(req));
    if (!todo) {
      return res.status(404).render("pages/error", {
        title: "Not found",
        message: "Todo not found",
        status: 404
      });
    }
    return res.render("pages/todos/edit", {
      title: "Edit Todo",
      todo
    });
  },

  create: (req: Request, res: Response) => {
    const title = String(req.body?.title ?? "");
    const created = todoService.create({ title });
    if (!created.ok) {
      const todos = todoService.list();
      return res.status(400).render("pages/todos/index", {
        title: "Todos",
        todos,
        error: created.error
      });
    }
    return res.redirect("/todos");
  },

  update: (req: Request, res: Response) => {
    const id = getId(req);
    const title = String(req.body?.title ?? "");
    const done = req.body?.done === "on" || req.body?.done === true;

    const updated = todoService.update(id, { title, done });
    if (!updated.ok) {
      return res.status(updated.status).render("pages/error", {
        title: "Error",
        message: updated.error,
        status: updated.status
      });
    }
    return res.redirect(`/todos/${id}`);
  },

  remove: (req: Request, res: Response) => {
    const removed = todoService.remove(getId(req));
    if (!removed.ok) {
      return res.status(removed.status).render("pages/error", {
        title: "Error",
        message: removed.error,
        status: removed.status
      });
    }
    return res.redirect("/todos");
  }
};
