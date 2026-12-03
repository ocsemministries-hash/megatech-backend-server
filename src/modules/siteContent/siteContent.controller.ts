import type { NextFunction, Request, Response } from "express";
import { SiteContentUsecases } from "./siteContent.usecases";
import type {
  ContentListQuery,
  CreateContentDto,
  UpdateContentDto,
} from "./siteContent.validation";
const dto = (r: any) => ({
  ...r,
  createdAt: r.createdAt.toISOString(),
  updatedAt: r.updatedAt.toISOString(),
  publishedAt: r.publishedAt?.toISOString() ?? null,
});
export class SiteContentController {
  constructor(private readonly content = new SiteContentUsecases()) {}
  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const r = await this.content.list(
        req.query as unknown as ContentListQuery,
      );
      res.json({ success: true, data: { ...r, rows: r.rows.map(dto) } });
    } catch (e) {
      next(e);
    }
  };
  publicList = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const r = await this.content.publicList();
      res.json({
        success: true,
        data: { rows: r.rows.map(dto), total: r.total },
      });
    } catch (e) {
      next(e);
    }
  };
  getKey = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json({
        success: true,
        data: {
          content: dto(
            await this.content.getKey(req.params.key as string, true),
          ),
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
            content: dto(
              await this.content.create(
                req.body as CreateContentDto,
                req.admin!.id,
              ),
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
          content: dto(
            await this.content.update(
              req.params.id as string,
              req.body as UpdateContentDto,
            ),
          ),
        },
      });
    } catch (e) {
      next(e);
    }
  };
}
