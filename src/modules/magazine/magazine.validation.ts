import { z } from "zod";

const jsonValue = z.unknown();
export const magazinePayloadSchema = z
  .object({
    schemaVersion: z.string().min(1).default("1.0.0"),
    magazine: z
      .object({
        slug: z.string().min(1).optional(),
        title: z.string().min(1),
        edition: z.string().optional().nullable(),
        description: z.string().optional().nullable(),
        coverImageUrl: z.string().url().optional().nullable(),
      })
      .passthrough(),
    catalogues: z
      .array(
        z
          .object({
            slug: z.string().min(1).optional(),
            title: z.string().min(1),
            description: z.string().optional().nullable(),
            sections: z
              .array(z.object({ title: z.string().min(1) }).passthrough())
              .optional(),
            products: z
              .array(z.object({ name: z.string().min(1) }).passthrough())
              .optional(),
          })
          .passthrough(),
      )
      .min(1),
  })
  .passthrough();

export const importMagazineSchema = z.object({
  filename: z.string().min(1).max(255).default("magazine.json"),
  payload: magazinePayloadSchema,
});

export const updateMagazineSchema = z.object({
  payload: magazinePayloadSchema,
  sourceFilename: z.string().max(255).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
});

export type MagazinePayload = z.infer<typeof magazinePayloadSchema>;
export type ImportMagazineDto = z.infer<typeof importMagazineSchema>;
export type UpdateMagazineDto = z.infer<typeof updateMagazineSchema>;
