import type { Prisma, Quotation, QuotationStatus } from "@prisma/client";
import { prisma } from "../../base/prisma.client";
import { BaseRepository } from "../../base/base.repository";
import type { ModelDelegate } from "../../base/base.repository.types";
import type { DbClient } from "../../base/transaction";
import type {
  CreateQuotationInput,
  QuotationListParams,
  UpdateQuotationInput,
} from "./quotation.schema";

export class QuotationRepository extends BaseRepository<
  Quotation,
  CreateQuotationInput,
  UpdateQuotationInput
> {
  constructor() {
    super(prisma.quotation as unknown as ModelDelegate<Quotation>);
  }

  async findByQuoteNumber(
    quoteNumber: string,
    db: DbClient = prisma,
  ): Promise<Quotation | null> {
    return db.quotation.findUnique({
      where: { quoteNumber },
      include: { items: true },
    });
  }

  async list(
    params: QuotationListParams = {},
    db: DbClient = prisma,
  ): Promise<{ rows: Quotation[]; total: number }> {
    const { page = 1, perPage = 20, status, userId, quoteRequestId } = params;
    const where: Prisma.QuotationWhereInput = {
      ...(status ? { status } : {}),
      ...(userId ? { userId } : {}),
      ...(quoteRequestId ? { quoteRequestId } : {}),
    };
    const [rows, total] = await Promise.all([
      db.quotation.findMany({
        where,
        include: { items: true },
        orderBy: { createdAt: "desc" },
        take: perPage,
        skip: (page - 1) * perPage,
      }),
      db.quotation.count({ where }),
    ]);
    return { rows, total };
  }

  async setStatus(
    id: string,
    status: QuotationStatus,
    db: DbClient = prisma,
  ): Promise<Quotation> {
    return db.quotation.update({
      where: { id },
      data: {
        status,
        ...(status === "SENT" ? { sentAt: new Date() } : {}),
        ...(status === "ACCEPTED" ? { acceptedAt: new Date() } : {}),
        ...(status === "REJECTED" ? { rejectedAt: new Date() } : {}),
      },
    });
  }
}
