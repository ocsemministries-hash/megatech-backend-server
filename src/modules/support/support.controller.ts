import type { NextFunction, Request, Response } from "express";
import { SupportUsecases } from "./support.usecases";
import type {
  CreateSupportDto,
  MessageDto,
  SupportListQuery,
  UpdateSupportDto,
} from "./support.validation";
export class SupportController {
  constructor(private readonly support = new SupportUsecases()) {}
  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res
        .status(201)
        .json({
          success: true,
          data: {
            request: await this.support.create(
              req.body as CreateSupportDto,
              req.user?.id,
            ),
          },
        });
    } catch (e) {
      next(e);
    }
  };
  mine = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json({
        success: true,
        data: {
          request: await this.support.getMine(
            req.params.id as string,
            req.user!.id,
          ),
        },
      });
    } catch (e) {
      next(e);
    }
  };
  listMine = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const r = await this.support.list({
        ...(req.query as any),
        userId: req.user!.id,
      });
      res.json({ success: true, data: r });
    } catch (e) {
      next(e);
    }
  };
  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json({
        success: true,
        data: await this.support.list(req.query as unknown as SupportListQuery),
      });
    } catch (e) {
      next(e);
    }
  };
  get = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json({
        success: true,
        data: { request: await this.support.get(req.params.id as string) },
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
          request: await this.support.update(
            req.params.id as string,
            req.body as UpdateSupportDto,
          ),
        },
      });
    } catch (e) {
      next(e);
    }
  };
  message = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res
        .status(201)
        .json({
          success: true,
          data: {
            message: await this.support.message(
              req.params.id as string,
              req.body as MessageDto,
              req.admin ? "ADMIN" : "USER",
              req.admin?.id ?? req.user?.id,
            ),
          },
        });
    } catch (e) {
      next(e);
    }
  };
}
