import type { Request, Response } from "express";

export const homeController = {
  index: (req: Request, res: Response) => {
    res.render("pages/home", {
      title: "Home"
    });
  }
};
