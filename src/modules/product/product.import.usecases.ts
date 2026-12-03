import { Prisma, type Product, type ProductImport } from "@prisma/client";
import { HttpError } from "@/lib/errors/http.error";
import { prisma } from "@/lib/dal/base/prisma.client";
import { ProductImportRepository } from "@/lib/dal/repositories/productImport/productImport.repository";
import { logger } from "@/utils/logger";

type CatalogRow = {
  sku?: string;
  slug?: string;
  title?: string;
  name?: string;
  shortDescription?: string | null;
  description?: string | null;
  category?: string;
  brand?: string | null;
  specifications?: unknown;
  image?: string | null;
  imageUrl?: string | null;
  images?: string[];
  url?: string | null;
  externalUrl?: string | null;
  featured?: boolean;
  published?: boolean;
  sortOrder?: number;
};

type NormalizedProduct = {
  sku: string;
  slug: string;
  name: string;
  shortDescription: string | null;
  description: string | null;
  category: string;
  brand: string | null;
  specifications: Prisma.InputJsonValue | null;
  imageUrl: string | null;
  images: string[];
  externalUrl: string | null;
  featured: boolean;
  sortOrder: number;
  requestedStatus: "DRAFT" | "PUBLISHED";
};

const slugify = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 160);

const asJson = (value: unknown): Prisma.InputJsonValue | null => {
  if (value == null) return null;
  try {
    JSON.stringify(value);
    return value as Prisma.InputJsonValue;
  } catch {
    return null;
  }
};

const findExistingProducts = async (
  products: NormalizedProduct[],
): Promise<Product[]> => {
  const skus = products.map((product) => product.sku);
  const slugs = products.map((product) => product.slug);
  if (skus.length === 0) return [];
  return prisma.product.findMany({
    where: { OR: [{ sku: { in: skus } }, { slug: { in: slugs } }] },
  });
};

const indexExistingProducts = (
  rows: Product[],
): { bySku: Map<string, Product>; bySlug: Map<string, Product> } => ({
  bySku: new Map(rows.map((row) => [row.sku, row])),
  bySlug: new Map(rows.map((row) => [row.slug, row])),
});

const normalizePayload = (payload: unknown): CatalogRow[] => {
  if (Array.isArray(payload)) return payload as CatalogRow[];
  if (
    payload &&
    typeof payload === "object" &&
    Array.isArray((payload as { products?: unknown }).products)
  ) {
    const source = payload as {
      products: CatalogRow[];
      categories?: Array<{ name?: string } | string>;
    };
    const categories = (source.categories ?? [])
      .map((category) =>
        typeof category === "string" ? category : category.name,
      )
      .filter((category): category is string => Boolean(category));
    return source.products.map((row) => {
      if (row.category || categories.length === 0) return row;
      const title = String(row.title ?? row.name ?? "").toLowerCase();
      return {
        ...row,
        category:
          categories.find((category) =>
            title.includes(category.toLowerCase()),
          ) ?? categories[0],
      };
    });
  }
  throw new HttpError(
    400,
    "Import payload must be an array or an object with a products array",
  );
};

const normalizeRow = (row: CatalogRow, index: number): NormalizedProduct => {
  const name = String(row.name ?? row.title ?? "").trim();
  if (!name) throw new Error("Product name/title is required");
  const category =
    String(row.category ?? "Engineering Equipment").trim() ||
    "Engineering Equipment";
  const slug = slugify(row.slug ?? name);
  if (!slug) throw new Error("Product slug could not be generated");
  return {
    sku: String(
      row.sku ?? `MT-CATALOG-${String(index + 1).padStart(4, "0")}`,
    ).trim(),
    slug,
    name,
    shortDescription: row.shortDescription ?? null,
    description: row.description ?? null,
    category,
    brand: row.brand ?? null,
    specifications: asJson(row.specifications),
    imageUrl: row.images?.[0] ?? row.imageUrl ?? row.image ?? null,
    images: Array.from(
      new Set(
        (row.images ?? [row.imageUrl ?? row.image]).filter(
          (image): image is string => Boolean(image),
        ),
      ),
    ),
    externalUrl: row.externalUrl ?? row.url ?? null,
    featured: row.featured ?? index < 8,
    sortOrder: row.sortOrder ?? index,
    requestedStatus: row.published === false ? "DRAFT" : "PUBLISHED",
  };
};

export type ImportPreview = {
  totalRows: number;
  createdCount: number;
  updatedCount: number;
  skippedCount: number;
  failedCount: number;
  errors: Array<{ row: number; error: string }>;
};

export class ProductImportUsecases {
  constructor(private readonly imports = new ProductImportRepository()) {}

  async preview(
    payload: unknown,
  ): Promise<{ products: NormalizedProduct[]; summary: ImportPreview }> {
    const rows = normalizePayload(payload);
    const products: NormalizedProduct[] = [];
    const errors: Array<{ row: number; error: string }> = [];
    const seenSkus = new Set<string>();
    const seenSlugs = new Set<string>();
    for (const [index, row] of rows.entries()) {
      try {
        const product = normalizeRow(row, index);
        if (seenSkus.has(product.sku))
          throw new Error(`Duplicate SKU in import: ${product.sku}`);
        if (seenSlugs.has(product.slug))
          throw new Error(`Duplicate slug in import: ${product.slug}`);
        seenSkus.add(product.sku);
        seenSlugs.add(product.slug);
        products.push(product);
      } catch (error) {
        errors.push({
          row: index + 1,
          error: error instanceof Error ? error.message : "Invalid product row",
        });
      }
    }

    let createdCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;
    const existingRows = await findExistingProducts(products);
    const existing = indexExistingProducts(existingRows);
    for (const product of products) {
      const row =
        existing.bySku.get(product.sku) ?? existing.bySlug.get(product.slug);
      if (!row) createdCount++;
      else if (this.isUnchanged(row, product)) skippedCount++;
      else updatedCount++;
    }
    return {
      products,
      summary: {
        totalRows: rows.length,
        createdCount,
        updatedCount,
        skippedCount,
        failedCount: errors.length,
        errors,
      },
    };
  }

