import { useLocation } from 'react-router-dom';
import { NavBar } from '@/components/NavBar';
import { Footer } from '@/components/Footer';
import { CookieBanner } from '@/components/CookieBanner';
import { AdSlot } from '@/components/AdSlot';
import { RecentCalculations } from '@/components/RecentCalculations';
import { AffiliateDirectory } from '@/components/AffiliateShowcase';
import { HowItWorks } from '@/components/HowItWorks';
import { Faq, type FaqItem } from '@/components/Faq';
import { ProfitCalculator } from '@/components/tools/ProfitCalculator';
import { BreakEvenCalculator } from '@/components/tools/BreakEvenCalculator';
import { InvoiceReminder } from '@/components/tools/InvoiceReminder';

const FAQ_ITEMS: FaqItem[] = [
  {
    q: 'How do I calculate my true profit after platform fees?',
    a: 'Start with your selling price, then subtract three things: what the product costs you, the platform or payment gateway fee (a percentage of the sale), and any ad or delivery spend. The Profit Check tool does this instantly — just enter your numbers and the live result updates as you type.',
  },
  {
    q: 'Why does my marketplace sale feel less profitable than expected?',
    a: 'Marketplace commissions, payment processing and COD handling quietly eat 10–30% of many sales. A 2,000 sale on a platform charging 15% only nets you 1,700 before costs. Always run the fee percentage before setting a price — the standard hints under the fee field cover Shopify, Amazon, Fiverr, Upwork and Foodpanda.',
  },
  {
    q: 'What is a break-even point and why does it matter?',
    a: 'Your break-even point is the number of orders you need each month just to cover fixed costs like rent, salaries and subscriptions. Knowing it turns vague revenue goals into a concrete daily order target you can actually act on.',
  },
  {
    q: 'How many daily sales do I need to break even?',
    a: 'Divide your monthly fixed costs by profit per order, then divide by 30. For example, 60,000 in fixed costs with 600 profit per order means 100 orders a month — about 3.4 orders per day. The Break-Even Goal tool shows this live.',
  },
  {
    q: 'How do I politely ask a client to pay an overdue invoice?',
    a: 'Lead with the facts: invoice amount, due date, days overdue, and total payable including any late fee. Stay courteous but specific, and always give a clear payment deadline. The Payment Reminder tool writes this message for you in Polite, Firm or Urgent tones — ready to copy or send on WhatsApp.',
  },
  {
    q: 'Can I charge a late fee on overdue invoices?',
    a: 'In many jurisdictions yes, if it was agreed in your terms. A common approach is 1.5–2% per month on overdue balances. Enter your late fee percentage in the tool and the total payable updates automatically in both the message and the PDF notice.',
  },
  {
    q: 'Is iLoveMyProfit really free? Do I need an account?',
    a: 'Yes and no. Every tool is 100% free with no login or signup wall. Your calculations are saved privately in your own browser — nothing is uploaded to a server. The site is supported by clearly-labelled partner offers and ad slots.',
  },
  {
    q: 'Are the PDF reports branded?',
    a: 'Yes. Every PDF report and payment notice carries the iLoveMyProfit header, your selected currency, structured summary tables, and a branded footer — paginated cleanly across as many pages as needed.',
  },
];

const VALID_TABS = ['profit', 'breakeven', 'invoice'];

export default function HomePage() {
  const { hash } = useLocation();
  const activeTab = VALID_TABS.includes(hash.slice(1)) ? hash.slice(1) : 'profit';

  return (
    <>
      <NavBar />

      <main id="main-content">
        <section aria-label="Hero and calculator" className="mx-auto max-w-7xl px-4 pt-8 sm:pt-12">
          <header className="mx-auto max-w-3xl text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl lg:text-5xl">
              Know Your <span className="text-accent">True Profit</span>, Hit Break-Even & Get Paid Faster
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              The free 3-in-1 toolkit for sellers, freelancers and small businesses. Calculate real profit after hidden platform fees, set daily sales targets, and recover overdue invoices — no signup, results in seconds.
            </p>
          </header>

          <div className="mt-8">
            {activeTab === 'profit' && <ProfitCalculator />}
            {activeTab === 'breakeven' && <BreakEvenCalculator />}
            {activeTab === 'invoice' && <InvoiceReminder />}
          </div>

          <RecentCalculations />
        </section>

        <div className="mx-auto max-w-7xl px-4 pb-4">
          <AffiliateDirectory />
          <HowItWorks />
          <div className="mt-14">
            <Faq items={FAQ_ITEMS} title="Business Profit, Fees & Payment FAQs" />
          </div>
        </div>

        {/* ============================================================
            AD SLOT 2 — above the footer
        <!-- ============================================================ */}
        <div className="mx-auto mt-12 max-w-7xl px-4 pb-8">
          <AdSlot id="ad-slot-2" label="Advertisement" />
        </div>
      </main>

      <Footer />
      <CookieBanner />
    </>
  );
}
