import { HttpError } from "@/lib/errors/http.error";
import { ProductRepository } from "@/lib/dal/repositories/product/product.repository";
import type { ProductListParams } from "@/lib/dal/repositories/product/product.schema";

export class ProductUsecases {
  constructor(private readonly products = new ProductRepository()) {}

  async list(params: ProductListParams) {
    return this.products.list({ ...params, status: "PUBLISHED" });
  }

  async getByIdentifier(identifier: string) {
    const product = /^[0-9a-f-]{36}$/i.test(identifier)
      ? await this.products.findById(identifier)
      : await this.products.findBySlug(identifier);
    if (!product || product.status !== "PUBLISHED")
      throw new HttpError(404, "Product not found");
    return product;
  }

  async getBySlug(slug: string) {
    return this.getByIdentifier(slug);
  }
}
