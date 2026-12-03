import { Router } from "express";
import { authenticateAdmin } from "@/middlewares/auth/authenticateAdmin.middleware";
import { rbac, rbacAny } from "@/middlewares/auth/authorizeRbac.middleware";
import { validate } from "@/middlewares/validate";
import { AiIntegrationError, AiService } from "@/lib/ai-integration/ai.service";
import { getConfiguredAiProviders } from "@/lib/ai-integration/ai.config";
import {
  magazinePageContentSchema,
  productContentSuggestionSchema,
} from "./ai.validation";

export const adminAiRouter = (): Router => {
  const router = Router();

  router.get(
    "/providers",
    authenticateAdmin,
    rbacAny(["products", "update"], ["magazines", "update"]),
    async (_req, res, next) => {
      try {
        res.json({
          success: true,
          data: { providers: await getConfiguredAiProviders() },
        });
      } catch (error) {
        next(error);
      }
    },
  );

  router.post(
    "/product-content",
    authenticateAdmin,
    rbac("products", "update"),
    validate(productContentSuggestionSchema),
    async (req, res, next) => {
      try {
        const suggestion = await new AiService({
          provider: req.body.provider,
          model: req.body.model,
        }).suggestProductContent(req.body);
        res.json({ success: true, data: { suggestion } });
      } catch (error) {
        if (error instanceof AiIntegrationError) {
          const status =
            error.code === "NOT_CONFIGURED"
              ? 503
              : error.code === "TIMEOUT"
                ? 504
                : 502;
          res
            .status(status)
            .json({
              success: false,
              error: error.message,
              code: error.code,
              details: error.details,
            });
          return;
        }
        next(error);
      }
    },
  );

  router.post(
    "/magazine-page-content",
    authenticateAdmin,
    rbac("magazines", "update"),
    validate(magazinePageContentSchema),
    async (req, res, next) => {
      try {
        const suggestion = await new AiService({
          provider: req.body.provider,
          model: req.body.model,
        }).suggestMagazinePageContent(req.body);
        res.json({ success: true, data: { suggestion } });
      } catch (error) {
        if (error instanceof AiIntegrationError) {
          const status =
            error.code === "NOT_CONFIGURED"
              ? 503
              : error.code === "TIMEOUT"
                ? 504
                : 502;
          res
            .status(status)
            .json({
              success: false,
              error: error.message,
              code: error.code,
              details: error.details,
            });
          return;
        }
        next(error);
      }
    },
  );

  return router;
};
