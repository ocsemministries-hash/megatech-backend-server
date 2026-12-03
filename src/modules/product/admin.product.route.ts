import { Router } from "express";
import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { authenticateAdmin } from "@/middlewares/auth/authenticateAdmin.middleware";
import { rbac } from "@/middlewares/auth/authorizeRbac.middleware";
import { validate } from "@/middlewares/validate";
import { validateQuery } from "@/middlewares/validateQuery";
import { AdminProductController } from "./admin.product.controller";
import {
  adminProductListQuerySchema,
  createProductSchema,
  importProductsSchema,
  updateProductSchema,
} from "./product.validation";

const idSchema = z.object({ id: z.string().uuid() });
const validateId = (req: Request, res: Response, next: NextFunction): void => {
  if (!idSchema.safeParse(req.params).success) {
    res.status(400).json({ success: false, error: "A valid id is required" });
    return;
  }
  next();
};

export const adminProductRouter = (): Router => {
  const router = Router();
  const controller = new AdminProductController();
  router.use(authenticateAdmin);
  router.get(
    "/",
    rbac("products", "view"),
    validateQuery(adminProductListQuerySchema),
    controller.list,
  );
  router.get(
    "/imports",
    rbac("productImports", "view"),
    controller.listImports,
  );
  router.get(
    "/imports/:id",
    rbac("productImports", "view"),
    validateId,
    controller.getImport,
  );
  router.post(
    "/imports",
    rbac("productImports", "create"),
    validate(importProductsSchema),
    controller.importProducts,
  );
  router.get("/:id", rbac("products", "view"), validateId, controller.getById);
  router.post(
    "/",
    rbac("products", "create"),
    validate(createProductSchema),
    controller.create,
  );
  router.patch(
    "/:id",
    rbac("products", "update"),
    validateId,
    validate(updateProductSchema),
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
