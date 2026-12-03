import type { NextFunction, Request, Response } from "express";
import { QuoteRequestUsecases } from "./quoteRequest.usecases";
import { toQuoteRequestDto } from "./quoteRequest.output";
import type {
  CreateQuoteRequestDto,
  QuoteRequestListQuery,
  UpdateQuoteRequestDto,
} from "./quoteRequest.validation";

export class QuoteRequestController {
  constructor(private readonly requests = new QuoteRequestUsecases()) {}
  create = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const row = await this.requests.create(
        req.body as CreateQuoteRequestDto,
        req.user ? { id: req.user.id } : null,
      );
      res
        .status(201)
        .json({
          success: true,
          data: { request: toQuoteRequestDto(row as any) },
        });
    } catch (error) {
      next(error);
    }
  };
  listMine = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const result = await this.requests.listMine(req.user!.id);
      res.json({
        success: true,
        data: {
          rows: result.rows.map((row) => toQuoteRequestDto(row as any)),
          total: result.total,
        },
      });
    } catch (error) {
      next(error);
    }
  };
  getMine = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      res.json({
        success: true,
        data: {
          request: toQuoteRequestDto(
            (await this.requests.getMine(
              req.params.id as string,
              req.user!.id,
            )) as any,
          ),
        },
      });
    } catch (error) {
      next(error);
    }
  };
  listAdmin = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const result = await this.requests.listAdmin(
        req.query as unknown as QuoteRequestListQuery,
      );
      res.json({
        success: true,
        data: {
          rows: result.rows.map((row) => toQuoteRequestDto(row as any)),
          total: result.total,
        },
      });
    } catch (error) {
      next(error);
    }
  };
  getAdmin = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      res.json({
        success: true,
        data: {
          request: toQuoteRequestDto(
            (await this.requests.getAdmin(req.params.id as string)) as any,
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
          request: toQuoteRequestDto(
            (await this.requests.update(
              req.params.id as string,
              req.body as UpdateQuoteRequestDto,
            )) as any,
          ),
        },
      });
    } catch (error) {
      next(error);
    }
  };
}
