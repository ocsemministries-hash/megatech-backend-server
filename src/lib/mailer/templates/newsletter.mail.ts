import { escapeHtml } from "@/utils/escapeHtml";
import { emailLayout } from "./brand";

/** `bodyHtml` is trusted HTML produced by the admin newsletter editor. */
export const newsletterMailTemp = (
  subject: string,
  bodyHtml: string,
  unsubscribeUrl: string,
): string =>
  emailLayout(
    `
  <p style="margin:0 0 10px;color:#2f29b4;font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase">MegaTech updates</p>
  <h1 style="margin:0 0 18px;color:#0f172a;font-size:26px;line-height:1.15;letter-spacing:-.045em">${escapeHtml(subject)}</h1>
  <div style="color:#475569;font-size:14px;line-height:1.7">${bodyHtml}</div>
  <p style="margin:28px 0 0;padding-top:18px;border-top:1px solid #e2e8f0;color:#94a3b8;font-size:11px;line-height:1.6">You are receiving this because you subscribed to MegaTech updates. <a href="${escapeHtml(unsubscribeUrl)}" style="color:#2f29b4">Unsubscribe</a>.</p>
`,
    subject,
  );
