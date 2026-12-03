import type {
  OrderStatus,
  ProductStatus,
  QuoteRequestStatus,
  QuotationStatus,
  SiteContentStatus,
  SupportRequestStatus,
} from "@prisma/client";

type TransitionMap<T extends string> = Readonly<Record<T, readonly T[]>>;

export const QUOTE_REQUEST_TRANSITIONS: TransitionMap<QuoteRequestStatus> = {
  NEW: ["ACKNOWLEDGED", "IN_REVIEW", "CANCELLED"],
  ACKNOWLEDGED: ["IN_REVIEW", "CANCELLED"],
  IN_REVIEW: ["QUOTED", "DECLINED", "CANCELLED"],
  QUOTED: ["ACCEPTED", "DECLINED", "CLOSED"],
  ACCEPTED: ["CONVERTED", "CLOSED"],
  CONVERTED: ["CLOSED"],
  DECLINED: ["CLOSED"],
  CANCELLED: ["CLOSED"],
  CLOSED: [],
};

export const QUOTATION_TRANSITIONS: TransitionMap<QuotationStatus> = {
  DRAFT: ["SENT", "REJECTED"],
  SENT: ["ACCEPTED", "REJECTED", "EXPIRED"],
  ACCEPTED: ["CONVERTED"],
  REJECTED: [],
  EXPIRED: [],
  CONVERTED: [],
};

export const ORDER_TRANSITIONS: TransitionMap<OrderStatus> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["READY_FOR_DELIVERY", "CANCELLED"],
  READY_FOR_DELIVERY: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export const PRODUCT_TRANSITIONS: TransitionMap<ProductStatus> = {
  DRAFT: ["PUBLISHED", "ARCHIVED"],
  PUBLISHED: ["DRAFT", "ARCHIVED"],
  ARCHIVED: ["DRAFT"],
};

export const SITE_CONTENT_TRANSITIONS: TransitionMap<SiteContentStatus> = {
  DRAFT: ["PUBLISHED", "ARCHIVED"],
  PUBLISHED: ["DRAFT", "ARCHIVED"],
  ARCHIVED: ["DRAFT"],
};

export const SUPPORT_REQUEST_TRANSITIONS: TransitionMap<SupportRequestStatus> =
  {
    OPEN: ["IN_PROGRESS", "WAITING_ON_CUSTOMER", "RESOLVED", "CLOSED"],
    IN_PROGRESS: ["WAITING_ON_CUSTOMER", "RESOLVED", "CLOSED"],
    WAITING_ON_CUSTOMER: ["IN_PROGRESS", "RESOLVED", "CLOSED"],
    RESOLVED: ["CLOSED", "IN_PROGRESS"],
    CLOSED: [],
  };

export function canTransition<T extends string>(
  map: TransitionMap<T>,
  from: T,
  to: T,
): boolean {
  return map[from].includes(to);
}

export function assertTransition<T extends string>(
  map: TransitionMap<T>,
  from: T,
  to: T,
): void {
  if (!canTransition(map, from, to)) {
    throw new Error(`Invalid status transition: ${from} -> ${to}`);
  }
}
