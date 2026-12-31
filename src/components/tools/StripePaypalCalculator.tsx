import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Copy, ArrowLeftRight, RotateCcw, FileText } from 'lucide-react';
import { Card } from '@/components/Card';
import { NumField, num, fmt } from './NumField';
import { AdvisoryNote } from './AdvisoryNote';
import { formatMoney } from '@/lib/format';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/components/Toast';
import { buildPdf, summaryTable, sectionHeading, brandFileName } from '@/lib/pdfBrand';
import { BrandBar, useBrandProfile } from './BrandBar';
import { PdfPreviewModal } from './PdfPreviewModal';
import { downloadPdf } from '@/lib/pdfShare';
import { jsPDF } from 'jspdf';

interface Preset {
  key: string;
  label: string;
  pct: number;
  fixed: number;
}

const PRESETS: Preset[] = [
  { key: 'stripe-dom', label: 'Stripe Domestic', pct: 2.9, fixed: 0.3 },
  { key: 'stripe-intl', label: 'Stripe International', pct: 4.4, fixed: 0.3 },
  { key: 'paypal-dom', label: 'PayPal Domestic', pct: 2.99, fixed: 0.49 },
  { key: 'paypal-intl', label: 'PayPal International', pct: 4.49, fixed: 0.49 },
];

const PRESET_ADVISORY: Record<string, string> = {
  'stripe-dom':
    'Standard Stripe Domestic rate: 2.9% + $0.30. International or currency-converted cards add +1.5% to +2.5% — verify & adjust freely.',
  'stripe-intl':
    'Standard Stripe International rate: 4.4% + $0.30 (includes +1.5% cross-border fee). Verify your exact Stripe dashboard rate — always editable.',
  'paypal-dom':
    'Standard PayPal Domestic commercial rate: 2.99% + $0.49. Rates vary by country and merchant tier — verify & adjust freely.',
  'paypal-intl':
    'Standard PayPal International rate: 4.49% + $0.49 (plus currency conversion spread if applicable) — verify & adjust freely.',
};

