import { Router } from "express";
import { z } from "zod";
import { authenticateAdmin } from "@/middlewares/auth/authenticateAdmin.middleware";
import { rbac } from "@/middlewares/auth/authorizeRbac.middleware";
import { validate } from "@/middlewares/validate";
import { validateQuery } from "@/middlewares/validateQuery";
import { SiteContentController } from "./siteContent.controller";
import {
  contentListQuerySchema,
  createContentSchema,
  updateContentSchema,
} from "./siteContent.validation";
const id = z.object({ id: z.string().uuid() });
const idv = (req: any, res: any, next: any) => {
  if (!id.safeParse(req.params).success) {
    res.status(400).json({ success: false, error: "A valid id is required" });
    return;
  }
  next();
};
export const publicContentRouter = () => {
  const r = Router(),
    c = new SiteContentController();
  r.get("/", c.publicList);
  r.get("/:key", c.getKey);
  return r;
};
export const adminContentRouter = () => {
  const r = Router(),
    c = new SiteContentController();
  r.use(authenticateAdmin);
  r.get(
    "/",
    rbac("siteContent", "view"),
    validateQuery(contentListQuerySchema),
    c.list,
  );
  r.post(
    "/",
    rbac("siteContent", "create"),
    validate(createContentSchema),
    c.create,
  );
  r.patch(
    "/:id",
    rbac("siteContent", "update"),
    idv,
    validate(updateContentSchema),
    c.update,
  );
  return r;
};
