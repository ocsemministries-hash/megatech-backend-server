import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';

type PdfPayload = any;

const siteUrl = 'https://www.megatechpowerinitiative.com';
const logoCandidates = [
  path.resolve(process.cwd(), '../megatech-web/public/assets/logo-icon-new.png'),
  path.resolve(process.cwd(), '../megatech-admin/public/assets/logo-icon-new.png'),
  path.resolve(process.cwd(), '../Utility/logo-icon-new.png'),
];

const findLogo = (): string | null => logoCandidates.find((candidate) => fs.existsSync(candidate)) ?? null;
const textValue = (value: unknown): string => String(value ?? '').replace(/[\r\n]+/g, ' ').trim();

export const buildMagazinePdf = (payload: PdfPayload): Promise<Buffer> => new Promise((resolve, reject) => {
  const doc = new PDFDocument({ size: 'A4', margins: { top: 56, right: 48, bottom: 62, left: 48 }, bufferPages: true, info: { Title: textValue(payload.magazine?.title) || 'MegaTech Product Catalogue', Author: 'MegaTech Power Initiative', Subject: 'Technical training product catalogue' } });
  const chunks: Buffer[] = [];
  const logo = findLogo();
  let pageNumber = 1;
  doc.on('data', (chunk: Buffer) => chunks.push(chunk));
  doc.on('error', reject);
  doc.on('end', () => resolve(Buffer.concat(chunks)));

  const footer = () => {
    const y = doc.page.height - 42;
    doc.save().strokeColor('#dbe3ef').lineWidth(0.6).moveTo(48, y - 9).lineTo(doc.page.width - 48, y - 9).stroke();
    if (logo) doc.image(logo, 48, y, { fit: [22, 22] });
    doc.fontSize(7).fillColor('#64748b').text('MegaTech Power Initiative | ' + siteUrl, 78, y + 6, { lineBreak: false });
    doc.text(`Page ${pageNumber}`, doc.page.width - 100, y + 6, { width: 52, align: 'right', lineBreak: false });
    doc.restore();
  };
  const nextPage = () => { footer(); doc.addPage(); pageNumber += 1; };
  const ensure = (height = 48) => { if (doc.y + height > doc.page.height - 70) nextPage(); };
  const heading = (value: string, size = 18) => { ensure(size + 30); doc.font('Helvetica-Bold').fontSize(size).fillColor('#111827').text(value); doc.moveDown(0.35); };
  const paragraph = (value: unknown, size = 9.5) => { const text = textValue(value); if (!text) return; ensure(40); doc.font('Helvetica').fontSize(size).fillColor('#475569').text(text, { width: doc.page.width - 96, lineGap: 3 }); doc.moveDown(0.35); };
  const label = (key: string, value: unknown) => { if (value === undefined || value === null || value === '') return; ensure(24); doc.font('Helvetica-Bold').fontSize(8).fillColor('#334155').text(`${key}: `, { continued: true }); doc.font('Helvetica').fontSize(8).fillColor('#475569').text(textValue(value)); };

  if (logo) doc.image(logo, 48, 52, { fit: [82, 82] });
  doc.font('Helvetica-Bold').fontSize(12).fillColor('#3730a3').text('MEGATECH POWER INITIATIVE', 48, 156);
  doc.font('Helvetica-Bold').fontSize(31).fillColor('#0f172a').text(textValue(payload.magazine?.title) || 'MegaTech Technical Training Catalogue', 48, 190, { width: 500 });
  doc.font('Helvetica').fontSize(14).fillColor('#64748b').text(textValue(payload.magazine?.edition), 48, 280);
  doc.moveTo(48, 320).lineTo(547, 320).lineWidth(2).strokeColor('#f5b620').stroke();
  doc.fontSize(11).fillColor('#475569').text(textValue(payload.magazine?.description), 48, 350, { width: 420, lineGap: 5 });
  doc.fontSize(9).fillColor('#64748b').text(siteUrl, 48, 735);

  nextPage();
  heading('Contents', 24);
  (payload.catalogues || []).forEach((catalogue: any, index: number) => { ensure(28); doc.font('Helvetica-Bold').fontSize(11).fillColor('#1e293b').text(`${String(index + 1).padStart(2, '0')}  ${textValue(catalogue.title)}`, { continued: true }); doc.font('Helvetica').fillColor('#64748b').text(`  ${catalogue.products?.length || 0} products`); });
  paragraph('This catalogue is prepared for MegaTech Power Initiative customers. Product specifications, configurations, optional items, and variants may be updated as part of ongoing technical improvement.', 8.5);

  for (const catalogue of payload.catalogues || []) {
    nextPage();
    heading(textValue(catalogue.title), 22);
    paragraph(catalogue.description, 10);
    for (const product of catalogue.products || []) {
      ensure(120);
      doc.roundedRect(48, doc.y, 499, 2, 2).fillColor('#e0e7ff').fill();
      doc.moveDown(0.45);
      doc.font('Helvetica-Bold').fontSize(13).fillColor('#111827').text(textValue(product.name) || 'Catalogue product');
      label('Product code', product.code || product.sku);
      paragraph(product.description, 9);
      const params = product.technicalParameters && typeof product.technicalParameters === 'object' ? Object.entries(product.technicalParameters) : [];
      if (params.length) { ensure(30); doc.font('Helvetica-Bold').fontSize(9).fillColor('#3730a3').text('Technical parameters'); for (const [key, value] of params) label(key, value); doc.moveDown(0.25); }
      if (Array.isArray(product.optionalItems) && product.optionalItems.length) label('Optional items', product.optionalItems.join(', '));
      if (Array.isArray(product.variants) && product.variants.length) label('Variants', product.variants.join(', '));
      const imageRef = Array.isArray(product.media) ? product.media.find((media: any) => media?.url) : null;
      if (imageRef?.url) { const filename = path.basename(new URL(imageRef.url).pathname); const imagePath = path.resolve(process.cwd(), '../assets/magazines', filename); if (fs.existsSync(imagePath)) { ensure(150); doc.image(imagePath, { fit: [150, 110], align: 'right' }); doc.moveDown(0.3); } }
      doc.moveDown(0.6);
    }
  }
  footer();
  doc.end();
});
