import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { NavBar } from '@/components/NavBar';
import { Footer } from '@/components/Footer';
import { CookieBanner } from '@/components/CookieBanner';
import { AdSlot } from '@/components/AdSlot';
import { AffiliateDirectory } from '@/components/AffiliateShowcase';
import { ProfitCalculator } from '@/components/tools/ProfitCalculator';
import { BreakEvenCalculator } from '@/components/tools/BreakEvenCalculator';
import { InvoiceReminder } from '@/components/tools/InvoiceReminder';
import { StripePaypalCalculator } from '@/components/tools/StripePaypalCalculator';
import { PayoneerWiseCalculator } from '@/components/tools/PayoneerWiseCalculator';
import { UpworkHourlyCalculator } from '@/components/tools/UpworkHourlyCalculator';
import { Faq, type FaqItem } from '@/components/Faq';

export interface WorkedExample {
  title: string;
  paragraphs: string[];
  calculation: string;
  takeaway: string;
}

export interface SemanticPageRoute {
  path: string;
  kind: 'profit' | 'breakeven' | 'invoice' | 'stripe-paypal' | 'payoneer-wise' | 'upwork-hourly';
  title: string;
  description: string;
  h1: string;
  /** Preset for Profit Check: platform name + fee % */
  presetPlatform?: string;
  presetFee?: number;
  /** Presets for Break-Even Goal */
  presetFixed?: string;
  presetPrice?: string;
  presetCost?: string;
  /** Presets for Payment Reminder */
  presetLateFee?: string;
  presetSample?: boolean;
  intro: string;
  sections: Array<{ h2: string; paragraphs: string[] }>;
  workedExample: WorkedExample;
  tableCaption: string;
  tableHead: string[];
  tableRows: string[][];
  faqs: FaqItem[];
}

function breadcrumbJsonLd(route: SemanticPageRoute) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://ilovemyprofit.com/' },
      { '@type': 'ListItem', position: 2, name: 'Calculators', item: 'https://ilovemyprofit.com/guides' },
      { '@type': 'ListItem', position: 3, name: route.h1, item: `https://ilovemyprofit.com${route.path}` },
    ],
  };
}

function faqJsonLd(faqs: FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

function appJsonLd(route: SemanticPageRoute) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: route.h1,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    url: `https://ilovemyprofit.com${route.path}`,
    description: route.description,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };
}

export default function SemanticCalculatorPage({ route }: { route: SemanticPageRoute }) {
  useEffect(() => {
    document.title = route.title;

    const setMeta = (key: string, content: string) => {
      let el = document.head.querySelector('meta[name="description"]');
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('name', 'description');
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };
    setMeta('description', route.description);

    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `https://ilovemyprofit.com${route.path}`;

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'ilmp-jsonld';
    script.text = JSON.stringify([appJsonLd(route), faqJsonLd(route.faqs), breadcrumbJsonLd(route)]);
    document.head.appendChild(script);

    return () => {
      document.getElementById('ilmp-jsonld')?.remove();
    };
  }, [route]);

  const calculator =
    route.kind === 'profit' ? (
      <ProfitCalculator presetPlatform={route.presetPlatform} presetFee={route.presetFee} />
    ) : route.kind === 'breakeven' ? (
      <BreakEvenCalculator presetFixed={route.presetFixed} presetPrice={route.presetPrice} presetCost={route.presetCost} />
    ) : route.kind === 'invoice' ? (
      <InvoiceReminder presetLateFee={route.presetLateFee} presetSample={route.presetSample} />
    ) : route.kind === 'upwork-hourly' ? (
      <UpworkHourlyCalculator />
    ) : route.kind === 'stripe-paypal' ? (
      <StripePaypalCalculator />
    ) : route.kind === 'payoneer-wise' ? (
      <PayoneerWiseCalculator />
    ) : (
      <InvoiceReminder presetLateFee={route.presetLateFee} presetSample={route.presetSample} />
    );

  return (
    <>
      <NavBar />
      <main id="main-content">
        <nav aria-label="Breadcrumb" className="mx-auto max-w-7xl px-4 pt-6">
          <ol className="flex flex-wrap items-center gap-1 text-xs text-muted">
            <li>
              <Link to="/" className="transition-colors hover:text-accent">Home</Link>
            </li>
            <li aria-hidden="true"><ChevronRight size={12} /></li>
            <li>
              <Link to="/guides" className="transition-colors hover:text-accent">Calculators</Link>
            </li>
            <li aria-hidden="true"><ChevronRight size={12} /></li>
            <li aria-current="page" className="font-semibold text-ink">{route.h1}</li>
          </ol>
        </nav>

        <section aria-label="Calculator" className="mx-auto max-w-7xl px-4 pt-6 sm:pt-8">
          <header className="mx-auto max-w-3xl text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{route.h1}</h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">{route.description}</p>
          </header>

          <div className="mt-8">{calculator}</div>
        </section>

        <article className="mx-auto max-w-3xl px-4 py-12">
          <p className="text-sm leading-relaxed text-muted sm:text-base">{route.intro}</p>

          {route.sections.map((s) => (
            <section key={s.h2} className="mt-8">
              <h2 className="text-xl font-bold text-ink sm:text-2xl">{s.h2}</h2>
              {s.paragraphs.map((p, i) => (
                <p key={i} className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                  {p.split(/\[([^\]]+)\]\(([^)]+)\)/g).map((part, j) => {
                    if (j % 3 === 1) {
                      const href = p.split(/\[([^\]]+)\]\(([^)]+)\)/g)[j + 1];
                      return (
                        <Link key={j} to={href} className="font-semibold text-accent underline underline-offset-2 transition-colors hover:opacity-80">
                          {part}
                        </Link>
                      );
                    }
                    return j % 3 === 2 ? null : <span key={j}>{part}</span>;
                  })}
                </p>
              ))}
            </section>
          ))}

          <section className="mt-8">
            <h2 className="text-xl font-bold text-ink sm:text-2xl">2027 Fee Breakdown</h2>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
              <table className="w-full border-collapse text-sm">
                <caption className="sr-only">{route.tableCaption}</caption>
                <thead>
                  <tr className="bg-app">
                    {route.tableHead.map((h) => (
                      <th key={h} scope="col" className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-ink">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {route.tableRows.map((row, i) => (
                    <tr key={i} className="border-t border-line bg-card">
                      {row.map((cell, j) => (
                        <td key={j} className={`px-4 py-3 ${j === 0 ? 'font-semibold text-ink' : 'text-muted'}`}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="worked-example-heading" className="mt-10">
            <h2 id="worked-example-heading" className="text-xl font-bold text-ink sm:text-2xl">Real-World Worked Example</h2>
            <div className="mt-4 rounded-2xl border border-accent/30 bg-accent/10 p-5 shadow-soft sm:p-6">
              <h3 className="text-base font-bold text-ink sm:text-lg">{route.workedExample.title}</h3>
              {route.workedExample.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{paragraph}</p>
              ))}
              <p className="mt-4 text-sm leading-relaxed text-ink sm:text-base">
                <strong>Calculation:</strong> {route.workedExample.calculation}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink sm:text-base">
                <strong>What this tells you:</strong> {route.workedExample.takeaway}
              </p>
            </div>
          </section>

          <Faq
            items={route.faqs}
            className="mt-12 pt-2"
            headingClassName="text-left mb-5"
            listClassName="mt-0"
          />
        </article>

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

