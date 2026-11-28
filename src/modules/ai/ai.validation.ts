import { z } from 'zod';

export const productContentSuggestionSchema = z.object({
  provider: z.enum(['gemini', 'openai', 'openrouter']).optional(),
  model: z.string().trim().min(1).max(180).optional(),
  name: z.string().trim().min(1).max(240),
  shortDescription: z.string().trim().max(500).optional(),
  description: z.string().trim().max(10_000).optional(),
  specifications: z.array(z.string().trim().max(300)).max(30).optional(),
  brand: z.string().trim().max(120).optional(),
  category: z.string().trim().max(120).optional(),
  sku: z.string().trim().max(80).optional(),
});

export type ProductContentSuggestionInput = z.infer<typeof productContentSuggestionSchema>;
