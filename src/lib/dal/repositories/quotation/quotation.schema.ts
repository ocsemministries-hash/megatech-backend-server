import type { Prisma, QuotationStatus } from "@prisma/client";

export interface QuotationListParams {
  page?: number;
  perPage?: number;
  status?: QuotationStatus;
  userId?: string;
  quoteRequestId?: string;
}

export type CreateQuotationInput = Prisma.QuotationCreateInput;
export type UpdateQuotationInput = Prisma.QuotationUpdateInput;
