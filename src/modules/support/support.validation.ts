import { z } from "zod";
export const createSupportSchema = z.object({
  requesterName: z.string().trim().min(2).max(120),
  requesterEmail: z.string().email().max(254),
  requesterPhone: z.string().trim().max(40).optional(),
  subject: z.string().trim().min(3).max(240),
  description: z.string().trim().min(10).max(10_000),
  category: z.string().trim().max(100).optional(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).default("NORMAL"),
  quoteRequestId: z.string().uuid().optional(),
  orderId: z.string().uuid().optional(),
  productId: z.string().uuid().optional(),
});
export const supportListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
  status: z
    .enum(["OPEN", "IN_PROGRESS", "WAITING_ON_CUSTOMER", "RESOLVED", "CLOSED"])
    .optional(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).optional(),
  userId: z.string().uuid().optional(),
});
export const updateSupportSchema = z.object({
  status: z
    .enum(["OPEN", "IN_PROGRESS", "WAITING_ON_CUSTOMER", "RESOLVED", "CLOSED"])
    .optional(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).optional(),
  assignedAdminId: z.string().uuid().nullable().optional(),
  internalNotes: z.string().trim().max(10_000).nullable().optional(),
});
export const messageSchema = z.object({
  body: z.string().trim().min(1).max(10_000),
  internal: z.boolean().default(false),
});
export type CreateSupportDto = z.infer<typeof createSupportSchema>;
export type SupportListQuery = z.infer<typeof supportListQuerySchema>;
export type UpdateSupportDto = z.infer<typeof updateSupportSchema>;
export type MessageDto = z.infer<typeof messageSchema>;
