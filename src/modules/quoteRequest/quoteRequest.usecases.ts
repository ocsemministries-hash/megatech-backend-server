import { randomBytes } from "node:crypto";
import type { Prisma, SubmissionSource } from "@prisma/client";
import { prisma } from "@/lib/dal/base/prisma.client";
import { HttpError } from "@/lib/errors/http.error";
import {
  assertTransition,
  QUOTE_REQUEST_TRANSITIONS,
} from "@/lib/domain/domain.rules";
import { eventBus } from "@/lib/events/event-bus";
import { QuoteRequestRepository } from "@/lib/dal/repositories/quoteRequest/quoteRequest.repository";
import type {
  CreateQuoteRequestDto,
  QuoteRequestListQuery,
  UpdateQuoteRequestDto,
} from "./quoteRequest.validation";
import { QUOTE_REQUEST_EVENTS } from "./quoteRequest.events";

const createReference = (): string =>
  `MTQ-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${randomBytes(3).toString("hex").toUpperCase()}`;

export class QuoteRequestUsecases {
  constructor(private readonly requests = new QuoteRequestRepository()) {}

  async create(input: CreateQuoteRequestDto, user: { id: string } | null) {
    const items = await Promise.all(
      input.items.map(async (item) => {
        if (!item.productId) return item;
        const product = await prisma.product.findFirst({
          where: { id: item.productId, status: "PUBLISHED" },
          include: { category: true },
        });
        if (!product)
          throw new HttpError(
            400,
            `Product is not available: ${item.productName}`,
          );
        return {
          ...item,
          productName: product.name,
          productSku: product.sku,
          productSlug: product.slug,
        };
      }),
    );
    const row = await this.requests.create({
      reference: createReference(),
      requesterName: input.requesterName,
      requesterEmail: input.requesterEmail.toLowerCase(),
      requesterPhone: input.requesterPhone,
      company: input.company ?? null,
      sector: input.sector ?? null,
      location: input.location ?? null,
      projectBrief: input.projectBrief,
      source: (user ? "USER" : "PUBLIC") as SubmissionSource,
      user: user ? { connect: { id: user.id } } : undefined,
      items: { create: items },
    });
    eventBus.safeEmit(QUOTE_REQUEST_EVENTS.CREATED, {
      reference: row.reference,
      requesterName: row.requesterName,
      requesterEmail: row.requesterEmail,
      itemSummary: `${items.length} product request item(s)`,
    });
    return this.requests.findById(row.id);
  }

  async listMine(userId: string) {
    return this.requests.list({ userId, perPage: 100 });
  }
  async getMine(id: string, userId: string) {
    const row = await this.requests.findById(id);
    if (!row || row.userId !== userId)
      throw new HttpError(404, "Quote request not found");
    return row;
  }
  listAdmin(query: QuoteRequestListQuery) {
    return this.requests.list(query);
  }
  async getAdmin(id: string) {
    const row = await this.requests.findById(id);
    if (!row) throw new HttpError(404, "Quote request not found");
    return row;
  }
  async update(id: string, input: UpdateQuoteRequestDto) {
    const current = await this.getAdmin(id);
    if (input.status && input.status !== current.status)
      assertTransition(QUOTE_REQUEST_TRANSITIONS, current.status, input.status);
    return this.requests.update(id, input as Prisma.QuoteRequestUpdateInput);
  }
}
