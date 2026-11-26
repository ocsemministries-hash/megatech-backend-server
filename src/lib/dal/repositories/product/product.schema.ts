import type { Prisma, ProductStatus } from '@prisma/client';

export interface ProductListParams {
  page?: number;
  perPage?: number;
  search?: string;
  category?: string;
  brand?: string;
  status?: ProductStatus;
  featured?: boolean;
}

export type CreateProductInput = Prisma.ProductCreateInput;
export type UpdateProductInput = Prisma.ProductUpdateInput;

export interface ProductImportResult {
  totalRows: number;
  createdCount: number;
  updatedCount: number;
  skippedCount: number;
  failedCount: number;
  errors: unknown[];
}
