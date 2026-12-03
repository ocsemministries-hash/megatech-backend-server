import { z } from "zod";

const lineSchema = z.object({
  description: z.string().trim().min(1).max(500),
  quantity: z.number().int().positive().max(100_000),
  unitPriceMinor: z.number().int().nonnegative().max(2_000_000_000),
});
export const quotationListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
  status: z
    .enum(["DRAFT", "SENT", "ACCEPTED", "REJECTED", "EXPIRED", "CONVERTED"])
    .optional(),
  userId: z.string().uuid().optional(),
});
export const createQuotationSchema = z.object({
  quoteRequestId: z.string().uuid(),
  currency: z.enum(["NGN", "USD", "GBP"]).default("NGN"),
  adjustmentMinor: z
    .number()
    .int()
    .min(-2_000_000_000)
    .max(2_000_000_000)
    .default(0),
  validUntil: z.string().datetime().optional(),
  terms: z.string().trim().max(10_000).optional(),
  notes: z.string().trim().max(10_000).optional(),
  items: z.array(lineSchema).min(1).max(100),
});
export const updateQuotationSchema = z.object({
  status: z
    .enum(["DRAFT", "SENT", "ACCEPTED", "REJECTED", "EXPIRED", "CONVERTED"])
    .optional(),
  adjustmentMinor: z
    .number()
    .int()
    .min(-2_000_000_000)
    .max(2_000_000_000)
    .optional(),
  validUntil: z.string().datetime().nullable().optional(),
  terms: z.string().trim().max(10_000).nullable().optional(),
  notes: z.string().trim().max(10_000).nullable().optional(),
});
export type QuotationListQuery = z.infer<typeof quotationListQuerySchema>;
export type CreateQuotationDto = z.infer<typeof createQuotationSchema>;
export type UpdateQuotationDto = z.infer<typeof updateQuotationSchema>;
