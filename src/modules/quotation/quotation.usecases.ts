import { randomBytes } from "node:crypto";
import type { Prisma, QuotationStatus } from "@prisma/client";
import { prisma } from "@/lib/dal/base/prisma.client";
import { HttpError } from "@/lib/errors/http.error";
import {
  assertTransition,
  QUOTATION_TRANSITIONS,
} from "@/lib/domain/domain.rules";
import { QuotationRepository } from "@/lib/dal/repositories/quotation/quotation.repository";
import type {
  CreateQuotationDto,
  QuotationListQuery,
  UpdateQuotationDto,
} from "./quotation.validation";
import { eventBus } from "@/lib/events/event-bus";
import { QUOTATION_EVENTS } from "./quotation.events";

const number = () =>
  `MTQ-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${randomBytes(3).toString("hex").toUpperCase()}`;
export class QuotationUsecases {
  constructor(private readonly quotations = new QuotationRepository()) {}
  async create(input: CreateQuotationDto, adminId: string) {
    const request = await prisma.quoteRequest.findUnique({
      where: { id: input.quoteRequestId },
    });
    if (!request) throw new HttpError(404, "Quote request not found");
    const subtotal = input.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPriceMinor,
      0,
    );
    const total = subtotal + input.adjustmentMinor;
    if (total < 0)
      throw new HttpError(400, "Quotation total cannot be negative");
    return this.quotations.create({
      quoteNumber: number(),
      quoteRequest: { connect: { id: request.id } },
      user: request.userId ? { connect: { id: request.userId } } : undefined,
      createdBy: { connect: { id: adminId } },
      currency: input.currency,
      subtotalMinor: subtotal,
      adjustmentMinor: input.adjustmentMinor,
      totalMinor: total,
      validUntil: input.validUntil ? new Date(input.validUntil) : null,
      terms: input.terms ?? null,
      notes: input.notes ?? null,
      items: {
        create: input.items.map((item) => ({
          ...item,
          totalMinor: item.quantity * item.unitPriceMinor,
        })),
      },
    });
  }
  list(query: QuotationListQuery) {
    return this.quotations.list(query);
  }
  listMine(userId: string) {
    return this.quotations.list({ userId, perPage: 100 });
  }
  async get(id: string) {
    const row = await prisma.quotation.findUnique({
      where: { id },
      include: { items: true, quoteRequest: { include: { items: true } } },
    });
    if (!row) throw new HttpError(404, "Quotation not found");
    return row;
  }
  async getMine(id: string, userId: string) {
    const row = await this.get(id);
    if (row.userId !== userId) throw new HttpError(404, "Quotation not found");
    return row;
  }
  async update(id: string, input: UpdateQuotationDto) {
    const current = await this.get(id);
    if (input.status && input.status !== current.status)
      assertTransition(QUOTATION_TRANSITIONS, current.status, input.status);
    return this.quotations.update(id, {
      ...input,
      validUntil:
        input.validUntil === undefined
          ? undefined
          : input.validUntil
            ? new Date(input.validUntil)
            : null,
    } as Prisma.QuotationUpdateInput);
  }
  async setStatus(id: string, status: QuotationStatus) {
    const current = await this.get(id);
    assertTransition(QUOTATION_TRANSITIONS, current.status, status);
    const updated = await this.quotations.setStatus(id, status);
    if (status === "SENT" && current.quoteRequest)
      eventBus.safeEmit(QUOTATION_EVENTS.SENT, {
        email: current.quoteRequest.requesterEmail,
        name: current.quoteRequest.requesterName,
        quoteNumber: updated.quoteNumber,
        total: `${updated.currency} ${(updated.totalMinor / 100).toLocaleString()}`,
      });
    return updated;
  }
  async respond(id: string, userId: string, status: "ACCEPTED" | "REJECTED") {
    await this.getMine(id, userId);
    return this.setStatus(id, status);
  }
  async convertToOrder(id: string, adminId: string) {
    const quotation = await this.get(id);
    if (quotation.status !== "ACCEPTED")
      throw new HttpError(
        409,
        "Only an accepted quotation can become an order",
      );
    return prisma.$transaction(async (db) => {
      const existing = await db.order.findUnique({
        where: { quotationId: id },
      });
      if (existing) return existing;
      const order = await db.order.create({
        data: {
          orderNumber: `MTO-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${randomBytes(3).toString("hex").toUpperCase()}`,
          quoteRequest: { connect: { id: quotation.quoteRequestId } },
          quotation: { connect: { id } },
          user: quotation.userId
            ? { connect: { id: quotation.userId } }
            : undefined,
          assignedAdmin: { connect: { id: adminId } },
        },
      });
      await db.quotation.update({
        where: { id },
        data: { status: "CONVERTED" },
      });
      await db.quoteRequest.update({
        where: { id: quotation.quoteRequestId },
        data: { status: "CONVERTED" },
      });
      return order;
    });
  }
}
