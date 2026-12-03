import { ENV } from "@/config/env";
import { eventBus } from "@/lib/events/event-bus";
import { sendMail } from "@/lib/mailer/mailer";
export const QUOTATION_EVENTS = { SENT: "quotation.sent" } as const;
export interface QuotationSentPayload {
  email: string;
  name: string;
  quoteNumber: string;
  total: string;
}
export const registerQuotationEventListeners = (): void => {
  eventBus.safeOn<QuotationSentPayload>(
    QUOTATION_EVENTS.SENT,
    async (payload) => {
      await sendMail({
        to: payload.email,
        subject: `Megatech quotation ready: ${payload.quoteNumber}`,
        template: "quotationMailTemp",
        data: [
          payload.name,
          payload.quoteNumber,
          payload.total,
          `${ENV.FRONTEND_WEB_URL}/dashboard`,
        ],
      });
    },
  );
};
