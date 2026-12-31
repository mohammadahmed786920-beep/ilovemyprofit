import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Eraser,
  Download,
  MessageCircle,
  TrendingUp,
  TrendingDown,
  Percent,
  RotateCcw,
  FileText,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card } from '@/components/Card';
import { StackedBar } from '@/components/StackedBar';
import { AnimatedNumber } from '@/components/AnimatedNumber';
import { NumField, num, fmt } from './NumField';
import { AdvisoryNote } from './AdvisoryNote';
import { PlatformSelect } from './PlatformSelect';
import { DEFAULT_PLATFORM, ALL_PLATFORMS, type Platform } from '@/lib/platforms';
import { PLATFORM_ROUTES } from '@/lib/seoRoutes';
import { formatMoney } from '@/lib/format';
import { generateProfitPdf } from '@/lib/pdfProfit';
import { downloadPdf, sharePdfFile, type PdfDownloadResult } from '@/lib/pdfShare';
import { brandFileName } from '@/lib/pdfBrand';
import { BrandBar, useBrandProfile } from './BrandBar';
import { PdfPreviewModal } from './PdfPreviewModal';
import { useToast } from '@/components/Toast';
import { PdfDeliveryNotice } from './PdfDeliveryNotice';
import { jsPDF } from 'jspdf';

