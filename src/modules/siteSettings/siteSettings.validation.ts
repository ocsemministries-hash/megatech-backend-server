import { z } from "zod";

const socialLinkSchema = z.object({
  platform: z.enum(["linkedin", "facebook", "instagram", "x"]),
  url: z.string().trim().url().or(z.literal("")),
  enabled: z.boolean(),
});
const homepageMetricSchema = z.object({
  value: z.string().trim().min(1).max(30),
  label: z.string().trim().min(1).max(100),
});

export const siteSettingsSchema = z.object({
  phone: z.string().trim().min(3).max(80),
  whatsappUrl: z.string().trim().url(),
  email: z.string().trim().email().max(320),
  address: z.string().trim().min(3).max(500),
  operationHours: z.string().trim().min(2).max(240),
  socialLinks: z.array(socialLinkSchema).max(20),
  homepageMetrics: z.array(homepageMetricSchema).max(8),
  showHomepageMetrics: z.boolean(),
});

export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
