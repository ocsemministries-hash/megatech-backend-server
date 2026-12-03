import type {
  Prisma,
  SupportPriority,
  SupportRequest,
  SupportRequestStatus,
} from "@prisma/client";
import { prisma } from "../../base/prisma.client";
import { BaseRepository } from "../../base/base.repository";
import type { ModelDelegate } from "../../base/base.repository.types";
import type { DbClient } from "../../base/transaction";
import type {
  CreateSupportRequestInput,
  SupportRequestListParams,
  UpdateSupportRequestInput,
} from "./supportRequest.schema";

export class SupportRequestRepository extends BaseRepository<
  SupportRequest,
  CreateSupportRequestInput,
  UpdateSupportRequestInput
> {
  constructor() {
    super(prisma.supportRequest as unknown as ModelDelegate<SupportRequest>);
  }

  async findByReference(
    reference: string,
    db: DbClient = prisma,
  ): Promise<SupportRequest | null> {
    return db.supportRequest.findUnique({
      where: { reference },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
  }

  async list(
    params: SupportRequestListParams = {},
    db: DbClient = prisma,
  ): Promise<{ rows: SupportRequest[]; total: number }> {
    const {
      page = 1,
      perPage = 20,
      status,
      priority,
      assignedAdminId,
      userId,
    } = params;
    const where: Prisma.SupportRequestWhereInput = {
      ...(status ? { status } : {}),
      ...(priority ? { priority } : {}),
      ...(assignedAdminId ? { assignedAdminId } : {}),
      ...(userId ? { userId } : {}),
    };
    const [rows, total] = await Promise.all([
      db.supportRequest.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: perPage,
        skip: (page - 1) * perPage,
      }),
      db.supportRequest.count({ where }),
    ]);
    return { rows, total };
  }

  async setStatus(
    id: string,
    status: SupportRequestStatus,
    db: DbClient = prisma,
  ): Promise<SupportRequest> {
    return db.supportRequest.update({
      where: { id },
      data: {
        status,
        resolvedAt: status === "RESOLVED" ? new Date() : undefined,
      },
    });
  }

  async setPriority(
    id: string,
    priority: SupportPriority,
    db: DbClient = prisma,
  ): Promise<SupportRequest> {
    return db.supportRequest.update({ where: { id }, data: { priority } });
  }
}