export function ProfitCalculator({
  presetPlatform,
  presetFee,
}: {
  presetPlatform?: string;
  presetFee?: number;
} = {}) {
  const { currency, addRecent } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [platform, setPlatform] = useState<Platform | null>(() => {
    if (!presetPlatform) return null;
    return ALL_PLATFORMS.find((pl) => pl.name === presetPlatform) ?? null;
  });
  const [price, setPrice] = useState('');
  const [cost, setCost] = useState('');
  const [feePct, setFeePct] = useState(() => (presetFee != null ? String(presetFee) : ''));
  const [adCost, setAdCost] = useState('0');
  const [notice, setNotice] = useState<string | null>(null);
  const [download, setDownload] = useState<PdfDownloadResult | null>(null);

  const onSelectPlatform = (p: Platform) => {
    setPlatform(p);
    setFeePct(String(p.fee));
    const route = PLATFORM_ROUTES.find((r) => r.platformName === p.name);
    if (route) navigate(route.path, { replace: true });
  };

  useEffect(() => {
    if (!presetPlatform) return;
    const found = ALL_PLATFORMS.find((pl) => pl.name === presetPlatform);
    if (found) {
      setPlatform(found);
      setFeePct(String(found.fee));
    }
  }, [presetPlatform]);

  const loadExample = () => {
    setPlatform(DEFAULT_PLATFORM);
    setPrice('2500');
    setCost('1100');
    setFeePct('2.9');
    setAdCost('150');
  };

  const clearAll = () => {
    setPlatform(null);
    setPrice('');
    setCost('');
    setFeePct('');
    setAdCost('0');
  };

  const isFreelance = platform?.name === 'Upwork' || platform?.name === 'Fiverr';

  const p = num(price);
  const c = num(cost);
  const f = num(feePct);
  const a = num(adCost);

  const feeAmount = (p * f) / 100;
  const totalCost = c + a;
  const netProfit = p - feeAmount - totalCost;
  const margin = p > 0 ? (netProfit / p) * 100 : 0;
  const isPositive = netProfit >= 0;

  const logRecent = () => {
    addRecent({
      type: 'profit',
      label: `Profit Check — ${platform?.name ?? 'Custom'}`,
      subline: `Net: ${fmt(netProfit, currency.symbol)} (${margin.toFixed(1)}%)`,
    });
  };

  const buildDoc = (): jsPDF => {
    logRecent();
    const doc = new jsPDF();
    generateProfitPdf(doc, {
      platformName: platform?.name ?? 'Custom',
      sellingPrice: p,
      productCost: c,
      feePercent: f,
      adCost: a,
      netProfit,
      marginPct: margin,
      totalFees: feeAmount,
      totalCost,
      revenue: p,
    }, currency);
    return doc;
  };

  const whatsappMessage = [
    'Profit Check — iLoveMyProfit',
    '',
    `Platform/Market: ${platform?.name ?? 'Custom'}`,
    `Selling Price: ${formatMoney(p, currency.symbol)}`,
    `Product Cost: ${formatMoney(c, currency.symbol)}`,
    `Fee %: ${f}%`,
    `Ad/Delivery Cost: ${formatMoney(a, currency.symbol)}`,
    `Total Fees: ${formatMoney(feeAmount, currency.symbol)}`,
    `Net Profit: ${formatMoney(netProfit, currency.symbol)}`,
    `Profit Margin: ${margin.toFixed(1)}%`,
  ].join('\n');

  const handlePdf = () => {
    const doc = buildDoc();
    setPreviewDoc(doc);
  };

  const handleDownloadFromPreview = () => {
    const doc = buildDoc();
    const result = downloadPdf(doc, brandFileName('Report'));
    setDownload(result);
    setNotice('PDF download started. If it did not appear, use the link below.');
    setPreviewDoc(null);
  };

  const handleWhatsApp = async () => {
    const doc = buildDoc();
    const result = await sharePdfFile(
      doc,
      brandFileName('Report'),
      whatsappMessage
    );
    if (result.status === 'downloaded') {
      setDownload(result.download ?? null);
      setNotice('Your browser cannot attach files directly. Download the PDF below, then attach it in WhatsApp.');
      showToast('PDF downloaded! Attach it directly in WhatsApp.', 'info');
      setTimeout(() => setNotice(null), 6000);
    }
  };

  const { brand, updateBrand } = useBrandProfile();
  const [previewDoc, setPreviewDoc] = useState<jsPDF | null>(null);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* ============ LEFT: INPUTS ============ */}
      <Card as="section" ariaLabel="Profit calculator inputs" className="flex flex-col p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-ink">Your Numbers</h2>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={loadExample}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-line bg-app px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-accent hover:text-accent"
            >
              <Sparkles size={13} className="shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">Load Example</span>
            </button>
            <button
              type="button"
              onClick={clearAll}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-line bg-app px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-red-400 hover:text-red-500"
            >
              <Eraser size={13} className="shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">Clear</span>
            </button>
          </div>
        </div>

        <div className="mb-4">
          <BrandBar brand={brand} updateBrand={updateBrand} />
        </div>

        <div className="flex flex-col gap-4">
          <PlatformSelect selected={platform} onSelect={onSelectPlatform} />

          <NumField
            id="profit-price"
            label={isFreelance ? 'Project / Gig Price' : 'Selling Price'}
            value={price}
            onChange={setPrice}
            symbol={currency.symbol}
            required
          />
          <NumField
            id="profit-cost"
            label={isFreelance ? 'Contractor / Software Cost (optional)' : 'Product / Making Cost'}
            value={cost}
            onChange={setCost}
            symbol={currency.symbol}
          />
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="profit-fee" className="text-sm font-medium text-ink">
                Platform / Gateway Fee (%)
              </label>
              {platform && (
                <button
                  type="button"
                  onClick={() => setFeePct(String(platform.fee))}
                  className="flex items-center gap-1 text-xs font-semibold text-muted transition-colors hover:text-accent"
                  aria-label={`Reset fee to ${platform.name} default of ${platform.fee}%`}
                >
                  <RotateCcw size={11} aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>
            <div className="relative flex items-center rounded-xl border border-line bg-app transition-colors duration-200 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
              <input
                id="profit-fee"
                type="text"
                inputMode="decimal"
                value={feePct}
                onChange={(e) => setFeePct(e.target.value)}
                onBlur={() => setFeePct(String(num(feePct)))}
                placeholder="0"
                className="tnum w-full bg-transparent py-2.5 pl-3.5 pr-8 text-sm font-semibold text-ink outline-none placeholder:font-normal placeholder:text-muted/70"
                aria-label="Platform or gateway fee percentage"
              />
              <span className="tnum pr-3.5 text-sm font-semibold text-muted" aria-hidden="true">
                %
              </span>
            </div>
            <AdvisoryNote>
              {platform
                ? `Standard ${platform.name} fee: ~${platform.fee}%. Adjust freely — this box is always editable.`
                : 'Pick a platform above to auto-fill its standard fee, or type your own.'}
            </AdvisoryNote>
          </div>
          <NumField
            id="profit-ad"
            label={isFreelance ? 'Connects / Promotion Cost (optional)' : 'Ad / Delivery Cost (optional)'}
            value={adCost}
            onChange={setAdCost}
            symbol={currency.symbol}
          />
        </div>
      </Card>

      {/* ============ RIGHT: LIVE RESULTS ============ */}
      <Card as="aside" ariaLabel="Live profit results" className="flex flex-col p-5 sm:p-6">
        <h2 className="mb-5 text-base font-bold text-ink">Live Results</h2>

        <div
          className={`rounded-xl p-4 transition-colors duration-300 ${
            isPositive ? 'bg-emerald-500/10' : 'bg-red-500/10'
          }`}
        >
          <div className="mb-1 flex items-center gap-2">
            {isPositive ? (
              <TrendingUp size={18} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            ) : (
              <TrendingDown size={18} className="text-red-500" aria-hidden="true" />
            )}
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">{isFreelance ? 'Net Take-Home Pay' : 'Net Profit'}</span>
          </div>
          <AnimatedNumber
            value={netProfit}
            format={(v) => formatMoney(v, currency.symbol)}
            className={`block text-3xl font-extrabold sm:text-4xl ${
              isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'
            }`}
          />
          <span
            className={`mt-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold tnum ${
              isPositive ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-red-500/15 text-red-600'
            }`}
          >
            <Percent size={11} aria-hidden="true" />
            {margin.toFixed(1)}% {isFreelance ? 'Net Take-Home' : 'Profit Margin'}
          </span>
        </div>

        <div className="mt-4 rounded-xl bg-app p-4">
          <span className="text-xs font-medium uppercase tracking-wide text-muted">Total Fees Deducted</span>
          <p className="tnum text-xl font-bold text-ink">{formatMoney(feeAmount, currency.symbol)}</p>
          <p className="text-xs text-muted">{f > 0 ? `${f}% of selling price` : 'No platform fee entered'}</p>
        </div>

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-muted">
            <span>Cost vs. Fees vs. Net Profit</span>
            <span className="tnum">{formatMoney(p, currency.symbol)} total</span>
          </div>
          <StackedBar
            segments={[
              { label: 'Cost', value: totalCost, color: '#EF4444' },
              { label: 'Fees', value: feeAmount, color: '#F59E0B' },
              { label: 'Net Profit', value: Math.max(0, netProfit), color: '#059669' },
            ]}
          />
          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: '#EF4444' }} aria-hidden="true" /> Cost {formatMoney(totalCost, currency.symbol)}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: '#F59E0B' }} aria-hidden="true" /> Fees {formatMoney(feeAmount, currency.symbol)}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: '#059669' }} aria-hidden="true" /> Profit {formatMoney(Math.max(0, netProfit), currency.symbol)}
            </span>
          </div>
        </div>

        <div className="mt-auto flex flex-col gap-2.5 pt-6 sm:flex-row">
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={handlePdf}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-app px-4 py-3 text-sm font-semibold text-ink transition-all duration-200 hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <FileText size={16} aria-hidden="true" />
            Preview / Download PDF
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={handleDownloadFromPreview}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-white transition-all duration-200 hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Download size={16} aria-hidden="true" />
            Download PDF Report
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={handleWhatsApp}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-500 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-700 transition-all duration-200 hover:bg-emerald-500/20 dark:text-emerald-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <MessageCircle size={16} aria-hidden="true" />
            Send PDF on WhatsApp
          </motion.button>
        </div>

        {notice && (
          <PdfDeliveryNotice
            message={notice}
            downloadUrl={download?.url ?? null}
            filename={download?.filename ?? brandFileName('Report')}
          />
        )}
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
