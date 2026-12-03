import { Router } from "express";
import { z } from "zod";
import { authenticateAdmin } from "@/middlewares/auth/authenticateAdmin.middleware";
import { authenticateUser } from "@/middlewares/auth/authenticateUser.middleware";
import { rbac } from "@/middlewares/auth/authorizeRbac.middleware";
import { validate } from "@/middlewares/validate";
import { validateQuery } from "@/middlewares/validateQuery";
import { OrderController } from "./order.controller";
import { orderListQuerySchema, updateOrderSchema } from "./order.validation";
const idSchema = z.object({ id: z.string().uuid() });
const validateId = (req: any, res: any, next: any) => {
  if (!idSchema.safeParse(req.params).success) {
    res.status(400).json({ success: false, error: "A valid id is required" });
    return;
  }
  next();
};
export const orderRouter = (): Router => {
  const r = Router();
  const c = new OrderController();
  r.use(authenticateUser);
  r.get("/mine", validateQuery(orderListQuerySchema), (req, res, next) => {
    req.query.userId = req.user!.id;
    return c.list(req, res, next);
  });
  r.get("/:id", validateId, c.getMine);
  return r;
};
export const adminOrderRouter = (): Router => {
  const r = Router();
  const c = new OrderController();
  r.use(authenticateAdmin);
  r.get(
    "/",
    rbac("orders", "view"),
    validateQuery(orderListQuerySchema),
    c.list,
  );
  r.get("/:id", rbac("orders", "view"), validateId, c.get);
  r.patch(
    "/:id",
    rbac("orders", "update"),
    validateId,
    validate(updateOrderSchema),
    c.update,
  );
  return r;
};
