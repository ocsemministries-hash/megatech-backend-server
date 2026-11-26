import type {
  OrderStatus,
  ProductStatus,
  QuoteRequestStatus,
  QuotationStatus,
  SiteContentStatus,
  SupportRequestStatus,
} from '@prisma/client';

/** Public product fields intentionally contain no price or checkout inventory. */
export type PublicProduct = {
  id: string;
  sku: string;
  slug: string;
  name: string;
  shortDescription: string | null;
  description: string | null;
  category: string;
  brand: string | null;
  specifications: unknown;
  imageUrl: string | null;
  externalUrl: string | null;
  featured: boolean;
};

export type QuoteRequestSummary = {
  id: string;
  reference: string;
  requesterName: string;
  requesterEmail: string;
  status: QuoteRequestStatus;
  itemCount: number;
  createdAt: Date;
};

export type QuotationSummary = {
  id: string;
  quoteNumber: string;
  status: QuotationStatus;
  currency: string;
  totalMinor: number;
  validUntil: Date | null;
};

export type OrderSummary = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: string;
  createdAt: Date;
};

export type PublishedContent = {
  key: string;
  type: string;
  title: string | null;
  subtitle: string | null;
  body: string | null;
  content: unknown;
  media: unknown;
  status: SiteContentStatus;
  version: number;
};

export type SupportRequestSummary = {
  id: string;
  reference: string;
  subject: string;
  priority: string;
  status: SupportRequestStatus;
  createdAt: Date;
};
