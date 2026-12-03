import { Router } from "express";
import { z } from "zod";
import { authenticateAdmin } from "@/middlewares/auth/authenticateAdmin.middleware";
import { authenticateUser } from "@/middlewares/auth/authenticateUser.middleware";
import { rbac } from "@/middlewares/auth/authorizeRbac.middleware";
import { validate } from "@/middlewares/validate";
import { validateQuery } from "@/middlewares/validateQuery";
import { QuotationController } from "./quotation.controller";
import {
  createQuotationSchema,
  quotationListQuerySchema,
  updateQuotationSchema,
} from "./quotation.validation";
const idSchema = z.object({ id: z.string().uuid() });
const validateId = (req: any, res: any, next: any): void => {
  if (!idSchema.safeParse(req.params).success) {
    res.status(400).json({ success: false, error: "A valid id is required" });
    return;
  }
  next();
};
export const quotationRouter = (): Router => {
  const r = Router();
  const c = new QuotationController();
  r.use(authenticateUser);
  r.get("/mine", c.listMine);
  r.get("/:id", validateId, c.getMine);
  r.post("/:id/accept", validateId, c.accept);
  r.post("/:id/reject", validateId, c.reject);
  return r;
};
export const adminQuotationRouter = (): Router => {
  const r = Router();
  const c = new QuotationController();
  r.use(authenticateAdmin);
  r.get(
    "/",
    rbac("quotations", "view"),
    validateQuery(quotationListQuerySchema),
    c.listAdmin,
  );
  r.post(
    "/",
    rbac("quotations", "create"),
    validate(createQuotationSchema),
    c.create,
  );
  r.get("/:id", rbac("quotations", "view"), validateId, c.get);
  r.patch(
    "/:id",
    rbac("quotations", "update"),
    validateId,
    validate(updateQuotationSchema),
    c.update,
  );
  r.post("/:id/send", rbac("quotations", "update"), validateId, c.send);
  r.post(
    "/:id/convert-to-order",
    rbac("orders", "create"),
    validateId,
    c.convert,
  );
  return r;
};
