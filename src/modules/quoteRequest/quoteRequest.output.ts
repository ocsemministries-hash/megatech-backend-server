import type { QuoteRequest } from "@prisma/client";

export const toQuoteRequestDto = (
  row: QuoteRequest & { items?: unknown[] },
) => ({
  id: row.id,
  reference: row.reference,
  userId: row.userId,
  requesterName: row.requesterName,
  requesterEmail: row.requesterEmail,
  requesterPhone: row.requesterPhone,
  company: row.company,
  sector: row.sector,
  location: row.location,
  projectBrief: row.projectBrief,
  source: row.source,
  status: row.status,
  internalNotes: row.internalNotes,
  customerNotes: row.customerNotes,
  assignedAdminId: row.assignedAdminId,
  items: row.items ?? [],
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
  acknowledgedAt: row.acknowledgedAt?.toISOString() ?? null,
  closedAt: row.closedAt?.toISOString() ?? null,
});
