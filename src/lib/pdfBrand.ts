import { formatMoney, formatNumber } from '@/lib/format';
import { loadBrandProfile } from '@/lib/brandProfile';
import type { Currency } from '@/context/AppContext';

const FOOTER_LINE = 'Generated via iLoveMyProfit.com';

interface PageCounter {
  page: number;
  total: number;
}

interface RenderCtx {
  doc: jsPDF;
  currency: Currency;
  reportTitle: string;
  margin: number;
  pageW: number;
  pageH: number;
  headerH: number;
  footerH: number;
  counter: PageCounter;
  dateStr: string;
}

type jsPDF = any;

export function buildPdf(
  doc: jsPDF,
  currency: Currency,
  reportTitle: string,
  bodyFn: (ctx: RenderCtx) => { y: number }
) {
  const margin = 14;
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const headerH = 26;
  const footerH = 14;
  const counter: PageCounter = { page: 0, total: 0 };
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const ctx: RenderCtx = {
    doc,
    currency,
    reportTitle,
    margin,
    pageW,
    pageH,
    headerH,
    footerH,
    counter,
    dateStr,
  };

  counter.page = 1;
  drawChrome(doc, pageW, pageH, margin, headerH, footerH, currency, reportTitle, dateStr, counter);
  let y = headerH + 8;
  const result = bodyFn(ctx);
  counter.total = counter.page;
  // Multi-page: footers were stamped before the total was known, so repaint
  // the "Page X of Y" area on every page now that the count is final.
  if (counter.total > 1) {
    for (let p = 1; p <= counter.total; p++) {
      doc.setPage(p);
      doc.setFillColor(255, 255, 255);
      doc.rect(margin, pageH - footerH + 4, pageW - margin * 2, 6, 'F');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(FOOTER_LINE, pageW / 2, pageH - footerH + 9, { align: 'center' });
      doc.text(`Page ${p} of ${counter.total}`, pageW - margin, pageH - footerH + 9, {
        align: 'right',
      });
    }
  }
  return result.y;
}

function drawChrome(
  doc: jsPDF,
  pageW: number,
  pageH: number,
  margin: number,
  headerH: number,
  footerH: number,
  currency: Currency,
  reportTitle: string,
  dateStr: string,
  counter: PageCounter
) {
  const brand = loadBrandProfile();
  const logoDataUrl = brand.logoDataUrl;
  const businessName = brand.businessName.trim();
  const hasBranding = Boolean(logoDataUrl || businessName);

  const drawHeaderFooter = (pageNum: number) => {
    // Minimalist white header — no dark bar, no site branding at the top.
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, pageW, headerH, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.line(margin, headerH - 0.5, pageW - margin, headerH - 0.5);

    let textX = margin;
    const titleY = businessName || logoDataUrl ? 12.5 : 11.5;
    const metaY = businessName || logoDataUrl ? 19.5 : 18.5;

    if (logoDataUrl) {
      const props = doc.getImageProperties(logoDataUrl);
      const maxLogoW = 36;
      const maxLogoH = 13;
      const ratio = Math.min(maxLogoW / props.width, maxLogoH / props.height, 1);
      const logoW = props.width * ratio;
      doc.addImage(logoDataUrl, 'PNG', margin, (headerH - logoH(props, ratio)) / 2, logoW, props.height * ratio, undefined, 'FAST');
      textX = margin + logoW + 5;
    }

    if (hasBranding) {
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(businessName || reportTitle, textX, titleY);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(businessName ? reportTitle : `${reportTitle}  |  ${currency.code}`, textX, metaY);
    } else {
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text(reportTitle, textX, titleY);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`${dateStr}  |  ${currency.code}`, textX, metaY);
    }

    if (hasBranding) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(dateStr, pageW - margin, titleY, { align: 'right' });
    }

    // Single-line subtle footer at the very bottom margin of every page.
    doc.setDrawColor(241, 245, 249);
    doc.setLineWidth(0.3);
    doc.line(margin, pageH - footerH, pageW - margin, pageH - footerH);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(FOOTER_LINE, pageW / 2, pageH - footerH + 8, { align: 'center' });
    doc.text(`Page ${pageNum}`, pageW - margin, pageH - footerH + 8, { align: 'right' });
  };

  drawHeaderFooter(1);
  doc.internal.events.subscribe('addPage', () => {
    counter.page += 1;
    drawHeaderFooter(counter.page);
  });
}

function logoH(props: { width: number; height: number }, ratio: number): number {
  return props.height * ratio;
}

export function summaryBox(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  title: string,
  value: string,
  color: [number, number, number]
) {
  const h = 16;
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(x, y, w, h, 2, 2, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.roundedRect(x, y, w, h, 2, 2, 'S');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(title.toUpperCase(), x + 4, y + 6);
  doc.setFontSize(12);
  doc.setTextColor(color[0], color[1], color[2]);
  doc.text(value, x + 4, y + 13);
}

export interface PdfTableRow {
  label: string;
  value: string;
  tone?: 'normal' | 'green' | 'red' | 'bold';
}

export function summaryTable(doc: jsPDF, x: number, y: number, w: number, rows: PdfTableRow[]): number {
  const rh = 9;
  doc.setFont('helvetica', 'normal');
  rows.forEach((row, i) => {
    const fillColor = i % 2 === 0 ? [248, 250, 252] : [255, 255, 255];
    doc.setFillColor(fillColor[0], fillColor[1], fillColor[2]);
    doc.rect(x, y + i * rh, w, rh, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.rect(x, y + i * rh, w, rh, 'S');
    const isBold = row.tone === 'bold' || row.tone === 'green' || row.tone === 'red';
    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
    doc.setFontSize(9);
    if (row.tone === 'green') doc.setTextColor(5, 150, 105);
    else if (row.tone === 'red') doc.setTextColor(220, 38, 38);
    else doc.setTextColor(30, 41, 59);
    doc.text(row.label, x + 4, y + i * rh + 6);
    doc.text(row.value, x + w - 4, y + i * rh + 6, { align: 'right' });
  });
  return y + rows.length * rh;
}

export function sectionHeading(doc: jsPDF, x: number, y: number, text: string): number {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(11, 17, 32);
  doc.text(text, x, y);
  doc.setDrawColor(5, 150, 105);
  doc.setLineWidth(1);
  doc.line(x, y + 2, x + doc.getTextWidth(text), y + 2);
  return y + 8;
}

export function money(v: number, symbol: string): string {
  return formatMoney(v, symbol);
}

export function count(v: number): string {
  return formatNumber(v);
}

/** File name without any site prefix: "[BusinessName]-Type.pdf" when a name is
 *  saved, otherwise just "Type.pdf" (e.g. "Profit-Report.pdf"). */
export function brandFileName(docType: string): string {
  const { businessName } = loadBrandProfile();
  const name = businessName
    .trim()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return name ? `${name}-${docType}.pdf` : `${docType}.pdf`;
}
