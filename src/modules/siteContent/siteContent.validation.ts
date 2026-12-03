import { z } from "zod";
export const contentListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
});
export const createContentSchema = z.object({
  key: z.string().trim().min(1).max(160),
  type: z.string().trim().min(1).max(80),
  title: z.string().trim().max(240).nullable().optional(),
  subtitle: z.string().trim().max(500).nullable().optional(),
  body: z.string().trim().max(20_000).nullable().optional(),
  content: z.unknown().nullable().optional(),
  media: z.unknown().nullable().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
});
export const updateContentSchema = createContentSchema.partial();
export type ContentListQuery = z.infer<typeof contentListQuerySchema>;
export type CreateContentDto = z.infer<typeof createContentSchema>;
export type UpdateContentDto = z.infer<typeof updateContentSchema>;
