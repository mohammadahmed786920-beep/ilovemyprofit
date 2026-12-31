import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Copy, RotateCcw, FileText } from 'lucide-react';
import { Card } from '@/components/Card';
import { NumField, num } from './NumField';
import { AdvisoryNote } from './AdvisoryNote';
import { useToast } from '@/components/Toast';
import { buildPdf, summaryTable, sectionHeading, brandFileName } from '@/lib/pdfBrand';
import { BrandBar, useBrandProfile } from './BrandBar';
import { PdfPreviewModal } from './PdfPreviewModal';
import { downloadPdf } from '@/lib/pdfShare';
import { jsPDF } from 'jspdf';

/** Units of currency per 1 USD, used to derive cross rates. */
const PER_USD: Record<string, number> = {
  USD: 1, GBP: 0.79, EUR: 0.92, AUD: 1.52, CAD: 1.37, AED: 3.6725, SAR: 3.75,
  SGD: 1.34, CHF: 0.88, JPY: 152, HKD: 7.8, NZD: 1.64, SEK: 10.5, NOK: 10.7,
  DKK: 6.85, PLN: 4.0, CZK: 23.2, HUF: 365, CNY: 7.25, ZAR: 18.2, MXN: 17.2,
  BRL: 5.45, PKR: 278, INR: 83.5, BDT: 118, PHP: 58, NGN: 1550, EGP: 48.5,
  KES: 129, COP: 4100, IDR: 15800, MYR: 4.45, THB: 34.5, VND: 25400, TRY: 34.5,
  UAH: 41.5, MAD: 9.9, NPR: 133.5, LKR: 293, RON: 4.58,
};

const EARNING_CURRENCIES = [
  'USD', 'GBP', 'EUR', 'AUD', 'CAD', 'AED', 'SAR', 'SGD', 'CHF', 'JPY', 'HKD',
  'NZD', 'SEK', 'NOK', 'DKK', 'PLN', 'CZK', 'HUF', 'CNY', 'ZAR', 'MXN', 'BRL',
] as const;

const PAYOUT_PILLS = [
  'PKR', 'INR', 'BDT', 'PHP', 'NGN', 'EGP', 'EUR', 'GBP', 'USD', 'CAD', 'AUD', 'AED',
] as const;

const PAYOUT_CURRENCIES = [
  'PKR', 'INR', 'BDT', 'PHP', 'NGN', 'EGP', 'KES', 'ZAR', 'BRL', 'MXN', 'COP',
  'IDR', 'MYR', 'THB', 'VND', 'TRY', 'UAH', 'MAD', 'NPR', 'LKR', 'AED', 'SAR',
  'EUR', 'GBP', 'USD', 'CAD', 'AUD', 'SGD', 'JPY', 'CHF', 'PLN', 'SEK', 'RON',
] as const;

type Earning = (typeof EARNING_CURRENCIES)[number];
type Payout = (typeof PAYOUT_CURRENCIES)[number];

const SAME_CURRENCY_FEES = { payoneer: '0.5', wise: '0.2' };
const CROSS_CURRENCY_FEES = { payoneer: '2.5', wise: '0.75' };

function crossRate(source: string, target: string): number {
  return PER_USD[target] / PER_USD[source];
}

function localMoney(v: number, code: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: code,
    maximumFractionDigits: v >= 1000 ? 0 : 2,
  }).format(v);
}

