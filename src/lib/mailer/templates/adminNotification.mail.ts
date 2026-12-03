import { emailLayout } from "./brand";
import { escapeHtml } from "@/utils/escapeHtml";

export const adminNotificationMailTemp = (
  title: string,
  summary: string,
  details: string,
): string =>
  emailLayout(`
  <p style="margin:0 0 8px;color:#3730a3;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase">MegaTech notification</p>
  <h1 style="margin:0 0 18px;color:#0f172a;font-size:24px">${escapeHtml(title)}</h1>
  <p style="margin:0 0 18px;color:#475569;font-size:14px;line-height:1.7">${escapeHtml(summary)}</p>
  <div style="padding:16px;background:#f8fafc;color:#334155;font-size:13px;line-height:1.7;white-space:pre-line">${escapeHtml(details)}</div>
`);
