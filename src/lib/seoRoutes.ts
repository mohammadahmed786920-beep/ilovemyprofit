import type { FaqItem } from '@/components/Faq';
import type { SemanticPageRoute, WorkedExample } from '@/pages/SemanticCalculatorPage';

export interface ToolRoute {
  path: string;
  /** Tab key used by the home calculator area. */
  tab: 'profit' | 'breakeven' | 'invoice';
  name: string;
  title: string;
  description: string;
  h1: string;
}

export const TOOL_ROUTES: ToolRoute[] = [
  {
    path: '/profit-calculator',
    tab: 'profit',
    name: 'Profit Calculator',
    title: 'Free Profit Calculator — Check True Profit After Fees | iLoveMyProfit',
    description:
      'Free profit calculator for sellers & freelancers. Enter your selling price, product cost, platform fee % and ad costs to see true net profit and margin instantly.',
    h1: 'Free Profit Calculator',
  },
  {
    path: '/break-even-calculator',
    tab: 'breakeven',
    name: 'Break-Even Calculator',
    title: 'Free Break-Even Calculator — Daily Sales Targets | iLoveMyProfit',
    description:
      'Find your break-even point free. Enter monthly fixed costs, selling price and cost per order to get the exact orders per day you need to become profitable.',
    h1: 'Free Break-Even Calculator',
  },
  {
    path: '/payment-reminder-generator',
    tab: 'invoice',
    name: 'Payment Reminder Generator',
    title: 'Free Payment Reminder Generator — Polite, Firm & Urgent | iLoveMyProfit',
    description:
      'Generate a professional overdue invoice payment reminder free. Choose polite, firm or urgent tone, add late fees automatically, then send on WhatsApp or as a PDF.',
    h1: 'Free Payment Reminder Generator',
  },
];

export const TOOL_ROUTE_BY_TAB: Record<ToolRoute['tab'], ToolRoute> = Object.fromEntries(
  TOOL_ROUTES.map((t) => [t.tab, t])
) as Record<ToolRoute['tab'], ToolRoute>;

export interface PlatformRoute {
  path: string;
  platformName: string;
  fee: number;
  title: string;
  description: string;
  h1: string;
  intro: string;
  sections: Array<{ h2: string; paragraphs: string[] }>;
  workedExample: WorkedExample;
  tableCaption: string;
  tableHead: string[];
  tableRows: string[][];
  faqs: FaqItem[];
}

