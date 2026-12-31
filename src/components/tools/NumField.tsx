import { safeNumber, formatMoney, formatNumber } from '@/lib/format';
import { AdvisoryNote } from './AdvisoryNote';

interface NumFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  symbol?: string;
  placeholder?: string;
  suffix?: string;
  required?: boolean;
  hint?: string;
}

export function NumField({ id, label, value, onChange, symbol, placeholder, suffix, required, hint }: NumFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label} {required && <span className="text-red-500" aria-hidden="true">*</span>}
      </label>
      <div className="relative flex items-center rounded-xl border border-line bg-app transition-colors duration-200 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
        {symbol && (
          <span className="tnum pl-3.5 text-sm font-semibold text-muted" aria-hidden="true">
            {symbol}
          </span>
        )}
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => onChange(String(safeNumber(value)))}
          placeholder={placeholder ?? '0'}
          className={`tnum w-full bg-transparent py-2.5 pr-3.5 text-sm font-semibold text-ink outline-none placeholder:font-normal placeholder:text-muted/70 ${symbol ? 'pl-2' : 'pl-3.5'}`}
          aria-label={label}
        />
        {suffix && (
          <span className="tnum pr-3.5 text-sm font-semibold text-muted" aria-hidden="true">
            {suffix}
          </span>
        )}
      </div>
      {hint && <AdvisoryNote>{hint}</AdvisoryNote>}
    </div>
  );
}

export function num(v: string): number {
  return safeNumber(v);
}

export function fmt(v: number, symbol: string): string {
  return formatMoney(v, symbol);
}

export function fmtN(v: number, decimals = 0): string {
  return formatNumber(v, decimals);
}
