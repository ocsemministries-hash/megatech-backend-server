import { Router } from "express";
import { z } from "zod";
import { authenticateAdmin } from "@/middlewares/auth/authenticateAdmin.middleware";
import { rbac } from "@/middlewares/auth/authorizeRbac.middleware";
import { validate } from "@/middlewares/validate";
import { validateQuery } from "@/middlewares/validateQuery";
import { ProductCategoryController } from "./category.controller";
import {
  categoryListQuerySchema,
  createCategorySchema,
  updateCategorySchema,
} from "./category.validation";

const idSchema = z.object({ id: z.string().uuid() });
const validateId = (req: any, res: any, next: any): void => {
  if (!idSchema.safeParse(req.params).success) {
    res.status(400).json({ success: false, error: "A valid id is required" });
    return;
  }
  next();
};

export const publicCategoryRouter = (): Router => {
  const router = Router();
  router.get(
    "/",
    validateQuery(categoryListQuerySchema),
    new ProductCategoryController().listPublic,
  );
  return router;
};

export const adminCategoryRouter = (): Router => {
  const router = Router();
  const controller = new ProductCategoryController();
  router.use(authenticateAdmin, rbac("products", "view"));
  router.get("/", validateQuery(categoryListQuerySchema), controller.list);
  router.post(
    "/",
    rbac("products", "create"),
    validate(createCategorySchema),
    controller.create,
  );
  router.patch(
    "/:id",
    rbac("products", "update"),
    validateId,
    validate(updateCategorySchema),
    controller.update,
  );
  router.delete(
    "/:id",
    rbac("products", "delete"),
    validateId,
    controller.remove,
  );
  return router;
};
