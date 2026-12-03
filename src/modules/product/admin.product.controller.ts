import type { NextFunction, Request, Response } from "express";
import { AdminProductUsecases } from "./admin.product.usecases";
import { toAdminProductDto } from "./product.output";
import type {
  AdminProductListQuery,
  CreateProductDto,
  ImportProductsDto,
  UpdateProductDto,
} from "./product.validation";

export class AdminProductController {
  constructor(private readonly products = new AdminProductUsecases()) {}

  list = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const query = req.query as unknown as AdminProductListQuery;
      const result = await this.products.list(query);
      res.json({
        success: true,
        data: {
          rows: result.rows.map(toAdminProductDto),
          total: result.total,
          page: query.page,
          perPage: query.perPage,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  getById = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      res.json({
        success: true,
        data: {
          product: toAdminProductDto(
            await this.products.getById(req.params.id as string),
          ),
        },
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
            product: toAdminProductDto(
              await this.products.create(
                req.body as CreateProductDto,
                req.admin!.id,
              ),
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
          product: toAdminProductDto(
            await this.products.update(
              req.params.id as string,
              req.body as UpdateProductDto,
              req.admin!.id,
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
      res.json({
        success: true,
        data: {
          product: toAdminProductDto(
            await this.products.remove(req.params.id as string, req.admin!.id),
          ),
        },
      });
    } catch (error) {
      next(error);
    }
  };

  importProducts = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const result = await this.products.import(
        req.body as ImportProductsDto,
        req.admin!.id,
      );
      res
        .status(result.importRecord.status === "COMPLETED" ? 201 : 200)
        .json({
          success: true,
          data: { import: result.importRecord, summary: result.summary },
        });
    } catch (error) {
      next(error);
    }
  };

  listImports = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const result = await this.products.listImports({
        page: Number(req.query.page) || 1,
        perPage: Number(req.query.perPage) || 20,
      });
      res.json({
        success: true,
        data: { rows: result.rows, total: result.total },
      });
    } catch (error) {
      next(error);
    }
  };

  getImport = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      res.json({
        success: true,
        data: {
          import: await this.products.getImport(req.params.id as string),
        },
      });
    } catch (error) {
      next(error);
    }
  };
}
