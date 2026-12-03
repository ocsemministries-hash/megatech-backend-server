import type { Quotation } from "@prisma/client";
export const toQuotationDto = (
  row: Quotation & { items?: unknown[]; quoteRequest?: unknown },
) => ({
  ...row,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
  validUntil: row.validUntil?.toISOString() ?? null,
  sentAt: row.sentAt?.toISOString() ?? null,
  acceptedAt: row.acceptedAt?.toISOString() ?? null,
  rejectedAt: row.rejectedAt?.toISOString() ?? null,
  items: row.items ?? [],
  quoteRequest: row.quoteRequest ?? undefined,
});
