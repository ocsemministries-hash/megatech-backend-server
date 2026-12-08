import express from "express";
import type { Request } from "express";
import cookieParser from "cookie-parser";
import { configureSecurityMiddleware } from "@/middlewares/security.js";
import { errorHandler } from "@/middlewares/errorHandler.js";
import { swaggerSpec } from "./doc/swagger";
import swaggerUi from "swagger-ui-express";
import { authRouter } from "@/modules/auth/auth.route";
import { userAuthRouter } from "@/modules/userAuth/userAuth.route";
import { adminRouter } from "@/modules/admin/admin.route";
import { rbacRouter } from "@/modules/rbac/rbac.route";
import { paymentsRouter } from "@/modules/payments/payments.route";
import { newsletterRouter } from "@/modules/newsletter/newsletter.route";
import { productRouter } from "@/modules/product/product.route";
import { adminProductRouter } from "@/modules/product/admin.product.route";
import {
  publicCategoryRouter,
  adminCategoryRouter,
} from "@/modules/product/category.route";
import {
  quoteRequestRouter,
  adminQuoteRequestRouter,
} from "@/modules/quoteRequest/quoteRequest.route";
import {
  quotationRouter,
  adminQuotationRouter,
} from "@/modules/quotation/quotation.route";
import { orderRouter, adminOrderRouter } from "@/modules/order/order.route";
import {
  supportRouter,
  adminSupportRouter,
} from "@/modules/support/support.route";
import {
  publicContentRouter,
  adminContentRouter,
} from "@/modules/siteContent/siteContent.route";
import { adminMediaRouter } from "@/modules/media/media.route";
import { adminCustomerRouter } from "@/modules/customer/customer.route";
import { initializeEventListeners } from "@/lib/events";
import { adminAiRouter } from "@/modules/ai/ai.route";
import { adminMagazineRouter } from "@/modules/magazine/magazine.route";
import { publicSettingsRouter, adminSettingsRouter } from "@/modules/siteSettings/siteSettings.route";

const app = express();

// Initialize all background event listeners before any route can emit
// (emitting with no listener silently drops the side effect).
initializeEventListeners();

// Standard Middlewares
app.use(
  express.json({
    // Product catalogue imports are validated again at the endpoint; keep the
    // global parser large enough for a realistic JSON catalogue.
    limit: "5mb",
    verify: (req, _res, buffer) => {
      (req as Request).rawBody = Buffer.from(buffer);
    },
  }),
); // Raw bytes also allow verification of signed provider webhooks.
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Security Middlewares
configureSecurityMiddleware(app);

app.get("/", (_req, res) => {
  res.json({
    success: true,
    name: "Megatech Backend API",
    version: "1.0.0",
    docs: "/docs",
  });
});

// Serve Swagger UI Route
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get("/docs-json", (_req, res) => {
  res.json(swaggerSpec);
});

// Modular Routes Routing
app.use("/api/v1/auth", userAuthRouter());
app.use("/api/v1/admin/auth", authRouter());
app.use("/api/v1/admin", adminRouter());
app.use("/api/v1/admin", rbacRouter());
app.use("/api/v1/payments", paymentsRouter());
app.use("/api/v1/newsletter", newsletterRouter());
app.use("/api/v1/products/categories", publicCategoryRouter());
app.use("/api/v1/products", productRouter());
app.use("/api/v1/admin/products", adminProductRouter());
app.use("/api/v1/admin/product-categories", adminCategoryRouter());
app.use("/api/v1/quote-requests", quoteRequestRouter());
app.use("/api/v1/admin/quote-requests", adminQuoteRequestRouter());
app.use("/api/v1/quotations", quotationRouter());
app.use("/api/v1/admin/quotations", adminQuotationRouter());
app.use("/api/v1/orders", orderRouter());
app.use("/api/v1/admin/orders", adminOrderRouter());
app.use("/api/v1/support-requests", supportRouter());
app.use("/api/v1/admin/support-requests", adminSupportRouter());
app.use("/api/v1/site-content", publicContentRouter());
app.use("/api/v1/site-settings", publicSettingsRouter());
app.use("/api/v1/admin/site-content", adminContentRouter());
app.use("/api/v1/admin/site-settings", adminSettingsRouter());
app.use("/api/v1/admin/media", adminMediaRouter());
app.use("/api/v1/admin/customers", adminCustomerRouter());
app.use("/api/v1/admin/ai", adminAiRouter());
app.use("/api/v1/admin/magazines", adminMagazineRouter());

// Health check
app.get("/health", (_req, res) => {
  res.json({ success: true, status: "ok" });
});

// Global Error Handler
app.use(errorHandler);

export default app;
