import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Eraser, Download, MessageCircle, Copy, Check, Clock, AlertCircle, CalendarClock, RefreshCw, FileText } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card } from '@/components/Card';
import { NumField, num } from './NumField';
import { AdvisoryNote } from './AdvisoryNote';
import { BrandBar, useBrandProfile } from './BrandBar';
import { formatMoney, todayISO, formatDate } from '@/lib/format';
import { generateInvoicePdf, type InvoiceReportData } from '@/lib/pdfInvoice';
import { TEMPLATES, formatDayTxt, type FeeMode, type Stage } from '@/lib/reminderTemplates';
import { downloadPdf, sharePdfFile, type PdfDownloadResult } from '@/lib/pdfShare';
import { brandFileName } from '@/lib/pdfBrand';
import { PdfPreviewModal } from './PdfPreviewModal';
import { useToast } from '@/components/Toast';
import { PdfDeliveryNotice } from './PdfDeliveryNotice';
import { jsPDF } from 'jspdf';

const TONES = [
  { id: 'Polite', desc: 'Friendly nudge' },
  { id: 'Firm', desc: 'Clear & direct' },
  { id: 'Urgent', desc: 'Final notice' },
] as const;

type Tone = (typeof TONES)[number]['id'];

/** Calendar-day difference: positive = days left, 0 = due today, negative = days overdue. */
function diffDaysLocal(dueDate: string): number | null {
  if (!dueDate) return null;
  const due = new Date(dueDate + 'T00:00:00').getTime();
  const now = new Date(todayISO() + 'T00:00:00').getTime();
  return Math.round((due - now) / 86400000);
}

const daysLeftText = (n: number) => `${n} ${n === 1 ? 'DAY' : 'DAYS'} LEFT`;
const daysOverdueText = (n: number) => `${n} ${n === 1 ? 'DAY' : 'DAYS'} OVERDUE`;

