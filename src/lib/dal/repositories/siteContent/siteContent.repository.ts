import type { Prisma, SiteContent, SiteContentStatus } from "@prisma/client";
import { prisma } from "../../base/prisma.client";
import { BaseRepository } from "../../base/base.repository";
import type { ModelDelegate } from "../../base/base.repository.types";
import type { DbClient } from "../../base/transaction";
import type {
  CreateSiteContentInput,
  SiteContentListParams,
  UpdateSiteContentInput,
} from "./siteContent.schema";

export class SiteContentRepository extends BaseRepository<
  SiteContent,
  CreateSiteContentInput,
  UpdateSiteContentInput
> {
  constructor() {
    super(prisma.siteContent as unknown as ModelDelegate<SiteContent>);
  }

  async findByKey(
    key: string,
    db: DbClient = prisma,
  ): Promise<SiteContent | null> {
    return db.siteContent.findUnique({ where: { key } });
  }

  async list(
    params: SiteContentListParams = {},
    db: DbClient = prisma,
  ): Promise<{ rows: SiteContent[]; total: number }> {
    const { page = 1, perPage = 20, status } = params;
    const where: Prisma.SiteContentWhereInput = status ? { status } : {};
    const [rows, total] = await Promise.all([
      db.siteContent.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        take: perPage,
        skip: (page - 1) * perPage,
      }),
      db.siteContent.count({ where }),
    ]);
    return { rows, total };
  }

  async setStatus(
    id: string,
    status: SiteContentStatus,
    db: DbClient = prisma,
  ): Promise<SiteContent> {
    return db.siteContent.update({
      where: { id },
      data: {
        status,
        publishedAt: status === "PUBLISHED" ? new Date() : undefined,
      },
    });
  }
}
