import type {
  Prisma,
  SupportPriority,
  SupportRequestStatus,
} from "@prisma/client";

export interface SupportRequestListParams {
  page?: number;
  perPage?: number;
  status?: SupportRequestStatus;
  priority?: SupportPriority;
  assignedAdminId?: string;
  userId?: string;
}

export type CreateSupportRequestInput = Prisma.SupportRequestCreateInput;
export type UpdateSupportRequestInput = Prisma.SupportRequestUpdateInput;
