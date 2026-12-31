import { Link } from 'react-router-dom';
import { Mail, Heart } from 'lucide-react';
import { LogoMark } from '@/components/Logo';
import { TOOL_ROUTES } from '@/lib/seoRoutes';

const toolsLinks = [
  ...TOOL_ROUTES.map((t) => ({ to: t.path, label: t.name })),
  { to: '/guides', label: 'Guides' },
];

const companyLinks = [
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact Us' },
  { to: '/privacy-policy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms of Service' },
  { to: '/disclosure', label: 'Affiliate Disclosure' },
];

const ecommerceLinks = [
  { to: '/shopify-profit-calculator', label: 'Shopify Profit Calculator' },
  { to: '/amazon-fba-profit-calculator', label: 'Amazon FBA Profit Calculator' },
  { to: '/ebay-profit-calculator', label: 'eBay Profit Calculator' },
  { to: '/etsy-profit-calculator', label: 'Etsy Profit Calculator' },
  { to: '/tiktok-shop-profit-calculator', label: 'TikTok Shop Profit Calculator' },
  { to: '/daraz-profit-calculator', label: 'Daraz Profit Calculator' },
  { to: '/etsy-offsite-ads-profit-calculator', label: 'Etsy Offsite Ads' },
  { to: '/amazon-fba-roi-calculator', label: 'Amazon FBA ROI' },
  { to: '/ecommerce-break-even-roas-calculator', label: 'Break-Even ROAS' },
];

const freelanceLinks = [
  { to: '/upwork-fee-calculator', label: 'Upwork Fee' },
  { to: '/fiverr-fee-calculator', label: 'Fiverr Fee' },
  { to: '/upwork-hourly-rate-calculator', label: 'Upwork Hourly Rate' },
  { to: '/late-fee-calculator-invoices', label: 'Invoice Late Fee' },
  { to: '/stripe-paypal-fee-calculator', label: 'Stripe & PayPal Fee' },
  { to: '/payoneer-wise-fee-calculator', label: 'Payoneer & Wise Fee' },
];

const linkClass = 'text-sm text-muted transition-colors hover:text-accent';
const compactLinkClass = 'text-xs text-muted transition-colors hover:text-accent';

export function Footer() {
  return (
    <footer className="border-t border-line bg-card transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="flex flex-col items-center gap-2 text-center sm:items-start sm:text-left">
            <div className="flex items-center gap-2">
              <LogoMark size={26} />
              <span className="font-bold text-ink">iLoveMyProfit</span>
            </div>
            <p className="max-w-xs text-sm text-muted">
              Free 3-in-1 toolkit: profit calculator, break-even planner and payment recovery for sellers, freelancers and small businesses.
            </p>
          </div>

          <nav aria-label="Tools and guides" className="flex flex-col items-center gap-3 sm:items-start">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink">Tools &amp; Guides</h3>
            <ul className="flex flex-col items-center gap-2 sm:items-start">
              {toolsLinks.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="E-commerce calculators" className="flex flex-col items-center gap-3 sm:items-start">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink">E-Commerce Calculators</h3>
            <ul className="flex flex-col items-center gap-1.5 sm:items-start">
              {ecommerceLinks.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className={compactLinkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Freelance and payment calculators" className="flex flex-col items-center gap-3 sm:items-start">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink">Freelance &amp; Payments</h3>
            <ul className="flex flex-col items-center gap-1.5 sm:items-start">
              {freelanceLinks.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className={compactLinkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company and legal" className="flex flex-col items-center gap-3 sm:items-start">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink">Company &amp; Legal</h3>
            <ul className="flex flex-col items-center gap-2 sm:items-start">
              {companyLinks.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-800/80 pt-6 text-xs text-slate-400 md:flex-row">
          <p className="text-center md:text-left">© 2027 iLoveMyProfit.com — All rights reserved.</p>
          <p className="flex items-center justify-center gap-1.5">
            Built with
            <Heart size={11} className="shrink-0 text-accent" aria-hidden="true" />
            <span>for sellers and freelancers worldwide</span>
          </p>
          <a
            href="mailto:ilovemyprofit.official@gmail.com"
            className="flex items-center gap-1.5 transition-colors hover:text-accent"
          >
            <Mail size={13} aria-hidden="true" />
            ilovemyprofit.official@gmail.com
          </a>
        </div>
      </div>
    </footer>
  );
}
