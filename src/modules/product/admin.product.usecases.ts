import { Prisma, type ProductStatus } from "@prisma/client";
import { HttpError } from "@/lib/errors/http.error";
import {
  assertTransition,
  PRODUCT_TRANSITIONS,
} from "@/lib/domain/domain.rules";
import { ProductRepository } from "@/lib/dal/repositories/product/product.repository";
import { ProductImportRepository } from "@/lib/dal/repositories/productImport/productImport.repository";
import { ProductImportUsecases } from "./product.import.usecases";
import type {
  CreateProductDto,
  ImportProductsDto,
  UpdateProductDto,
} from "./product.validation";

export class AdminProductUsecases {
  constructor(
    private readonly products = new ProductRepository(),
    private readonly imports = new ProductImportRepository(),
    private readonly importer = new ProductImportUsecases(),
  ) {}

  list(params: Parameters<ProductRepository["list"]>[0]) {
    return this.products.list(params);
  }

  async getById(id: string) {
    const product = await this.products.findById(id);
    if (!product) throw new HttpError(404, "Product not found");
    return product;
  }

  async create(input: CreateProductDto, adminId: string) {
    const existingSku = await this.products.findBySku(input.sku);
    if (existingSku)
      throw new HttpError(409, "A product with this SKU already exists");
    const existingSlug = await this.products.findBySlug(input.slug);
    if (existingSlug)
      throw new HttpError(409, "A product with this slug already exists");
    const { categoryId, images, ...fields } = input;
    const created = await this.products.create({
      ...fields,
      imageUrl: images?.[0] ?? input.imageUrl ?? null,
      imageUrls: toJsonInput(images),
      category: { connect: { id: categoryId } },
      specifications: toJsonInput(input.specifications),
      status: "DRAFT",
      createdById: adminId,
      updatedById: adminId,
    });
    return this.getById(created.id);
  }

  async update(id: string, input: UpdateProductDto, adminId: string) {
    const current = await this.getById(id);
    if (input.sku && input.sku !== current.sku) {
      const duplicate = await this.products.findBySku(input.sku);
      if (duplicate && duplicate.id !== id)
        throw new HttpError(409, "A product with this SKU already exists");
    }
    if (input.slug && input.slug !== current.slug) {
      const duplicate = await this.products.findBySlug(input.slug);
      if (duplicate && duplicate.id !== id)
        throw new HttpError(409, "A product with this slug already exists");
    }
    if (input.status && input.status !== current.status)
      assertTransition(PRODUCT_TRANSITIONS, current.status, input.status);
    const { categoryId, images, ...fields } = input;
    await this.products.update(id, {
      ...fields,
      ...(images
        ? { imageUrl: images[0] ?? null, imageUrls: toJsonInput(images) }
        : {}),
      ...(categoryId ? { category: { connect: { id: categoryId } } } : {}),
      specifications: toJsonInput(input.specifications),
      updatedById: adminId,
      ...(input.status === "PUBLISHED" ? { publishedAt: new Date() } : {}),
    });
    return this.getById(id);
  }

  async remove(id: string, adminId: string) {
    await this.getById(id);
    await this.products.update(id, {
      status: "ARCHIVED",
      updatedById: adminId,
    });
    return this.getById(id);
  }

  async import(input: ImportProductsDto, adminId: string) {
    return this.importer.import(input.payload, {
      filename: input.filename,
      adminId,
      apply: input.apply,
      publish: input.publish,
    });
  }

  listImports(params: Parameters<ProductImportRepository["list"]>[0]) {
    return this.imports.list(params);
  }

  async getImport(id: string) {
    const row = await this.imports.findById(id);
    if (!row) throw new HttpError(404, "Product import not found");
    return row;
  }
}

const toJsonInput = (
  value: unknown,
): Prisma.InputJsonValue | typeof Prisma.JsonNull | undefined => {
  if (value === undefined) return undefined;
  if (value === null) return Prisma.JsonNull;
  return value as Prisma.InputJsonValue;
};
