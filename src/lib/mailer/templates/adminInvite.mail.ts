import { escapeHtml } from "@/utils/escapeHtml";
import { emailButton, emailLayout } from "./brand";

export const adminInviteMailTemp = (
  inviterName: string,
  inviteeEmail: string,
  inviteUrl: string,
  roleName: string,
  expiresInHours: number,
): string =>
  emailLayout(
    `
  <p style="margin:0 0 10px;color:#2f29b4;font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase">Team invitation</p>
  <h1 style="margin:0 0 14px;color:#0f172a;font-size:26px;line-height:1.15;letter-spacing:-.045em">You’re invited to MegaTech</h1>
  <p style="margin:0 0 20px;color:#475569;font-size:14px;line-height:1.7">${escapeHtml(inviterName)} has invited <strong>${escapeHtml(inviteeEmail)}</strong> to join the MegaTech admin portal as <strong>${escapeHtml(roleName)}</strong>.</p>
  <p style="margin:0 0 24px">${emailButton("Accept invitation", inviteUrl)}</p>
  <p style="margin:0;color:#64748b;font-size:13px;line-height:1.7">This invitation expires in ${expiresInHours} hours. If you were not expecting this, you can safely ignore it.</p>
`,
    "You have been invited to the MegaTech admin portal",
  );
