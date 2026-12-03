import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/dal/base/prisma.client";
import { HttpError } from "@/lib/errors/http.error";
import {
  assertTransition,
  SUPPORT_REQUEST_TRANSITIONS,
} from "@/lib/domain/domain.rules";
import { SupportRequestRepository } from "@/lib/dal/repositories/supportRequest/supportRequest.repository";
import type {
  CreateSupportDto,
  MessageDto,
  SupportListQuery,
  UpdateSupportDto,
} from "./support.validation";
import { ENV } from "@/config/env";
import { sendMail } from "@/lib/mailer/mailer";
export class SupportUsecases {
  constructor(private readonly repo = new SupportRequestRepository()) {}
  async create(input: CreateSupportDto, userId?: string) {
    const row = await this.repo.create({
      ...input,
      reference: `MTS-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${randomBytes(3).toString("hex").toUpperCase()}`,
      user: userId ? { connect: { id: userId } } : undefined,
    });
    for (const adminEmail of ENV.ADMIN_MAILS)
      void sendMail({
        to: adminEmail,
        subject: `New support request: ${row.reference}`,
        template: "adminNotificationMailTemp",
        data: [
          "New support request",
          `${row.requesterName} submitted a support enquiry.`,
          `Reference: ${row.reference}\nSubject: ${row.subject}\nEmail: ${row.requesterEmail}\nDescription: ${row.description}`,
        ],
      });
    return row;
  }
  list(query: SupportListQuery) {
    return this.repo.list(query);
  }
  async get(id: string) {
    const row = await this.repo.findById(id);
    if (!row) throw new HttpError(404, "Support request not found");
    return row;
  }
  async getMine(id: string, userId: string) {
    const row = await this.get(id);
    if (row.userId !== userId)
      throw new HttpError(404, "Support request not found");
    return row;
  }
  async update(id: string, input: UpdateSupportDto) {
    const current = await this.get(id);
    if (input.status && input.status !== current.status)
      assertTransition(
        SUPPORT_REQUEST_TRANSITIONS,
        current.status,
        input.status,
      );
    return this.repo.update(id, input);
  }
  async message(
    id: string,
    input: MessageDto,
    authorType: string,
    authorId?: string,
  ) {
    await this.get(id);
    return prisma.supportMessage.create({
      data: {
        supportRequestId: id,
        body: input.body,
        internal: input.internal,
        authorType,
        authorId,
      },
    });
  }
}
