import { escapeHtml } from '@/utils/escapeHtml';

export const quoteRequestMailTemp = (name: string, reference: string, summary: string, portalUrl: string): string => `
<!doctype html><html><body style="font-family:Arial,sans-serif;color:#172033">
<h2>Megatech quotation request received</h2><p>Hello ${escapeHtml(name)},</p>
<p>We received your request <strong>${escapeHtml(reference)}</strong>.</p>
<p>${escapeHtml(summary)}</p><p>Our technical team will review your requirements and contact you shortly.</p>
<p><a href="${escapeHtml(portalUrl)}">View your request</a></p></body></html>`;
