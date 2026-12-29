import { useEffect, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';

interface AdSlotProps {
  id: string;
  label?: string;
  className?: string;
}

export function AdSlot({ id, label = 'Advertisement', className = '' }: AdSlotProps) {
  const adContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = adContainerRef.current;
    if (!container) return;

    const allSlots = document.querySelectorAll('[data-ad-slot="true"]');
    const isBottomSlot = allSlots[allSlots.length - 1] === container;

    if (!isBottomSlot) return;

    // Duplicate load se bachne ke liye
    if (container.getAttribute('data-loaded') === 'true') return;
    container.setAttribute('data-loaded', 'true');

    container.innerHTML = '';

    const configScript = document.createElement('script');
    configScript.type = 'text/javascript';
    configScript.text = `
      atOptions = {
        'key' : '1ac308a91f15080e08e0e50190eb1555',
        'format' : 'iframe',
        'height' : 90,
        'width' : 728,
        'params' : {}
      };
    `;

    const invokeScript = document.createElement('script');
    invokeScript.type = 'text/javascript';
    invokeScript.setAttribute('data-cfasync', 'false');
    invokeScript.src = 'https://bauval.org' + '/22/1ac308a91f15080e08e0e50190eb1555';


    container.appendChild(configScript);
    container.appendChild(invokeScript);
  }, []);

  return (
    <aside
      id={id}
      aria-label={label}
      className={`w-full rounded-xl border border-dashed border-line bg-card/60 px-4 py-6 text-center flex justify-center items-center overflow-hidden ${className}`}
    >
      <div
        ref={adContainerRef}
        data-ad-slot="true"
        className="w-full min-h-[90px] flex flex-col items-center justify-center gap-1.5 text-muted"
      >
        <AlertTriangle size={18} strokeWidth={1.5} aria-hidden="true" />
        <span className="text-xs font-medium uppercase tracking-widest">{label}</span>
        <span className="text-[11px]">Your ad unit loads here</span>
      </div>
    </aside>
  );
}
