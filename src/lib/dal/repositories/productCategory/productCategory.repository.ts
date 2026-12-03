import type { Prisma, ProductCategory } from "@prisma/client";
import { prisma } from "../../base/prisma.client";
import { BaseRepository } from "../../base/base.repository";
import type { ModelDelegate } from "../../base/base.repository.types";
import type { DbClient } from "../../base/transaction";
import type {
  CreateProductCategoryInput,
  ProductCategoryListParams,
  UpdateProductCategoryInput,
} from "./productCategory.schema";

export class ProductCategoryRepository extends BaseRepository<
  ProductCategory,
  CreateProductCategoryInput,
  UpdateProductCategoryInput
> {
  constructor() {
    super(prisma.productCategory as unknown as ModelDelegate<ProductCategory>);
  }

  async findBySlug(
    slug: string,
    db: DbClient = prisma,
  ): Promise<ProductCategory | null> {
    return db.productCategory.findUnique({ where: { slug } });
  }

  async findByName(
    name: string,
    db: DbClient = prisma,
  ): Promise<ProductCategory | null> {
    return db.productCategory.findUnique({ where: { name } });
  }

  async list(
    params: ProductCategoryListParams = {},
    db: DbClient = prisma,
  ): Promise<{ rows: ProductCategory[]; total: number }> {
    const { published, page = 1, perPage = 100, search } = params;
    const where: Prisma.ProductCategoryWhereInput = {
      ...(published === undefined ? {} : { published }),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { slug: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    };
    const [rows, total] = await Promise.all([
      db.productCategory.findMany({
        where,
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        take: perPage,
        skip: (page - 1) * perPage,
      }),
      db.productCategory.count({ where }),
    ]);
    return { rows, total };
  }
}
