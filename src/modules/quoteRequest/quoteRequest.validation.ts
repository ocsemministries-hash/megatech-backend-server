import { z } from "zod";

const itemSchema = z.object({
  productId: z.string().uuid().optional(),
  productName: z.string().trim().min(1).max(240),
  productSku: z.string().trim().max(80).optional(),
  productSlug: z.string().trim().max(160).optional(),
  quantity: z.number().int().min(1).max(100_000).default(1),
  requestNotes: z.string().trim().max(2_000).optional(),
});

export const createQuoteRequestSchema = z.object({
  requesterName: z.string().trim().min(2).max(120),
  requesterEmail: z.string().trim().email().max(254),
  requesterPhone: z.string().trim().min(5).max(40),
  company: z.string().trim().max(160).optional(),
  sector: z.string().trim().max(100).optional(),
  location: z.string().trim().max(160).optional(),
  type: z.enum(["PRODUCT", "SERVICE"]).default("PRODUCT"),
  projectBrief: z.string().trim().min(10).max(10_000),
  items: z.array(itemSchema).min(1).max(100),
});

export const quoteRequestListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(120).optional(),
  status: z
    .enum([
      "NEW",
      "ACKNOWLEDGED",
      "IN_REVIEW",
      "QUOTED",
      "ACCEPTED",
      "CONVERTED",
      "DECLINED",
      "CANCELLED",
      "CLOSED",
    ])
    .optional(),
  assignedAdminId: z.string().uuid().optional(),
});

export const updateQuoteRequestSchema = z.object({
  status: z
    .enum([
      "NEW",
      "ACKNOWLEDGED",
      "IN_REVIEW",
      "QUOTED",
      "ACCEPTED",
      "CONVERTED",
      "DECLINED",
      "CANCELLED",
      "CLOSED",
    ])
    .optional(),
  internalNotes: z.string().trim().max(10_000).nullable().optional(),
  customerNotes: z.string().trim().max(10_000).nullable().optional(),
  assignedAdminId: z.string().uuid().nullable().optional(),
});

export type CreateQuoteRequestDto = z.infer<typeof createQuoteRequestSchema>;
export type QuoteRequestListQuery = z.infer<typeof quoteRequestListQuerySchema>;
export type UpdateQuoteRequestDto = z.infer<typeof updateQuoteRequestSchema>;
