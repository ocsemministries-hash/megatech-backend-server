import type { Prisma } from '@prisma/client';

export interface ProductCategoryListParams {
  published?: boolean;
  page?: number;
  perPage?: number;
  search?: string;
}

export type CreateProductCategoryInput = Prisma.ProductCategoryCreateInput;
export type UpdateProductCategoryInput = Prisma.ProductCategoryUpdateInput;
