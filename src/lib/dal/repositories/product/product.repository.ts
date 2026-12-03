import type { Prisma, Product, ProductStatus } from "@prisma/client";
import { prisma } from "../../base/prisma.client";
import { BaseRepository } from "../../base/base.repository";
import type { ModelDelegate } from "../../base/base.repository.types";
import type { DbClient } from "../../base/transaction";
import type {
  CreateProductInput,
  ProductListParams,
  UpdateProductInput,
} from "./product.schema";

export type ProductWithCategory = Prisma.ProductGetPayload<{
  include: { category: true };
}>;

export class ProductRepository extends BaseRepository<
  Product,
  CreateProductInput,
  UpdateProductInput
> {
  constructor() {
    super(prisma.product as unknown as ModelDelegate<Product>);
  }

  async findById(
    id: string,
    db: DbClient = prisma,
  ): Promise<ProductWithCategory | null> {
    return db.product.findUnique({
      where: { id },
      include: { category: true },
    });
  }

  async findBySku(sku: string, db: DbClient = prisma): Promise<Product | null> {
    return db.product.findUnique({ where: { sku } });
  }

  async findBySlug(
    slug: string,
    db: DbClient = prisma,
  ): Promise<ProductWithCategory | null> {
    return db.product.findUnique({
      where: { slug },
      include: { category: true },
    });
  }

  async list(
    params: ProductListParams = {},
    db: DbClient = prisma,
  ): Promise<{ rows: ProductWithCategory[]; total: number }> {
    const {
      page = 1,
      perPage = 20,
      search,
      category,
      brand,
      status,
      featured,
    } = params;
    const where: Prisma.ProductWhereInput = {
      ...(status ? { status } : {}),
      ...(category ? { category: { slug: category } } : {}),
      ...(brand ? { brand } : {}),
      ...(featured === undefined ? {} : { featured }),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { sku: { contains: search, mode: "insensitive" } },
              { description: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    };
    const [rows, total] = await Promise.all([
      db.product.findMany({
        where,
        include: { category: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        take: perPage,
        skip: (page - 1) * perPage,
      }),
      db.product.count({ where }),
    ]);
    return { rows, total };
  }

  async setStatus(
    id: string,
    status: ProductStatus,
    db: DbClient = prisma,
  ): Promise<Product> {
    return db.product.update({
      where: { id },
      data: {
        status,
        publishedAt: status === "PUBLISHED" ? new Date() : undefined,
      },
    });
  }
}
