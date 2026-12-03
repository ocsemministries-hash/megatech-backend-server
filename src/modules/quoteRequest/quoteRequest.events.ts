import { ENV } from "@/config/env";
import { eventBus } from "@/lib/events/event-bus";
import { sendMail } from "@/lib/mailer/mailer";
import { logger } from "@/utils/logger";

export const QUOTE_REQUEST_EVENTS = {
  CREATED: "quote_request.created",
} as const;
export interface QuoteRequestCreatedPayload {
  reference: string;
  requesterName: string;
  requesterEmail: string;
  itemSummary: string;
}

const handleCreated = async (
  payload: QuoteRequestCreatedPayload,
): Promise<void> => {
  const portalUrl = `${ENV.FRONTEND_WEB_URL}/dashboard`;
  const send = async (to: string, subject: string) => {
    const result = await sendMail({
      to,
      subject,
      template: "quoteRequestMailTemp",
      data: [
        payload.requesterName,
        payload.reference,
        payload.itemSummary,
        portalUrl,
      ],
    });
    if (!result.delivered)
      logger.warn(`[quote-request] mail not delivered to ${to}`);
  };
  await send(
    payload.requesterEmail,
    `Megatech request received: ${payload.reference}`,
  );
  for (const adminEmail of ENV.ADMIN_MAILS)
    await send(adminEmail, `New quotation request: ${payload.reference}`);
};

export const registerQuoteRequestEventListeners = (): void => {
  eventBus.safeOn(QUOTE_REQUEST_EVENTS.CREATED, handleCreated);
};