export function PayoneerWiseCalculator() {
  const { showToast } = useToast();
  const [amount, setAmount] = useState('1000');
  const [source, setSource] = useState<Earning>('USD');
  const [target, setTarget] = useState<Payout>('PKR');
  const [rate, setRate] = useState(() => String(crossRate('USD', 'PKR')));
  const [payoneerMarkup, setPayoneerMarkup] = useState(CROSS_CURRENCY_FEES.payoneer);
  const [wiseFee, setWiseFee] = useState(CROSS_CURRENCY_FEES.wise);

  const sameCurrency = source === target;

  const selectSource = (code: Earning) => {
    setSource(code);
    setRate(code === target ? '1.0000' : String(crossRate(code, target)));
    const fees = code === target ? SAME_CURRENCY_FEES : CROSS_CURRENCY_FEES;
    setPayoneerMarkup(fees.payoneer);
    setWiseFee(fees.wise);
  };

  const selectTarget = (code: Payout) => {
    setTarget(code);
    setRate(source === code ? '1.0000' : String(crossRate(source, code)));
    const fees = source === code ? SAME_CURRENCY_FEES : CROSS_CURRENCY_FEES;
    setPayoneerMarkup(fees.payoneer);
    setWiseFee(fees.wise);
  };

  const resetRates = () => {
    setRate(source === target ? '1.0000' : String(crossRate(source, target)));
    const fees = sameCurrency ? SAME_CURRENCY_FEES : CROSS_CURRENCY_FEES;
    setPayoneerMarkup(fees.payoneer);
    setWiseFee(fees.wise);
  };

  const amt = num(amount);
  const fx = num(rate);
  const markup = num(payoneerMarkup) / 100;
  const wf = num(wiseFee) / 100;

  const payoneerNet = amt * fx * (1 - markup);
  const wiseNet = amt * (1 - wf) * fx;
  const savedWithWise = wiseNet - payoneerNet;

  const resultsText = [
    'Payoneer vs Wise Payout Comparison — iLoveMyProfit',
    `Withdrawal: ${localMoney(amt, source)}`,
    `Target currency: ${target} at mid-market rate ${rate}`,
    `Net via Payoneer (${payoneerMarkup}% ${sameCurrency ? 'same-currency' : 'FX markup'} fee): ${localMoney(payoneerNet, target)}`,
    `Net via Wise (${wiseFee}% transfer fee): ${localMoney(wiseNet, target)}`,
    `Total saved with Wise: ${localMoney(savedWithWise, target)}`,
  ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(resultsText);
      showToast('Results copied to your clipboard.', 'success');
    } catch {
      showToast('Copy failed — your browser blocked clipboard access.', 'info');
    }
  };

  const buildDoc = (): jsPDF => {
    const doc = new jsPDF();
    buildPdf(doc, { code: source, symbol: '$' } as never, 'Payoneer vs Wise Payout Report', (ctx) => {
      let y = ctx.headerH + 14;
      y = sectionHeading(ctx.doc, ctx.margin, y, `Withdrawing to ${target}`);
      y = summaryTable(ctx.doc, ctx.margin, y + 2, ctx.pageW - ctx.margin * 2, [
        { label: 'Withdrawal Amount', value: `${amt.toLocaleString('en-US')} ${source}` },
        { label: 'Mid-Market Rate', value: rate },
        { label: 'Payoneer Fee', value: `${payoneerMarkup}%` },
        { label: 'Net via Payoneer', value: localMoney(payoneerNet, target) },
        { label: 'Wise Transfer Fee', value: `${wiseFee}%` },
        { label: 'Net via Wise', value: localMoney(wiseNet, target), tone: 'green' },
        { label: 'Saved with Wise', value: localMoney(savedWithWise, target), tone: 'bold' },
      ]);
      return { y };
    });
    return doc;
  };

  const handlePdf = () => {
    setPreviewDoc(buildDoc());
  };

  const handleDownloadFromPreview = () => {
    const doc = buildDoc();
    downloadPdf(doc, brandFileName('Report'));
    setPreviewDoc(null);
    showToast('Your PDF report is downloading now.', 'success');
  };

  const selectClass =
    'w-full rounded-xl border border-line bg-app px-3.5 py-2.5 text-sm font-semibold text-ink outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20';

  const { brand, updateBrand } = useBrandProfile();
  const [previewDoc, setPreviewDoc] = useState<jsPDF | null>(null);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card as="section" ariaLabel="Payoneer and Wise payout comparison inputs" className="flex flex-col p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-ink">Your Withdrawal</h2>
          <button
            type="button"
            onClick={resetRates}
            className="flex items-center gap-1 whitespace-nowrap rounded-lg border border-line bg-app px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-accent hover:text-accent"
          >
            <RotateCcw size={13} aria-hidden="true" /> Reset Rates
          </button>
        </div>

        <div className="mb-4">
          <BrandBar brand={brand} updateBrand={updateBrand} />
        </div>

        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <NumField id="pw-amount" label="Withdrawal Amount" value={amount} onChange={setAmount} required hint={`In ${source}`} />
            <div>
              <label htmlFor="pw-source" className="mb-1.5 block text-sm font-medium text-ink">Earning Currency</label>
              <select id="pw-source" value={source} onChange={(e) => selectSource(e.target.value as Earning)} className={selectClass}>
                {EARNING_CURRENCIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-medium text-ink">Withdraw To</span>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6" role="group" aria-label="Top freelance payout currencies">
              {PAYOUT_PILLS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => selectTarget(c)}
                  aria-pressed={target === c}
                  className={`rounded-xl border px-2 py-2 text-xs font-bold transition-all duration-200 ${
                    target === c
                      ? 'border-accent bg-accent/10 text-accent'
                      : 'border-line bg-app text-muted hover:border-accent hover:text-accent'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <label htmlFor="pw-target" className="sr-only">All payout currencies</label>
            <select id="pw-target" value={target} onChange={(e) => selectTarget(e.target.value as Payout)} className={`${selectClass} mt-2`}>
              {PAYOUT_CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <NumField
            id="pw-rate"
            label={`Mid-Market Rate (1 ${source} → ${target})`}
            value={rate}
            onChange={setRate}
            hint={
              sameCurrency
                ? `Same-currency transfer: rate is fixed at 1.0000. Check a live rate before you withdraw.`
                : `Typical mid-market rate for ${target} in 2027. Check a live rate before you withdraw.`
            }
          />
          <div className="grid grid-cols-2 gap-3">
            <NumField
              id="pw-payoneer"
              label={sameCurrency ? 'Payoneer Same-Currency Fee' : 'Payoneer FX Markup'}
              value={payoneerMarkup}
              onChange={setPayoneerMarkup}
              suffix="%"
            />
            <NumField id="pw-wise" label="Wise Transfer Fee" value={wiseFee} onChange={setWiseFee} suffix="%" />
          </div>

          <AdvisoryNote>
            Cross-currency bank withdrawals via Payoneer typically carry a 2%–3% FX spread (up to 4% in select corridors),
            while Wise converts at the mid-market rate plus a transparent 0.4%–1.1% variable fee. Every rate and fee box
            above stays fully editable.
          </AdvisoryNote>
        </div>
      </Card>

      <Card as="aside" ariaLabel="Payoneer vs Wise payout comparison results" className="flex flex-col p-5 sm:p-6">
        <h2 className="mb-4 text-base font-bold text-ink">Side-by-Side Payout</h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-line bg-app p-4">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">Net via Payoneer</span>
            <p className="tnum mt-1 text-2xl font-extrabold text-ink">{localMoney(payoneerNet, target)}</p>
            <p className="mt-1 text-xs text-muted">{payoneerMarkup}% fee on {localMoney(amt, source)}</p>
          </div>
          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4">
            <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">Net via Wise</span>
            <p className="tnum mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">{localMoney(wiseNet, target)}</p>
            <p className="mt-1 text-xs text-muted">{wiseFee}% transfer fee on {localMoney(amt, source)}</p>
          </div>
        </div>

        <div className="mt-4 rounded-xl bg-app p-4">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">
            {savedWithWise >= 0 ? 'Total Money Saved with Wise' : 'Total Money Saved with Payoneer'}
          </span>
          <p
            className={`tnum text-2xl font-extrabold ${
              savedWithWise >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-ink'
            }`}
          >
            {localMoney(Math.abs(savedWithWise), target)}
          </p>
          <p className="mt-1 text-xs text-muted">
            On every {localMoney(amt, source)} withdrawal — multiply by your withdrawals per year for the annual picture.
          </p>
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
