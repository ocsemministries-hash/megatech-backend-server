import { prisma } from "@/lib/dal/base/prisma.client";
import type { DashboardSummaryDto } from "./admin.dashboard.output";

export class AdminDashboardUsecases {
  /** One round-trip dashboard summary of the modules this backend ships. */
  async summary(now: Date = new Date()): Promise<DashboardSummaryDto> {
    const [
      adminsTotal,
      adminsActive,
      adminsPending,
      subscribersActive,
      subscribersTotal,
      paymentsTotal,
      paymentsPaid,
      paymentsPending,
      customersActive,
      customersTotal,
      productsPublished,
      productsTotal,
      quoteRequestsTotal,
      quoteRequestsOpen,
      ordersTotal,
      ordersInProgress,
    ] = await prisma.$transaction([
      prisma.admin.count(),
      prisma.admin.count({ where: { status: "ACTIVE" } }),
      prisma.admin.count({ where: { status: "PENDING" } }),
      prisma.subscriber.count({ where: { status: "ACTIVE" } }),
      prisma.subscriber.count(),
      prisma.paymentTransaction.count(),
      prisma.paymentTransaction.count({ where: { status: "PAID" } }),
      prisma.paymentTransaction.count({ where: { status: "PENDING" } }),
      (prisma as any).user?.count({ where: { status: "ACTIVE" } }) ??
        Promise.resolve(0),
      (prisma as any).user?.count() ?? Promise.resolve(0),
      (prisma as any).product?.count({ where: { status: "PUBLISHED" } }) ??
        Promise.resolve(0),
      (prisma as any).product?.count() ?? Promise.resolve(0),
      (prisma as any).quoteRequest?.count() ?? Promise.resolve(0),
      (prisma as any).quoteRequest?.count({
        where: { status: { notIn: ["CLOSED", "CANCELLED", "DECLINED"] } },
      }) ?? Promise.resolve(0),
      (prisma as any).order?.count() ?? Promise.resolve(0),
      (prisma as any).order?.count({
        where: { status: { notIn: ["COMPLETED", "CANCELLED"] } },
      }) ?? Promise.resolve(0),
    ]);

    return {
      generatedAt: now.toISOString(),
      counts: {
        admins: {
          total: adminsTotal,
          active: adminsActive,
          pending: adminsPending,
        },
        subscribers: { active: subscribersActive, total: subscribersTotal },
        payments: {
          total: paymentsTotal,
          paid: paymentsPaid,
          pending: paymentsPending,
        },
        customers: { active: customersActive, total: customersTotal },
        products: { published: productsPublished, total: productsTotal },
        quoteRequests: { open: quoteRequestsOpen, total: quoteRequestsTotal },
        orders: { inProgress: ordersInProgress, total: ordersTotal },
      },
      badges: { pendingAdmins: adminsPending },
    };
  }
}
