import type { Prisma, SiteContentStatus } from '@prisma/client';

export interface SiteContentListParams {
  page?: number;
  perPage?: number;
  status?: SiteContentStatus;
}

export type CreateSiteContentInput = Prisma.SiteContentCreateInput;
export type UpdateSiteContentInput = Prisma.SiteContentUpdateInput;
