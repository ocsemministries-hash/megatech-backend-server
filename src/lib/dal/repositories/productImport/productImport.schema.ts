import type { Prisma, ProductImportStatus } from "@prisma/client";

export interface ProductImportListParams {
  page?: number;
  perPage?: number;
  status?: ProductImportStatus;
  initiatedById?: string;
}

export type CreateProductImportInput = Prisma.ProductImportCreateInput;
export type UpdateProductImportInput = Prisma.ProductImportUpdateInput;
