import { escapeHtml } from "@/utils/escapeHtml";
import { emailCode, emailLayout } from "./brand";

export const resetPasswordMailTemp = (
  username: string,
  otp: string,
  ttlMinutes: number,
): string =>
  emailLayout(
    `
  <p style="margin:0 0 10px;color:#2f29b4;font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase">Password recovery</p>
  <h1 style="margin:0 0 14px;color:#0f172a;font-size:26px;line-height:1.15;letter-spacing:-.045em">Reset your MegaTech password</h1>
  <p style="margin:0 0 20px;color:#475569;font-size:14px;line-height:1.7">Hi ${escapeHtml(username)}, we received a request to reset your password. Enter this code in the client portal to choose a new password.</p>
  ${emailCode(otp)}
  <p style="margin:0;color:#64748b;font-size:13px;line-height:1.7">This code expires in <strong>${ttlMinutes} minutes</strong>. If you did not request a password reset, your current password remains unchanged.</p>
`,
    "Your MegaTech password recovery code",
  );