export function StripePaypalCalculator() {
  const { currency } = useApp();
  const { showToast } = useToast();
  const [mode, setMode] = useState<'forward' | 'reverse'>('forward');
  const [amount, setAmount] = useState('1000');
  const [feePct, setFeePct] = useState('2.9');
  const [fixedFee, setFixedFee] = useState('0.30');
  const [activePreset, setActivePreset] = useState('stripe-dom');

  const selectPreset = (p: Preset) => {
    setActivePreset(p.key);
    setFeePct(String(p.pct));
    setFixedFee(String(p.fixed));
  };

  const presetAdvisory = PRESET_ADVISORY[activePreset] ?? PRESET_ADVISORY['stripe-dom'];

  const pct = num(feePct) / 100;
  const fixed = num(fixedFee);
  const amt = num(amount);

  // Forward: charge is entered, net is computed. Reverse: net is the target, charge is computed.
  const charge = mode === 'forward' ? amt : pct < 1 ? (amt + fixed) / (1 - pct) : amt + fixed;
  const net = mode === 'forward' ? amt - (amt * pct + fixed) : amt;
  const totalFee = charge - net;
  const effectiveRate = charge > 0 ? (totalFee / charge) * 100 : 0;

  const resetToPreset = () => {
    const p = PRESETS.find((x) => x.key === activePreset) ?? PRESETS[0];
    setFeePct(String(p.pct));
    setFixedFee(String(p.fixed));
  };

  const resultsText = [
    'Stripe & PayPal Fee Calculator — iLoveMyProfit',
    `Mode: ${mode === 'forward' ? 'Forward (fee from charge)' : 'Reverse (charge for target net)'}`,
    `Amount: ${fmt(mode === 'forward' ? amt : net, currency.symbol)}`,
    `Fee %: ${feePct}%  |  Fixed fee: ${formatMoney(fixed, currency.symbol)}`,
    `Amount to Charge Client: ${fmt(charge, currency.symbol)}`,
    `Total Platform Fee: ${formatMoney(totalFee, currency.symbol)}`,
    `Effective Fee Rate: ${effectiveRate.toFixed(2)}%`,
    `Net Amount Received: ${fmt(net, currency.symbol)}`,
  ].join('\n');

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
    buildPdf(doc, currency, 'Stripe & PayPal Fee Report', (ctx) => {
      let y = ctx.headerH + 14;
      y = sectionHeading(ctx.doc, ctx.margin, y, mode === 'forward' ? 'Forward Fee Breakdown' : 'Reverse Fee Breakdown');
      y = summaryTable(ctx.doc, ctx.margin, y + 2, ctx.pageW - ctx.margin * 2, [
        { label: mode === 'forward' ? 'Amount Charged' : 'Target Net Received', value: fmt(mode === 'forward' ? amt : net, ctx.currency.symbol) },
        { label: 'Percentage Fee', value: `${feePct}%` },
        { label: 'Fixed Fee', value: formatMoney(fixed, ctx.currency.symbol) },
        { label: 'Amount to Charge Client', value: fmt(charge, ctx.currency.symbol) },
        { label: 'Total Platform Fee', value: `-${formatMoney(totalFee, ctx.currency.symbol)}`, tone: 'red' },
        { label: 'Effective Fee Rate', value: `${effectiveRate.toFixed(2)}%` },
        { label: 'Net Amount Received', value: fmt(net, ctx.currency.symbol), tone: 'green' },
      ]);
      return { y };
    });
    setPreviewDoc(doc);
  };

  const handleDownloadFromPreview = () => {
    const doc = new jsPDF();
    buildPdf(doc, currency, 'Stripe & PayPal Fee Report', (ctx) => {
      let y = ctx.headerH + 14;
      y = sectionHeading(ctx.doc, ctx.margin, y, mode === 'forward' ? 'Forward Fee Breakdown' : 'Reverse Fee Breakdown');
      y = summaryTable(ctx.doc, ctx.margin, y + 2, ctx.pageW - ctx.margin * 2, [
        { label: mode === 'forward' ? 'Amount Charged' : 'Target Net Received', value: fmt(mode === 'forward' ? amt : net, ctx.currency.symbol) },
        { label: 'Percentage Fee', value: `${feePct}%` },
        { label: 'Fixed Fee', value: formatMoney(fixed, ctx.currency.symbol) },
        { label: 'Amount to Charge Client', value: fmt(charge, ctx.currency.symbol) },
        { label: 'Total Platform Fee', value: `-${formatMoney(totalFee, ctx.currency.symbol)}`, tone: 'red' },
        { label: 'Effective Fee Rate', value: `${effectiveRate.toFixed(2)}%` },
        { label: 'Net Amount Received', value: fmt(net, ctx.currency.symbol), tone: 'green' },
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
      <Card as="section" ariaLabel="Stripe and PayPal fee calculator inputs" className="flex flex-col p-5 sm:p-6">
        <h2 className="mb-4 text-base font-bold text-ink">Your Numbers</h2>

        <div className="mb-4">
          <BrandBar brand={brand} updateBrand={updateBrand} />
        </div>

        <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-app p-1" role="group" aria-label="Calculation mode">
          {(['forward', 'reverse'] as const).map((m) => (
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
              {m === 'forward' ? 'Forward: Fee from Charge' : 'Reverse: Hit Target Net'}
            </button>
          ))}
        </div>

        <div className="mb-4">
          <span className="mb-1.5 block text-sm font-medium text-ink">Preset Fee Structure</span>
          <div className="grid grid-cols-2 gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => selectPreset(p)}
                aria-pressed={activePreset === p.key}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all duration-200 ${
                  activePreset === p.key
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-line bg-app text-muted hover:border-accent hover:text-accent'
                }`}
              >
                {p.label}
                <span className="tnum block text-[11px] font-normal opacity-80">
                  {p.pct}% + {formatMoney(p.fixed, '$')}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <NumField
            id="sp-amount"
            label={mode === 'forward' ? 'Amount You Charge the Client' : 'Target Net Amount You Want to Receive'}
            value={amount}
            onChange={setAmount}
            symbol={currency.symbol}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="sp-pct" className="text-sm font-medium text-ink">Fee %</label>
                <button
                  type="button"
                  onClick={resetToPreset}
                  className="flex items-center gap-1 text-xs font-semibold text-muted transition-colors hover:text-accent"
                >
                  <RotateCcw size={11} aria-hidden="true" /> Reset
                </button>
              </div>
              <div className="relative flex items-center rounded-xl border border-line bg-app transition-colors focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
                <input
                  id="sp-pct"
                  type="text"
                  inputMode="decimal"
                  value={feePct}
                  onChange={(e) => setFeePct(e.target.value)}
                  onBlur={() => setFeePct(String(num(feePct)))}
                  className="tnum w-full bg-transparent py-2.5 pl-3.5 pr-8 text-sm font-semibold text-ink outline-none"
                  aria-label="Processing fee percentage"
                />
                <span className="tnum pr-3.5 text-sm font-semibold text-muted" aria-hidden="true">%</span>
              </div>
            </div>
            <NumField id="sp-fixed" label="Fixed Fee" value={fixedFee} onChange={setFixedFee} symbol={currency.symbol} />
          </div>
          <AdvisoryNote>{presetAdvisory}</AdvisoryNote>
        </div>
      </Card>

      <Card as="aside" ariaLabel="Stripe and PayPal fee results" className="flex flex-col p-5 sm:p-6">
        <h2 className="mb-4 text-base font-bold text-ink">Live Results</h2>

        <div className="rounded-xl bg-emerald-500/10 p-4">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">
            {mode === 'forward' ? 'Net Amount Received' : 'Amount to Charge Client'}
          </span>
          <p className="tnum text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {formatMoney(mode === 'forward' ? net : charge, currency.symbol)}
          </p>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          <div className="rounded-xl bg-app p-4">
            <span className="text-xs font-medium uppercase tracking-wide text-muted">Amount to Charge Client</span>
            <p className="tnum text-xl font-bold text-ink">{formatMoney(charge, currency.symbol)}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-app p-4">
              <span className="text-xs font-medium uppercase tracking-wide text-muted">Total Platform Fee</span>
              <p className="tnum text-lg font-bold text-red-500">-{formatMoney(totalFee, currency.symbol)}</p>
            </div>
            <div className="rounded-xl bg-app p-4">
              <span className="text-xs font-medium uppercase tracking-wide text-muted">Effective Fee Rate</span>
              <p className="tnum text-lg font-bold text-ink">{effectiveRate.toFixed(2)}%</p>
            </div>
          </div>
          <div className="rounded-xl bg-app p-4">
            <span className="text-xs font-medium uppercase tracking-wide text-muted">Net Amount Received</span>
            <p className="tnum text-xl font-bold text-emerald-600 dark:text-emerald-400">{formatMoney(net, currency.symbol)}</p>
          </div>
        </div>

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
