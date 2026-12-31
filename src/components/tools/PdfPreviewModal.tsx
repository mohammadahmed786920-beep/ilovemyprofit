import { useEffect, useState } from 'react';
import { ArrowLeft, Download, FileText } from 'lucide-react';
import type { jsPDF } from 'jspdf';
import { downloadPdf } from '@/lib/pdfShare';
import { useToast } from '@/components/Toast';

/**
 * Shared live PDF preview: shows the exact generated document in a white
 * paper frame, with Back/Edit and Download actions. The blob URL is revoked
 * on close to prevent memory leaks.
 */
export function PdfPreviewModal({ doc, filename, onClose }: { doc: jsPDF; filename: string; onClose: () => void }) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    let url: string | null = null;
    try {
      url = String(doc.output('bloburl'));
      setBlobUrl(url);
    } catch {
      setError('Could not render the preview. You can still download the PDF.');
    }
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [doc]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleDownload = () => {
    downloadPdf(doc, filename);
    showToast('Your PDF is downloading now.', 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/70 p-0 sm:p-6" role="dialog" aria-modal="true" aria-label="PDF preview">
      <div className="mx-auto flex h-full w-full max-w-4xl flex-col overflow-hidden rounded-none bg-white shadow-2xl sm:rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
          <div className="flex items-center gap-2 text-slate-900">
            <FileText size={16} aria-hidden="true" />
            <span className="text-sm font-bold">PDF Preview</span>
            <span className="hidden truncate text-xs font-normal text-slate-500 sm:inline">{filename}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-400"
            >
              <ArrowLeft size={13} aria-hidden="true" />
              Back / Edit
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-all hover:bg-emerald-500"
            >
              <Download size={13} aria-hidden="true" />
              Download PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="flex h-7 w-7 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <span aria-hidden="true" className="text-lg leading-none">×</span>
            </button>
          </div>
        </div>
        <div className="flex-1 bg-slate-100 p-2 sm:p-4">
          {error ? (
            <p className="mt-10 text-center text-sm font-medium text-slate-600">{error}</p>
          ) : blobUrl ? (
            <iframe src={blobUrl} title="PDF preview" className="mx-auto h-full w-full rounded-lg bg-white shadow-md" />
          ) : (
            <p className="mt-10 text-center text-sm font-medium text-slate-500">Preparing preview…</p>
          )}
        </div>
      </div>
    </div>
  );
}
