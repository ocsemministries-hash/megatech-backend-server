import { Router } from "express";
import { z } from "zod";
import { authenticateAdmin } from "@/middlewares/auth/authenticateAdmin.middleware";
import { authenticateUser } from "@/middlewares/auth/authenticateUser.middleware";
import { optionalUser } from "@/middlewares/auth/optionalUser.middleware";
import { rbac } from "@/middlewares/auth/authorizeRbac.middleware";
import { validate } from "@/middlewares/validate";
import { validateQuery } from "@/middlewares/validateQuery";
import { SupportController } from "./support.controller";
import {
  createSupportSchema,
  messageSchema,
  supportListQuerySchema,
  updateSupportSchema,
} from "./support.validation";
const idSchema = z.object({ id: z.string().uuid() });
const id = (req: any, res: any, next: any) => {
  if (!idSchema.safeParse(req.params).success) {
    res.status(400).json({ success: false, error: "A valid id is required" });
    return;
  }
  next();
};
export const supportRouter = () => {
  const r = Router(),
    c = new SupportController();
  r.post("/", optionalUser, validate(createSupportSchema), c.create);
  r.get("/mine", authenticateUser, c.listMine);
  r.get("/mine/:id", authenticateUser, id, c.mine);
  r.post(
    "/:id/messages",
    authenticateUser,
    id,
    validate(messageSchema),
    c.message,
  );
  return r;
};
export const adminSupportRouter = () => {
  const r = Router(),
    c = new SupportController();
  r.use(authenticateAdmin);
  r.get(
    "/",
    rbac("supportRequests", "view"),
    validateQuery(supportListQuerySchema),
    c.list,
  );
  r.get("/:id", rbac("supportRequests", "view"), id, c.get);
  r.patch(
    "/:id",
    rbac("supportRequests", "update"),
    id,
    validate(updateSupportSchema),
    c.update,
  );
  r.post(
    "/:id/messages",
    rbac("supportRequests", "update"),
    id,
    validate(messageSchema),
    c.message,
  );
  return r;
};