export const PLATFORM_ROUTES: PlatformRoute[] = [
  {
    path: '/shopify-profit-calculator',
    platformName: 'Shopify',
    fee: 2.9,
    title: 'Shopify Profit Calculator — Fees, Margins & True Profit | iLoveMyProfit',
    description:
      'Free Shopify profit calculator. Shopify charges about 2.9% per online transaction — enter your price, product cost and ad spend to see your true net profit and margin.',
    h1: 'Shopify Profit Calculator (2.9% Fees)',
    intro:
      "Shopify makes the numbers look simple: 2.9% plus 30 cents on every online sale through Shopify Payments. What actually decides your profit is everything sitting around that rate — the 2% penalty for using a third-party gateway, app subscriptions that bill monthly whether you sell 10 units or 1,000, and the transaction charges hidden inside apps themselves. In 2027, with ad costs still climbing, the sellers who win are the ones who calculate an effective fee rate straight from their monthly statements instead of trusting the headline percentage. Run your real numbers through the calculator below, then price so that margin survives your worst sales month.",
    sections: [
      {
        h2: 'The headline rate is not your effective rate',
        paragraphs: [
          "On a typical $50 order, Shopify Payments takes 2.9% ($1.45) plus a flat $0.30, so $1.75 leaves your account. That flat 30 cents is the part sellers underestimate: on a $12 order it is 5.4% effective, on a $150 order it barely registers. If you sell a mix of small and large orders, your blended rate lands somewhere in between, and the only way to know where is to pull last month's statement and divide total processing fees by total revenue. Do that once a quarter — plans, regions, and card types all nudge the real number.",
          "The 2.9% figure also assumes you stay inside Shopify Payments. Switch to a third-party gateway like PayPal or Authorize.net and Shopify adds its own 2% surcharge on top of whatever that gateway charges — on the same $50 order, a $1.75 fee becomes roughly $2.75. Higher plans shrink that surcharge but never remove it. Then there are card-present sales: in-person transactions through Shopify POS run at a lower 2.7% with no flat fee, so a store doing markets or pop-ups should track online and in-person rates separately instead of averaging them.",
        ],
      },
      {
        h2: 'Fixed costs are where Shopify margins quietly die',
        paragraphs: [
          "Shopify's percentage gets all the attention, but the subscription stack is what actually breaks small stores. Page builders, review apps, email tools, upsell plugins — $15 here, $39 there — and a $68 monthly app bill on 150 orders quietly adds $0.45 to every sale before COGS. At 30 orders a month, that same stack costs $2.27 per order, which can erase the entire margin on low-ticket products. Every app needs to earn its place: divide its monthly cost by the orders it touches, and cancel anything whose per-order cost exceeds the revenue it adds.",
          "Treat your monthly Shopify bill as part of your pricing math, not overhead you absorb. Add the platform subscription, the app stack, and your theme or domain costs together, then spread that total across your realistic order volume — not your best month, your average one. Price products so the margin still clears 20–30% after fees, shipping, and product cost on that average month. The calculator on this page exists for exactly this: plug in your real app costs and order volume, and see the per-order number you should actually be defending when you set prices.",
        ],
      },
    ],
    workedExample: {
      title: 'Worked example: a $50 order on a small Shopify store',
      paragraphs: [
        "Say you sell a handcrafted ceramic mug set for $50.00. Your product cost is $18.00 and you charge $6.50 for shipping, which roughly matches what your carrier charges. You pay $68 a month for two apps — a review app and an email tool — and you averaged 150 orders over the last quarter. Card sales run through Shopify Payments at the standard online rate.",
        "The fee is 2.9% of $50.00 ($1.45) plus the $0.30 flat charge, so $1.75 total. That leaves $48.25 of net revenue. Subtract your $18.00 product cost and the $6.50 shipping, then the $0.45 per-order share of your app bill ($68 ÷ 150), and you keep $23.30 — a 46.6% margin on the sale. Notice the flat 30-cent fee and the app allocation cost you more than the percentage did on this order size.",
      ],
      calculation:
        'Selling price $50.00 − Shopify Payments fee (2.9% × $50.00 = $1.45, + $0.30 = $1.75) = $48.25 net revenue → − $18.00 product cost = $30.25 → − $6.50 shipping = $23.75 → − $0.45 app cost per order ($68 ÷ 150 orders) = $23.30 profit → margin: $23.30 ÷ $50.00 = 46.6%.',
      takeaway:
        'On small orders, fixed costs — the $0.30 flat fee and your per-order app allocation — matter more than the percentage. Raise your average order value or bundle products, and your effective fee rate falls immediately.',
    },
    tableCaption: '2027 Shopify fee comparison on a $50 order',
    tableHead: ['Fee line', 'Rate / basis', 'Example on a $50 order'],
    tableRows: [
      ['Shopify Payments — online card', '2.9% + $0.30 per transaction', '$1.45 + $0.30 = $1.75'],
      ['Third-party gateway (PayPal, etc.)', "Gateway's own rate + 2.0% Shopify surcharge", '$1.75 + $1.00 = $2.75'],
      ['In-person card (Shopify POS)', '2.7%, no flat per-transaction fee', '2.7% × $50.00 = $1.35'],
      ['App subscriptions', 'Fixed monthly cost spread across orders', '$68 ÷ 150 orders ≈ $0.45 per order'],
      ['Effective processing rate', 'Total card fees ÷ revenue', '$1.75 ÷ $50.00 = 3.5%'],
    ],
    faqs: [
      {
        q: "Is Shopify's fee always 2.9% plus 30 cents?",
        a: "No. The rate varies by plan and country — higher-tier plans pay a lower percentage — and in-person sales through Shopify POS run cheaper. Third-party gateways add Shopify's 2% surcharge on top of their own rates. Check your plan's current card rates and verify against your monthly statements.",
      },
      {
        q: 'How do I calculate my effective Shopify fee rate?',
        a: 'Pull your Shopify Payments statement for a full month and divide total processing fees by total sales volume. That blended percentage, plus the per-order flat fee, is what you should use in pricing. Repeat quarterly, because card mix, plan changes, and regional rates all shift the number.',
      },
      {
        q: 'Do apps really affect my profit per order?',
        a: 'Heavily. App subscriptions are fixed monthly costs, so their per-order impact shrinks or explodes with volume. A $68 app stack is $0.45 per order at 150 orders but $2.27 at 30 orders. Divide each app\'s cost by the orders it influences and cancel anything that costs more than it earns.',
      },
      {
        q: 'Does Shopify take a fee on shipping and tax too?',
        a: 'Yes. Shopify Payments applies its percentage to the full amount the customer pays, including shipping charges and sales tax where you collect it. Factor that total into your effective rate, and configure tax settings correctly so you are not paying percentage fees on money you merely collect for the government.',
      },
    ],
  },
  {
    path: '/amazon-fba-profit-calculator',
    platformName: 'Amazon FBA',
    fee: 15,
    title: 'Amazon FBA Profit Calculator — Referral Fees & FBA Costs | iLoveMyProfit',
    description:
      'Free Amazon FBA profit calculator. Amazon takes about 15% referral fee per sale — add your product cost, FBA fulfilment and ad spend to see your real per-unit profit.',
    h1: 'Amazon FBA Profit Calculator (15% Referral Fee)',
    intro:
      "Amazon's 15% referral fee is the number everyone quotes, but it is maybe half the story for an FBA seller. Per-unit fulfilment fees, storage that nearly triples in Q4, and PPC spend that can rival the referral fee itself all sit between your sale price and your deposit. In 2027, with fees repriced more often than ever, the sellers who stay profitable are the ones who work out a per-unit landed cost before they set a price — not after Amazon's first disbursement disappoints. Enter your product's real numbers below and see what each sale actually nets.",
    sections: [
      {
        h2: 'The 15% referral fee is only the opening bid',
        paragraphs: [
          "Most categories sit at 15% of the item price, so a $29.99 product hands Amazon $4.50 before anything else is counted. Some categories run lower or higher, and minimum referral fees can catch very cheap items, so confirm your exact category rather than assuming. The number that matters more is the stack: referral fee plus FBA fulfilment fee plus storage. On that same $29.99 unit, a standard-size fulfilment fee around $3.65 and average storage near $0.12 push Amazon's take past $8.27 — more than a quarter of the sale price before you have paid for the product itself.",
          "Fulfilment fees are tiered by size and weight, and the tiers move — Amazon reprices them at least annually, and heavy or oversized items jump in much larger steps. Measure your packaged product precisely, because dropping one inch out of a dimension band can cut the fee by a dollar or more per unit. Storage is the other moving part: base rates apply most of the year, then October through December surcharges can push the same unit's storage cost to roughly triple. Plan Q4 inventory on Q4 pricing, or your restock will look profitable in September and bleed cash in November.",
        ],
      },
      {
        h2: 'PPC is a product cost, not a growth experiment',
        paragraphs: [
          'Advertising is where FBA margins go to die quietly. Your ACOS — ad spend divided by ad sales — acts like a second commission on every sale it touches. At a 10% blended ACOS on a $29.99 product, you are paying about $3.00 per ad-attributed sale, nearly as much as the fulfilment fee. Push ACOS to 30% and that same unit costs $9.00 in ads, which turns a healthy product into a donation. Know your break-even ACOS: your total margin after Amazon fees and product cost. Bid below it on a blended basis and you can scale without surprises.',
          'The habit that keeps FBA sellers solvent is the per-unit landed cost calculation. Take your sale price, subtract the referral fee, the fulfilment fee, realistic storage (including Q4 rates), and an honest average PPC cost per sale, then subtract the product cost and inbound shipping from your supplier. Whatever survives is your true profit, and it is usually 20–40% lower than what the naive "price minus 15%" math suggests. Run every new product through this calculator before you order inventory, and re-run it every time Amazon adjusts its fee schedule — which, lately, is every year.',
        ],
      },
    ],
    workedExample: {
      title: 'Worked example: a $29.99 FBA kitchen gadget',
      paragraphs: [
        'You source a silicone kitchen gadget for $8.50 landed from your supplier, including inbound freight, and list it at $29.99 with FBA. It fits the standard size tier at under one pound, so fulfilment runs about $3.65 per unit, and your storage share averages $0.12 per unit outside Q4. Over the last 90 days you spent $300 on PPC, and ads drove 100 sales.',
        'Amazon takes 15% of $29.99 — $4.50 — as the referral fee. Stack the $3.65 fulfilment fee, $0.12 storage, and $3.00 of ads per ad-attributed sale ($300 ÷ 100), and Amazon-side costs total $11.27. Subtract your $8.50 product cost from the remaining $18.72 and you keep $10.22 per unit, a 34.1% margin. Skip the ad line in your math and you would believe you earn $13.22 — a 30% fantasy gap that shows up as a surprise in your disbursement.',
      ],
      calculation:
        'Selling price $29.99 − referral fee (15% × $29.99 = $4.50) = $25.49 → − FBA fulfilment fee $3.65 = $21.84 → − storage $0.12 = $21.72 → − PPC per ad-attributed sale ($300 ÷ 100 = $3.00) = $18.72 → − product cost $8.50 landed = $10.22 profit → margin: $10.22 ÷ $29.99 = 34.1%.',
      takeaway:
        'Compute landed cost per unit — referral, fulfilment, storage, and ads included — before you set a price. If the surviving margin is under 20%, fix the product, the dimensions, or the price before you order inventory.',
    },
    tableCaption: '2027 Amazon FBA fee breakdown on a $29.99 sale',
    tableHead: ['Fee line', 'Rate / basis', 'Example on a $29.99 sale'],
    tableRows: [
      ['Referral fee', '15% of item price (most categories)', '15% × $29.99 = $4.50'],
      ['FBA fulfilment fee', 'Standard size, up to 1 lb', '$3.65 per unit'],
      ['Monthly storage (Jan–Sep)', 'Per-unit share of cubic-foot rate', '≈ $0.12 per unit'],
      ['Q4 storage (Oct–Dec)', 'Surcharge of roughly 3× base rate', '≈ $0.36 per unit'],
      ['PPC cost', 'Blended ACOS of 10% on ad-driven sales', '$300 ÷ 100 sales = $3.00 per sale'],
    ],
    faqs: [
      {
        q: 'Is the Amazon referral fee always 15%?',
        a: "No. Fifteen percent covers most categories, but others range lower or higher, and some categories carry minimum referral fees that bite on cheap items. Certain categories also use tiered pricing by price band. Confirm your exact category's rate in Seller Central before building a pricing model around 15%.",
      },
      {
        q: 'What is a good ACOS for FBA in 2027?',
        a: 'The right target is your break-even ACOS: your margin after referral, fulfilment, storage, and product cost. If a unit nets 35% before ads, a 20% ACOS still leaves profit; at a 15% margin it does not. Judge ad spend against per-unit landed cost, never against a generic benchmark.',
      },
      {
        q: 'Why did my FBA storage fees triple in Q4?',
        a: 'Amazon applies elevated storage surcharges from October through December, roughly tripling the base monthly rate for standard-size inventory. Slow-moving or bulky stock feels it most. Forecast Q4 storage on surcharge rates, sell through inventory faster, and keep long-shelf-life items on a lighter restock cadence through the quarter.',
      },
      {
        q: 'How do I calculate per-unit landed cost on FBA?',
        a: 'Start with the sale price and subtract the referral fee, the FBA fulfilment fee, average monthly storage per unit (use Q4 rates for Q4 planning), and your average PPC cost per sale. Then subtract supplier cost and inbound freight. What remains is your true per-unit profit — price against that number.',
      },
    ],
  },
  {
    path: '/ebay-profit-calculator',
    platformName: 'eBay',
    fee: 13.25,
    title: 'eBay Profit Calculator — Final Value Fees & Margins | iLoveMyProfit',
    description:
      'Free eBay profit calculator. eBay final value fees run about 13.25% per order — enter your selling price, item cost and shipping to see what you actually keep.',
    h1: 'eBay Profit Calculator (13.25% Final Value Fees)',
    intro:
      "eBay's 13.25% final value fee is the single biggest line item on most sales, and it quietly includes payment processing — there's no separate 3% chunk like on some marketplaces. What catches sellers out in 2027 is what the percentage applies to: the total sale amount including shipping and sales tax, not just your item price. A $50 jacket with $9 shipping gets charged on $59, so the difference between underpricing and pricing shipping honestly lands directly in your margin. Add the per-order fixed fee, optional Promoted Listings spend, and cross-border surcharges, and your real rate can drift well past 13.25%. Track it from your monthly statement, not the published headline number.",
    sections: [
      {
        h2: 'Know what 13.25% actually covers',
        paragraphs: [
          "The 13.25% rate bundles most sellers' costs into one line: category fee plus payment processing. The math is straightforward — multiply the total order value by 0.1325, then add the fixed per-order fee. On most categories that's the whole story. But check your category: books, media, and some heavy equipment categories carry different rates, and business sellers in certain verticals see slightly different structures. If you're selling under any Store subscription, your percentage drops in tiers, which matters once you cross a few hundred orders a month. The trap isn't the rate itself; it's assuming it applies only to your item price.",
          "Blended rate is the number to watch. Pull your statement, divide total selling fees by total sales, and you'll usually land somewhere between 13% and 16% once Promoted Listings and international orders are in the mix. That blended figure is what your pricing should be built on — not the advertised rate. Sellers who price to a flat 13.25% consistently find their margins a couple of points thinner than projected, because shipping-heavy orders and ad-attributed sales push the effective percentage upward. Recalculate it monthly; your volume mix changes faster than you think.",
        ],
      },
      {
        h2: 'Pricing shipping and fees into your margin',
        paragraphs: [
          "Because the fee percentage includes shipping, cheap or free shipping offers cost you more than they look. If you bundle shipping into the item price, you're paying 13.25% on money that's really label cost. Charging shipping separately doesn't dodge the fee either — eBay still calculates on the combined total — but it keeps your pricing transparent and lets you see exactly where the margin goes. The practical fix is to price the item as if shipping were free, then decide deliberately how much of the label cost you pass through.",
          "Promoted Listings is where discipline pays. A 2% ad rate on your top sellers can be worth it, but run the numbers per listing: on a $66.50 order, an extra 2% is $1.33, which is real money once you multiply by monthly volume. International sales add their own surcharge. Before listing, set a minimum acceptable profit in dollars, work backwards through the fee stack, and walk away from sourcing that can't clear that bar. Tools that model the full fee stack per listing save hours of spreadsheet work every week.",
        ],
      },
    ],
    workedExample: {
      title: 'Worked example: vintage denim jacket, $58.00 + $8.50 shipping',
      paragraphs: [
        'You list a vintage denim jacket for $58.00 and charge $8.50 shipping; the buyer pays $66.50 all in, and the actual label costs you $9.25. You sourced the jacket for $22.00 and ran Promoted Listings at 2% on this sale. The buyer is domestic, so no international fee applies. eBay charges its 13.25% final value fee on the full $66.50 — item, shipping, everything — which comes to $8.81, plus the $0.40 per-order fixed fee.',
        "Add it up: $8.81 in percentage fees, $0.40 fixed, and $1.33 for Promoted Listings gives $10.54 in total selling fees — an effective rate of 15.85% on the order. Subtract fees and the $9.25 label from $66.50 and you're at $46.71 before product cost; take out the $22.00 you paid for the jacket and the order clears $24.71 in profit, a 37.2% margin. Notice the effective rate sits more than 2.5 points above the headline 13.25% once ads are included — that gap is exactly why you should price off your own blended numbers.",
      ],
      calculation:
        'Total charged: $58.00 + $8.50 = $66.50. Final value fee: $66.50 × 13.25% = $8.81. Promoted Listings: $66.50 × 2% = $1.33. Per-order fee: $0.40. Total selling fees: $8.81 + $1.33 + $0.40 = $10.54. Net after fees and label: $66.50 − $10.54 − $9.25 = $46.71. Profit: $46.71 − $22.00 item cost = $24.71. Margin: $24.71 ÷ $66.50 = 37.2%.',
      takeaway:
        'Ads and the fixed fee pushed the real rate to 15.85%, not 13.25%. Price from your own blended rate and a minimum dollar profit per listing, or marketplace fees will quietly set your prices for you.',
    },
    tableCaption: '2027 eBay fee comparison on a $66.50 order ($58.00 item + $8.50 shipping)',
    tableHead: ['Fee line', 'Rate / basis', 'Example on $66.50 order'],
    tableRows: [
      ['Final value fee (incl. payment processing)', '13.25% of item + shipping + tax', '$8.81'],
      ['Per-order fixed fee', '$0.40 per order', '$0.40'],
      ['Promoted Listings (optional)', '2% of ad-attributed sales', '$1.33'],
      ['International fee (cross-border sales only)', '1.65% of total order value', '$0.00 (domestic sale)'],
      ['Effective selling fees', 'Blended rate, taken from your statement', '$10.54 (15.85%)'],
    ],
    faqs: [
      {
        q: "Does eBay's 13.25% fee really include payment processing?",
        a: "Yes. eBay's final value fee bundles payment processing into the 13.25% for most US sellers, so there's no separate percentage charge for accepting payments. You still pay the fixed per-order fee on top of the percentage, and optional costs like Promoted Listings or international surcharges sit outside the headline rate.",
      },
      {
        q: "Is eBay's fee charged on shipping?",
        a: 'Yes — the final value fee applies to the total sale amount, which includes the item price, shipping the buyer pays, and sales tax. A $50 item with $10 shipping is charged as if it were a $60 sale, so undercharging shipping quietly increases your fee cost in dollar terms.',
      },
      {
        q: 'How do I find my real blended fee rate?',
        a: 'Download your monthly statement, divide total selling fees by total sold amount, and multiply by 100. Most sellers land between 13% and 16% once Promoted Listings, international fees, and store discounts are included. Recalculate each month, because your mix of ad-attributed and international orders will move the number.',
      },
      {
        q: 'Do store subscriptions lower eBay fees?',
        a: 'Yes. Store subscriptions tier the final value percentage down by category and volume, so high-volume sellers often pay materially less than 13.25% on many categories. Run the numbers on your monthly sales: if the subscription cost is smaller than the percentage savings across your volume, upgrading pays for itself.',
      },
    ],
  },
  {
    path: '/etsy-profit-calculator',
    platformName: 'Etsy',
    fee: 6.5,
    title: 'Etsy Profit Calculator — Listing & Transaction Fees | iLoveMyProfit',
    description:
      'Free Etsy profit calculator. Etsy charges 6.5% transaction fee plus listing and payment fees — enter your price and costs to see your true per-sale profit.',
    h1: 'Etsy Profit Calculator (6.5% Transaction Fee)',
    intro:
      "Etsy looks cheap at 6.5% until you stack the other fees on top. A single sale carries the $0.20 listing fee, the transaction fee, and an Etsy Payments processing charge that varies by country — around 3% plus $0.25 in the US. If the buyer arrives through an Offsite Ad, another 12–15% lands on the order, and once your shop passes $10,000 in annual sales, participating is mandatory. Then there's the fee nobody charges you for but everybody forgets: your own labour. Handmade sellers who price at materials plus fees routinely earn under minimum wage per hour. Build your labour cost into the price from the start.",
    sections: [
      {
        h2: 'How the Etsy fee stack adds up',
        paragraphs: [
          "Every Etsy order starts with a $0.20 listing fee that covers four months or until the item sells, whichever comes first. The 6.5% transaction fee applies to the item price plus whatever you charge for shipping, and Etsy Payments takes its own percentage plus a fixed fee on top — 3% and $0.25 for US sellers, different numbers elsewhere. Renewals, listing upgrades, and Offsite Ads each add their own slice. None of these are huge alone, but stacked together they typically eat 8% to 12% of an order before Offsite Ads, so model the full stack, not the headline 6.5%.",
          "Offsite Ads deserves special attention because it's the fee sellers miss most often. When Etsy advertises your product on Google or social media and the buyer purchases within 30 days, you pay 15% on that order if you made under $10,000 last year — 12% if you're over, with participation then compulsory. The order itself tells you when the fee applies, so check before you celebrate a big sale. Some sellers adjust pricing or shipping to offset offsite orders; others accept the thinner margin as the cost of reach. Either way, decide with numbers, not vibes.",
        ],
      },
      {
        h2: 'Pricing handmade work so margin survives',
        paragraphs: [
          "Materials plus fees is the formula that keeps handmade shops broke. A mug with $9.50 in clay and glaze isn't an $18 mug once Etsy takes its cut, shipping costs more than you charged, and you spent 45 minutes throwing, trimming, and glazing. Pay yourself an hourly rate — even a modest one — and treat it as a real cost line, not something you'll recover 'eventually'. Labour is invisible in Etsy's fee reports because Etsy never sees it — which is exactly why it disappears from so many small-shop pricing decisions.",
          "Aim for a net margin above 25% after every cost, including your wage. If a product can't hit that at a price your market accepts, it's a marketing problem or a product problem — not a fee problem. Etsy's cut is roughly 10% all-in for most shops; if your margin collapses below your target, the fee structure isn't the leak. Raise prices in small steps, watch conversion, and retire listings that stay underwater. Review your effective rate quarterly, since Offsite Ads volume and payment-processing differences between countries will move it around over time.",
        ],
      },
    ],
    workedExample: {
      title: 'Worked example: handmade ceramic mug, $32.00 + $6.00 shipping',
      paragraphs: [
        'A mug sells for $32.00 with $6.00 shipping the buyer pays, so the order totals $38.00. The label costs you $5.10, materials run $9.50, and you spent 45 minutes of hands-on time — at $18.00 an hour, that\'s $13.50 in labour. The buyer found the listing through Etsy search, so no Offsite Ads fee applies. Fees on this order: the $0.20 listing fee, a 6.5% transaction fee on the full $38.00, and Etsy Payments at 3% plus $0.25.',
        "The transaction fee is $2.47 and processing takes $1.39, so with the listing fee the marketplace takes $4.06 — about 10.7% of the order, well above the headline 6.5%. After fees and the label, you're holding $28.84; materials take it to $19.34. Then pay yourself the $13.50: the mug leaves $5.84, a 15.4% margin and far under the 25% you should target. Nothing is wrong with the fees — the price is. At $42.00 plus $6.00 shipping, the same order clears $14.89, more than double, and you're finally paying yourself properly.",
      ],
      calculation:
        'Order total: $32.00 + $6.00 = $38.00. Transaction fee: $38.00 × 6.5% = $2.47. Processing: $38.00 × 3% + $0.25 = $1.39. Listing fee: $0.20. Total fees: $0.20 + $2.47 + $1.39 = $4.06. After fees and label: $38.00 − $4.06 − $5.10 = $28.84. Minus materials $9.50 = $19.34. Minus labour $13.50 = $5.84 profit. Margin: $5.84 ÷ $38.00 = 15.4%.',
      takeaway:
        "Etsy's visible fees were only 10.7% of the order — it was the unpriced labour that broke the margin. Charge for your hours and hold 25% net, and the fee stack becomes a line item instead of a problem.",
    },
    tableCaption: '2027 Etsy fee comparison on a $38.00 order ($32.00 item + $6.00 shipping)',
    tableHead: ['Fee line', 'Rate / basis', 'Example on $38.00 order'],
    tableRows: [
      ['Listing fee', '$0.20 per listing, per 4 months', '$0.20'],
      ['Transaction fee', '6.5% of item price + shipping', '$2.47'],
      ['Etsy Payments processing (US)', '3% + $0.25; varies by country', '$1.39'],
      ['Offsite Ads (only if buyer came from an ad)', '15% under $10k annual sales; 12% and mandatory above', '$0.00 (search sale) / $5.70 (offsite sale)'],
      ['Effective marketplace fees (no Offsite Ads)', 'Listing + transaction + processing', '$4.06 (10.7%)'],
    ],
    faqs: [
      {
        q: 'What percentage does Etsy take in total?',
        a: "Beyond the 6.5% transaction fee, add the $0.20 listing fee and payment processing (about 3% plus $0.25 in the US), which pushes most shops to an effective 9–11% before Offsite Ads. A sale attributed to an Offsite Ad adds another 12–15%, so check each order's fee breakdown in your dashboard.",
      },
      {
        q: 'Can I opt out of Offsite Ads?',
        a: 'If your shop made under $10,000 in the last 365 days, you can opt out in your shop settings and skip the 15% fee. Above $10,000, participation is mandatory and the rate drops to 12%. Either way, the fee only applies when the buyer clicked an offsite ad within 30 days before buying.',
      },
      {
        q: 'How should I price handmade items for profit?',
        a: "Add materials, labour at a real hourly rate, and shipping cost, then apply a markup that leaves 25% or more net after all Etsy fees. If the resulting price feels high, adjust the product or its positioning — don't silently delete your own wages just to hit a familiar price point.",
      },
      {
        q: 'Does the $0.20 listing fee renew automatically?',
        a: "A listing runs for four months or until it sells, whichever comes first, then renews at $0.20 if it hasn't sold. Auto-renewal is on by default for most shops, so check your settings if you carry a large catalogue — dormant listings quietly add up at $0.20 each per renewal cycle.",
      },
    ],
  },
  {
    path: '/tiktok-shop-profit-calculator',
    platformName: 'TikTok Shop',
    fee: 6,
    title: 'TikTok Shop Profit Calculator — Commission & Fees | iLoveMyProfit',
    description:
      'Free TikTok Shop profit calculator. TikTok Shop commission runs about 6% per sale — enter your price, product cost and shipping to see your true net profit.',
    h1: 'TikTok Shop Profit Calculator (6% Commission)',
    intro:
      "TikTok Shop's 6% platform commission is not where your margin goes to die — it's everything stacked on top. In 2027 the sellers bleeding cash are the ones who model the 6% and nothing else, then wonder why payouts look thin. Creator and affiliate commissions routinely run 10–20% for live sellers, flash-sale prices come out of your pocket, the shipping programme charges per label, and impulse-driven return rates eat another few points. Price with the full stack in mind: treat the 6% as the floor, budget 15% for creators as your default, and check your true per-order profit before chasing volume. The calculator below runs those numbers in seconds.",
    sections: [
      {
        h2: 'The 6% is the floor, not the ceiling',
        paragraphs: [
          "Every order pays the 6% platform commission off the top, calculated on the item price after any seller-funded discounts — so a $60.00 sale costs you $3.60 before anything else moves. The surprise for most sellers is that this is the smallest line on the payout statement. TikTok's recommendation engine rewards products with aggressive affiliate rates, and if you sell through live or affiliate creators, 10–20% commission is the going rate in most categories. Model the 6% and creator commissions as two separate lines so you can see exactly what each channel nets you.",
          "Subsidised pricing is the hidden tax. Flash sales and promotional campaigns expect you to fund the discount, which can wipe 10% or more off your realised price on the exact orders the algorithm pushes hardest. The shipping programme buys fulfilment reliability at a per-label cost, and impulse purchases return at rates traditional marketplaces rarely see — budget a returns provision as a percentage of revenue, not an afterthought. Sellers who survive 2027 price to a fully loaded cost per order and treat every campaign as its own margin scenario.",
        ],
      },
      {
        h2: 'How to price for real margin',
        paragraphs: [
          "Work backwards from the payout you need. If a $60.00 order carries 6% platform fee ($3.60), a 15% creator commission ($9.00), a $4.20 shipping label and a 5% returns provision ($3.00), your landed revenue is roughly $40.20 before product cost. Add your unit cost, pick your target margin, and only then set the list price — not the other way round. Sellers who price cost-plus without the fee stack routinely discover their 'profitable' SKU nets pennies once live selling starts.",
          "Run each channel separately. Organic video with no affiliate pays 6% plus shipping; a creator-driven live sale can pay 6% plus 20% commission plus a campaign subsidy plus higher returns. That spread is often 10+ points of margin on identical products, so track net per order by channel and push volume toward the profitable mix instead of the loudest one. Re-run the numbers whenever TikTok tweaks commission tiers or campaign terms — which it does more often than most marketplaces.",
        ],
      },
    ],
    workedExample: {
      title: 'Worked example: one $60.00 live-selling order',
      paragraphs: [
        "Say you sell a gadget at a $60.00 list price through a creator's livestream. The 6% platform commission takes $3.60. Your creator agreement pays 15% affiliate commission — another $9.00. You fulfil through TikTok's shipping programme at a $4.20 label, and you reserve a 5% provision for returns and refunds, which is $3.00 on this order. Product cost including packaging is $22.00, and you spent $6.00 in ad credits supporting the listing.",
        'That leaves $60.00 − $3.60 − $9.00 − $4.20 − $3.00 − $22.00 − $6.00 = $12.20 of profit, a 20.3% net margin. Solid — but run the same product as an organic video with no creator (and the same $6.00 ad spend) and the identical order nets $21.20. The gap is the true price of live selling, and you only see it by modelling each fee line separately.',
      ],
      calculation:
        '$60.00 − $3.60 (6% platform fee) − $9.00 (15% creator commission) − $4.20 (shipping label) − $3.00 (5% returns provision) − $22.00 (product cost) − $6.00 (ad spend) = $12.20 profit, or 20.3% net margin.',
      takeaway:
        'The 6% never decides your margin; the creator rate, shipping label and returns provision do. Model all of them per order and price to the worst realistic channel, not the best.',
    },
    tableCaption: '2027 TikTok Shop fee breakdown on a $60.00 live-selling order',
    tableHead: ['Fee line', 'Rate / basis', 'Example on $60.00'],
    tableRows: [
      ['Platform commission', '6% of item price after discounts', '$3.60'],
      ['Creator / affiliate commission', '10–20% typical; 15% modelled', '$9.00'],
      ['Shipping programme label', 'Flat per-order cost', '$4.20'],
      ['Returns provision', '5% of revenue', '$3.00'],
      ['Supporting ad spend', 'Discretionary', '$6.00'],
    ],
    faqs: [
      {
        q: 'Does TikTok Shop really charge only 6%?',
        a: 'The platform commission is 6%, but real all-in costs are far higher once creator commissions (often 10–20%), seller-funded flash-sale discounts, shipping programme labels and returns are added. Model the 6% and every add-on separately to see your true per-order margin.',
      },
      {
        q: 'How much should I pay creators in 2027?',
        a: "Most categories run 10–20% for live and affiliate sellers. Open around 10–12% for evergreen affiliate deals and reserve 15–20% for campaigns where a creator's live push drives real volume, then check net margin per order before you commit.",
      },
      {
        q: 'Do returns really cost that much?',
        a: 'Impulse purchases made from short videos return at much higher rates than search-driven marketplaces. Each refund returns the full item price, you usually lose the original label cost, and opened or worn goods may be unsellable — a 5%-of-revenue provision is a sane starting buffer.',
      },
      {
        q: 'Is the 6% commission charged on the discounted price?',
        a: 'Yes — the 6% is calculated on the amount the buyer actually pays after seller-funded discounts and flash-sale markdowns. Cutting a $60.00 item to $45.00 drops your commission to $2.70, but your subsidy cost rises; model the whole order, not the fee line.',
      },
    ],
  },
  {
    path: '/upwork-fee-calculator',
    platformName: 'Upwork',
    fee: 10,
    title: 'Upwork Fee Calculator — What You Really Earn Per Job | iLoveMyProfit',
    description:
      'Free Upwork fee calculator. Upwork charges freelancers about 10% per contract — enter your project rate and costs to see what you actually take home.',
    h1: 'Upwork Fee Calculator (10% Freelancer Fee)',
    intro:
      "Upwork's freelancer service fee has been a flat 10% for years, and in 2027 it still is — deducted before payout, off the top of every fixed-price milestone and hourly invoice. The number itself is easy. The trap is everything around it: Connects you buy to bid, withdrawal and currency-conversion fees stacked on payout, and fixed-price contracts that quietly grow until your effective hourly rate collapses. Price contracts by dividing your target net by 0.9, then add bidding and cash-out costs on top. If you want $1,000 in the bank, you bill about $1,111 — not $1,000 — and that single habit fixes most fee surprises.",
    sections: [
      {
        h2: 'The flat 10%, and what sits around it',
        paragraphs: [
          'Every contract pays 10% off the top, before the money reaches your account. On a $1,200 fixed-price project that is $120.00; on $5,000 of hourly work across a month, $500. There is no sliding scale to chase and no tier to game, which makes planning simple: multiply any quote by 0.9 and that is your payout before peripheral costs. What is not simple is the layer beneath — Connects purchased to submit proposals, withdrawal fees that differ by method, and currency conversion costs if you bill in dollars but spend elsewhere.',
          'Treat those peripheral costs as real fees, not rounding errors. Connects typically run a few dollars per serious proposal once you bid selectively, withdrawal methods differ by several dollars, and conversion can take 1–2% of the payout. Individually small, together they shave another 1–3% off your effective rate — enough to matter on thin-margin contracts. Track them monthly against revenue so you know your true all-in cost of the platform, not just the headline 10%.',
        ],
      },
      {
        h2: 'Pricing fixed-price work without getting burned',
        paragraphs: [
          'Fixed-price contracts are where margins quietly die. The 10% fee is predictable, but scope is not: a two-week build becomes four, extra revisions arrive, and your effective hourly rate falls with every unpriced addition. Quote fixed-price work by estimating hours honestly, dividing the fee-inclusive amount across them, and setting a written change-order rate before kickoff. If $1,200 across 25 hours is your floor, anything beyond 25 hours is a new invoice, not a favour.',
          'Use milestones to control cash flow and risk. Split projects so no single milestone exceeds a week or two of work, price each milestone to include the 10% deduction, and remember the client sees your rate, not your net. Re-run the numbers whenever a contract changes shape: a scope addition that looks like $200 of extra revenue is often $180 after fees — and negative if it costs six unpriced hours at a rate better spent elsewhere. Declining politely is a pricing strategy too.',
        ],
      },
    ],
    workedExample: {
      title: 'Worked example: netting four figures from a $1,200 contract',
      paragraphs: [
        'Suppose you land a $1,200 fixed-price contract you expect to finish in 25 hours. The 10% service fee removes $120.00, so the payout is $1,080.00. Winning the bid cost 16 Connects at $0.15 — $2.40. Withdrawing to your bank runs $1.50, and converting dollars to your local currency takes 1.5% of $1,080.00, another $16.20.',
        'That leaves $1,080.00 − $2.40 − $1.50 − $16.20 = $1,059.90. Across 25 hours your effective rate is $42.40 per hour, versus the $48.00 headline rate the contract appears to pay. If the client later adds one small feature costing six hours and offers $150 extra, that nets $135.00 after the fee — $22.50 per hour — and is almost certainly a decline or a requote.',
      ],
      calculation:
        '$1,200.00 − $120.00 (10% service fee) = $1,080.00; − $2.40 (16 Connects) − $1.50 (withdrawal) − $16.20 (1.5% currency conversion) = $1,059.90; ÷ 25 hours = $42.40 effective hourly rate.',
      takeaway:
        'Bill by dividing your target net by 0.9, then subtract Connects, withdrawal and conversion costs before quoting. To net $1,000 you must bill about $1,111 — anything less fails before a single peripheral fee lands.',
    },
    tableCaption: '2027 Upwork fee breakdown on a $1,200 fixed-price contract',
    tableHead: ['Fee line', 'Rate / basis', 'Example on $1,200.00'],
    tableRows: [
      ['Freelancer service fee', 'Flat 10% of contract value, before payout', '$120.00'],
      ['Connects to bid', '16 × $0.15', '$2.40'],
      ['Withdrawal fee', 'Flat, method-dependent', '$1.50'],
      ['Currency conversion', '1.5% of payout', '$16.20'],
      ['Net after all fees', 'Across 25 hours of work', '$1,059.90'],
    ],
    faqs: [
      {
        q: 'How much do I need to bill to net $1,000?',
        a: 'Divide your target by 0.9. The flat 10% fee is deducted before payout, so $1,000 net requires about $1,111 billed. That buffer matters on fixed-price work, where quoting $1,000 straight leaves you $100 short the moment the invoice clears.',
      },
      {
        q: 'Do Connects add much to my costs?',
        a: 'Individually they are small — 16 Connects at $0.15 is $2.40 — but bidding on every job adds up across a month. Bid selectively on contracts you are likely to win, and treat proposal spending as a real acquisition cost when you calculate your effective hourly rate.',
      },
      {
        q: 'Does the 10% fee apply to hourly work too?',
        a: 'Yes. The flat 10% freelancer service fee applies to both hourly bills and fixed-price milestones, deducted before the money reaches your account. There are no tiers or volume discounts in 2027, so price every quote as amount ÷ 0.9 to hit your target net.',
      },
      {
        q: 'How can I protect my hourly rate on fixed-price contracts?',
        a: 'Estimate hours honestly, price each milestone to survive the 10% fee, and set a written change-order rate before kickoff. Re-check your effective rate whenever scope grows — a $200 addition costing six hours nets roughly $22.50 per hour after fees, which is usually a decline.',
      },
    ],
  },
  {
    path: '/fiverr-fee-calculator',
    platformName: 'Fiverr',
    fee: 20,
    title: 'Fiverr Fee Calculator — The 20% Commission Explained | iLoveMyProfit',
    description:
      'Free Fiverr fee calculator. Fiverr takes 20% of every order — enter your gig price and costs to see your real take-home earnings per delivery.',
    h1: 'Fiverr Fee Calculator (20% Commission)',
    intro:
      "Fiverr takes a flat 20% of every order, and in 2027 that still hasn't budged. Sell a $5 gig or a $5,000 package, hit Level 2 or Top Rated status — the platform keeps exactly one-fifth and pays you the rest. There's no volume discount, no tier that improves your rate, and nothing to negotiate. What you control is pricing: if you want $400 in hand, list the gig at $500, because dividing your target by 0.8 is where the math starts. Add premiums for extra revisions and rush delivery, remember withdrawal and currency conversion fees come out separately, and the calculator below handles the rest.",
    sections: [
      {
        h2: 'The 20% is flat, so price backwards from your target',
        paragraphs: [
          'Because the fee is a flat 20% of the order value, your net is always the listed price times 0.8 — no exceptions for order size, seller level, or years on the platform. A $500 order pays $400; a $1,000 order pays $800; the rate never improves. That means the practical move is pricing backwards: decide what the work is worth to you, divide by 0.8, and round to a clean price point. Want $240 net? List at $300. Want $800? List at $1,000.',
          'Buyers rarely compare gigs on exact figures, so rounding up to $295, $495, or $995 costs you little and recovers real money at scale. What you should avoid is absorbing the fee mentally — plenty of freelancers quote a rate as if it were a freelance direct client, then discover 20% vanished. Treat 0.8 as the multiplier on every gig price you write, including custom offers and gig extras.',
        ],
      },
      {
        h2: 'Premiums, withdrawals, and the costs after the 20%',
        paragraphs: [
          "The 20% isn't the whole story. Fiverr's withdrawal fees — a few dollars per payout depending on the method — and currency conversion charges come out of your side separately, which typically eats another 1–3% on smaller payouts. Batch your withdrawals instead of cashing out after every order, and pick the payout method with the lowest total cost for your country, not just the fastest one.",
          "Scope creep is the other silent margin killer. Since your rate can't improve with volume, protect it with premiums: include one or two revision rounds in the base price, then charge a defined fee for each additional round, and price rush delivery at 25–50% above standard. Every extra hour you give away is 20% cheaper to absorb than it would be on your own terms — that's the wrong direction.",
        ],
      },
    ],
    workedExample: {
      title: 'Worked example: a $500 brand identity order',
      paragraphs: [
        "You sell a brand identity package listed at $500 and want a $400 payout. Fiverr's flat 20% takes $100 immediately, leaving $400 in your cleared earnings. The buyer adds one extra revision round, which you've priced as a $60 gig extra — Fiverr keeps $12 of that too, so the revision nets you $48, not $60.",
        "At month's end you withdraw $448 by bank transfer, paying a $3 withdrawal fee, and your bank applies roughly 1.5% conversion on the amount, about $7. Your final in-hand total lands near $438 — an effective take of roughly 87.6% on the $500 the buyer paid, before taxes.",
      ],
      calculation:
        'Order $500 → Fiverr fee 20% = $100 → net $400. Extra revision $60 → fee $12 → net $48. Withdrawal fee $3. Conversion ≈ 1.5% of $448 ≈ $7. Final payout: $400 + $48 − $3 − $7 = $438.',
      takeaway:
        'Price every gig at target ÷ 0.8, charge separately for extra revisions, and budget roughly 2% more for withdrawal and conversion — so a "$500 order" is really a ~$438 order.',
    },
    tableCaption: '2027 Fiverr fee breakdown: what a flat 20% means at different order sizes',
    tableHead: ['Order value', 'Fiverr fee (20%)', 'You keep', 'Note'],
    tableRows: [
      ['$100', '$20', '$80', 'Small gigs lose the most proportionally after withdrawal fees'],
      ['$250', '$50', '$200', 'Custom offers follow the same flat rate'],
      ['$500', '$100', '$400', 'Typical mid-tier package price'],
      ['$1,000', '$200', '$800', 'No volume discount — the rate stays at 20%'],
      ['Withdrawal', '$1–$3 per payout', '—', 'Plus ~1–2% currency conversion, depending on method'],
    ],
    faqs: [
      {
        q: "Does Fiverr's fee go down if I sell more or reach a higher seller level?",
        a: "No. The 20% commission is flat on every order regardless of size, seller level, or tenure. Some platforms tier their rates; Fiverr doesn't. The only lever you truly control is your listed price, so always divide your target payout by 0.8 rather than hoping volume improves your rate.",
      },
      {
        q: 'How do I set a price to net a specific amount?',
        a: 'Divide your target by 0.8. To net $400, list at $500. To net $960, list at $1,200. Then round to a clean price point like $495 or $1,195 — buyers rarely compare exact figures, and rounding up recovers real money across dozens of orders.',
      },
      {
        q: 'Are withdrawal and currency conversion fees included in the 20%?',
        a: 'No. The 20% comes off each order first. Withdrawal fees (typically $1–$3 depending on method) and currency conversion charges apply when you move money out, usually costing another 1–3%. Batch withdrawals monthly and compare payout methods to keep that overhead minimal.',
      },
      {
        q: 'Should I charge extra for revisions and rush delivery?',
        a: "Yes. Include one or two revision rounds in the base price, then charge a defined fee per additional round — remember Fiverr takes 20% of that too. Price rush delivery at a 25–50% premium. Free unlimited revisions are the fastest way to erode a margin that's already down 20%.",
      },
    ],
  },
  {
    path: '/daraz-profit-calculator',
    platformName: 'Daraz',
    fee: 12,
    title: 'Daraz Profit Calculator — Commission & COD Fees | iLoveMyProfit',
    description:
      'Free Daraz profit calculator. Daraz commission runs about 12% per sale plus COD handling — enter your price and costs to see your real net profit per order.',
    h1: 'Daraz Profit Calculator (12% Commission)',
    intro:
      "Daraz is South Asia's largest marketplace, and its fee structure punishes sellers who only read the headline commission. Yes, the commission sits around 12% and varies by category — but that's rarely where your margin dies. Heavy cash-on-delivery share means COD handling fees, settlement cycles that stretch for weeks, and return-to-seller rates well above prepaid channels. Add the deep discounts 11.11 and 12.12 campaigns demand, plus payment processing, and your effective cost per order can approach 20% — closer to double the commission you budgeted. The calculator below, and the worked example in rupees, shows where every rupee actually goes.",
    sections: [
      {
        h2: 'The commission is 12% — the effective cost is closer to 20%',
        paragraphs: [
          "Start with the commission: roughly 12% of the order value, shifting a few points either way depending on your category. Payment processing sits on top, and if the order is cash on delivery — still the majority of Daraz orders in Pakistan and Bangladesh — you're also carrying a COD handling fee per order. None of these lines is huge alone. Stacked, they routinely push a '12% platform' into 15–17% territory before you've spent a rupee on product or shipping.",
          "Campaigns widen the gap further. 11.11 and 12.12 expect meaningful extra discounts on top of your everyday price, and those discounts come out of your settlement, not Daraz's pocket. A seller who prices for a normal month and joins a mega campaign without reworking the numbers often discovers the order shipped at a loss. Model campaign pricing in advance: commission, processing, COD fee, and the discount, all together.",
        ],
      },
      {
        h2: 'COD, returns, and why your working capital needs its own plan',
        paragraphs: [
          "Cash on delivery changes the economics beyond fees. Settlement on COD orders takes longer than prepaid, which ties up your cash exactly when bestsellers need restocking. Return-to-seller rates run meaningfully higher than prepaid because buyers can refuse at the door, and every refused parcel hands you return logistics costs on stock that's now back in your warehouse unsold. Track your RTS rate by SKU monthly — a product returning 15% of the time needs a very different price than one returning 3%.",
          "The cleanest fix is separation: run prepaid and COD as distinct lines in your books with their own fees, settlement timelines, and return rates, and let the numbers decide which products earn COD listing at all. Use Daraz's own campaigns to shift buyers toward prepaid where you can — wallet discounts and prepaid-only bundles cost less than the COD fees and returns they replace.",
        ],
      },
    ],
    workedExample: {
      title: 'Worked example: a Rs 15,000 order during 11.11',
      paragraphs: [
        'Your kitchen appliance normally lists at Rs 15,000. For 11.11, Daraz requires an extra 5% campaign discount, which reduces your settlement value to Rs 14,250 on an order the customer still perceives as Rs 15,000 of value. The commission applies to the discounted settlement amount, not the sticker price.',
        'On the Rs 14,250 settlement: 12% commission takes Rs 1,710 and 2% payment processing takes Rs 285. The order ships cash on delivery, adding a Rs 150 COD handling fee. Total platform-side cost is Rs 2,145 — 14.3% of the Rs 15,000 campaign price, before your product cost of Rs 9,000 and shipping, which leaves roughly Rs 2,600 of gross margin on a best-case, non-returned order.',
      ],
      calculation:
        'List price Rs 15,000 → 11.11 discount 5% = Rs 750 → settlement Rs 14,250. Commission 12% × 14,250 = Rs 1,710. Payment processing 2% × 14,250 = Rs 285. COD handling = Rs 150. Total fees: Rs 1,710 + Rs 285 + Rs 150 = Rs 2,145 (14.3% of Rs 15,000). Margin: 14,250 − 2,145 − 9,000 = Rs 3,105 before shipping and returns.',
      takeaway:
        'On COD orders with a campaign discount, your real platform cost (fees plus the markdown) reaches Rs 2,895 — over 19% of the list price — so price campaigns from the settlement figure, never the sticker price, and keep a returns buffer.',
    },
    tableCaption: '2027 Daraz fee breakdown: what a Rs 15,000 COD order really costs you',
    tableHead: ['Fee line', 'Rate / basis', 'On a Rs 15,000 order', 'Note'],
    tableRows: [
      ['Commission', '~12% of settlement (varies by category)', 'Rs 1,710', 'Applied to the discounted campaign settlement of Rs 14,250'],
      ['Payment processing', '~2% of settlement', 'Rs 285', 'Charged on top of commission'],
      ['COD handling fee', 'Flat per COD order', 'Rs 150', 'Applies only to cash-on-delivery parcels'],
      ['11.11 campaign discount', '~5% off list price', 'Rs 750', "Comes out of your settlement, not Daraz's margin"],
      ['Total platform-side cost', 'Fees + discount', 'Rs 2,895', '~19% effective — before returns and shipping'],
    ],
    faqs: [
      {
        q: "Is Daraz's commission exactly 12% on every product?",
        a: 'No — 12% is a typical midpoint, but the actual rate varies by category, and Daraz adjusts commission tables periodically. Check the current commission schedule for your specific category before pricing, and remember commission applies to the settlement value after any campaign discount, not your original list price.',
      },
      {
        q: 'Why is cash on delivery more expensive than prepaid for me as a seller?',
        a: "Three reasons: a COD handling fee per order, settlement cycles that take longer and tie up working capital, and return-to-seller rates significantly higher than prepaid because buyers can refuse at the door. Run COD and prepaid as separate P&L lines and you'll usually find COD orders need higher prices to earn the same margin.",
      },
      {
        q: 'How much should I budget for 11.11 and 12.12 campaigns?',
        a: 'Budget the required discount plus your full fee stack — often 17–20% of list price combined. Mega campaigns demand deeper markdowns than everyday promotions, and they stack on normal commission and processing. Model the settlement amount first; if margin after product cost and shipping turns negative, choose a smaller campaign or adjust the range you enroll.',
      },
      {
        q: "What's a realistic all-in cost per order on Daraz?",
        a: 'Plan for 15% on straightforward prepaid orders and 19–20% on COD orders during campaign periods, once commission, processing, COD fees, and discounts are combined. Add a returns buffer based on your own RTS rate — anything from 3% to 15% of orders depending on category and how well your listings set expectations.',
      },
    ],
  },
];

