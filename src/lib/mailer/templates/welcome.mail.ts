import { escapeHtml } from "@/utils/escapeHtml";
import { emailButton, emailLayout } from "./brand";

export const welcomeAdminMailTemp = (
  username: string,
  loginUrl: string,
): string =>
  emailLayout(
    `
  <p style="margin:0 0 10px;color:#2f29b4;font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase">Admin portal</p>
  <h1 style="margin:0 0 14px;color:#0f172a;font-size:26px;line-height:1.15;letter-spacing:-.045em">Welcome, ${escapeHtml(username)}</h1>
  <p style="margin:0 0 24px;color:#475569;font-size:14px;line-height:1.7">Your MegaTech admin account is active. Sign in to manage products, quotations, orders, support requests, and website content.</p>
  <p style="margin:0 0 24px">${emailButton("Open admin portal", loginUrl)}</p>
  <p style="margin:0;color:#64748b;font-size:13px;line-height:1.7">If you were not expecting this account, please contact the MegaTech team.</p>
`,
    "Your MegaTech admin account is ready",
  );
