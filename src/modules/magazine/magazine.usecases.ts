import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/dal/base/prisma.client";
import { badRequest, notFound } from "@/lib/errors/http.error";
import type { MagazinePayload, UpdateMagazineDto } from "./magazine.validation";
import { buildMagazinePdf } from "./magazine.pdf";

const slugify = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80) || "catalogue";
const json = (value: unknown): Prisma.InputJsonValue =>
  value as Prisma.InputJsonValue;
const MARKET_TITLE = "MegaTech Technical Training Catalogue";
const MARKET_EDITION = "MegaTech 2026 Product Catalogue";
const MARKET_SLUG = "megatech-technical-training-catalogue";

function marketPayload(payload: any): any {
  if (payload?.magazine?.slug !== "dolang-education-catalogue") return payload;
  return {
    ...payload,
    magazine: {
      ...payload.magazine,
      slug: MARKET_SLUG,
      title: MARKET_TITLE,
      edition: MARKET_EDITION,
      description:
        "MegaTech curated technical training products and catalogue solutions.",
    },
  };
}

function normalise(payload: MagazinePayload): MagazinePayload {
  return {
    ...payload,
    catalogues: payload.catalogues.map((catalogue, catalogueIndex) => ({
      ...catalogue,
      slug: catalogue.slug || slugify(catalogue.title),
      sections: (catalogue.sections ?? []).map((section, sectionIndex) => ({
        ...section,
        slug: (section as any).slug || slugify(section.title),
        sortOrder: (section as any).sortOrder ?? sectionIndex,
      })),
      products: (catalogue.products ?? []).map((product, productIndex) => ({
        ...product,
        sectionSlug:
          (product as any).sectionSlug ||
          ((catalogue.sections ?? [])[0] as any)?.slug ||
          undefined,
        sortOrder: (product as any).sortOrder ?? productIndex,
      })),
      sortOrder: (catalogue as any).sortOrder ?? catalogueIndex,
    })),
  };
}

export class MagazineUsecases {
  async list() {
    const rows = await prisma.magazine.findMany({
      orderBy: { updatedAt: "desc" },
      include: { _count: { select: { catalogues: true } } },
    });
    return rows.map((row) =>
      row.slug === "dolang-education-catalogue"
        ? {
            ...row,
            slug: MARKET_SLUG,
            title: MARKET_TITLE,
            edition: MARKET_EDITION,
          }
        : row,
    );
  }

  async get(id: string) {
    const magazine = await prisma.magazine.findUnique({
      where: { id },
      include: {
        catalogues: {
          orderBy: { sortOrder: "asc" },
          include: {
            sections: { orderBy: { sortOrder: "asc" } },
            entries: { orderBy: { sortOrder: "asc" } },
          },
        },
        versions: { orderBy: { version: "desc" }, take: 20 },
      },
    });
    if (!magazine) throw notFound("Magazine not found");
    return magazine.slug === "dolang-education-catalogue"
      ? {
          ...magazine,
          slug: MARKET_SLUG,
          title: MARKET_TITLE,
          edition: MARKET_EDITION,
          description:
            "MegaTech curated technical training products and catalogue solutions.",
          sourcePayload: marketPayload(magazine.sourcePayload),
        }
      : magazine;
  }

  async import(payload: MagazinePayload, filename: string, adminId: string) {
    const data = normalise(payload);
    const slug = data.magazine.slug || slugify(data.magazine.title);
    const existing = await prisma.magazine.findFirst({
      where: { slug: { in: [slug, "dolang-education-catalogue"] } },
    });
    if (existing)
      return this.save(
        existing.id,
        { payload: data, sourceFilename: filename },
        adminId,
      );
    return prisma.$transaction(
      async (tx) => {
        const magazine = await tx.magazine.create({
          data: {
            slug,
            title: data.magazine.title,
            edition: data.magazine.edition ?? null,
            description: data.magazine.description ?? null,
            coverImageUrl: data.magazine.coverImageUrl ?? null,
            sourceFilename: filename,
            sourcePayload: json(data),
            createdById: adminId,
            updatedById: adminId,
          },
        });
        await this.replaceChildren(tx, magazine.id, data);
        await tx.magazineVersion.create({
          data: {
            magazineId: magazine.id,
            version: 1,
            payload: json(data),
            createdById: adminId,
          },
        });
        return magazine.id;
      },
      { maxWait: 15_000, timeout: 120_000 },
    );
  }

