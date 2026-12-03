import type { Order, OrderStatus, PaymentStatus, Prisma } from "@prisma/client";
import { prisma } from "../../base/prisma.client";
import { BaseRepository } from "../../base/base.repository";
import type { ModelDelegate } from "../../base/base.repository.types";
import type { DbClient } from "../../base/transaction";
import type {
  CreateOrderInput,
  OrderListParams,
  UpdateOrderInput,
} from "./order.schema";

export class OrderRepository extends BaseRepository<
  Order,
  CreateOrderInput,
  UpdateOrderInput
> {
  constructor() {
    super(prisma.order as unknown as ModelDelegate<Order>);
  }

  async findByOrderNumber(
    orderNumber: string,
    db: DbClient = prisma,
  ): Promise<Order | null> {
    return db.order.findUnique({ where: { orderNumber } });
  }

  async list(
    params: OrderListParams = {},
    db: DbClient = prisma,
  ): Promise<{ rows: Order[]; total: number }> {
    const {
      page = 1,
      perPage = 20,
      status,
      paymentStatus,
      userId,
      assignedAdminId,
    } = params;
    const where: Prisma.OrderWhereInput = {
      ...(status ? { status } : {}),
      ...(paymentStatus ? { paymentStatus } : {}),
      ...(userId ? { userId } : {}),
      ...(assignedAdminId ? { assignedAdminId } : {}),
    };
    const [rows, total] = await Promise.all([
      db.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: perPage,
        skip: (page - 1) * perPage,
      }),
      db.order.count({ where }),
    ]);
    return { rows, total };
  }

  async setStatus(
    id: string,
    status: OrderStatus,
    db: DbClient = prisma,
  ): Promise<Order> {
    return db.order.update({
      where: { id },
      data: {
        status,
        ...(status === "CONFIRMED" ? { confirmedAt: new Date() } : {}),
        ...(status === "COMPLETED" ? { completedAt: new Date() } : {}),
      },
    });
  }

  async setPaymentStatus(
    id: string,
    paymentStatus: PaymentStatus,
    db: DbClient = prisma,
  ): Promise<Order> {
    return db.order.update({ where: { id }, data: { paymentStatus } });
  }
}
