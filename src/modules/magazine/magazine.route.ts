import { Router } from "express";
import { z } from "zod";
import { authenticateAdmin } from "@/middlewares/auth/authenticateAdmin.middleware";
import { rbac } from "@/middlewares/auth/authorizeRbac.middleware";
import { validate } from "@/middlewares/validate";
import { MagazineController } from "./magazine.controller";
import {
  importMagazineSchema,
  updateMagazineSchema,
} from "./magazine.validation";

const validateId = (req: any, res: any, next: any) => {
  if (!z.string().uuid().safeParse(req.params.id).success)
    return res
      .status(400)
      .json({ success: false, error: "A valid id is required" });
  next();
};
export const adminMagazineRouter = (): Router => {
  const router = Router();
  const controller = new MagazineController();
  router.use(authenticateAdmin);
  router.get("/", rbac("magazines", "view"), controller.list);
  router.get(
    "/:id/export.pdf",
    rbac("magazines", "export"),
    validateId,
    controller.exportPdf,
  );
  router.get(
    "/:id/export",
    rbac("magazines", "export"),
    validateId,
    controller.export,
  );
  router.get("/:id", rbac("magazines", "view"), validateId, controller.get);
  router.post(
    "/imports",
    rbac("magazineImports", "create"),
    validate(importMagazineSchema),
    controller.import,
  );
  router.patch(
    "/:id",
    rbac("magazines", "update"),
    validateId,
    validate(updateMagazineSchema),
    controller.update,
  );
  return router;
};
