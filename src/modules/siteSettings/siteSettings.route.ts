import { Router } from "express";
import { authenticateAdmin } from "@/middlewares/auth/authenticateAdmin.middleware";
import { rbac } from "@/middlewares/auth/authorizeRbac.middleware";
import { validate } from "@/middlewares/validate";
import { SiteSettingsController } from "./siteSettings.controller";
import { siteSettingsSchema } from "./siteSettings.validation";

export const publicSettingsRouter = () => {
  const router = Router();
  router.get("/", new SiteSettingsController().public);
  return router;
};

export const adminSettingsRouter = () => {
  const router = Router();
  const controller = new SiteSettingsController();
  router.use(authenticateAdmin);
  router.get("/", rbac("siteSettings", "view"), controller.adminGet);
  router.put("/", rbac("siteSettings", "update"), validate(siteSettingsSchema), controller.update);
  return router;
};
