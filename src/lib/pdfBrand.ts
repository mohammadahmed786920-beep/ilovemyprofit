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
  const headerH = 24;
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

function docTypeLabel(reportTitle: string): string {
  const t = reportTitle.toLowerCase();
  if (t.includes('payment')) return 'PAYMENT NOTICE';
  if (t.includes('break-even')) return 'BREAK-EVEN SUMMARY';
  return 'PROFIT SUMMARY';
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
  const docLabel = docTypeLabel(reportTitle);
  const dateLine = `${dateStr}  \u2022  ${currency.code}`;

  const drawHeaderFooter = (pageNum: number) => {
    // Minimalist white header: logo + ONE bold title line left, executive
    // 2-line stack (doc label over date/currency) right. No duplicate text.
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, pageW, headerH, 'F');

    const headerRowH = 16;
    let textX = margin;
    if (logoDataUrl) {
      const props = doc.getImageProperties(logoDataUrl);
      const maxLogoH = 9;
      const ratio = Math.min(maxLogoH / props.height, 1);
      const logoH = props.height * ratio;
      const logoW = props.width * ratio;
      doc.addImage(logoDataUrl, 'PNG', margin, (headerRowH - logoH) / 2, logoW, logoH, undefined, 'FAST');
      textX = margin + logoW + 3;
    }

    // Single title line: business name when present, otherwise the report title.
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    const rightW = Math.max(doc.getTextWidth(docLabel), doc.getTextWidth(dateLine));
    const maxTitleW = pageW - margin - textX - rightW - 6;
    let title = businessName || reportTitle;
    if (doc.getTextWidth(title) > maxTitleW) {
      while (title.length > 1 && doc.getTextWidth(`${title}\u2026`) > maxTitleW) title = title.slice(0, -1);
      title = `${title.trimEnd()}\u2026`;
    }
    doc.text(title, textX, 10.4);

    // Right stack: doc type label, then date & currency 4.5mm below.
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(docLabel, pageW - margin, 7, { align: 'right' });
    doc.setTextColor(30, 41, 59);
    doc.text(dateLine, pageW - margin, 11.5, { align: 'right' });

    // Divider 4mm under the header row with a short emerald accent on the left.
    const dividerY = headerRowH + 4;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.4);
    doc.line(margin, dividerY, pageW - margin, dividerY);
    doc.setDrawColor(5, 150, 105);
    doc.setLineWidth(1);
    doc.line(margin, dividerY, margin + 18, dividerY);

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
  doc.setFontSize(11);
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
  rows.forEach((row, i) => {
    const fillColor = i % 2 === 0 ? [248, 250, 252] : [255, 255, 255];
    doc.setFillColor(fillColor[0], fillColor[1], fillColor[2]);
    doc.rect(x, y + i * rh, w, rh, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.rect(x, y + i * rh, w, rh, 'S');
    // Label: small normal ink. Value: crisp dark semi-bold; key total rows
    // (tone bold/green/red) get a larger emphasis weight.
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.text(row.label, x + 4, y + i * rh + 6);
    const isTotal = row.tone === 'bold' || row.tone === 'green' || row.tone === 'red';
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(isTotal ? 11 : 10);
    if (row.tone === 'green') doc.setTextColor(4, 120, 87);
    else if (row.tone === 'red') doc.setTextColor(220, 38, 38);
    else doc.setTextColor(15, 23, 42);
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
