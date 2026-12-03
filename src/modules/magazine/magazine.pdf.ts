import fs from "node:fs";
import path from "node:path";
import PDFDocument from "pdfkit";

type PdfPayload = any;

const siteUrl = "https://www.megatechpowerinitiative.com";
const logoCandidates = [
  path.resolve(
    process.cwd(),
    "../megatech-web/public/assets/logo-icon-new.png",
  ),
  path.resolve(
    process.cwd(),
    "../megatech-admin/public/assets/logo-icon-new.png",
  ),
  path.resolve(process.cwd(), "../Utility/logo-icon-new.png"),
];

const findLogo = (): string | null =>
  logoCandidates.find((candidate) => fs.existsSync(candidate)) ?? null;
const textValue = (value: unknown): string =>
  String(value ?? "")
    .replace(/Extracted catalogue section from pages?[^.]*\.?/gi, "")
    .replace(/[\r\n]+/g, " ")
    .trim();

export const buildMagazinePdf = (payload: PdfPayload): Promise<Buffer> =>
  new Promise(async (resolve, reject) => {
    // Reserve the lower band for the footer logo, website, page number, and
    // indigo footer strip. PDFKit also uses this bottom margin for automatic
    // paragraph pagination, preventing long text from entering the footer zone.
    const doc = new PDFDocument({
      size: "A4",
      margins: { top: 56, right: 48, bottom: 125, left: 48 },
      bufferPages: true,
      info: {
        Title:
          textValue(payload.magazine?.title) || "MegaTech Product Catalogue",
        Author: "MegaTech Power Initiative",
        Subject: "Technical training product catalogue",
      },
    });
    const chunks: Buffer[] = [];
    const logo = findLogo();
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("error", reject);
    doc.on("end", () => resolve(Buffer.concat(chunks)));

    const footer = (pageNumber: number) => {
      // Keep footer text inside PDFKit's bottom margin so it cannot trigger an
      // automatic page break while the buffered pages are being annotated.
      const y = doc.page.height - 78;
      const originalBottomMargin = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;
      doc
        .save()
        .rect(0, doc.page.height - 8, doc.page.width, 8)
        .fillColor("#3730a3")
        .fill();
      doc
        .strokeColor("#dbe3ef")
        .lineWidth(0.6)
        .moveTo(48, y - 9)
        .lineTo(doc.page.width - 48, y - 9)
        .stroke();
      if (logo) doc.image(logo, 48, y, { fit: [22, 22] });
      doc
        .fontSize(7)
        .fillColor("#64748b")
        .text("MegaTech Power Initiative | " + siteUrl, 78, y + 6, {
          lineBreak: false,
        });
      doc.text(`Page ${pageNumber}`, doc.page.width - 100, y + 6, {
        width: 52,
        align: "right",
        lineBreak: false,
      });
      doc.restore();
      doc.page.margins.bottom = originalBottomMargin;
    };
    const nextPage = () => {
      doc.addPage();
      doc.y = 56;
    };
    const contentBottom = doc.page.height - 135;
    const ensure = (height = 48) => {
      if (doc.y + height > contentBottom) nextPage();
    };
    const heading = (value: string, size = 18) => {
      ensure(size + 30);
      doc
        .font("Helvetica-Bold")
        .fontSize(size)
        .fillColor("#0f172a")
        .text(value, { width: 499, lineGap: 2 });
      doc.moveDown(0.35);
    };
    const paragraph = (value: unknown, size = 9.5) => {
      const text = textValue(value);
      if (!text) return;
      ensure(40);
      doc
        .font("Helvetica")
        .fontSize(size)
        .fillColor("#475569")
        .text(text, { width: 499, lineGap: 3 });
      doc.moveDown(0.35);
    };
    const label = (key: string, value: unknown) => {
      if (value === undefined || value === null || value === "") return;
      ensure(24);
      doc
        .font("Helvetica-Bold")
        .fontSize(8)
        .fillColor("#334155")
        .text(`${key}: `, { continued: true });
      doc
        .font("Helvetica")
        .fontSize(8)
        .fillColor("#475569")
        .text(textValue(value), { width: 420 });
    };
    const sectionHeader = (value: string) => {
      ensure(80);
      const y = doc.y;
      doc.save().roundedRect(48, y, 499, 58, 8).fillColor("#111827").fill();
      doc
        .font("Helvetica-Bold")
        .fontSize(8)
        .fillColor("#a5b4fc")
        .text("MEGATECH CATALOGUE", 68, y + 14);
      doc
        .font("Helvetica-Bold")
        .fontSize(17)
        .fillColor("#ffffff")
        .text(value, 68, y + 29, { width: 455 });
      doc.restore();
      doc.y = y + 78;
    };
    const resolveImageSource = async (
      url: string,
    ): Promise<string | Buffer | null> => {
      try {
        const filename = path.basename(new URL(url).pathname);
        const localPath = path.resolve(
          process.cwd(),
          "../assets/magazines",
          filename,
        );
        if (fs.existsSync(localPath)) return localPath;
        const response = await fetch(url);
        if (!response.ok) return null;
        return Buffer.from(await response.arrayBuffer());
      } catch {
        return null;
      }
    };
    const addFullWidthImage = (imageSource: string | Buffer) => {
      ensure(260);
      const y = doc.y;
      doc.save().roundedRect(48, y, 499, 224, 10).fillColor("#f1f5f9").fill();
      doc.restore();
      doc.image(imageSource, 48, y, {
        fit: [499, 224],
        align: "center",
        valign: "center",
      });
      doc.y = y + 240;
    };

    const pageCenter = doc.page.width / 2;
    doc
      .save()
      .rect(0, 0, doc.page.width, doc.page.height)
      .fillColor("#f8fafc")
      .fill();
    doc.rect(0, 0, doc.page.width, 8).fillColor("#3730a3").fill();
    doc.rect(0, 0, 8, doc.page.height).fillColor("#3730a3").fill();
    doc
      .rect(doc.page.width - 8, 0, 8, doc.page.height)
      .fillColor("#3730a3")
      .fill();
    doc
      .rect(0, doc.page.height - 8, doc.page.width, 8)
      .fillColor("#3730a3")
      .fill();
    doc
      .circle(pageCenter + 190, 112, 54)
      .fillColor("#eef2ff")
      .fill();
    doc
      .circle(pageCenter - 214, 674, 30)
      .fillColor("#fef3c7")
      .fill();
    doc.restore();
    if (logo)
      doc.image(logo, pageCenter - 52, 76, {
        fit: [104, 104],
        align: "center",
        valign: "center",
      });
    doc
      .font("Helvetica-Bold")
      .fontSize(11)
      .fillColor("#3730a3")
      .text("MEGATECH POWER INITIATIVE", 48, 208, {
        width: 499,
        align: "center",
        characterSpacing: 1.2,
      });
    doc
      .font("Helvetica-Bold")
      .fontSize(32)
      .fillColor("#0f172a")
      .text(
        textValue(payload.magazine?.title) ||
          "MegaTech Technical Training Catalogue",
        72,
        252,
        { width: 451, align: "center", lineGap: 4 },
      );
    doc
      .moveTo(pageCenter - 34, 370)
      .lineTo(pageCenter + 34, 370)
      .lineWidth(3)
      .strokeColor("#f5b620")
      .stroke();
    doc
      .font("Helvetica")
      .fontSize(14)
      .fillColor("#64748b")
      .text(textValue(payload.magazine?.edition), 48, 395, {
        width: 499,
        align: "center",
      });
    doc
      .font("Helvetica")
      .fontSize(11)
      .fillColor("#475569")
      .text(textValue(payload.magazine?.description), 110, 455, {
        width: 375,
        align: "center",
        lineGap: 6,
      });
    doc
      .font("Helvetica-Bold")
      .fontSize(8)
      .fillColor("#3730a3")
      .text("TECHNICAL TRAINING | PRODUCT CATALOGUE", 48, 675, {
        width: 499,
        align: "center",
        characterSpacing: 1,
      });
    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor("#64748b")
      .text(siteUrl, 48, 704, { width: 499, align: "center" });

    nextPage();
    heading("Contents", 24);
    (payload.catalogues || []).forEach((catalogue: any, index: number) => {
      ensure(28);
      doc
        .font("Helvetica-Bold")
        .fontSize(11)
        .fillColor("#1e293b")
        .text(
          `${String(index + 1).padStart(2, "0")}  ${textValue(catalogue.title)}`,
          { continued: true },
        );
      doc
        .font("Helvetica")
        .fillColor("#64748b")
        .text(`  ${catalogue.products?.length || 0} products`);
    });
    nextPage();

    for (const page of payload.magazine?.otherPages || []) {
      heading(textValue(page.title) || "MegaTech", 24);
      if (page.subtitle) {
        doc
          .font("Helvetica")
          .fontSize(13)
          .fillColor("#3730a3")
          .text(textValue(page.subtitle), { width: 499 });
        doc.moveDown(0.7);
      }
      paragraph(page.body, 10.5);
      for (const imageUrl of Array.isArray(page.images) ? page.images : []) {
        const imageSource = await resolveImageSource(String(imageUrl));
        if (imageSource) addFullWidthImage(imageSource);
      }
      nextPage();
    }

    for (const catalogue of payload.catalogues || []) {
      sectionHeader(textValue(catalogue.title));
      if (catalogue.coverImageUrl) {
        const coverImage = await resolveImageSource(
          String(catalogue.coverImageUrl),
        );
        if (coverImage) addFullWidthImage(coverImage);
      }
      paragraph(catalogue.description, 10);
      let currentSectionSlug = "";
      for (const product of catalogue.products || []) {
        const sectionSlug = textValue(product.sectionSlug);
        if (sectionSlug && sectionSlug !== currentSectionSlug) {
          currentSectionSlug = sectionSlug;
          const section = (catalogue.sections || []).find(
            (item: any) => item.slug === sectionSlug,
          );
          if (section) {
            ensure(54);
            doc
              .font("Helvetica-Bold")
              .fontSize(10)
              .fillColor("#3730a3")
              .text("SECTION", { characterSpacing: 1.2 });
            doc
              .font("Helvetica-Bold")
              .fontSize(16)
              .fillColor("#0f172a")
              .text(textValue(section.title), { width: 499 });
            doc.moveDown(0.35);
          }
        }
        ensure(120);
        const params =
          product.technicalParameters &&
          typeof product.technicalParameters === "object"
            ? Object.entries(product.technicalParameters)
            : [];
        const imageRef = Array.isArray(product.media)
          ? product.media.find((media: any) => media?.url)
          : null;
        if (imageRef?.url) {
          const imageSource = await resolveImageSource(String(imageRef.url));
          if (imageSource) addFullWidthImage(imageSource);
        }
        const productStart = doc.y;
        doc
          .save()
          .roundedRect(48, productStart, 499, 4, 2)
          .fillColor("#f5b620")
          .fill();
        doc.restore();
        doc.y = productStart + 14;
        doc
          .font("Helvetica-Bold")
          .fontSize(15)
          .fillColor("#0f172a")
          .text(textValue(product.name) || "Catalogue product", { width: 499 });
        doc.moveDown(0.2);
        if (product.code || product.sku) {
          doc
            .font("Helvetica-Bold")
            .fontSize(8)
            .fillColor("#3730a3")
            .text(`PRODUCT CODE  ${textValue(product.code || product.sku)}`);
          doc.moveDown(0.4);
        }
        paragraph(product.description, 9.2);
        if (params.length) {
          ensure(34);
          doc
            .font("Helvetica-Bold")
            .fontSize(9)
            .fillColor("#3730a3")
            .text("TECHNICAL PARAMETERS");
          doc.moveDown(0.25);
          for (const [key, value] of params) {
            ensure(22);
            const rowY = doc.y;
            doc
              .font("Helvetica-Bold")
              .fontSize(8)
              .fillColor("#334155")
              .text(textValue(key), 48, rowY, { width: 155 });
            doc
              .font("Helvetica")
              .fontSize(8)
              .fillColor("#475569")
              .text(textValue(value), 215, rowY, { width: 332 });
            doc
              .moveTo(48, rowY + 16)
              .lineWidth(0.35)
              .strokeColor("#e2e8f0")
              .lineTo(547, rowY + 16)
              .stroke();
            doc.y = rowY + 22;
          }
        }
        if (
          Array.isArray(product.optionalItems) &&
          product.optionalItems.length
        ) {
          doc.moveDown(0.25);
          label("Optional items", product.optionalItems.join(", "));
        }
        if (Array.isArray(product.variants) && product.variants.length)
          label("Variants", product.variants.join(", "));
        doc.moveDown(0.9);
      }
    }
    const pageRange = doc.bufferedPageRange();
    for (let index = 0; index < pageRange.count; index += 1) {
      doc.switchToPage(pageRange.start + index);
      footer(index + 1);
    }
    doc.end();
  });
