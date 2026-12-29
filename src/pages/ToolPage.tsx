import { useEffect } from 'react';
import { NavBar } from '@/components/NavBar';
import { Footer } from '@/components/Footer';
import { CookieBanner } from '@/components/CookieBanner';
import { AdSlot } from '@/components/AdSlot';
import { AffiliateDirectory } from '@/components/AffiliateShowcase';
import { ProfitCalculator } from '@/components/tools/ProfitCalculator';
import { BreakEvenCalculator } from '@/components/tools/BreakEvenCalculator';
import { InvoiceReminder } from '@/components/tools/InvoiceReminder';
import { TOOL_ROUTES, type ToolRoute } from '@/lib/seoRoutes';

export default function ToolPage({ route }: { route: ToolRoute }) {
  useEffect(() => {
    document.title = route.title;
  }, [route]);

  return (
    <>
      <NavBar />
      <main id="main-content">
        <section aria-label="Calculator" className="mx-auto max-w-7xl px-4 pt-8 sm:pt-12">
          <header className="mx-auto max-w-3xl text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {route.h1}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              {route.description}
            </p>
          </header>

          <div className="mt-8">
            {route.tab === 'profit' && <ProfitCalculator />}
            {route.tab === 'breakeven' && <BreakEvenCalculator />}
            {route.tab === 'invoice' && <InvoiceReminder />}
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 pb-4">
          <AffiliateDirectory />
        </div>
      </main>

      <div className="mx-auto max-w-7xl px-4 pb-8">
        <AdSlot id="ad-slot-2" label="Advertisement" />
      </div>

      <Footer />
      <CookieBanner />
    </>
  );
}

export { TOOL_ROUTES };
