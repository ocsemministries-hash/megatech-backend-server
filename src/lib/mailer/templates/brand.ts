import { escapeHtml } from "@/utils/escapeHtml";

export const EMAIL_LOGO_URL =
  "https://res.cloudinary.com/mixam/image/upload/v1795725614/dmxyjnyhaplncyv1mpln.png";
export const EMAIL_BRAND_NAME = "MegaTech";
export const EMAIL_ORGANIZATION = "Megatech Power Initiative";

export const emailButton = (label: string, href: string): string =>
  `<a href="${escapeHtml(href)}" style="display:inline-block;background:#2f29b4;color:#ffffff;padding:15px 24px;text-decoration:none;font-size:14px;font-weight:700;line-height:1;border:1px solid #2f29b4">${escapeHtml(label)}</a>`;

export const emailCode = (code: string): string =>
  `<div style="margin:24px 0;padding:20px;background:#f5f7fa;border:1px dashed #cbd5e1;text-align:center"><span style="font-size:30px;letter-spacing:7px;font-weight:700;color:#0f172a">${escapeHtml(code)}</span></div>`;

export const emailLayout = (content: string, preheader = ""): string => `
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${EMAIL_BRAND_NAME}</title></head>
  <body style="margin:0;padding:0;background:#f5f7fa;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(preheader)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f7fa;padding:32px 16px">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border:1px solid #e2e8f0">
          <tr><td style="padding:24px 32px;background:#100e3c">
            <table role="presentation" cellpadding="0" cellspacing="0"><tr>
              <td style="padding-right:12px;vertical-align:middle"><img src="${EMAIL_LOGO_URL}" width="40" height="40" alt="${EMAIL_ORGANIZATION}" style="display:block;width:40px;height:40px;border:0"></td>
              <td style="vertical-align:middle"><div style="color:#ffffff;font-size:18px;font-weight:700;line-height:1.1">MegaTech</div><div style="margin-top:4px;color:#bdbaff;font-size:10px;letter-spacing:1.5px;text-transform:uppercase">Power Initiative</div></td>
            </tr></table>
          </td></tr>
          <tr><td style="padding:36px 32px">${content}</td></tr>
          <tr><td style="padding:20px 32px;border-top:1px solid #e2e8f0">
            <p style="margin:0 0 6px;color:#64748b;font-size:12px;line-height:1.6">Dependable technical systems, hardware and practical training.</p>
            <p style="margin:0;color:#94a3b8;font-size:11px;line-height:1.6">&copy; ${new Date().getFullYear()} ${EMAIL_ORGANIZATION}. All rights reserved.</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
