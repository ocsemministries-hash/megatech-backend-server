import { escapeHtml } from "@/utils/escapeHtml";
import { emailButton, emailLayout } from "./brand";

export const quoteRequestMailTemp = (
  name: string,
  reference: string,
  summary: string,
  portalUrl: string,
): string =>
  emailLayout(
    `
  <p style="margin:0 0 10px;color:#2f29b4;font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase">Quotation request</p>
  <h1 style="margin:0 0 14px;color:#0f172a;font-size:26px;line-height:1.15;letter-spacing:-.045em">We received your request</h1>
  <p style="margin:0 0 18px;color:#475569;font-size:14px;line-height:1.7">Hello ${escapeHtml(name)}, your quotation request <strong>${escapeHtml(reference)}</strong> has been received by the MegaTech technical team.</p>
  <div style="margin:0 0 22px;padding:18px;background:#f5f7fa;border-left:3px solid #2f29b4;color:#475569;font-size:14px;line-height:1.7">${escapeHtml(summary)}</div>
  <p style="margin:0 0 24px;color:#475569;font-size:14px;line-height:1.7">We’ll review your requirements and contact you with the next steps.</p>
  <p style="margin:0">${emailButton("View request", portalUrl)}</p>
`,
    `Quotation request ${reference} received`,
  );
