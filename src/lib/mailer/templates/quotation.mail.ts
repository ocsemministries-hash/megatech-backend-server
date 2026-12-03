import { escapeHtml } from "@/utils/escapeHtml";
import { emailButton, emailLayout } from "./brand";

export const quotationMailTemp = (
  name: string,
  quoteNumber: string,
  total: string,
  portalUrl: string,
): string =>
  emailLayout(
    `
  <p style="margin:0 0 10px;color:#2f29b4;font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase">Quotation ready</p>
  <h1 style="margin:0 0 14px;color:#0f172a;font-size:26px;line-height:1.15;letter-spacing:-.045em">Your quotation is ready</h1>
  <p style="margin:0 0 18px;color:#475569;font-size:14px;line-height:1.7">Hello ${escapeHtml(name)}, your MegaTech quotation <strong>${escapeHtml(quoteNumber)}</strong> is ready for review.</p>
  <div style="margin:0 0 24px;padding:18px;background:#f5f7fa;border:1px solid #e2e8f0"><span style="display:block;color:#64748b;font-size:11px;text-transform:uppercase;letter-spacing:1px">Quoted total</span><strong style="display:block;margin-top:6px;color:#2f29b4;font-size:24px">${escapeHtml(total)}</strong></div>
  <p style="margin:0">${emailButton("Review quotation", portalUrl)}</p>
`,
    `Quotation ${quoteNumber} is ready for review`,
  );
