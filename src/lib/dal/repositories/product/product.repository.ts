import type { Prisma, Product, ProductStatus } from '@prisma/client';
import { prisma } from '../../base/prisma.client';
import { BaseRepository } from '../../base/base.repository';
import type { ModelDelegate } from '../../base/base.repository.types';
import type { DbClient } from '../../base/transaction';
import type { CreateProductInput, ProductListParams, UpdateProductInput } from './product.schema';

export class ProductRepository extends BaseRepository<Product, CreateProductInput, UpdateProductInput> {
  constructor() {
    super(prisma.product as unknown as ModelDelegate<Product>);
  }

  async findBySku(sku: string, db: DbClient = prisma): Promise<Product | null> {
    return db.product.findUnique({ where: { sku } });
  }

  async findBySlug(slug: string, db: DbClient = prisma): Promise<Product | null> {
    return db.product.findUnique({ where: { slug } });
  }

  async list(params: ProductListParams = {}, db: DbClient = prisma): Promise<{ rows: Product[]; total: number }> {
    const { page = 1, perPage = 20, search, category, brand, status, featured } = params;
    const where: Prisma.ProductWhereInput = {
      ...(status ? { status } : {}),
      ...(category ? { category } : {}),
      ...(brand ? { brand } : {}),
      ...(featured === undefined ? {} : { featured }),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { sku: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
    const [rows, total] = await Promise.all([
      db.product.findMany({ where, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }], take: perPage, skip: (page - 1) * perPage }),
      db.product.count({ where }),
    ]);
    return { rows, total };
  }

  async setStatus(id: string, status: ProductStatus, db: DbClient = prisma): Promise<Product> {
    return db.product.update({
      where: { id },
      data: { status, publishedAt: status === 'PUBLISHED' ? new Date() : undefined },
    });
  }
}
