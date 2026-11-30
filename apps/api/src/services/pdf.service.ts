import fs from 'node:fs';
import path from 'node:path';
import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage } from 'pdf-lib';
import type { InvoiceDraft } from '../../../../packages/shared/src/index.ts';

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatINR(amount: number): string {
  return (
    'Rs. ' +
    amount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

function formatDate(isoString: string): string {
  const d = new Date(isoString);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function getUploadsDir(): string {
  return process.env.VERCEL
    ? '/tmp/uploads/invoices'
    : path.join(process.cwd(), 'uploads', 'invoices');
}

export function getPdfPath(invoiceId: string): string {
  return path.join(getUploadsDir(), `${invoiceId}.pdf`);
}

// ── PDF Generation ─────────────────────────────────────────────────────────────

export async function generateInvoicePdf(invoice: InvoiceDraft): Promise<Buffer> {
  // Ensure uploads directory exists
  const uploadsDir = getUploadsDir();
  fs.mkdirSync(uploadsDir, { recursive: true });

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595, 842]); // A4 portrait in points

  const { height } = page.getSize();
  const margin = 50;
  const contentWidth = 595 - margin * 2;

  // Fonts
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Orange accent colour
  const orange = rgb(230 / 255, 140 / 255, 30 / 255);
  const black = rgb(0, 0, 0);
  const grey = rgb(0.5, 0.5, 0.5);
  const lightGrey = rgb(0.85, 0.85, 0.85);

  let y = height - margin;

  // ── Helper to draw text ───────────────────────────────────────────────────
  function drawText(
    p: PDFPage,
    text: string,
    x: number,
    yPos: number,
    font: PDFFont,
    size: number,
    color = black,
  ) {
    p.drawText(text, { x, y: yPos, font, size, color });
  }

  function drawLine(p: PDFPage, x1: number, yPos: number, x2: number, thickness = 1, color = orange) {
    p.drawLine({ start: { x: x1, y: yPos }, end: { x: x2, y: yPos }, thickness, color });
  }

  // ── Header ────────────────────────────────────────────────────────────────
  drawText(page, 'BoloHisaab', margin, y, fontBold, 28, orange);

  const taxLabel = 'TAX INVOICE';
  const taxLabelWidth = fontBold.widthOfTextAtSize(taxLabel, 14);
  drawText(page, taxLabel, margin + contentWidth - taxLabelWidth, y, fontBold, 14, grey);

  y -= 8;
  drawLine(page, margin, y, margin + contentWidth, 2, orange);
  y -= 20;

  // ── Invoice metadata ──────────────────────────────────────────────────────
  const invoiceNo = invoice.id.slice(-8).toUpperCase();
  drawText(page, `Invoice #: ${invoiceNo}`, margin, y, fontRegular, 10, grey);
  const dateStr = `Date: ${formatDate(invoice.created_at)}`;
  const dateWidth = fontRegular.widthOfTextAtSize(dateStr, 10);
  drawText(page, dateStr, margin + contentWidth - dateWidth, y, fontRegular, 10, grey);
  y -= 20;

  // ── Bill To ───────────────────────────────────────────────────────────────
  drawText(page, 'BILL TO:', margin, y, fontBold, 9, grey);
  y -= 14;
  drawText(page, invoice.customer.name, margin, y, fontBold, 13);
  if (invoice.customer.phone) {
    y -= 14;
    drawText(page, invoice.customer.phone, margin, y, fontRegular, 10, grey);
  }
  y -= 24;

  drawLine(page, margin, y, margin + contentWidth, 0.5, lightGrey);
  y -= 16;

  // ── Table header ──────────────────────────────────────────────────────────
  const colProduct = margin;
  const colQty = margin + contentWidth * 0.52;
  const colUnitPrice = margin + contentWidth * 0.65;
  const colAmount = margin + contentWidth * 0.82;

  drawText(page, 'Product', colProduct, y, fontBold, 10, grey);
  drawText(page, 'Qty', colQty, y, fontBold, 10, grey);
  drawText(page, 'Unit Price', colUnitPrice, y, fontBold, 10, grey);
  drawText(page, 'Amount', colAmount, y, fontBold, 10, grey);
  y -= 8;
  drawLine(page, margin, y, margin + contentWidth, 0.5, grey);
  y -= 14;

  // ── Table rows ────────────────────────────────────────────────────────────
  for (const item of invoice.line_items) {
    // Truncate long product names
    const maxProductWidth = colQty - colProduct - 10;
    let productName = item.product.name;
    while (fontRegular.widthOfTextAtSize(productName, 10) > maxProductWidth && productName.length > 5) {
      productName = productName.slice(0, -1);
    }
    if (productName !== item.product.name) productName += '…';

    drawText(page, productName, colProduct, y, fontRegular, 10);
    drawText(page, String(item.quantity), colQty, y, fontRegular, 10);
    drawText(page, formatINR(item.unit_price), colUnitPrice, y, fontRegular, 10);
    drawText(page, formatINR(item.subtotal), colAmount, y, fontRegular, 10);
    y -= 18;
  }

  y -= 6;
  drawLine(page, margin, y, margin + contentWidth, 0.5, lightGrey);
  y -= 16;

  // ── Totals ────────────────────────────────────────────────────────────────
  const totalsLabelX = colUnitPrice - 20;

  // Subtotal
  drawText(page, 'Subtotal', totalsLabelX, y, fontRegular, 10, grey);
  const subtotalStr = formatINR(invoice.subtotal);
  const subtotalWidth = fontRegular.widthOfTextAtSize(subtotalStr, 10);
  drawText(page, subtotalStr, margin + contentWidth - subtotalWidth, y, fontRegular, 10, grey);
  y -= 16;

  // GST
  const gstLabel = `GST ${(invoice.tax_rate * 100).toFixed(0)}%`;
  drawText(page, gstLabel, totalsLabelX, y, fontRegular, 10, grey);
  const taxStr = formatINR(invoice.tax_amount);
  const taxWidth = fontRegular.widthOfTextAtSize(taxStr, 10);
  drawText(page, taxStr, margin + contentWidth - taxWidth, y, fontRegular, 10, grey);
  y -= 10;

  drawLine(page, totalsLabelX, y, margin + contentWidth, 1, orange);
  y -= 14;

  // Total (bold)
  drawText(page, 'Total', totalsLabelX, y, fontBold, 13);
  const totalStr = formatINR(invoice.total);
  const totalWidth = fontBold.widthOfTextAtSize(totalStr, 13);
  drawText(page, totalStr, margin + contentWidth - totalWidth, y, fontBold, 13, orange);
  y -= 10;

  drawLine(page, margin, y, margin + contentWidth, 1, orange);

  // ── Footer ────────────────────────────────────────────────────────────────
  const footerText = 'Generated by BoloHisaab • Voice-first invoicing for India';
  const footerWidth = fontRegular.widthOfTextAtSize(footerText, 8);
  page.drawText(footerText, {
    x: margin + (contentWidth - footerWidth) / 2,
    y: 28,
    font: fontRegular,
    size: 8,
    color: grey,
  });

  // ── Save to disk ──────────────────────────────────────────────────────────
  const pdfBytes = await pdfDoc.save();
  const buffer = Buffer.from(pdfBytes);
  const filePath = getPdfPath(invoice.id);
  fs.writeFileSync(filePath, buffer);

  return buffer;
}
