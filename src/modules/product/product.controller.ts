import type { NextFunction, Request, Response } from "express";
import { ProductUsecases } from "./product.usecases";
import { toPublicProductDto } from "./product.output";
import type { ProductListQuery } from "./product.validation";

export class ProductController {
  constructor(private readonly products = new ProductUsecases()) {}

  list = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const query = req.query as unknown as ProductListQuery;
      const result = await this.products.list(query);
      res.json({
        success: true,
        data: {
          rows: result.rows.map(toPublicProductDto),
          total: result.total,
          page: query.page,
          perPage: query.perPage,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  getBySlug = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const product = await this.products.getByIdentifier(req.params.slug as string);
      res.json({
        success: true,
        data: { product: toPublicProductDto(product) },
      });
    } catch (error) {
      next(error);
    }
  };
}
