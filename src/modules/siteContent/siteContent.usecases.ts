import { Prisma } from "@prisma/client";
import { HttpError } from "@/lib/errors/http.error";
import {
  assertTransition,
  SITE_CONTENT_TRANSITIONS,
} from "@/lib/domain/domain.rules";
import { SiteContentRepository } from "@/lib/dal/repositories/siteContent/siteContent.repository";
import type {
  ContentListQuery,
  CreateContentDto,
  UpdateContentDto,
} from "./siteContent.validation";
const json = (v: unknown) =>
  v === undefined
    ? undefined
    : v === null
      ? Prisma.JsonNull
      : (v as Prisma.InputJsonValue);
export class SiteContentUsecases {
  constructor(private readonly repo = new SiteContentRepository()) {}
  list(q: ContentListQuery) {
    return this.repo.list(q);
  }
  publicList() {
    return this.repo.list({ status: "PUBLISHED", perPage: 100 });
  }
  async get(id: string) {
    const r = await this.repo.findById(id);
    if (!r) throw new HttpError(404, "Content not found");
    return r;
  }
  async getKey(key: string, publicOnly = false) {
    const r = await this.repo.findByKey(key);
    if (!r || (publicOnly && r.status !== "PUBLISHED"))
      throw new HttpError(404, "Content not found");
    return r;
  }
  async create(i: CreateContentDto, adminId: string) {
    return this.repo.create({
      ...i,
      content: json(i.content),
      media: json(i.media),
      authoredBy: { connect: { id: adminId } },
    });
  }
  async update(id: string, i: UpdateContentDto) {
    const c = await this.get(id);
    if (i.status && i.status !== c.status)
      assertTransition(SITE_CONTENT_TRANSITIONS, c.status, i.status);
    return this.repo.update(id, {
      ...i,
      content: json(i.content),
      media: json(i.media),
      publishedAt: i.status === "PUBLISHED" ? new Date() : undefined,
    });
  }
}
