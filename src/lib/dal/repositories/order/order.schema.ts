import type { OrderStatus, PaymentStatus, Prisma } from '@prisma/client';

export interface OrderListParams {
  page?: number;
  perPage?: number;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  userId?: string;
  assignedAdminId?: string;
}

export type CreateOrderInput = Prisma.OrderCreateInput;
export type UpdateOrderInput = Prisma.OrderUpdateInput;
