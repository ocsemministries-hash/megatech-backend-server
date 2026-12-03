import type {
  Prisma,
  ProductImport,
  ProductImportStatus,
} from "@prisma/client";
import { prisma } from "../../base/prisma.client";
import { BaseRepository } from "../../base/base.repository";
import type { ModelDelegate } from "../../base/base.repository.types";
import type { DbClient } from "../../base/transaction";
import type {
  CreateProductImportInput,
  ProductImportListParams,
  UpdateProductImportInput,
} from "./productImport.schema";

export class ProductImportRepository extends BaseRepository<
  ProductImport,
  CreateProductImportInput,
  UpdateProductImportInput
> {
  constructor() {
    super(prisma.productImport as unknown as ModelDelegate<ProductImport>);
  }

  async list(
    params: ProductImportListParams = {},
    db: DbClient = prisma,
  ): Promise<{ rows: ProductImport[]; total: number }> {
    const { page = 1, perPage = 20, status, initiatedById } = params;
    const where: Prisma.ProductImportWhereInput = {
      ...(status ? { status } : {}),
      ...(initiatedById ? { initiatedById } : {}),
    };
    const [rows, total] = await Promise.all([
      db.productImport.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: perPage,
        skip: (page - 1) * perPage,
      }),
      db.productImport.count({ where }),
    ]);
    return { rows, total };
  }

  async setStatus(
    id: string,
    status: ProductImportStatus,
    data: Partial<UpdateProductImportInput> = {},
    db: DbClient = prisma,
  ): Promise<ProductImport> {
    return db.productImport.update({
      where: { id },
      data: {
        status,
        ...data,
        ...(status === "COMPLETED" || status === "FAILED"
          ? { completedAt: new Date() }
          : {}),
      },
    });
  }
}
