import { useEffect } from 'react';
import { NavBar } from '@/components/NavBar';
import { Footer } from '@/components/Footer';
import { CookieBanner } from '@/components/CookieBanner';
import { AdSlot } from '@/components/AdSlot';
import { AffiliateDirectory } from '@/components/AffiliateShowcase';
import { Faq, type FaqItem } from '@/components/Faq';
import { ProfitCalculator } from '@/components/tools/ProfitCalculator';
import { useApp, CURRENCIES } from '@/context/AppContext';
import { PLATFORM_ROUTES, type PlatformRoute } from '@/lib/seoRoutes';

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

function appJsonLd(route: PlatformRoute) {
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

export default function PlatformCalculatorPage({ route }: { route: PlatformRoute }) {
  const { setCurrency } = useApp();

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
    script.text = JSON.stringify([appJsonLd(route), faqJsonLd(route.faqs)]);
    document.head.appendChild(script);

    return () => {
      document.getElementById('ilmp-jsonld')?.remove();
    };
  }, [route]);

  // Daraz serves South Asia: open the calculator in PKR so rupee sellers see
  // rupee formatting immediately. The switcher stays fully editable.
  useEffect(() => {
    if (route.platformName === 'Daraz') {
      const pkr = CURRENCIES.find((c) => c.code === 'PKR');
      if (pkr) setCurrency(pkr);
    }
  }, [route.platformName, setCurrency]);

  return (
    <>
      <NavBar />
      <main id="main-content">
        <section aria-label="Platform profit calculator" className="mx-auto max-w-7xl px-4 pt-8 sm:pt-12">
          <header className="mx-auto max-w-3xl text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {route.h1}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              {route.description}
            </p>
          </header>

          <div className="mt-8">
            <ProfitCalculator presetPlatform={route.platformName} presetFee={route.fee} />
          </div>
        </section>

        <article aria-label={`${route.platformName} fee guide`} className="mx-auto max-w-3xl px-4 py-12">
          <h2 className="text-2xl font-bold text-ink sm:text-3xl">
            {route.platformName === 'Upwork'
              ? 'Upwork Fees: What Freelancers Actually Pay'
              : `${route.platformName} Fees: What Sellers Actually Pay`}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">{route.intro}</p>

          {route.sections.map((s) => (
            <section key={s.h2} className="mt-8">
              <h2 className="text-xl font-bold text-ink sm:text-2xl">{s.h2}</h2>
              {s.paragraphs.map((p, i) => (
                <p key={i} className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{p}</p>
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
            title={`${route.platformName} Fee FAQs`}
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

export { PLATFORM_ROUTES };
