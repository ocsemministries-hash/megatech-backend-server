import { escapeHtml } from "@/utils/escapeHtml";
import { emailCode, emailLayout } from "./brand";

export const otpMailTemp = (
  username: string,
  otp: string,
  ttlMinutes: number,
): string =>
  emailLayout(
    `
  <p style="margin:0 0 10px;color:#2f29b4;font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase">Account security</p>
  <h1 style="margin:0 0 14px;color:#0f172a;font-size:26px;line-height:1.15;letter-spacing:-.045em">Verify your MegaTech account</h1>
  <p style="margin:0 0 20px;color:#475569;font-size:14px;line-height:1.7">Hi ${escapeHtml(username)}, use the verification code below to confirm your email address and continue to your MegaTech client portal.</p>
  ${emailCode(otp)}
  <p style="margin:0;color:#64748b;font-size:13px;line-height:1.7">This code expires in <strong>${ttlMinutes} minutes</strong>. If you did not request it, you can safely ignore this email.</p>
`,
    "Your MegaTech verification code",
  );
