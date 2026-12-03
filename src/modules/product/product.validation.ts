import { z } from "zod";

const booleanQuery = z
  .enum(["true", "false"])
  .transform((value) => value === "true");

export const productListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(120).optional(),
  category: z.string().trim().max(120).optional(),
  brand: z.string().trim().max(120).optional(),
  featured: booleanQuery.optional(),
});

export const adminProductListQuerySchema = productListQuerySchema.extend({
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
});

const productWriteFields = {
  sku: z.string().trim().min(1).max(80),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().trim().min(1).max(240),
  shortDescription: z.string().trim().max(500).nullable().optional(),
  description: z.string().trim().max(10_000).nullable().optional(),
  categoryId: z.string().uuid(),
  brand: z.string().trim().max(120).nullable().optional(),
  specifications: z.unknown().nullable().optional(),
  imageUrl: z.string().trim().url().max(2_000).nullable().optional(),
  images: z.array(z.string().trim().url().max(2_000)).max(20).optional(),
  externalUrl: z.string().trim().url().max(2_000).nullable().optional(),
  featured: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(1_000_000).optional(),
};

export const createProductSchema = z.object(productWriteFields);
export const updateProductSchema = createProductSchema.partial().extend({
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
});

export const importProductsSchema = z.object({
  filename: z.string().trim().min(1).max(255).default("catalog.json"),
  payload: z.unknown(),
  apply: z.boolean().default(false),
  publish: z.boolean().default(false),
});

export type ProductListQuery = z.infer<typeof productListQuerySchema>;
export type AdminProductListQuery = z.infer<typeof adminProductListQuerySchema>;
export type CreateProductDto = z.infer<typeof createProductSchema>;
export type UpdateProductDto = z.infer<typeof updateProductSchema>;
export type ImportProductsDto = z.infer<typeof importProductsSchema>;
