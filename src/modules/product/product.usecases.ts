import { HttpError } from "@/lib/errors/http.error";
import { ProductRepository } from "@/lib/dal/repositories/product/product.repository";
import type { ProductListParams } from "@/lib/dal/repositories/product/product.schema";

export class ProductUsecases {
  constructor(private readonly products = new ProductRepository()) {}

  async list(params: ProductListParams) {
    return this.products.list({ ...params, status: "PUBLISHED" });
  }

  async getBySlug(slug: string) {
    const product = await this.products.findBySlug(slug);
    if (!product || product.status !== "PUBLISHED")
      throw new HttpError(404, "Product not found");
    return product;
  }
}
