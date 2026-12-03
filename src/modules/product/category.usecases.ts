import { HttpError } from "@/lib/errors/http.error";
import { prisma } from "@/lib/dal/base/prisma.client";
import { ProductCategoryRepository } from "@/lib/dal/repositories/productCategory/productCategory.repository";
import type {
  CreateCategoryDto,
  UpdateCategoryDto,
} from "./category.validation";

export class ProductCategoryUsecases {
  constructor(private readonly categories = new ProductCategoryRepository()) {}

  list(params: Parameters<ProductCategoryRepository["list"]>[0]) {
    return this.categories.list(params);
  }

  listPublic(params: Parameters<ProductCategoryRepository["list"]>[0]) {
    return this.categories.list({ ...params, published: true });
  }

  async create(input: CreateCategoryDto) {
    if (
      (await this.categories.findByName(input.name)) ||
      (await this.categories.findBySlug(input.slug))
    )
      throw new HttpError(
        409,
        "A category with this name or slug already exists",
      );
    return this.categories.create(input);
  }

  async update(id: string, input: UpdateCategoryDto) {
    const existing = await this.categories.findById(id);
    if (!existing) throw new HttpError(404, "Category not found");
    if (
      input.name &&
      input.name !== existing.name &&
      (await this.categories.findByName(input.name))
    )
      throw new HttpError(409, "A category with this name already exists");
    if (
      input.slug &&
      input.slug !== existing.slug &&
      (await this.categories.findBySlug(input.slug))
    )
      throw new HttpError(409, "A category with this slug already exists");
    return this.categories.update(id, input);
  }

  async remove(id: string) {
    const existing = await this.categories.findById(id);
    if (!existing) throw new HttpError(404, "Category not found");
    const productCount = await prisma.product.count({
      where: { categoryId: id },
    });
    if (productCount > 0)
      throw new HttpError(
        409,
        "Categories with products cannot be deleted; unpublish or rename it instead",
      );
    return this.categories.hardDelete(id);
  }
}
