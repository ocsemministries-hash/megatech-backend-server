import type { NextFunction, Request, Response } from "express";
import { MagazineUsecases } from "./magazine.usecases";

export class MagazineController {
  constructor(private readonly magazines = new MagazineUsecases()) {}
  list = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      res.json({ success: true, data: { rows: await this.magazines.list() } });
    } catch (e) {
      next(e);
    }
  };
  get = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json({
        success: true,
        data: { magazine: await this.magazines.get(req.params.id as string) },
      });
    } catch (e) {
      next(e);
    }
  };
  import = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = await this.magazines.import(
        req.body.payload,
        req.body.filename,
        req.admin!.id,
      );
      res
        .status(201)
        .json({
          success: true,
          data: { magazine: await this.magazines.get(id) },
        });
    } catch (e) {
      next(e);
    }
  };
  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = await this.magazines.save(
        req.params.id as string,
        req.body,
        req.admin!.id,
      );
      res.json({
        success: true,
        data: { magazine: await this.magazines.get(id) },
      });
    } catch (e) {
      next(e);
    }
  };
  export = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = await this.magazines.export(
        req.params.id as string,
        typeof req.query.catalogue === "string"
          ? req.query.catalogue
          : undefined,
      );
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${req.query.catalogue || "magazine"}-v${(payload as any).schemaVersion || "1"}.json"`,
      );
      res.json({ success: true, data: payload });
    } catch (e) {
      next(e);
    }
  };
  exportPdf = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const magazine = await this.magazines.get(id);
      const pdf = await this.magazines.exportPdf(
        id,
        typeof req.query.catalogue === "string"
          ? req.query.catalogue
          : undefined,
      );
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${req.query.catalogue || "megatech-magazine"}-v${magazine.currentVersion}.pdf"`,
      );
      res.send(pdf);
    } catch (e) {
      next(e);
    }
  };
}
