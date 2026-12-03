import { Router } from "express";
import { z } from "zod";
import { prisma } from "@/lib/dal/base/prisma.client";
import { authenticateAdmin } from "@/middlewares/auth/authenticateAdmin.middleware";
import { rbac } from "@/middlewares/auth/authorizeRbac.middleware";
import { validateQuery } from "@/middlewares/validateQuery";

const customerListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(50),
  search: z.string().trim().max(120).optional(),
  status: z.enum(["PENDING", "ACTIVE", "SUSPENDED"]).optional(),
});

export const adminCustomerRouter = (): Router => {
  const router = Router();
  router.get(
    "/",
    authenticateAdmin,
    rbac("customers", "view"),
    validateQuery(customerListQuerySchema),
    async (req, res, next) => {
      try {
        const query = req.query as unknown as z.infer<
          typeof customerListQuerySchema
        >;
        const search = query.search
          ? {
              OR: [
                {
                  firstName: {
                    contains: query.search,
                    mode: "insensitive" as const,
                  },
                },
                {
                  lastName: {
                    contains: query.search,
                    mode: "insensitive" as const,
                  },
                },
                {
                  email: {
                    contains: query.search,
                    mode: "insensitive" as const,
                  },
                },
              ],
            }
          : {};
        const where = {
          ...search,
          ...(query.status ? { status: query.status } : {}),
        };
        const [rows, total] = await prisma.$transaction([
          prisma.user.findMany({
            where,
            orderBy: { createdAt: "desc" },
            skip: (query.page - 1) * query.perPage,
            take: query.perPage,
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              status: true,
              createdAt: true,
              quoteRequests: { select: { id: true } },
              orders: { select: { id: true } },
            },
          }),
          prisma.user.count({ where }),
        ]);
        res.json({
          success: true,
          data: {
            rows: rows.map((row) => ({
              id: row.id,
              name: `${row.firstName} ${row.lastName}`.trim(),
              email: row.email,
              company: "—",
              activity: `${row.quoteRequests.length} quotation${row.quoteRequests.length === 1 ? "" : "s"} · ${row.orders.length} order${row.orders.length === 1 ? "" : "s"}`,
              status: row.status,
              createdAt: row.createdAt.toISOString(),
            })),
            total,
            page: query.page,
            perPage: query.perPage,
          },
        });
      } catch (error) {
        next(error);
      }
    },
  );
  return router;
};
