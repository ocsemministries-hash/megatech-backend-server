import type { NextFunction, Request, Response } from "express";
import { OrderUsecases } from "./order.usecases";
import { toOrderDto } from "./order.output";
import type { OrderListQuery, UpdateOrderDto } from "./order.validation";
export class OrderController {
  constructor(private readonly orders = new OrderUsecases()) {}
  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.orders.list(
        req.query as unknown as OrderListQuery,
      );
      res.json({
        success: true,
        data: { rows: result.rows.map(toOrderDto), total: result.total },
      });
    } catch (e) {
      next(e);
    }
  };
  get = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json({
        success: true,
        data: {
          order: toOrderDto(await this.orders.get(req.params.id as string)),
        },
      });
    } catch (e) {
      next(e);
    }
  };
  getMine = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json({
        success: true,
        data: {
          order: toOrderDto(
            await this.orders.getMine(req.params.id as string, req.user!.id),
          ),
        },
      });
    } catch (e) {
      next(e);
    }
  };
  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json({
        success: true,
        data: {
          order: toOrderDto(
            await this.orders.update(
              req.params.id as string,
              req.body as UpdateOrderDto,
            ),
          ),
        },
      });
    } catch (e) {
      next(e);
    }
  };
}