  async import(
    payload: unknown,
    options: {
      filename: string;
      adminId: string;
      apply: boolean;
      publish: boolean;
    },
  ): Promise<{ importRecord: ProductImport; summary: ImportPreview }> {
    const preview = await this.preview(payload);
    if (!options.apply) {
      const importRecord = await this.imports.create({
        filename: options.filename,
        status: "READY",
        totalRows: preview.summary.totalRows,
        createdCount: preview.summary.createdCount,
        updatedCount: preview.summary.updatedCount,
        skippedCount: preview.summary.skippedCount,
        failedCount: preview.summary.failedCount,
        errors: preview.summary.errors as Prisma.InputJsonValue,
        initiatedBy: { connect: { id: options.adminId } },
      });
      return { importRecord, summary: preview.summary };
    }
    const importRecord = await this.imports.create({
      filename: options.filename,
      status: "APPLYING",
      totalRows: preview.summary.totalRows,
      failedCount: preview.summary.failedCount,
      errors: preview.summary.errors as Prisma.InputJsonValue,
      initiatedBy: { connect: { id: options.adminId } },
    });
    if (preview.summary.failedCount > 0) {
      const failed = await this.imports.setStatus(importRecord.id, "FAILED", {
        createdCount: 0,
        updatedCount: 0,
        skippedCount: 0,
      });
      return { importRecord: failed, summary: preview.summary };
    }
    try {
      // A large catalogue performs several reads and writes per product. The
      // default Prisma interactive-transaction timeout is five seconds, which
      // is too short for hosted databases and causes larger imports to fail
      // after doing valid work. Keep the whole apply atomic, but give it a
      // bounded import-sized budget.
      const existingRows = await findExistingProducts(preview.products);
      const existing = indexExistingProducts(existingRows);
      const result = await prisma.$transaction(
        async (db) => {
          let createdCount = 0;
          let updatedCount = 0;
          let skippedCount = 0;
          const categoryNames = Array.from(
            new Set(preview.products.map((product) => product.category)),
          );
          const categories = new Map<string, { id: string }>();
          for (const categoryName of categoryNames) {
            const categorySlug = slugify(categoryName);
            const category = await db.productCategory.upsert({
              where: { slug: categorySlug },
              update: { name: categoryName },
              create: { slug: categorySlug, name: categoryName, sortOrder: 0 },
              select: { id: true },
            });
            categories.set(categoryName, category);
          }
          for (const product of preview.products) {
            const row =
              existing.bySku.get(product.sku) ??
              existing.bySlug.get(product.slug);
            const category = categories.get(product.category);
            if (!category)
              throw new Error(
                `Category could not be prepared: ${product.category}`,
              );
            const status = options.publish
              ? product.requestedStatus
              : (row?.status ?? "DRAFT");
            const data = {
              sku: product.sku,
              slug: product.slug,
              name: product.name,
              shortDescription: product.shortDescription,
              description: product.description,
              categoryId: category.id,
              brand: product.brand,
              specifications: product.specifications ?? undefined,
              imageUrl: product.imageUrl,
              imageUrls: product.images.length
                ? product.images
                : Prisma.JsonNull,
              externalUrl: product.externalUrl,
              featured: product.featured,
              sortOrder: product.sortOrder,
              status,
              publishedAt:
                status === "PUBLISHED"
                  ? new Date()
                  : (row?.publishedAt ?? null),
              updatedById: options.adminId,
            };
            if (!row) {
              await db.product.create({
                data: { ...data, createdById: options.adminId },
              });
              createdCount++;
            } else if (
              this.isUnchanged(row, product) &&
              (!options.publish || row.status === status)
            )
              skippedCount++;
            else {
              await db.product.update({ where: { id: row.id }, data });
              updatedCount++;
            }
          }
          return { createdCount, updatedCount, skippedCount };
        },
        { maxWait: 15_000, timeout: 120_000 },
      );
      const completed = await this.imports.setStatus(
        importRecord.id,
        "COMPLETED",
        result,
      );
      return {
        importRecord: completed,
        summary: { ...preview.summary, ...result },
      };
    } catch (error) {
      logger.error("[product-import] apply failed", {
        filename: options.filename,
        cause: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });
      const failed = await this.imports.setStatus(importRecord.id, "FAILED", {
        errors: [
          { error: error instanceof Error ? error.message : "Import failed" },
        ] as Prisma.InputJsonValue,
      });
      throw Object.assign(new Error("Product import failed"), {
        cause: error,
        importRecord: failed,
      });
    }
  }

  private isUnchanged(existing: Product, product: NormalizedProduct): boolean {
    const existingImages = Array.isArray(existing.imageUrls)
      ? existing.imageUrls
      : existing.imageUrl
        ? [existing.imageUrl]
        : [];
    return (
      existing.slug === product.slug &&
      existing.name === product.name &&
      existing.brand === product.brand &&
      existing.imageUrl === product.imageUrl &&
      JSON.stringify(existingImages) === JSON.stringify(product.images) &&
      existing.externalUrl === product.externalUrl &&
      existing.featured === product.featured &&
      existing.sortOrder === product.sortOrder
    );
  }
}
