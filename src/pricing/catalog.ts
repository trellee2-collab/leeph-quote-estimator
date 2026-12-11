import type { BusinessKind, TierId } from "./types";

/**
 * Approved Leeph Studio prices.
 * Seed $500 · Essentials $1,200 · Optimum $2,000 · Growth $4,000
 * Care $129/mo · Care Plus $249/mo · Care Lite $150/yr (Seed only)
 * Fiverr-only prices are intentionally absent. They are not sold on leephstudio.com.
 */

export const ADDONS = {
  extraPageStandardCents: 17_500,
  extraPageCustomCents: 29_500,
  copyPerPageCents: 15_000,
  copyFivePageSetCents: 60_000,
  extraReviewCents: 25_000,
  logoRefreshCents: 45_000,
  serviceAreaSetCents: 60_000,
  rushRate: 0.25,
} as const;

export const CARE_PLANS = {
  lite: {
    cents: 15_000,
    interval: "year" as const,
    seedOnly: true,
    name: "Care Lite",
    hours: "One yearly pass, about an hour of text or photo updates",
    response: "A scheduled yearly check, not a monthly reply window",
  },
  care: {
    cents: 12_900,
    interval: "month" as const,
    seedOnly: false,
    name: "Care",
    hours: "1 hour of edits a month",
    response: "Within 2 business days",
  },
  plus: {
    cents: 24_900,
    interval: "month" as const,
    seedOnly: false,
    name: "Care Plus",
    hours: "3 hours of edits a month",
    response: "Within 1 business day",
  },
} as const;

export const FRAMER = {
  basicCents: 12_000,
  proCents: 36_000,
} as const;

export const EDIT_HOURLY_CENTS = 7_500;

export const PAYMENT_THRESHOLD_CENTS = 500_000;

export const FOUNDING_ENDS = "2027-01-31";

export const FOUNDING_PRICES: Record<"essentials" | "optimum" | "growth", number> = {
  essentials: 96_000,
  optimum: 160_000,
  growth: 320_000,
};

export const UPGRADES = {
  seedCreditCents: 50_000,
  seedToEssentialsDifferenceCents: 70_000,
  seedUpgradeMonths: 6,
  essentialsToOptimumDifferenceCents: 80_000,
} as const;

export type TierDefinition = {
  id: TierId;
  name: string;
  priceCents: number | null;
  includedPages: number | null;
  includedReviews: number | null;
  privacyIncluded: boolean;
  cardLine: string;
  pageNote: string;
  included: readonly string[];
};

export const TIERS: Record<TierId, TierDefinition> = {
  seed: {
    id: "seed",
    name: "Seed",
    priceCents: 50_000,
    includedPages: 1,
    includedReviews: 1,
    privacyIncluded: false,
    cardLine: "One page for a visit, a booking, or a contact.",
    pageNote:
      "One page. The template holds about 6 sections on that page, not 6 pages. A Privacy page of its own is an extra page.",
    included: [
      "1 page from our fixed template (up to about 6 sections)",
      "Colors, fonts, photos, and text only. The layout stays as designed",
      "One contact or booking link, or one simple contact form",
      "Click-to-call and an email link",
      "Mobile-first",
      "Basic SEO: title, description, share image, and headings",
      "A Google Maps link or embed",
      "1 review round",
      "Handover into your own Framer account",
      "You send the text, logo, and photos before we start",
    ],
  },
  essentials: {
    id: "essentials",
    name: "Essentials",
    priceCents: 120_000,
    includedPages: 3,
    includedReviews: 1,
    privacyIncluded: true,
    cardLine: "Three pages for trades and quote-driven businesses.",
    pageNote:
      "Includes Home, Services, and Contact, plus a Privacy page. The Privacy page is not one of the 3.",
    included: [
      "Home, Services, and Contact, plus a Privacy page",
      "Mobile-first, with click-to-call",
      "1 quote-request form",
      "Google Business Profile linked",
      "Basic SEO",
      "1 review round",
      "Handover into your own Framer account",
      "You own the site once it is paid in full",
    ],
  },
  optimum: {
    id: "optimum",
    name: "Optimum",
    priceCents: 200_000,
    includedPages: 5,
    includedReviews: 2,
    privacyIncluded: false,
    cardLine: "A small site, including a move off an old one.",
    pageNote:
      "Includes up to 5 pages, such as Home, About, Services, Contact, and Privacy. Privacy can be one of the 5.",
    included: [
      "Up to 5 pages, such as Home, About, Services, Contact, and Privacy",
      "Content moved over when you already have a site",
      "1 contact form",
      "Checked at 3 breakpoints",
      "Basic SEO, and redirects when we are replacing a site",
      "2 review rounds",
      "Handover into your own Framer account",
      "You own the site once it is paid in full",
    ],
  },
  growth: {
    id: "growth",
    name: "Growth",
    priceCents: 400_000,
    // Optimum is up to 5 pages. Growth adds Careers, so that page is not an extra-page fee.
    includedPages: 6,
    includedReviews: 3,
    privacyIncluded: false,
    cardLine: "Careers, a CMS, and several forms.",
    pageNote:
      "Includes up to 6 pages. Careers is one of them, on top of Optimum's 5.",
    included: [
      "Everything in Optimum",
      "A Careers page with role listings and an application form",
      "Multiple forms",
      "Framer CMS for a blog, roles, or services",
      "Richer motion, and a custom component if a page needs one",
      "3 review rounds",
      "Handover into your own Framer account",
      "You own the site once it is paid in full",
    ],
  },
  custom: {
    id: "custom",
    name: "Custom web app",
    priceCents: null,
    includedPages: null,
    includedReviews: null,
    privacyIncluded: false,
    cardLine: "A product or code build, quoted in writing.",
    pageNote:
      "A rough screen count for the conversation. It does not set a price. Custom work is quoted after we scope it.",
    included: [
      "Scoped in writing before we start",
      "For a product, portal, or other build a Framer package does not cover",
      "A free quote by email, and a phone call if you ask for one",
    ],
  },
};

export const TIER_ORDER: readonly TierId[] = [
  "seed",
  "essentials",
  "optimum",
  "growth",
  "custom",
];

export const BUSINESS_KINDS: readonly {
  id: Exclude<BusinessKind, "unsure">;
  label: string;
  tier: TierId;
}[] = [
  { id: "trades", label: "Trades or quotes", tier: "essentials" },
  { id: "one-page", label: "One simple page", tier: "seed" },
  { id: "revamp", label: "Replace an old site", tier: "optimum" },
  { id: "hiring", label: "Hiring or more services", tier: "growth" },
  { id: "product", label: "A web app", tier: "custom" },
];

export const CATALOG = {
  tiers: TIERS,
  addons: ADDONS,
  care: CARE_PLANS,
  framer: FRAMER,
  editHourlyCents: EDIT_HOURLY_CENTS,
  foundingPrices: FOUNDING_PRICES,
  foundingEnds: FOUNDING_ENDS,
  upgrades: UPGRADES,
} as const;
