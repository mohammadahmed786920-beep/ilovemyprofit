import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Eraser, Download, MessageCircle, Target, CalendarDays, Wallet, FileText } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card } from '@/components/Card';
import { AnimatedNumber } from '@/components/AnimatedNumber';
import { StackedBar } from '@/components/StackedBar';
import { NumField, num, fmt, fmtN } from './NumField';
import { formatMoney, formatNumber } from '@/lib/format';
import { generateBreakEvenPdf, type BreakEvenReportData } from '@/lib/pdfBreakEven';
import { downloadPdf, sharePdfFile, type PdfDownloadResult } from '@/lib/pdfShare';
import { brandFileName } from '@/lib/pdfBrand';
import { BrandBar, useBrandProfile } from './BrandBar';
import { PdfPreviewModal } from './PdfPreviewModal';
import { useToast } from '@/components/Toast';
import { PdfDeliveryNotice } from './PdfDeliveryNotice';
import { jsPDF } from 'jspdf';

export function BreakEvenCalculator({
  presetFixed,
  presetPrice,
  presetCost,
}: {
  presetFixed?: string;
  presetPrice?: string;
  presetCost?: string;
} = {}) {
  const { currency, addRecent } = useApp();
  const { showToast } = useToast();
  const [fixed, setFixed] = useState(presetFixed ?? '');
  const [price, setPrice] = useState(presetPrice ?? '');
  const [cost, setCost] = useState(presetCost ?? '');
  const [notice, setNotice] = useState<string | null>(null);
  const [download, setDownload] = useState<PdfDownloadResult | null>(null);

  const loadExample = () => {
    setFixed('60000');
    setPrice('1500');
    setCost('900');
  };

  useEffect(() => {
    if (presetFixed != null) setFixed(presetFixed);
    if (presetPrice != null) setPrice(presetPrice);
    if (presetCost != null) setCost(presetCost);
  }, [presetFixed, presetPrice, presetCost]);

  const clearAll = () => {
    setFixed('');
    setPrice('');
    setCost('');
  };

  const fx = num(fixed);
  const p = num(price);
  const c = num(cost);
  const profitPerOrder = p - c;
  const beOrders = profitPerOrder > 0 ? fx / profitPerOrder : 0;
  const dailyOrders = beOrders / 30;
  const dailyRevenue = dailyOrders * p;
  const isFeasible = profitPerOrder > 0;

  const saveAndLog = () => {
    const data: BreakEvenReportData = {
      monthlyFixedCosts: fx,
      avgSellingPrice: p,
      costPerOrder: c,
      breakevenOrders: Math.ceil(beOrders),
      dailyOrders,
      dailyRevenueTarget: dailyRevenue,
      profitPerOrder,
    };
    addRecent({
      type: 'breakeven',
      label: `Break-Even — ${formatNumber(Math.ceil(beOrders))} orders/mo`,
      subline: `${dailyOrders.toFixed(1)} orders/day target`,
    });
    return data;
  };

  const buildDoc = (): jsPDF => {
    saveAndLog();
    const doc = new jsPDF();
    generateBreakEvenPdf(doc, {
      monthlyFixedCosts: fx,
      avgSellingPrice: p,
      costPerOrder: c,
      breakevenOrders: Math.ceil(beOrders),
      dailyOrders,
      dailyRevenueTarget: dailyRevenue,
      profitPerOrder,
    }, currency);
    return doc;
  };

  const whatsappMessage = [
    'Break-Even Goal — iLoveMyProfit',
    '',
    `Monthly Fixed Costs: ${formatMoney(fx, currency.symbol)}`,
    `Selling Price (per order): ${formatMoney(p, currency.symbol)}`,
    `Cost Per Order: ${formatMoney(c, currency.symbol)}`,
    `Monthly Break-Even Orders: ${Math.ceil(beOrders)}`,
    `Daily Orders Target: ${dailyOrders.toFixed(1)}`,
    `Daily Revenue Target: ${formatMoney(dailyRevenue, currency.symbol)}`,
  ].join('\n');

  const handlePdf = () => {
    const doc = buildDoc();
    setPreviewDoc(doc);
  };

  const handleDownloadFromPreview = () => {
    const doc = buildDoc();
    const result = downloadPdf(doc, brandFileName('BreakEven-Report'));
    setDownload(result);
    setNotice('PDF download started. If it did not appear, use the link below.');
    setPreviewDoc(null);
  };

  const handleWhatsApp = async () => {
    const doc = buildDoc();
    const result = await sharePdfFile(
      doc,
      brandFileName('BreakEven-Report'),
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
      <Card as="section" ariaLabel="Break-even calculator inputs" className="p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-ink">Your Business Numbers</h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={loadExample}
              className="flex items-center gap-1.5 rounded-lg border border-line bg-app px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-accent hover:text-accent"
            >
              <Sparkles size={13} aria-hidden="true" />
              Load Example
            </button>
            <button
              type="button"
              onClick={clearAll}
              className="flex items-center gap-1.5 rounded-lg border border-line bg-app px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-red-400 hover:text-red-500"
            >
              <Eraser size={13} aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>

        <div className="mb-4">
          <BrandBar brand={brand} updateBrand={updateBrand} />
        </div>

        <div className="flex flex-col gap-4">
          <NumField
            id="be-fixed"
            label="Monthly Fixed Costs (Rent / Salaries / Bills)"
            value={fixed}
            onChange={setFixed}
            symbol={currency.symbol}
            required
          />
          <NumField
            id="be-price"
            label="Average Selling Price (per order)"
            value={price}
            onChange={setPrice}
            symbol={currency.symbol}
            required
          />
          <NumField
            id="be-cost"
            label="Cost Per Order (product + delivery)"
            value={cost}
            onChange={setCost}
            symbol={currency.symbol}
          />
          <div className="rounded-xl bg-app px-4 py-3">
            <p className="text-xs font-medium text-muted">Profit per order</p>
            <p className={`tnum text-lg font-bold ${isFeasible ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
              {fmt(profitPerOrder, currency.symbol)}
            </p>
          </div>
        </div>
      </Card>

      {/* ============ RIGHT: LIVE RESULTS ============ */}
      <Card as="aside" ariaLabel="Live break-even results" className="flex flex-col p-5 sm:p-6">
        <h2 className="mb-5 text-base font-bold text-ink">Live Targets</h2>

        <div className="rounded-xl bg-accent/10 p-4">
          <div className="mb-1 flex items-center gap-2">
            <Target size={18} className="text-accent" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">Monthly Break-Even Orders</span>
          </div>
          <AnimatedNumber
            value={beOrders}
            format={(v) => fmtN(v, 0)}
            className="block text-3xl font-extrabold text-accent sm:text-4xl"
          />
          <p className="mt-1 text-xs text-muted">
            {isFeasible
              ? `Orders needed so profit covers ${formatMoney(fx, currency.symbol)} in fixed costs`
              : 'Set a selling price above your cost per order'}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-app p-4">
            <div className="mb-1 flex items-center gap-2">
              <CalendarDays size={15} className="text-muted" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-wide text-muted">Daily Orders Needed</span>
            </div>
            <AnimatedNumber value={dailyOrders} format={(v) => fmtN(v, 1)} className="block text-2xl font-extrabold text-ink" />
            <p className="mt-1 text-xs text-muted">30-day month basis</p>
          </div>
          <div className="rounded-xl border border-line bg-app p-4">
            <div className="mb-1 flex items-center gap-2">
              <Wallet size={15} className="text-muted" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-wide text-muted">Daily Revenue Target</span>
            </div>
            <AnimatedNumber
              value={dailyRevenue}
              format={(v) => formatMoney(v, currency.symbol)}
              className="block text-2xl font-extrabold text-ink"
            />
            <p className="mt-1 text-xs text-muted">To hit break-even each month</p>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-muted">
            <span>Fixed cost coverage progress</span>
            <span className="tnum">{formatMoney(fx, currency.symbol)} / month</span>
          </div>
          <StackedBar
            segments={[
              { label: 'Fixed Costs', value: fx, color: '#F59E0B' },
              { label: 'Profit Capacity', value: Math.max(0, profitPerOrder * 30), color: '#059669' },
            ]}
          />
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
            onClick={handlePdf}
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
            filename={download?.filename ?? brandFileName('BreakEven-Report')}
          />
        )}
      </Card>

      {previewDoc && (
        <PdfPreviewModal
          doc={previewDoc}
          filename={brandFileName('BreakEven-Report')}
          onClose={() => setPreviewDoc(null)}
        />
      )}
    </div>
  );
}
