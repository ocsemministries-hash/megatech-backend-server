import { z } from "zod";
export const orderListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(20),
  status: z
    .enum([
      "PENDING",
      "CONFIRMED",
      "PROCESSING",
      "READY_FOR_DELIVERY",
      "COMPLETED",
      "CANCELLED",
    ])
    .optional(),
  paymentStatus: z.enum(["PENDING", "PAID", "FAILED", "REFUNDED"]).optional(),
  userId: z.string().uuid().optional(),
});
export const updateOrderSchema = z.object({
  status: z
    .enum([
      "PENDING",
      "CONFIRMED",
      "PROCESSING",
      "READY_FOR_DELIVERY",
      "COMPLETED",
      "CANCELLED",
    ])
    .optional(),
  paymentStatus: z.enum(["PENDING", "PAID", "FAILED", "REFUNDED"]).optional(),
  deliveryAddress: z.string().trim().max(2_000).nullable().optional(),
  fulfilmentNotes: z.string().trim().max(10_000).nullable().optional(),
  internalNotes: z.string().trim().max(10_000).nullable().optional(),
});
export type OrderListQuery = z.infer<typeof orderListQuerySchema>;
export type UpdateOrderDto = z.infer<typeof updateOrderSchema>;
