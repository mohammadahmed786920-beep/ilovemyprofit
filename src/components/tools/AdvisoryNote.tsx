import type { ReactNode } from 'react';
import { Info } from 'lucide-react';

export function AdvisoryNote({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-1.5 rounded-lg border border-amber-200/80 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900">
      <Info size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
