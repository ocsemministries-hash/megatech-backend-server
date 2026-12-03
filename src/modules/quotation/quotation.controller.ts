import type { NextFunction, Request, Response } from "express";
import { QuotationUsecases } from "./quotation.usecases";
import { toQuotationDto } from "./quotation.output";
import type {
  CreateQuotationDto,
  QuotationListQuery,
  UpdateQuotationDto,
} from "./quotation.validation";
export class QuotationController {
  constructor(private readonly quotations = new QuotationUsecases()) {}
  listAdmin = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.quotations.list(
        req.query as unknown as QuotationListQuery,
      );
      res.json({
        success: true,
        data: {
          rows: result.rows.map((r) => toQuotationDto(r as any)),
          total: result.total,
        },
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
          quotation: toQuotationDto(
            (await this.quotations.get(req.params.id as string)) as any,
          ),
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
          quotation: toQuotationDto(
            (await this.quotations.getMine(
              req.params.id as string,
              req.user!.id,
            )) as any,
          ),
        },
      });
    } catch (e) {
      next(e);
    }
  };
  listMine = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.quotations.listMine(req.user!.id);
      res.json({
        success: true,
        data: {
          rows: result.rows.map((r) => toQuotationDto(r as any)),
          total: result.total,
        },
      });
    } catch (e) {
      next(e);
    }
  };
  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res
        .status(201)
        .json({
          success: true,
          data: {
            quotation: toQuotationDto(
              (await this.quotations.create(
                req.body as CreateQuotationDto,
                req.admin!.id,
              )) as any,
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
          quotation: toQuotationDto(
            (await this.quotations.update(
              req.params.id as string,
              req.body as UpdateQuotationDto,
            )) as any,
          ),
        },
      });
    } catch (e) {
      next(e);
    }
  };
  send = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json({
        success: true,
        data: {
          quotation: toQuotationDto(
            (await this.quotations.setStatus(
              req.params.id as string,
              "SENT",
            )) as any,
          ),
        },
      });
    } catch (e) {
      next(e);
    }
  };
  accept = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json({
        success: true,
        data: {
          quotation: toQuotationDto(
            (await this.quotations.respond(
              req.params.id as string,
              req.user!.id,
              "ACCEPTED",
            )) as any,
          ),
        },
      });
    } catch (e) {
      next(e);
    }
  };
  reject = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json({
        success: true,
        data: {
          quotation: toQuotationDto(
            (await this.quotations.respond(
              req.params.id as string,
              req.user!.id,
              "REJECTED",
            )) as any,
          ),
        },
      });
    } catch (e) {
      next(e);
    }
  };
  convert = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res
        .status(201)
        .json({
          success: true,
          data: {
            order: await this.quotations.convertToOrder(
              req.params.id as string,
              req.admin!.id,
            ),
          },
        });
    } catch (e) {
      next(e);
    }
  };
}
