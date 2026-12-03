import type { Prisma, QuoteRequest, QuoteRequestStatus } from "@prisma/client";
import { prisma } from "../../base/prisma.client";
import { BaseRepository } from "../../base/base.repository";
import type { ModelDelegate } from "../../base/base.repository.types";
import type { DbClient } from "../../base/transaction";
import type {
  CreateQuoteRequestInput,
  QuoteRequestListParams,
  UpdateQuoteRequestInput,
} from "./quoteRequest.schema";

export class QuoteRequestRepository extends BaseRepository<
  QuoteRequest,
  CreateQuoteRequestInput,
  UpdateQuoteRequestInput
> {
  constructor() {
    super(prisma.quoteRequest as unknown as ModelDelegate<QuoteRequest>);
  }

  async findById(
    id: string,
    db: DbClient = prisma,
  ): Promise<(QuoteRequest & { items: unknown[] }) | null> {
    return db.quoteRequest.findUnique({
      where: { id },
      include: { items: { orderBy: { id: "asc" } } },
    }) as Promise<(QuoteRequest & { items: unknown[] }) | null>;
  }

  async findByReference(
    reference: string,
    db: DbClient = prisma,
  ): Promise<QuoteRequest | null> {
    return db.quoteRequest.findUnique({
      where: { reference },
      include: { items: true },
    });
  }

  async list(
    params: QuoteRequestListParams = {},
    db: DbClient = prisma,
  ): Promise<{ rows: QuoteRequest[]; total: number }> {
    const {
      page = 1,
      perPage = 20,
      search,
      status,
      assignedAdminId,
      userId,
    } = params;
    const where: Prisma.QuoteRequestWhereInput = {
      ...(status ? { status } : {}),
      ...(assignedAdminId ? { assignedAdminId } : {}),
      ...(userId ? { userId } : {}),
      ...(search
        ? {
            OR: [
              { reference: { contains: search, mode: "insensitive" } },
              { requesterName: { contains: search, mode: "insensitive" } },
              { requesterEmail: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    };
    const [rows, total] = await Promise.all([
      db.quoteRequest.findMany({
        where,
        include: { items: true },
        orderBy: { createdAt: "desc" },
        take: perPage,
        skip: (page - 1) * perPage,
      }),
      db.quoteRequest.count({ where }),
    ]);
    return { rows, total };
  }

  async setStatus(
    id: string,
    status: QuoteRequestStatus,
    db: DbClient = prisma,
  ): Promise<QuoteRequest> {
    return db.quoteRequest.update({
      where: { id },
      data: {
        status,
        ...(status === "ACKNOWLEDGED" ? { acknowledgedAt: new Date() } : {}),
        ...(status === "CLOSED" ? { closedAt: new Date() } : {}),
      },
    });
  }
}
