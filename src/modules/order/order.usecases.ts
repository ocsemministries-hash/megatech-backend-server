import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/dal/base/prisma.client";
import { HttpError } from "@/lib/errors/http.error";
import { assertTransition, ORDER_TRANSITIONS } from "@/lib/domain/domain.rules";
import type { OrderListQuery, UpdateOrderDto } from "./order.validation";
export class OrderUsecases {
  async list(query: OrderListQuery) {
    const where: Prisma.OrderWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.paymentStatus ? { paymentStatus: query.paymentStatus } : {}),
      ...(query.userId ? { userId: query.userId } : {}),
    };
    const [rows, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: query.perPage,
        skip: (query.page - 1) * query.perPage,
      }),
      prisma.order.count({ where }),
    ]);
    return { rows, total };
  }
  async get(id: string) {
    const row = await prisma.order.findUnique({ where: { id } });
    if (!row) throw new HttpError(404, "Order not found");
    return row;
  }
  async getMine(id: string, userId: string) {
    const row = await this.get(id);
    if (row.userId !== userId) throw new HttpError(404, "Order not found");
    return row;
  }
  async update(id: string, input: UpdateOrderDto) {
    const current = await this.get(id);
    if (input.status && input.status !== current.status)
      assertTransition(ORDER_TRANSITIONS, current.status, input.status);
    return prisma.order.update({
      where: { id },
      data: input as Prisma.OrderUpdateInput,
    });
  }
}
