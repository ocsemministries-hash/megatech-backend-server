import type { Prisma, QuoteRequestStatus, SubmissionSource, QuotationType } from "@prisma/client";

export interface QuoteRequestListParams {
  page?: number;
  perPage?: number;
  search?: string;
  status?: QuoteRequestStatus;
  assignedAdminId?: string;
  userId?: string;
}

export type CreateQuoteRequestInput = Prisma.QuoteRequestCreateInput;
export type UpdateQuoteRequestInput = Prisma.QuoteRequestUpdateInput;

export interface PublicQuoteRequestInput {
  userId?: string;
  source: SubmissionSource;
  type?: QuotationType;
  requesterName: string;
  requesterEmail: string;
  requesterPhone: string;
  company?: string;
  sector?: string;
  location?: string;
  projectBrief: string;
  items: Array<{
    productId?: string;
    productName: string;
    productSku?: string;
    productSlug?: string;
    quantity: number;
    requestNotes?: string;
  }>;
}
