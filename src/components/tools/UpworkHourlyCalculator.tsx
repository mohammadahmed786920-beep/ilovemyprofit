import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Copy, Sparkles, Eraser, ArrowLeftRight, FileText } from 'lucide-react';
import { Card } from '@/components/Card';
import { NumField, num, fmt } from './NumField';
import { AdvisoryNote } from './AdvisoryNote';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/components/Toast';
import { buildPdf, summaryTable, sectionHeading, brandFileName } from '@/lib/pdfBrand';
import { BrandBar, useBrandProfile } from './BrandBar';
import { PdfPreviewModal } from './PdfPreviewModal';
import { downloadPdf } from '@/lib/pdfShare';
import { jsPDF } from 'jspdf';

/** Weeks per month used to spread monthly overhead across billable hours. */
const WEEKS_PER_MONTH = 4.33;

export function UpworkHourlyCalculator() {
  const { currency } = useApp();
  const { showToast } = useToast();
  const [mode, setMode] = useState<'net' | 'reverse'>('net');
  const [rate, setRate] = useState('50');
  const [hours, setHours] = useState('25');
  const [feePct, setFeePct] = useState('10');
  const [overhead, setOverhead] = useState('50');

  const r = num(rate);
  const h = num(hours);
  const f = num(feePct) / 100;
  const oh = num(overhead);

  const weeklyOverhead = oh / WEEKS_PER_MONTH;
  const overheadPerHour = h > 0 ? weeklyOverhead / h : 0;

  // Net mode: quote rate is given, compute take-home. Reverse: target net is given, compute quote.
  const quoteRate = mode === 'net' ? r : f < 1 ? (r + overheadPerHour) / (1 - f) : r + overheadPerHour;
  const netHourly = quoteRate * (1 - f) - overheadPerHour;
  const weeklyNet = netHourly * h;
  const monthlyNet = weeklyNet * WEEKS_PER_MONTH;

  const loadExample = () => {
    setMode('net');
    setRate('50');
    setHours('25');
    setFeePct('10');
    setOverhead('50');
  };

  const clearAll = () => {
    setRate('');
    setHours('25');
    setFeePct('10');
    setOverhead('50');
  };

  const resultsText = [
    'Upwork Hourly Rate Calculator — iLoveMyProfit',
    `Mode: ${mode === 'net' ? 'Calculate My Net Hourly Pay' : 'Reverse: Rate to Quote for Target Net Pay'}`,
    mode === 'net' ? `Hourly Rate Quoted: ${fmt(r, currency.symbol)}/hr` : `Desired Net Hourly Rate: ${fmt(r, currency.symbol)}/hr`,
    `Billable Hours per Week: ${h}`,
    `Upwork Service Fee: ${feePct}%`,
    `Monthly Business Overhead: ${fmt(oh, currency.symbol)}`,
    `Net Take-Home Hourly Rate: ${fmt(netHourly, currency.symbol)}/hr`,
    `Weekly Net Take-Home: ${fmt(weeklyNet, currency.symbol)}`,
    `Estimated Monthly Net Income: ${fmt(monthlyNet, currency.symbol)}`,
    mode === 'reverse' ? `Hourly Rate to Quote Client: ${fmt(quoteRate, currency.symbol)}/hr` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(resultsText);
      showToast('Results copied to your clipboard.', 'success');
    } catch {
      showToast('Copy failed — your browser blocked clipboard access.', 'info');
    }
  };

  const handlePdf = () => {
    const doc = new jsPDF();
    buildPdf(doc, currency, 'Upwork Hourly Rate Report', (ctx) => {
      let y = ctx.headerH + 14;
      y = sectionHeading(ctx.doc, ctx.margin, y, mode === 'net' ? 'Net Take-Home Breakdown' : 'Reverse Quote Breakdown');
      y = summaryTable(ctx.doc, ctx.margin, y + 2, ctx.pageW - ctx.margin * 2, [
        { label: mode === 'net' ? 'Hourly Rate Quoted' : 'Desired Net Hourly Rate', value: `${fmt(r, ctx.currency.symbol)}/hr` },
        { label: 'Billable Hours per Week', value: `${h}` },
        { label: 'Upwork Service Fee', value: `${feePct}%` },
        { label: 'Monthly Business Overhead', value: fmt(oh, ctx.currency.symbol) },
        { label: 'Net Take-Home Hourly Rate', value: `${fmt(netHourly, ctx.currency.symbol)}/hr`, tone: 'green' },
        { label: 'Weekly Net Take-Home', value: fmt(weeklyNet, ctx.currency.symbol) },
        { label: 'Estimated Monthly Net Income', value: fmt(monthlyNet, ctx.currency.symbol), tone: 'bold' },
        ...(mode === 'reverse'
          ? [{ label: 'Hourly Rate to Quote Client', value: `${fmt(quoteRate, ctx.currency.symbol)}/hr`, tone: 'green' as const }]
          : []),
      ]);
      return { y };
    });
    setPreviewDoc(doc);
  };

  const handleDownloadFromPreview = () => {
    const doc = new jsPDF();
    buildPdf(doc, currency, 'Upwork Hourly Rate Report', (ctx) => {
      let y = ctx.headerH + 14;
      y = sectionHeading(ctx.doc, ctx.margin, y, mode === 'net' ? 'Net Take-Home Breakdown' : 'Reverse Quote Breakdown');
      y = summaryTable(ctx.doc, ctx.margin, y + 2, ctx.pageW - ctx.margin * 2, [
        { label: mode === 'net' ? 'Hourly Rate Quoted' : 'Desired Net Hourly Rate', value: `${fmt(r, ctx.currency.symbol)}/hr` },
        { label: 'Billable Hours per Week', value: `${h}` },
        { label: 'Upwork Service Fee', value: `${feePct}%` },
        { label: 'Monthly Business Overhead', value: fmt(oh, ctx.currency.symbol) },
        { label: 'Net Take-Home Hourly Rate', value: `${fmt(netHourly, ctx.currency.symbol)}/hr`, tone: 'green' },
        { label: 'Weekly Net Take-Home', value: fmt(weeklyNet, ctx.currency.symbol) },
        { label: 'Estimated Monthly Net Income', value: fmt(monthlyNet, ctx.currency.symbol), tone: 'bold' },
        ...(mode === 'reverse'
          ? [{ label: 'Hourly Rate to Quote Client', value: `${fmt(quoteRate, ctx.currency.symbol)}/hr`, tone: 'green' as const }]
          : []),
      ]);
      return { y };
    });
    downloadPdf(doc, brandFileName('Report'));
    setPreviewDoc(null);
    showToast('Your PDF report is downloading now.', 'success');
  };

  const { brand, updateBrand } = useBrandProfile();
  const [previewDoc, setPreviewDoc] = useState<jsPDF | null>(null);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card as="section" ariaLabel="Upwork hourly rate calculator inputs" className="flex flex-col p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-ink">Your Numbers</h2>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={loadExample}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-line bg-app px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-accent hover:text-accent"
            >
              <Sparkles size={13} className="shrink-0" aria-hidden="true" />
              Load Example
            </button>
            <button
              type="button"
              onClick={clearAll}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-line bg-app px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-red-400 hover:text-red-500"
            >
              <Eraser size={13} className="shrink-0" aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>

        <BrandBar brand={brand} updateBrand={updateBrand} />

        <div className="mb-4 grid grid-cols-1 gap-1 rounded-xl bg-app p-1 sm:grid-cols-2" role="group" aria-label="Calculation mode">
          {(['net', 'reverse'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all duration-200 ${
                mode === m ? 'bg-accent text-white shadow-soft' : 'text-muted hover:text-ink'
              }`}
            >
              <ArrowLeftRight size={12} aria-hidden="true" />
              {m === 'net' ? 'Calculate My Net Hourly Pay' : 'Reverse: Rate to Quote for Target Net Pay'}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-4">
          <NumField
            id="uw-rate"
            label={mode === 'net' ? 'Hourly Rate ($/hr)' : 'Desired Net Hourly Rate ($/hr)'}
            value={rate}
            onChange={setRate}
            symbol={currency.symbol}
            hint={mode === 'net' ? 'The rate the client sees on your Upwork profile.' : 'What you want to keep after Upwork fees and overhead.'}
            required
          />
          <NumField id="uw-hours" label="Billable Hours per Week" value={hours} onChange={setHours} suffix="hrs" />
          <NumField id="uw-fee" label="Upwork Service Fee (%)" value={feePct} onChange={setFeePct} suffix="%" hint="Flat 10% for most freelancers — editable if your contract says otherwise." />
          <NumField id="uw-overhead" label="Monthly Business Overhead ($)" value={overhead} onChange={setOverhead} symbol={currency.symbol} hint="Software, internet, equipment — spread across your billable hours." />
        </div>
      </Card>

      <Card as="aside" ariaLabel="Upwork hourly rate results" className="flex flex-col p-5 sm:p-6">
        <h2 className="mb-5 text-base font-bold text-ink">Live Results</h2>

        <div className="rounded-xl bg-emerald-500/10 p-4">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">Net Take-Home Hourly Rate</span>
          <p className="tnum text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">{fmt(netHourly, currency.symbol)}/hr</p>
          <p className="mt-1 text-xs text-muted">After the {feePct}% service fee and {fmt(overheadPerHour, currency.symbol)}/hr overhead share</p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-app p-4">
            <span className="text-xs font-medium uppercase tracking-wide text-muted">Weekly Net Take-Home</span>
            <p className="tnum text-xl font-bold text-ink">{fmt(weeklyNet, currency.symbol)}</p>
          </div>
          <div className="rounded-xl bg-app p-4">
            <span className="text-xs font-medium uppercase tracking-wide text-muted">Estimated Monthly Net Income</span>
            <p className="tnum text-xl font-bold text-ink">{fmt(monthlyNet, currency.symbol)}</p>
          </div>
        </div>

        {mode === 'reverse' && (
          <div className="mt-4 rounded-xl border border-accent/30 bg-accent/10 p-4">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">Hourly Rate to Quote Client</span>
            <p className="tnum text-2xl font-extrabold text-accent">{fmt(quoteRate, currency.symbol)}/hr</p>
            <p className="mt-1 text-xs text-muted">Quote this on proposals so your net lands at {fmt(r, currency.symbol)}/hr.</p>
          </div>
        )}

        <div className="mt-auto flex flex-col gap-2.5 pt-6 sm:flex-row">
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={handlePdf}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-app px-4 py-3 text-sm font-semibold text-ink transition-all duration-200 hover:border-accent hover:text-accent"
          >
            <FileText size={16} aria-hidden="true" />
            Preview / Download PDF
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={handleDownloadFromPreview}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-white transition-all duration-200 hover:brightness-110"
          >
            <Download size={16} aria-hidden="true" />
            Download PDF Report
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={handleCopy}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-app px-4 py-3 text-sm font-semibold text-ink transition-all duration-200 hover:border-accent hover:text-accent"
          >
            <Copy size={16} aria-hidden="true" />
            Copy Results
          </motion.button>
        </div>
      </Card>

      {previewDoc && (
        <PdfPreviewModal
          doc={previewDoc}
          filename={brandFileName('Report')}
          onClose={() => setPreviewDoc(null)}
        />
      )}
    </div>
  );
}
