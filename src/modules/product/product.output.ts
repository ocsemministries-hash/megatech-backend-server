import type { Product } from "@prisma/client";
import type { ProductWithCategory } from "@/lib/dal/repositories/product/product.repository";

export const toPublicProductDto = (product: ProductWithCategory) => ({
  id: product.id,
  sku: product.sku,
  slug: product.slug,
  name: product.name,
  shortDescription: product.shortDescription,
  description: product.description,
  category: {
    id: product.category.id,
    slug: product.category.slug,
    name: product.category.name,
  },
  categoryId: product.category.id,
  categorySlug: product.category.slug,
  brand: product.brand,
  specifications: product.specifications,
  imageUrl: product.imageUrl,
  images: normaliseProductImages(product.imageUrls, product.imageUrl),
  externalUrl: product.externalUrl,
  featured: product.featured,
});

const normaliseProductImages = (
  value: unknown,
  legacyImage: string | null,
): string[] => {
  const images = Array.isArray(value)
    ? value.filter(
        (item): item is string => typeof item === "string" && item.length > 0,
      )
    : [];
  return Array.from(
    new Set([...images, ...(legacyImage ? [legacyImage] : [])]),
  );
};

export const toAdminProductDto = (product: ProductWithCategory) => ({
  ...toPublicProductDto(product),
  category: product.category.name,
  status: product.status,
  sortOrder: product.sortOrder,
  publishedAt: product.publishedAt?.toISOString() ?? null,
  createdById: product.createdById,
  updatedById: product.updatedById,
  createdAt: product.createdAt.toISOString(),
  updatedAt: product.updatedAt.toISOString(),
});
