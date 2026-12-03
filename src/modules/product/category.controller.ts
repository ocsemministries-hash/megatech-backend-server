import type { NextFunction, Request, Response } from "express";
import { ProductCategoryUsecases } from "./category.usecases";
import type {
  CategoryListQuery,
  CreateCategoryDto,
  UpdateCategoryDto,
} from "./category.validation";

const dto = (category: {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  sortOrder: number;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}) => ({
  ...category,
  createdAt: category.createdAt.toISOString(),
  updatedAt: category.updatedAt.toISOString(),
});

export class ProductCategoryController {
  constructor(private readonly categories = new ProductCategoryUsecases()) {}

  list = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const result = await this.categories.list(
        req.query as unknown as CategoryListQuery,
      );
      res.json({
        success: true,
        data: { rows: result.rows.map(dto), total: result.total },
      });
    } catch (error) {
      next(error);
    }
  };

  listPublic = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const result = await this.categories.listPublic(
        req.query as unknown as CategoryListQuery,
      );
      res.json({
        success: true,
        data: { rows: result.rows.map(dto), total: result.total },
      });
    } catch (error) {
      next(error);
    }
  };

  create = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      res
        .status(201)
        .json({
          success: true,
          data: {
            category: dto(
              await this.categories.create(req.body as CreateCategoryDto),
            ),
          },
        });
    } catch (error) {
      next(error);
    }
  };

  update = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      res.json({
        success: true,
        data: {
          category: dto(
            await this.categories.update(
              req.params.id as string,
              req.body as UpdateCategoryDto,
            ),
          ),
        },
      });
    } catch (error) {
      next(error);
    }
  };

  remove = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      await this.categories.remove(req.params.id as string);
      res.json({ success: true, data: {} });
    } catch (error) {
      next(error);
    }
  };
}