export const SEMANTIC_ROUTES: SemanticPageRoute[] = [
  {
    path: '/etsy-offsite-ads-profit-calculator',
    kind: 'profit',
    presetPlatform: 'Etsy Offsite Ads',
    presetFee: 21.5,
    title: 'Etsy Offsite Ads Profit Calculator (2027 Fee & Margin Tool) | iLoveMyProfit',
    description:
      'Free Etsy Offsite Ads profit calculator for 2027. Etsy takes 6.5% transaction plus 15% Offsite Ads — see your true margin per sale and price your handmade or print-on-demand products profitably.',
    h1: 'Etsy Offsite Ads Profit Calculator (2027 Fee & Margin Tool)',
    intro:
      'An Etsy sale can look healthy until the fees are stacked against the item in front of you. Every order carries the 6.5% transaction fee, payment processing and usually a listing fee. If Etsy brought the buyer through an Offsite Ad, add another 15%. This guide and calculator use the expensive version of that sale so you can price for the order that puts the most pressure on your margin.',
    sections: [
      {
        h2: 'The fee stack behind an Offsite Ads order',
        paragraphs: [
          'The 6.5% transaction fee is charged on the sale price, while Etsy Payments adds a country-specific percentage and fixed processing charge. The $0.20 listing fee is small on one order but worth including when you are comparing low-priced products. Offsite Ads is the big swing: a qualifying sale adds 15% of the order value before materials, postage or your own labour are paid.',
          'That 15% is not optional for shops that cross Etsy\'s annual sales threshold. Smaller shops may be able to opt out, but should still model it before scaling because a product promoted by Etsy can suddenly have a different margin from the same product sold through search. Keep organic and ad-attributed sales separate in your spreadsheet instead of hiding both inside one optimistic average.',
        ],
      },
      {
        h2: 'Price from the expensive sale, not the average sale',
        paragraphs: [
          'Start with the price you need after materials, postage and labour, then work backwards. If the product only works without Offsite Ads, it is not ready for a promotion-heavy channel. Bundles help because one fixed processing charge is spread across a larger order, while a premium price gives the 15% ad fee somewhere to land without taking your whole profit.',
          'For handmade and print-on-demand products, write down the time spent making, packing and handling customer messages. Etsy does not charge a separate labour fee, but your business still pays it. A margin that looks fine before your time is counted can be a very expensive hobby after it is counted.',
        ],
      },
    ],
    workedExample: {
      title: 'A $35 handmade item with and without Offsite Ads',
      paragraphs: [
        'Imagine a $35 handmade item with $11 in materials and $4 shipping. For a simple comparison, allow $0.20 for the listing, about $2.28 for Etsy\'s 6.5% transaction fee, and $1.30 for payment processing (3% plus a $0.25 fixed charge).',
        'Without Offsite Ads, the order leaves about $16.22 before your labour. If the buyer came through an Offsite Ad, another $5.25 is deducted and the same order leaves about $10.97. The ad-attributed sale is profitable, but it is $5.25 less profitable than the organic sale.',
      ],
      calculation: '$35 − $11 − $4 − $0.20 − $2.28 − $1.30 = $16.22 without Offsite Ads; subtract another $5.25 for the 15% ad fee to get about $10.97.',
      takeaway: 'If your shop must absorb Offsite Ads, this is the margin floor to use when setting the price. The difference is not a rounding error; it is the cost of the customer acquisition Etsy supplied.',
    },
    tableCaption: '2027 Etsy fee comparison: Standard listing vs Offsite Ads order',
    tableHead: ['Fee line', 'Standard Etsy order', 'Offsite Ads order'],
    tableRows: [
      ['Transaction fee', '6.5%', '6.5%'],
      ['Offsite Ads fee', '0%', '15%'],
      ['Listing fee', '$0.20 per listing', '$0.20 per listing'],
      ['Payment processing', '~3% + fixed fee', '~3% + fixed fee'],
      ['Percentage fees before fixed charges', '~9.5%', '~24.5%'],
    ],
    faqs: [
      {
        q: 'Why is the combined Etsy Offsite Ads fee 21.5%?',
        a: 'Etsy charges its standard 6.5% transaction fee on every sale, and adds a 15% Offsite Ads fee when the buyer clicked an Etsy-placed external ad. Together they take 21.5% of the sale before other costs.',
      },
      {
        q: 'Can I opt out of Offsite Ads in 2027?',
        a: 'Shops under $10,000 in annual sales can turn Offsite Ads off. Above that threshold participation is mandatory, so large shops should treat the extra 15% as a permanent cost line.',
      },
      {
        q: 'How should I price a product that sells through Offsite Ads?',
        a: 'Price so the product is still profitable at the 21.5% combined rate, then treat organic sales at ~10% as bonus margin. Use this calculator with 21.5% as your fee to find that floor.',
      },
    ],
  },
  {
    path: '/upwork-hourly-rate-calculator',
    kind: 'upwork-hourly',
    title: 'Upwork Hourly Rate & Net Take-Home Pay Calculator (2027) | iLoveMyProfit',
    description:
      'Free Upwork hourly rate calculator for 2027. Upwork takes a 10% freelancer fee — enter your rate and costs to see your real take-home pay per hour and reverse-price any target net income.',
    h1: 'Upwork Hourly Rate & Net Take-Home Pay Calculator (2027)',
    intro:
      'The hourly rate a client sees on Upwork is not the rate you take home. Upwork removes 10% from the contract, and Connects, currency conversion and withdrawals can take another slice. A reliable quote starts with the amount you want in your pocket, then works backwards so the platform fee is a cost you planned for rather than a surprise on payout day.',
    sections: [
      {
        h2: 'Reverse-price your rate from the take-home you need',
        paragraphs: [
          'For the 10% service fee alone, divide your target net rate by 0.90. Want to keep $45 per hour? $45 ÷ 0.90 = $50 per hour on the proposal. That is the minimum quote before you account for proposal costs, unpaid admin, conversion spreads or a withdrawal charge.',
          'If those extras average $2 per working hour, add them to the net target before dividing: ($45 + $2) ÷ 0.90 = $52.22. This is not overcharging; it is the difference between a rate that looks competitive and a rate that actually pays your bills.',
        ],
      },
      {
        h2: 'Make the rate survive real project work',
        paragraphs: [
          'Hourly contracts make the calculation visible, but fixed-price work can hide it. A project quoted at 20 hours becomes a $25 hourly job if it takes 40 hours. Set a revision limit, define what counts as a change, and price meetings and project management into the hours you expect to spend.',
          'Review your effective rate monthly. Spread Connects, software, tax set-asides and withdrawal costs over paid hours, not calendar hours. If the result is below your floor, increase the quote or reduce the work that is included rather than hoping volume will repair the gap.',
        ],
      },
    ],
    workedExample: {
      title: 'Quoting for a $45 per hour net take-home rate',
      paragraphs: [
        'You want to keep $45 for every hour of client work after Upwork\'s 10% service fee. The first calculation is $45 ÷ 0.90, so your proposal rate needs to be $50 per hour. Upwork keeps $5 and you receive $45.',
        'Now assume Connects, conversion and withdrawal costs average $2 for each paid hour. Your real target is $47 before the platform fee: $47 ÷ 0.90 = $52.22. At that quote, the 10% fee leaves $47, and the extra $2 brings your practical take-home back to $45.',
      ],
      calculation: '$45 ÷ 0.90 = $50/hr before extra costs; ($45 + $2) ÷ 0.90 = $52.22/hr when the extra costs average $2/hr.',
      takeaway: 'Use $50 as the clean platform-only floor and the higher figure when your account history shows recurring costs. Your public rate should be based on the second number if $45 is a genuine minimum.',
    },
    tableCaption: '2027 Upwork reverse-pricing table: gross rate needed for target net pay',
    tableHead: ['Target net per hour', 'Gross after 10% fee', 'With $2/hr extra costs', 'Practical quote'],
    tableRows: [
      ['$35', '$38.89', '$41.11', '$41.11/hr'],
      ['$45', '$50.00', '$52.22', '$52.22/hr'],
      ['$60', '$66.67', '$68.89', '$68.89/hr'],
      ['$80', '$88.89', '$91.11', '$91.11/hr'],
    ],
    faqs: [
      {
        q: 'What is Upwork\'s freelancer fee in 2027?',
        a: 'A flat 10% on everything you bill a client, deducted before payout. Connects, conversion and withdrawal fees are separate and should be added as extra costs.',
      },
      {
        q: 'How do I calculate my net hourly rate on Upwork?',
        a: 'Take your billed rate, subtract 10%, then subtract your weekly Connects and withdrawal costs divided by hours worked. This calculator does it instantly with 10% pre-loaded.',
      },
      {
        q: 'What rate should I charge to earn a specific amount?',
        a: 'Divide your target by 0.9 for the Upwork fee, then add your other costs. The reverse-pricing table above shows common weekly targets and the rates that actually deliver them.',
      },
    ],
  },
  {
    path: '/amazon-fba-roi-calculator',
    kind: 'profit',
    presetPlatform: 'Amazon FBA All-In',
    presetFee: 30,
    title: 'Amazon FBA ROI & Net Profit Margin Calculator (2027) | iLoveMyProfit',
    description:
      'Free Amazon FBA ROI calculator for 2027. With referral, fulfilment and PPC costs combined near 30% of sales, see your real per-unit ROI and net margin before you reorder inventory.',
    h1: 'Amazon FBA ROI & Net Profit Margin Calculator (2027)',
    intro:
      'Amazon\'s 15% referral fee is the line everyone remembers and the line that makes many FBA products look better than they are. Fulfilment is charged per unit, storage changes with season and inventory age, and PPC is often the price of staying visible. This calculator uses an all-in starting point so you can judge a reorder on the cash left per unit, not on the referral percentage alone.',
    sections: [
      {
        h2: 'Why the 15% referral fee is only the starting line',
        paragraphs: [
          'Amazon usually calculates the referral fee as a percentage of the sale price, with the exact rate depending on category. FBA fulfilment then takes a fixed amount based on the item\'s size and weight. Storage, returns and removal orders may not appear on every unit\'s settlement statement, but they still belong in your product-level reserve.',
          'PPC adds a second percentage to ad-attributed sales. ACOS is ad spend divided by ad revenue: a 20% ACOS means $20 of every $100 in ad sales went to advertising. Put the PPC cost beside the referral and fulfilment costs when you decide whether a product deserves another purchase order.',
        ],
      },
      {
        h2: 'Use ROI as a reorder gate, not a vanity metric',
        paragraphs: [
          'Revenue and margin tell you how the listing performed; ROI tells you what your inventory cash produced. Divide per-unit profit by landed cost to see whether the capital tied up in stock is earning enough to justify the next order. A product with a strong margin but slow sell-through can still leave cash trapped on a shelf.',
          'Run the number again after a price change, a PPC bid change or an Amazon fee update. If the product only clears your target when ads are paused, it may be a good organic item but a poor scale item.',
        ],
      },
    ],
    workedExample: {
      title: 'A $29.99 product with $7.50 landed COGS and $4.00 ad spend',
      paragraphs: [
        'Suppose one unit sells for $29.99. Landed COGS is $7.50 and PPC costs $4.00 per unit. Assume the item is small enough for a $5.25 FBA fulfilment charge and set aside no extra storage reserve for this simple example.',
        'The 15% referral fee is about $4.50. After all four lines, the unit leaves about $8.74. That is a 29.1% margin on the sale and roughly 116.6% ROI on the $7.50 landed cost, before storage, returns and tax.',
      ],
      calculation: '$29.99 − $7.50 landed COGS − $4.00 PPC − $4.50 referral − $5.25 FBA fulfilment = about $8.74 profit per unit.',
      takeaway: 'The referral fee alone would have left the product looking far stronger. Keep a reserve for storage and returns before approving a reorder, and compare the final ROI with the return you need from tied-up inventory.',
    },
    tableCaption: '2027 Amazon FBA fee & PPC cost stack on a typical sale',
    tableHead: ['Cost line', 'Typical basis', 'Example on $29.99'],
    tableRows: [
      ['Referral fee', 'About 15% of sale', '$4.50'],
      ['FBA fulfilment', 'Size and weight based', '$5.25 assumed'],
      ['PPC (ACOS)', 'Ad spend per ad sale', '$4.00'],
      ['Landed COGS', 'Supplier, freight and prep', '$7.50'],
      ['Profit before storage and returns', 'Sale minus listed costs', '$8.74'],
    ],
    faqs: [
      {
        q: 'Why use 30% instead of Amazon\'s 15% referral fee?',
        a: 'Because referral is only one line. Fulfilment, storage and PPC advertising together commonly bring the all-in cost of an FBA sale to roughly 30% of revenue, and ROI must be judged on that full stack.',
      },
      {
        q: 'What is a good ROI for Amazon FBA in 2027?',
        a: 'Most sellers treat 25–30% ROI on landed cost as the minimum for a healthy product. Below 20%, storage surcharges and ad costs can quickly turn the product unprofitable.',
      },
      {
        q: 'How does ACOS affect my FBA profit margin?',
        a: 'ACOS is ad spend divided by ad-driven revenue. At 25% ACOS, a quarter of your ad-sale revenue goes to Amazon\'s ad platform — fold it into the fee field to see the true margin per unit.',
      },
    ],
  },
  {
    path: '/ecommerce-break-even-roas-calculator',
    kind: 'breakeven',
    presetFixed: '80000',
    presetPrice: '1800',
    presetCost: '1000',
    title: 'E-Commerce Break-Even ROAS & Monthly Order Goal Calculator (2027) | iLoveMyProfit',
    description:
      'Free break-even ROAS calculator for Shopify and DTC stores in 2027. Enter fixed costs, order value and cost per order to see the orders per day you need — and the ROAS floor your ads must beat.',
    h1: 'E-Commerce Break-Even ROAS & Monthly Order Goal Calculator (2027)',
    intro:
      'A Shopify or DTC store breaks even when the contribution from each order has paid for the month\'s fixed overhead. That is different from revenue break-even: a $60 order can still lose money if product, shipping, payment processing and advertising consume most of it. Use this page to connect your contribution margin, monthly order target and break-even ROAS in one view.',
    sections: [
      {
        h2: 'Contribution margin is the number that pays the bills',
        paragraphs: [
          'Contribution margin per order is selling price minus the costs that rise with each order. Include COGS, packing, shipping, payment processing and any per-order advertising cost you want the campaign to carry. The remaining dollars are what pay rent, software, salaries and other fixed overhead.',
          'Break-even orders are monthly fixed costs divided by contribution margin. That is the useful daily target: it tells the team how many completed orders are needed before the store is funding profit rather than just moving money through the checkout.',
        ],
      },
      {
        h2: 'Set a ROAS floor before you scale ads',
        paragraphs: [
          'When contribution before advertising is $38 on a $60 order, break-even ROAS is $60 ÷ $38 = 1.58. A campaign returning 1.58 is not automatically a winner; it is only covering the variable cost of the order. Your actual target should sit above that floor to leave room for refunds, discounts and fixed costs.',
          'Recalculate after shipping rates, COGS or average order value changes. The ROAS number is not a permanent benchmark for the store; it moves whenever the contribution margin moves.',
        ],
      },
    ],
    workedExample: {
      title: 'A $60 average order with $22 variable cost and $1,500 monthly overhead',
      paragraphs: [
        'Assume the average order value is $60 and COGS plus shipping is $22. The contribution margin is $38 before advertising. With $1,500 in monthly fixed costs, the store needs 1,500 ÷ 38 = 39.47, so the practical target is 40 orders per month.',
        'Forty orders is about 1.33 orders per day. The contribution-based break-even ROAS is $60 ÷ $38 = 1.58, before payment fees or ad spend are added. If payment processing or an agency fee is not already inside the $22, add it before trusting the result.',
      ],
      calculation: '$60 − $22 = $38 contribution per order; $1,500 ÷ $38 = 39.47, rounded up to 40 orders per month; $60 ÷ $38 = 1.58 break-even ROAS.',
      takeaway: 'The store does not need a vague revenue goal; it needs roughly 40 profitable orders to cover the month. Every cost left outside the $22 raises the order target and the ROAS floor.',
    },
    tableCaption: '2027 break-even order volume and ROAS reference for DTC stores',
    tableHead: ['Avg order value', 'Variable cost', 'Contribution/order', 'Break-even ROAS'],
    tableRows: [
      ['$40', '$18', '$22', '1.82'],
      ['$60', '$22', '$38', '1.58'],
      ['$80', '$35', '$45', '1.78'],
      ['$100', '$55', '$45', '2.22'],
    ],
    faqs: [
      {
        q: 'What is break-even ROAS?',
        a: 'It is the return on ad spend at which a campaign neither makes nor loses money: selling price divided by gross profit per order. Ads below it drain profit; ads above it build it.',
      },
      {
        q: 'How do I calculate the orders I need per month?',
        a: 'Divide monthly fixed costs by profit per order. The calculator above does this live — enter your overhead, order value and per-order cost to see the monthly and daily targets.',
      },
      {
        q: 'Does break-even ROAS include platform fees?',
        a: 'It should. Payment processing and platform fees are part of cost per order, so include them before dividing — otherwise your break-even ROAS will look better than it really is.',
      },
    ],
  },
  {
    path: '/stripe-paypal-fee-calculator',
    kind: 'stripe-paypal',
    title: 'Stripe & PayPal Fee Calculator (2027) — Forward & Reverse Fee Tool | iLoveMyProfit',
    description:
      'Calculate exact Stripe and PayPal transaction fees, international cross-border cuts, and reverse billing amounts so you receive your full target payout.',
    h1: 'Stripe & PayPal Fee Calculator (2027) — Forward & Reverse Fee Tool',
    intro:
      'Stripe and PayPal both publish a headline rate, but the amount that actually leaves each transaction depends on the fixed fee, whether the payment is domestic or international, and how small your typical order is. This calculator handles both directions: find the net you keep from a charge you have already quoted, or work backwards from the payout you want and see the exact amount to bill the client.',
    sections: [
      {
        h2: 'Forward vs reverse: why the direction of the math matters',
        paragraphs: [
          'Forward mode answers the question most people ask after the money has already moved: a client pays $1,000 through PayPal domestic, the fee is 2.99% plus $0.49, and $966.61 arrives in your account. That is useful for reconciliation, but it is after the fact. Reverse mode flips the question: you decide you need exactly $1,000 in hand, and the calculator tells you to bill $1,030.79 so that fees land on the client side rather than yours.',
          'The reverse calculation matters because absorbing fees silently is one of the most common ways small businesses leak margin. A service quoted at $950 net of fees costs you $30 you never budgeted for. Use reverse mode whenever you are writing a new quote or invoice, and forward mode when you are checking a payout against a statement. Both use the same editable fee inputs, so you can model custom structures — nonprofits, micropayments, or a negotiated enterprise rate — by typing any percentage and fixed fee.',
        ],
      },
      {
        h2: 'Domestic vs international: the cross-border premium',
        paragraphs: [
          'The gap between domestic and international pricing is large on both platforms. Stripe domestic card processing runs about 2.9% plus $0.30, while international cards add roughly 1.5 percentage points plus a possible currency-conversion charge, taking it to around 4.4% plus $0.30. PayPal domestic sits at about 2.99% plus $0.49, with international transactions near 4.49% plus $0.49. On a $500 invoice the difference between the domestic and international rate is over $8 — real money if half your clients are overseas.',
          'International work also exposes you to [currency conversion spreads] that neither calculator here models directly, so if you regularly bill across borders, compare the payout you would get through [Payoneer or Wise] before accepting a client\'s currency. For recurring work where invoices slip, pair your fee math with a [payment reminder workflow] so late payments never compound the fee problem.',
        ],
      },
    ],
    workedExample: {
      title: 'A $1,000 international invoice through Stripe',
      paragraphs: [
        'You quote an overseas client $1,000 and they pay by an international card. Stripe international runs about 4.4% plus $0.30. The percentage takes $44.00, the fixed fee adds $0.30, and total fees are $44.30 — leaving you $955.70, an effective rate of 4.43%.',
        'Now run it in reverse: you decide $1,000 is the number you need in hand. Because the percentage applies to the total charge, the calculator divides your target plus the fixed fee by 0.956 and tells you to bill $1,046.76 — Stripe takes about $46.76 and you net $1,000. That $46.76 difference between quoting $1,000 and quoting $1,046.76 is your fee recovery — multiply it by your invoices per year and it becomes a meaningful line in your revenue.',
      ],
      calculation:
        'Forward: $1,000 × 4.4% = $44.00 + $0.30 = $44.30 fee → net $955.70 (4.43% effective). Reverse: ($1,000 + $0.30) ÷ (1 − 0.044) = $1,046.76 to charge → net $1,000.',
      takeaway:
        'On international invoices the fixed fee is trivial but the percentage is not. Use reverse mode when you quote so the client\'s payment choice — domestic or international card — never decides your margin for you.',
    },
    tableCaption: '2027 Stripe and PayPal fee comparison on a $1,000 transaction',
    tableHead: ['Processor', 'Rate / basis', 'On a $1,000 transaction'],
    tableRows: [
      ['Stripe Domestic', '2.9% + $0.30', '$29.30 fee → $970.70 net'],
      ['Stripe International', '4.4% + $0.30', '$44.30 fee → $955.70 net'],
      ['PayPal Domestic', '2.99% + $0.49', '$30.39 fee → $969.61 net'],
      ['PayPal International', '4.49% + $0.49', '$45.39 fee → $954.61 net'],
      ['Reverse example (Stripe Intl)', 'Target net $1,000', 'Charge $1,046.76'],
    ],
    faqs: [
      {
        q: 'How do I calculate the exact Stripe or PayPal fee on a payment?',
        a: 'Multiply the transaction amount by the percentage rate, then add the fixed per-transaction fee. Stripe domestic is 2.9% plus $0.30, Stripe international about 4.4% plus $0.30, PayPal domestic 2.99% plus $0.49, and PayPal international about 4.49% plus $0.49. The calculator above applies these presets automatically and lets you edit both numbers for custom rates.',
      },
      {
        q: 'What does "reverse fee calculation" mean?',
        a: 'Reverse mode starts from the net amount you want to receive and works backwards to the amount you must charge. Because the fee percentage applies to the total charge, not your net, the formula is (net + fixed fee) ÷ (1 − rate). It is the correct way to quote fees back to clients instead of absorbing them.',
      },
      {
        q: 'Why is the international rate so much higher than domestic?',
        a: 'International cards carry higher interchange costs and often a cross-border surcharge, which Stripe and PayPal pass through at roughly 1.5 percentage points above their domestic rates. Currency conversion, if the payer\'s currency differs from yours, is charged separately on top.',
      },
      {
        q: 'Can I pass Stripe or PayPal fees to clients legally?',
        a: 'In many jurisdictions yes, but rules differ — some US states and some countries restrict surcharging card payments. A common compliant alternative is quoting a single price that already builds in processing costs, which is exactly what reverse mode calculates.',
      },
      {
        q: 'Do these calculators include currency conversion costs?',
        a: 'No. The rates here model the transaction fee only. If a payment is settled in a different currency than your account, Stripe and PayPal each add a conversion spread — typically 1–2% — so check your statement and add that percentage into the editable fee field for a true picture.',
      },
    ],
  },
  {
    path: '/payoneer-wise-fee-calculator',
    kind: 'payoneer-wise',
    title: 'Payoneer & Wise Fee Calculator for Freelancers (2027) — Compare Payouts | iLoveMyProfit',
    description:
      'Compare how much you actually receive in PKR, INR, PHP, or EUR when withdrawing freelance earnings via Payoneer vs. Wise.',
    h1: 'Payoneer & Wise Fee Calculator for Freelancers (2027) — Compare Payouts',
    intro:
      'For a freelancer billing in dollars and spending in rupees, the withdrawal method is not a detail — it is a line item. Payoneer and Wise both move money from a client or platform to your local bank, but they charge in different places: Payoneer takes an FX markup on the exchange, Wise charges a transparent transfer fee close to the mid-market rate. On a $1,000 withdrawal the gap can buy a week of groceries. This calculator puts both payouts side by side so you choose with numbers.',
    sections: [
      {
        h2: 'How Payoneer and Wise charge differently',
        paragraphs: [
          'Payoneer\'s cost is mostly inside the exchange rate: a markup of roughly 2.5% on top of the mid-market rate when you withdraw to a local bank in a different currency. Wise charges a visible transfer fee — commonly under 1% for major corridors — and converts at or very near the mid-market rate. That structural difference means the gap between them grows with the size of your withdrawal, because Payoneer\'s percentage eats proportionally while Wise\'s fee stays flat.',
          'The right comparison depends on your corridor. For USD to PKR, the mid-market rate in this calculator defaults to 278, and a 2.5% markup costs 695 rupees per $1,000 withdrawn; Wise at 0.8% costs about 2,224 rupees less overall. But rates move — edit the mid-market rate to match a live quote before you decide, and edit both fee fields if your accounts have negotiated different pricing.',
        ],
      },
      {
        h2: 'Timing, batching, and the costs after conversion',
        paragraphs: [
          'Beyond the headline rates, both services can carry fixed withdrawal charges depending on country and receiving method, and your own bank may take a slice on incoming international transfers. Batch withdrawals monthly instead of per-project to amortize fixed costs, and check whether Wise or Payoneer offers a local receiving account in your main client\'s country — receiving locally in USD or EUR before converting is often cheaper than a direct SWIFT-style transfer.',
          'Freelancers paid through platforms should also model the platform\'s own fees first. Upwork and Fiverr take their cut before the money ever reaches Payoneer or Wise, so total take-home is the product of every layer. Once you know your true net per contract, you can price with the same reverse logic used for [Stripe and PayPal fees] and protect your target income. For the platform layer itself, see the [Upwork fee breakdown] and the [Fiverr 20% commission guide], and if clients pay you directly on invoices, keep a [late-fee reminder workflow] ready.',
        ],
      },
    ],
    workedExample: {
      title: 'Withdrawing $1,000 USD to PKR',
      paragraphs: [
        'You withdraw $1,000 earned on freelance projects, converting to Pakistani rupees at a mid-market rate of 278. The full mid-market value is Rs 278,000. Payoneer applies its roughly 2.5% FX markup on conversion, taking about Rs 6,950, so about Rs 271,050 lands in your bank. Wise, with a 0.8% transfer fee at the mid-market rate, deducts about $8 before conversion, delivering roughly Rs 275,776.',
        'The difference is about Rs 4,726 on this single withdrawal. A freelancer withdrawing $1,000 twice a month gives up roughly Rs 113,000 a year by choosing the more expensive rail — enough to fund software subscriptions, a co-working desk, or a tax set-aside.',
      ],
      calculation:
        'Mid-market: $1,000 × 278 = Rs 278,000. Payoneer: Rs 278,000 × (1 − 2.5%) ≈ Rs 271,050. Wise: $1,000 × (1 − 0.8%) × 278 ≈ Rs 275,776. Saved with Wise ≈ Rs 4,726 per $1,000 withdrawal.',
      takeaway:
        'The percentage-based markup is the number to attack. Check the live mid-market rate before each withdrawal, batch transfers to cut fixed costs, and re-run this comparison whenever your corridor or amounts change.',
    },
    tableCaption: '2027 Payoneer vs Wise payout on a $1,000 USD withdrawal to PKR',
    tableHead: ['Cost line', 'Payoneer', 'Wise'],
    tableRows: [
      ['Transfer fee', 'Varies by corridor', '0.8% of amount'],
      ['FX margin', '2.5% above mid-market', '≈ 0% (mid-market rate)'],
      ['Fee on $1,000 → PKR', '≈ Rs 6,950', '≈ Rs 2,224'],
      ['Net local payout', '≈ Rs 271,050', '≈ Rs 275,776'],
      ['Saved with Wise', '—', '≈ Rs 4,726'],
    ],
    faqs: [
      {
        q: 'Which is cheaper for freelance withdrawals, Payoneer or Wise?',
        a: 'For most corridors Wise delivers more of the mid-market rate because its fees are transparent and low, while Payoneer\'s FX markup typically runs around 2.5%. Run your exact amount, currency pair and the live mid-market rate through the calculator before deciding — large withdrawals amplify the percentage gap.',
      },
      {
        q: 'What is the mid-market exchange rate?',
        a: 'It is the midpoint between what buyers and sellers are quoting on global currency markets — the "real" rate you see on financial sites. It is the fair benchmark to compare against: both Payoneer and Wise convert close to it, but Payoneer adds a markup while Wise charges a separate fee.',
      },
      {
        q: 'Does the 2.5% Payoneer markup apply to every withdrawal?',
        a: 'It applies when you withdraw to a local bank in a currency different from the account balance. If you can bill clients who pay into a local receiving account and spend in the same currency, no conversion happens and the markup never applies.',
      },
      {
        q: 'How do I get more of my money when withdrawing from Upwork or Fiverr?',
        a: 'Cut the layers one at a time: the platform fee first with correct pricing, then the withdrawal rail by choosing Payoneer or Wise deliberately, then conversion timing by batching withdrawals. Each layer you remove is permanent savings on every future payout.',
      },
      {
        q: 'Are there fixed fees on top of the percentages?',
        a: 'Depending on your country and receiving method, both services may add small fixed charges — for instance on currency withdrawal to certain banks. These matter more on small, frequent transfers; batching monthly keeps their share minimal.',
      },
    ],
  },
  {
    path: '/late-fee-calculator-invoices',
    kind: 'invoice',
    presetLateFee: '5',
    presetSample: true,
    title: 'Free Invoice Late Fee Calculator & Overdue Payment Reminder (2027) | iLoveMyProfit',
    description:
      'Free invoice late fee calculator for 2027. See exactly what a 1.5% monthly or 5% flat late fee adds to an overdue invoice, then generate a polite, firm or urgent payment reminder instantly.',
    h1: 'Free Invoice Late Fee Calculator & Overdue Payment Reminder (2027)',
    intro:
      'Late invoices create a cash-flow problem before they become a relationship problem. The safest approach is to use the fee written into your terms, show the calculation plainly and escalate the message in stages. This tool opens with a sample overdue invoice so you can compare the total, choose a tone and send a reminder without doing the arithmetic from scratch.',
    sections: [
      {
        h2: 'Choose a fee you can explain and defend',
        paragraphs: [
          'A flat percentage is charged once: 5% on a $1,200 invoice adds $60. A per-day percentage keeps growing with every day overdue: 1% per day adds $12 each day on that same invoice. Both can be written clearly, but a daily rate can become extreme very quickly and may be restricted by local law or contract rules.',
          'Put the rate, start date and calculation method in your quote or invoice before the work begins. Do not surprise a client with a new fee after the due date. Check the rules that apply to your business, especially for consumer work or cross-border clients, before applying any charge.',
        ],
      },
      {
        h2: 'Escalate the message, not the emotion',
        paragraphs: [
          'Days 1–7 call for a polite nudge: name the invoice, amount and due date, then ask whether anything is needed to release payment. Around days 8–15, be firm and give a specific deadline. After 30 days, send a final notice that states the total, the 48-hour deadline and the next contractual step.',
          'Keep every reminder factual and save a copy. A calm sequence gives a good client a simple way to fix an oversight while creating a clear record if you need to pause work or use a collection process later.',
        ],
      },
    ],
    workedExample: {
      title: 'A $1,200 invoice that is seven days overdue',
      paragraphs: [
        'With a 5% flat fee, the late charge is $60 and the new amount due is $1,260. With a 1% per-day fee applied for seven days, the charge is $84 and the total is $1,284. The difference is only $24 at day seven, but the daily method keeps adding $12 every day.',
        'That daily rate works out to 365% over a full year before compounding, so it may be unreasonable or unlawful depending on the agreement and jurisdiction. Use the example to show the client exactly how you arrived at the total, not to turn a small delay into a confrontation.',
      ],
      calculation: 'Flat: $1,200 × 5% = $60, so $1,200 + $60 = $1,260. Daily: $1,200 × 1% × 7 = $84, so $1,200 + $84 = $1,284.',
      takeaway: 'A flat fee is predictable and easier to communicate; a daily fee needs a tighter legal and contractual check. Whichever method your terms allow, show the original balance, rate, days and new total in the firm reminder.',
    },
    tableCaption: '2027 late-fee follow-up timeline for overdue freelance invoices',
    tableHead: ['Stage', 'When', 'Tone', 'Typical content'],
    tableRows: [
      ['1 — Polite nudge', 'Days 1–7 overdue', 'Polite', 'Invoice, amount, due date, easy-payment ask'],
      ['2 — Firm reminder', 'Days 8–15 overdue', 'Firm', 'Fee calculation and specific deadline'],
      ['3 — Final notice', 'Day 30+ overdue', 'Urgent', 'Total due, 48-hour deadline, next step'],
    ],
    faqs: [
      {
        q: 'How much late fee can I charge on an invoice?',
        a: 'Common practice is 1.5% per month or a one-time 5% flat fee, but the rate must be agreed in your invoice terms in advance. Check local rules — some jurisdictions cap commercial late interest.',
      },
      {
        q: 'When does the late fee start applying?',
        a: 'From the day after the due date for monthly structures, or after the grace period you specified for flat fees. This calculator only adds the fee once the due date has passed.',
      },
      {
        q: 'Should the late fee be in the payment reminder message?',
        a: 'Yes, from the firm stage onward. Stating the fee and the new total payable makes the deadline concrete — the templates here include it automatically whenever a late fee applies.',
      },
    ],
  },
];

export const ALL_SEO_ROUTES = [
  ...TOOL_ROUTES.map((t) => t.path),
  ...PLATFORM_ROUTES.map((p) => p.path),
];