export function InvoiceReminder({
  presetLateFee,
  presetSample,
}: {
  presetLateFee?: string;
  presetSample?: boolean;
} = {}) {
  const { currency, addRecent } = useApp();
  const { showToast } = useToast();
  const [clientName, setClientName] = useState(presetSample ? 'Acme Trading Co.' : '');
  const { brand, updateBrand } = useBrandProfile();
  const [previewDoc, setPreviewDoc] = useState<jsPDF | null>(null);
  const senderName = brand.businessName;

  const [amount, setAmount] = useState(presetSample ? '45000' : '');
  const [dueDate, setDueDate] = useState(() => {
    if (!presetSample) return '';
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().split('T')[0];
  });
  const [lateFeePct, setLateFeePct] = useState(presetLateFee ?? '0');
  const [feeMode, setFeeMode] = useState<FeeMode>('flat');
  const [tone, setTone] = useState<Tone>('Polite');
  const [templateIdx, setTemplateIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [download, setDownload] = useState<PdfDownloadResult | null>(null);

  const loadExample = () => {
    setClientName('Acme Trading Co.');
    setAmount('45000');
    const d = new Date();
    d.setDate(d.getDate() - 7);
    setDueDate(d.toISOString().split('T')[0]);
    setLateFeePct('5');
    setFeeMode('flat');
    setTone('Firm');
    setTemplateIdx(0);
  };

  useEffect(() => {
    if (!presetSample) return;
    setClientName('Acme Trading Co.');
    setAmount('45000');
    const d = new Date();
    d.setDate(d.getDate() - 7);
    setDueDate(d.toISOString().split('T')[0]);
    if (presetLateFee) setLateFeePct(presetLateFee);
    setFeeMode('flat');
    setTone('Polite');
    setTemplateIdx(0);
  }, [presetSample, presetLateFee]);

  const clearAll = () => {
    setClientName('');
    setAmount('');
    setDueDate('');
    setLateFeePct('0');
    setFeeMode('flat');
    setTone('Polite');
    setTemplateIdx(0);
  };

  const amt = num(amount);
  const fee = num(lateFeePct);

  const diff = diffDaysLocal(dueDate);
  const daysOverdue = diff !== null && diff < 0 ? Math.abs(diff) : 0;
  // No due date yet: never treat as overdue (would read "0 DAYS OVERDUE").
  const stage: Stage = diff === null ? 'upcoming' : diff === 0 ? 'today' : diff >= 1 ? 'upcoming' : 'overdue';
  const hasDue = diff !== null;

  const feeOn = fee > 0 && amt > 0;
  // Strict zero-fee rule: the fee is charged only once the due date has actually passed.
  const effectiveFeePct = stage === 'overdue' && hasDue ? (feeMode === 'perday' ? fee * daysOverdue : fee) : 0;
  const lateFeeAmount = (amt * effectiveFeePct) / 100;
  const totalPayable = amt + lateFeeAmount;
  const flatStr = formatMoney((amt * fee) / 100, currency.symbol);
  const dailyStr = formatMoney((amt * fee) / 100, currency.symbol);

  const message = useMemo(() => {
    const vars = {
      name: clientName.trim() || 'there',
      amtStr: formatMoney(amt, currency.symbol),
      totalStr: formatMoney(totalPayable, currency.symbol),
      dueStr: hasDue ? formatDate(dueDate) : 'the agreed due date',
      dayTxt: stage === 'upcoming' && diff !== null && diff >= 1 ? formatDayTxt(diff) : stage === 'overdue' ? formatDayTxt(daysOverdue) : '',
      fee,
      feeOn: feeOn && stage === 'overdue' ? true : feeOn,
      feeMode,
      flatStr,
      dailyStr,
      feeAmtStr: formatMoney(lateFeeAmount, currency.symbol),
      effStr:
        feeMode === 'perday' && daysOverdue > 0
          ? `${fee}%/day × ${daysOverdue} ${daysOverdue === 1 ? 'day' : 'days'}`
          : `${effectiveFeePct}%`,
      senderName: senderName.trim(),
    };
    const templates = TEMPLATES[tone][stage];
    return templates[templateIdx % templates.length](vars);
  }, [
    clientName, amt, totalPayable, dueDate, hasDue, stage, diff, daysOverdue, fee, feeOn, feeMode,
    flatStr, dailyStr, lateFeeAmount, effectiveFeePct, tone, templateIdx, currency.symbol, senderName,
  ]);

  const cycleTemplate = () => {
    setTemplateIdx((i) => (i + 1) % TEMPLATES[tone][stage].length);
  };

  const selectTemplate = (idx: number) => {
    setTemplateIdx(idx);
  };

  const changeTone = (t: Tone) => {
    setTone(t);
    setTemplateIdx(0);
  };

  const changeFeeMode = (m: FeeMode) => {
    setFeeMode(m);
    setTemplateIdx(0);
  };

  const buildData = (): InvoiceReportData => ({
    clientName,
    senderName: senderName.trim(),
    amount: amt,
    dueDate,
    lateFeePercent: fee,
    feeMode,
    tone,
    status: stage,
    daysLeft: hasDue && diff !== null && diff >= 1 ? diff : 0,
    daysOverdue,
    lateFeeAmount,
    totalPayable,
    message,
  });

  const saveAndLog = () => {
    const data = buildData();
    addRecent({
      type: 'invoice',
      label: `Reminder — ${clientName || 'Client'}`,
      subline: `${formatMoney(totalPayable, currency.symbol)} · ${
        stage === 'overdue' ? `${daysOverdue}d overdue` : stage === 'today' ? 'due today' : hasDue ? `due in ${daysLeftText(buildData().daysLeft).toLowerCase()}` : 'no due date'
      }`,
    });
    return data;
  };

  const buildDoc = (): jsPDF => {
    saveAndLog();
    const doc = new jsPDF();
    generateInvoicePdf(doc, buildData(), currency);
    return doc;
  };

  const whatsappMessage = [
    `Client Name: ${clientName.trim() || '—'}`,
    `Invoice Amount: ${formatMoney(amt, currency.symbol)}`,
    `Due Date: ${hasDue ? formatDate(dueDate) : '—'}`,
    stage === 'overdue'
      ? `Days Overdue: ${daysOverdue}`
      : stage === 'today'
        ? 'Status: Due today'
        : hasDue
          ? `Status: ${daysLeftText(buildData().daysLeft)}`
          : 'Status: —',
    `Late Fee: ${effectiveFeePct > 0 ? `${formatMoney(lateFeeAmount, currency.symbol)} (${feeMode === 'perday' ? `${fee}%/day` : `${fee}% flat`})` : 'None'}`,
    `Total Payable: ${formatMoney(totalPayable, currency.symbol)}`,
    '',
    message,
  ].join('\n');

  const handlePdf = () => {
    if (amt <= 0 || !dueDate) {
      showToast('Please enter an invoice amount and select a due date before downloading the PDF.', 'info');
      return;
    }
    setPreviewDoc(buildDoc());
  };

  const handleDownloadFromPreview = () => {
    const doc = buildDoc();
    const result = downloadPdf(doc, brandFileName('Payment-Reminder'));
    setDownload(result);
    setNotice('PDF download started. If it did not appear, use the link below.');
    setPreviewDoc(null);
  };

  const handleWhatsApp = async () => {
    if (amt <= 0 || !dueDate) {
      showToast('Please enter an invoice amount and select a due date before sending the PDF.', 'info');
      return;
    }
    const doc = buildDoc();
    const result = await sharePdfFile(
      doc,
      brandFileName('Payment-Reminder'),
      whatsappMessage,
      { omitBrandingFooter: true }
    );
    if (result.status === 'downloaded') {
      setDownload(result.download ?? null);
      setNotice('Your browser cannot attach files directly. Download the PDF below, then attach it in WhatsApp.');
      showToast('PDF downloaded! Attach it directly in WhatsApp.', 'info');
      setTimeout(() => setNotice(null), 6000);
    }
  };

  const handleCopy = async () => {
    saveAndLog();
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  const statusBadge = (() => {
    if (!hasDue) return { label: 'NO DUE DATE', tone: 'muted' as const, icon: CalendarClock };
    if (stage === 'today') return { label: 'DUE TODAY', tone: 'amber' as const, icon: AlertCircle };
    if (stage === 'upcoming') return { label: daysLeftText(diff ?? 0), tone: 'accent' as const, icon: CalendarClock };
    return { label: daysOverdueText(daysOverdue), tone: 'red' as const, icon: Clock };
  })();

  const badgeStyles: Record<'muted' | 'amber' | 'accent' | 'red', string> = {
    muted: 'bg-app text-muted border border-line',
    amber: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    accent: 'bg-accent/10 text-accent',
    red: 'bg-red-500/10 text-red-600 dark:text-red-400',
  };

  const projectedFee = (amt * fee) / 100;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* ============ LEFT: INPUTS ============ */}
      <Card as="section" ariaLabel="Payment reminder inputs" className="p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-ink">Invoice Details</h2>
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

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="inv-client" className="text-sm font-medium text-ink">
              Client Name <span className="text-red-500" aria-hidden="true">*</span>
            </label>
            <input
              id="inv-client"
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="e.g. Acme Trading Co."
              className="rounded-xl border border-line bg-app px-3.5 py-2.5 text-sm font-semibold text-ink outline-none transition-colors duration-200 placeholder:font-normal placeholder:text-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <BrandBar brand={brand} updateBrand={updateBrand} />

          <NumField
            id="inv-amount"
            label="Pending Amount"
            value={amount}
            onChange={setAmount}
            symbol={currency.symbol}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="inv-due" className="text-sm font-medium text-ink">
              Due Date
            </label>
            <input
              id="inv-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="tnum rounded-xl border border-line bg-app px-3.5 py-2.5 text-sm font-semibold text-ink outline-none transition-colors duration-200 focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div className="flex flex-col gap-2 rounded-xl border border-line bg-app/50 p-3">
            <div className="flex items-center justify-between gap-3">
              <NumField id="inv-fee" label="Late Fee % (optional)" value={lateFeePct} onChange={setLateFeePct} suffix="%" />
              <fieldset className="shrink-0">
                <legend className="sr-only">Late fee type</legend>
                <div className="flex overflow-hidden rounded-lg border border-line" role="group" aria-label="Late fee type">
                  {(
                    [
                      { id: 'flat', label: 'Flat %' },
                      { id: 'perday', label: 'Per Day %' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => changeFeeMode(m.id)}
                      aria-pressed={feeMode === m.id}
                      className={`px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                        feeMode === m.id ? 'bg-accent text-white shadow-sm' : 'bg-app text-muted hover:text-accent'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
            {stage !== 'overdue' && feeOn && (
              <AdvisoryNote>
                {stage === 'today'
                  ? `Last day to pay — ${fee}% (${feeMode === 'perday' ? `${dailyStr}/day` : flatStr}) late fee starts tomorrow`
                  : `Note: ${fee}% (${feeMode === 'perday' ? `${dailyStr}/day` : flatStr}) late fee applies if unpaid after ${hasDue ? formatDate(dueDate) : 'the due date'}`}
              </AdvisoryNote>
            )}
            {stage !== 'overdue' && !feeOn && hasDue && (
              <p className="flex items-center gap-1.5 rounded-lg bg-app px-3 py-2 text-xs font-medium text-muted">
                <Clock size={12} className="shrink-0" aria-hidden="true" />
                Not overdue yet — late fee applies once due date passes
              </p>
            )}
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium text-ink">Message Tone</legend>
            <div className="flex flex-wrap gap-2">
              {TONES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => changeTone(t.id)}
                  aria-pressed={tone === t.id}
                  className={`flex flex-col items-start rounded-xl px-4 py-2.5 transition-all duration-200 ${
                    tone === t.id
                      ? 'bg-accent text-white shadow-sm'
                      : 'border border-line bg-app text-muted hover:border-accent hover:text-accent'
                  }`}
                >
                  <span className="text-xs font-bold">{t.id}</span>
                  <span className={`text-[10px] ${tone === t.id ? 'text-white/80' : 'text-muted'}`}>{t.desc}</span>
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      </Card>

      {/* ============ RIGHT: RESULTS + MESSAGE ============ */}
      <Card as="aside" ariaLabel="Payment reminder preview" className="flex flex-col p-5 sm:p-6">
        <h2 className="mb-5 text-base font-bold text-ink">Live Preview</h2>

        <div className="grid grid-cols-2 gap-4">
          <div className={`rounded-xl p-4 ${stage === 'overdue' ? 'bg-red-500/10' : stage === 'today' ? 'bg-amber-500/10' : 'bg-app'}`}>
            <div className="mb-1 flex items-center gap-2">
              <statusBadge.icon size={15} className={stage === 'overdue' ? 'text-red-500' : stage === 'today' ? 'text-amber-500' : 'text-muted'} aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-wide text-muted">Status</span>
            </div>
            <p className={`tnum text-xl font-extrabold ${stage === 'overdue' ? 'text-red-600 dark:text-red-400' : stage === 'today' ? 'text-amber-700 dark:text-amber-400' : 'text-ink'}`}>
              {statusBadge.label}
            </p>
          </div>
          <div className="rounded-xl bg-accent/10 p-4">
            <div className="mb-1 flex items-center gap-2">
              <AlertCircle size={15} className="text-accent" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-wide text-muted">{stage === 'overdue' ? 'Total Payable' : 'Amount Due'}</span>
            </div>
            <p className="tnum text-2xl font-extrabold text-accent">{formatMoney(totalPayable, currency.symbol)}</p>
            {stage === 'overdue' && lateFeeAmount > 0 && (
              <p className="mt-1 text-xs text-muted">
                incl. {formatMoney(lateFeeAmount, currency.symbol)} ({feeMode === 'perday' ? `${fee}%/day × ${daysOverdue}` : `${effectiveFeePct}%`}) late fee
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 flex-1">
          <div className="mb-2 flex items-center justify-between gap-2">
            <label htmlFor="inv-message" className="text-xs font-semibold uppercase tracking-wide text-muted">
              Ready-to-Send Message
            </label>
            <div className="flex items-center gap-1.5" role="group" aria-label="Message template variation">
              {[0, 1, 2].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => selectTemplate(idx)}
                  aria-pressed={templateIdx === idx}
                  aria-label={`Template ${idx + 1}`}
                  className={`h-6 w-6 rounded-full text-[11px] font-bold transition-all duration-200 ${
                    templateIdx === idx
                      ? 'bg-accent text-white shadow-sm'
                      : 'border border-line bg-app text-muted hover:border-accent hover:text-accent'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
              <button
                type="button"
                onClick={cycleTemplate}
                aria-label="Switch to next template"
                className="flex items-center gap-1 rounded-full border border-line bg-app px-2.5 py-1 text-[11px] font-semibold text-muted transition-colors hover:border-accent hover:text-accent"
              >
                <RefreshCw size={11} aria-hidden="true" />
                Switch
              </button>
            </div>
          </div>
          <textarea
            id="inv-message"
            value={message}
            readOnly
            rows={10}
            className="thin-scroll w-full resize-none rounded-xl border border-line bg-app px-4 py-3 text-sm leading-relaxed text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            aria-label="Generated payment reminder message"
          />
        </div>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={handleCopy}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-app px-4 py-3 text-sm font-semibold text-ink transition-all duration-200 hover:border-accent hover:text-accent"
          >
            {copied ? <Check size={16} className="text-accent" aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            {copied ? 'Copied!' : 'Copy Message'}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={handlePdf}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-app px-4 py-3 text-sm font-semibold text-ink transition-all duration-200 hover:border-accent hover:text-accent"
          >
            <FileText size={16} aria-hidden="true" />
            Preview PDF
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={handleDownloadFromPreview}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-white transition-all duration-200 hover:brightness-110"
          >
            <Download size={16} aria-hidden="true" />
            Download PDF Notice
          </motion.button>
        </div>
        <motion.button
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={handleWhatsApp}
          className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-700 transition-all duration-200 hover:bg-emerald-500/20 dark:text-emerald-300"
        >
          <MessageCircle size={16} aria-hidden="true" />
          Send PDF via WhatsApp
        </motion.button>

        {notice && (
          <PdfDeliveryNotice
            message={notice}
            downloadUrl={download?.url ?? null}
            filename={download?.filename ?? brandFileName('Payment-Reminder')}
          />
        )}
      </Card>

      {previewDoc && (
        <PdfPreviewModal
          doc={previewDoc}
          filename={brandFileName('Payment-Reminder')}
          onClose={() => setPreviewDoc(null)}
        />
      )}
    </div>
  );
}
