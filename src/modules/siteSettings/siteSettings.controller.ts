import type { NextFunction, Request, Response } from "express";
import { prisma } from "@/lib/dal/base/prisma.client";
import type { SiteSettingsInput } from "./siteSettings.validation";

const DEFAULT_ID = "default";
const fallbackSettings: SiteSettingsInput = {
  phone: "+234 704 308 0145",
  whatsappUrl: "https://wa.me/2347043080145",
  email: "megatechpowerinitiative@gmail.com",
  address: "Victoria Island, Lagos, Nigeria",
  operationHours: "Monday to Saturday, 9am to 6pm",
  socialLinks: [
    { platform: "linkedin", url: "", enabled: false },
    { platform: "facebook", url: "", enabled: false },
    { platform: "instagram", url: "", enabled: false },
    { platform: "x", url: "", enabled: false },
  ],
  homepageMetrics: [
    { value: "5+", label: "Years in operation" },
    { value: "200+", label: "Completed projects" },
    { value: "50+", label: "Satisfied clients" },
    { value: "15+", label: "Institute partnerships" },
  ],
  showHomepageMetrics: true,
};

type StoredSettings = Omit<SiteSettingsInput, "socialLinks" | "homepageMetrics"> & {
  socialLinks: unknown;
  homepageMetrics: unknown;
};

const toDto = (settings: StoredSettings) => ({
  phone: settings.phone,
  whatsappUrl: settings.whatsappUrl,
  email: settings.email,
  address: settings.address,
  operationHours: settings.operationHours,
  socialLinks: Array.isArray(settings.socialLinks) ? settings.socialLinks : [],
  homepageMetrics: Array.isArray(settings.homepageMetrics) ? settings.homepageMetrics : [],
  showHomepageMetrics: settings.showHomepageMetrics !== false,
});

export class SiteSettingsController {
  public = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const settings = await prisma.siteSettings.findUnique({ where: { id: DEFAULT_ID } });
      res.json({ success: true, data: { settings: toDto((settings ?? fallbackSettings) as StoredSettings) } });
    } catch (error) {
      next(error);
    }
  };

  adminGet = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const settings = await prisma.siteSettings.findUnique({ where: { id: DEFAULT_ID } });
      res.json({ success: true, data: { settings: toDto((settings ?? fallbackSettings) as StoredSettings) } });
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const settings = await prisma.siteSettings.upsert({
        where: { id: DEFAULT_ID },
        update: { ...(req.body as SiteSettingsInput), updatedById: req.admin?.id },
        create: { id: DEFAULT_ID, ...(req.body as SiteSettingsInput), updatedById: req.admin?.id },
      });
      res.json({ success: true, data: { settings: toDto(settings as unknown as StoredSettings) } });
    } catch (error) {
      next(error);
    }
  };
}