  async save(id: string, input: UpdateMagazineDto, adminId: string) {
    const existing = await prisma.magazine.findUnique({ where: { id } });
    if (!existing) throw notFound("Magazine not found");
    const data = normalise(input.payload);
    return prisma.$transaction(
      async (tx) => {
        const updated = await tx.magazine.update({
          where: { id },
          data: {
            slug: data.magazine.slug || existing.slug,
            title: data.magazine.title,
            edition: data.magazine.edition ?? null,
            description: data.magazine.description ?? null,
            coverImageUrl: data.magazine.coverImageUrl ?? null,
            sourceFilename: input.sourceFilename ?? existing.sourceFilename,
            sourcePayload: json(data),
            status: input.status,
            currentVersion: { increment: 1 },
            updatedById: adminId,
          },
        });
        await this.replaceChildren(tx, id, data);
        await tx.magazineVersion.create({
          data: {
            magazineId: id,
            version: updated.currentVersion,
            payload: json(data),
            createdById: adminId,
          },
        });
        return updated.id;
      },
      { maxWait: 15_000, timeout: 120_000 },
    );
  }

  async export(id: string, catalogueSlug?: string) {
    const magazine = await prisma.magazine.findUnique({
      where: { id },
      include: {
        catalogues: {
          orderBy: { sortOrder: "asc" },
          include: {
            sections: { orderBy: { sortOrder: "asc" } },
            entries: { orderBy: { sortOrder: "asc" } },
          },
        },
      },
    });
    if (!magazine) throw notFound("Magazine not found");
    const payload = magazine.sourcePayload as any;
    if (!catalogueSlug) return marketPayload(payload);
    const catalogue = payload.catalogues?.find(
      (item: any) => item.slug === catalogueSlug,
    );
    if (!catalogue) throw badRequest("Catalogue not found in magazine");
    return {
      schemaVersion: payload.schemaVersion,
      magazine: marketPayload(payload).magazine,
      catalogues: [catalogue],
    };
  }

  async exportPdf(id: string, catalogueSlug?: string) {
    return buildMagazinePdf(await this.export(id, catalogueSlug));
  }

  private async replaceChildren(
    tx: any,
    magazineId: string,
    data: MagazinePayload,
  ) {
    await tx.magazineCatalogue.deleteMany({ where: { magazineId } });
    for (const [catalogueIndex, catalogue] of data.catalogues.entries()) {
      const created = await tx.magazineCatalogue.create({
        data: {
          magazineId,
          slug: catalogue.slug || slugify(catalogue.title),
          title: catalogue.title,
          description: catalogue.description ?? null,
          sortOrder: (catalogue as any).sortOrder ?? catalogueIndex,
          sourceData: json(catalogue),
        },
      });
      const sectionIds = new Map<string, string>();
      for (const [sectionIndex, section] of (
        (catalogue.sections ?? []) as any[]
      ).entries()) {
        const row = await tx.magazineSection.create({
          data: {
            catalogueId: created.id,
            slug: section.slug || slugify(section.title),
            title: section.title,
            description: section.description ?? null,
            pageStart: section.pageStart ?? null,
            pageEnd: section.pageEnd ?? null,
            sortOrder: section.sortOrder ?? sectionIndex,
            sourceData: json(section),
          },
        });
        sectionIds.set(section.slug || slugify(section.title), row.id);
      }
      const products = (catalogue.products ?? []) as any[];
      if (products.length > 0) {
        const defaultSectionId = sectionIds.values().next().value ?? null;
        // Product entries have no generated IDs that need to be reused while
        // importing. Write them in one batch instead of keeping the database
        // transaction open for one network round-trip per product.
        await tx.magazineProductEntry.createMany({
          data: products.map((product, productIndex) => ({
            catalogueId: created.id,
            sectionId: product.sectionSlug
              ? (sectionIds.get(product.sectionSlug) ?? null)
              : defaultSectionId,
            code: product.code ?? product.sku ?? null,
            name: product.name,
            description: product.description ?? null,
            sortOrder: product.sortOrder ?? productIndex,
            sourceData: json(product),
          })),
        });
      }
    }
  }
}
