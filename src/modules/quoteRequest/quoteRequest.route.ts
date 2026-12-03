import { Router } from "express";
import { z } from "zod";
import { authenticateAdmin } from "@/middlewares/auth/authenticateAdmin.middleware";
import { authenticateUser } from "@/middlewares/auth/authenticateUser.middleware";
import { optionalUser } from "@/middlewares/auth/optionalUser.middleware";
import { rbac } from "@/middlewares/auth/authorizeRbac.middleware";
import { validate } from "@/middlewares/validate";
import { validateQuery } from "@/middlewares/validateQuery";
import { QuoteRequestController } from "./quoteRequest.controller";
import {
  createQuoteRequestSchema,
  quoteRequestListQuerySchema,
  updateQuoteRequestSchema,
} from "./quoteRequest.validation";

const idSchema = z.object({ id: z.string().uuid() });
const validateId = (req: any, res: any, next: any): void => {
  if (!idSchema.safeParse(req.params).success) {
    res.status(400).json({ success: false, error: "A valid id is required" });
    return;
  }
  next();
};

export const quoteRequestRouter = (): Router => {
  const router = Router();
  const controller = new QuoteRequestController();
  router.post(
    "/",
    optionalUser,
    validate(createQuoteRequestSchema),
    controller.create,
  );
  router.get("/mine", authenticateUser, controller.listMine);
  router.get("/mine/:id", authenticateUser, validateId, controller.getMine);
  return router;
};
export const adminQuoteRequestRouter = (): Router => {
  const router = Router();
  const controller = new QuoteRequestController();
  router.use(authenticateAdmin);
  router.get(
    "/",
    rbac("quotes", "view"),
    validateQuery(quoteRequestListQuerySchema),
    controller.listAdmin,
  );
  router.get("/:id", rbac("quotes", "view"), validateId, controller.getAdmin);
  router.patch(
    "/:id",
    rbac("quotes", "update"),
    validateId,
    validate(updateQuoteRequestSchema),
    controller.update,
  );
  return router;
};
