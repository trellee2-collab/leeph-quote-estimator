import {
  ADDONS,
  CARE_PLANS,
  FOUNDING_ENDS,
  FOUNDING_PRICES,
  PAYMENT_THRESHOLD_CENTS,
  TIERS,
  UPGRADES,
} from "./catalog";
import { formatMoney } from "./format";
import { clamp, splitCents, whole } from "./number";
import type {
  CareQuote,
  Estimate,
  EstimateInput,
  FramerRequirement,
  LineItem,
  Notice,
  PaymentQuote,
  TierId,
} from "./types";

const PAGE_CAP = 30;
const COPY_CAP = 30;
const REVIEW_CAP = 10;

export function isoDateInNewYork(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function isFoundingWindowOpen(today: Date): boolean {
  return isoDateInNewYork(today) <= FOUNDING_ENDS;
}

export function copywritingCents(pages: number): number {
  const count = whole(pages);
  if (count <= 0) return 0;
  if (count < 5) return count * ADDONS.copyPerPageCents;
  return ADDONS.copyFivePageSetCents + (count - 5) * ADDONS.copyPerPageCents;
}

export function extraPageCount(tier: TierId, contentPages: number): number {
  const included = TIERS[tier].includedPages;
  if (included == null) return 0;
  return Math.max(0, whole(contentPages) - included);
}

export function buildPayment(
  totalCents: number | null,
  tier: TierId,
  foundingLowCents: number | null,
): PaymentQuote {
  if (tier === "custom" || totalCents == null) {
    return { kind: "custom", parts: [], tradesMonthlyNote: false, foundingParts: null };
  }

  const tradesMonthlyNote = tier === "optimum" && totalCents < PAYMENT_THRESHOLD_CENTS;
  const foundingParts =
    foundingLowCents == null
      ? null
      : labeledHalves(foundingLowCents, "At kickoff (50%)", "Before publish (50%)");

  if (tier === "seed" && totalCents === TIERS.seed.priceCents) {
    return {
      kind: "seed",
      parts: [
        { label: "At kickoff", cents: 25_000 },
        { label: "Before publish", cents: 25_000 },
      ],
      tradesMonthlyNote,
      foundingParts,
    };
  }

  if (tier === "essentials" && totalCents === TIERS.essentials.priceCents) {
    return {
      kind: "essentials",
      parts: [
        { label: "At kickoff", cents: 60_000 },
        { label: "Before publish", cents: 60_000 },
      ],
      tradesMonthlyNote,
      foundingParts,
    };
  }

  if (totalCents >= PAYMENT_THRESHOLD_CENTS) {
    const [kickoff, approval, publish] = splitCents(totalCents, [0.4, 0.3, 0.3]);
    return {
      kind: "milestone",
      parts: [
        { label: "At kickoff (40%)", cents: kickoff },
        { label: "Design approval (30%)", cents: approval },
        { label: "Before publish (30%)", cents: publish },
      ],
      tradesMonthlyNote: false,
      foundingParts,
    };
  }

  return {
    kind: "half",
    parts: labeledHalves(totalCents, "At kickoff (50%)", "Before publish (50%)"),
    tradesMonthlyNote,
    foundingParts,
  };
}

function labeledHalves(total: number, first: string, second: string) {
  const [kickoff, publish] = splitCents(total, [0.5, 0.5]);
  return [
    { label: first, cents: kickoff },
    { label: second, cents: publish },
  ];
}

function normalize(input: EstimateInput): EstimateInput {
  const tier = TIERS[input.tier] ? input.tier : "essentials";
  return {
    ...input,
    tier,
    contentPages: clamp(whole(input.contentPages || 1), 1, PAGE_CAP),
    copyPages: clamp(whole(input.copyPages), 0, COPY_CAP),
    extraReviewRounds: clamp(whole(input.extraReviewRounds), 0, REVIEW_CAP),
  };
}

function framerFor(tier: TierId, hasExistingSite: boolean): FramerRequirement {
  if (tier === "custom") return "none";
  if (tier === "growth") return "pro";
  if (tier === "optimum") return hasExistingSite ? "pro" : "basic";
  if (tier === "essentials") return hasExistingSite ? "basic-or-pro" : "basic";
  return "basic";
}

function standardScope(input: EstimateInput, extraPages: number): boolean {
  const formsFitThePackage = !input.multipleForms || input.tier === "growth";
  return (
    formsFitThePackage &&
    extraPages === 0 &&
    input.copyPages === 0 &&
    !input.serviceAreaPages &&
    !input.logoRefresh &&
    input.extraReviewRounds === 0 &&
    !input.rush
  );
}

export function calculate(input: EstimateInput, options?: { today?: Date }): Estimate {
  const today = options?.today ?? new Date();
  const normalized = normalize(input);
  const tier = TIERS[normalized.tier];
  const extra = extraPageCount(normalized.tier, normalized.contentPages);
  const windowOpen = isFoundingWindowOpen(today);
  const foundingTier =
    normalized.tier === "essentials" || normalized.tier === "optimum" || normalized.tier === "growth";
  const foundingApplied =
    normalized.askFounding && windowOpen && foundingTier && standardScope(normalized, extra);

  const lines: LineItem[] = [];

  if (normalized.tier === "custom" || tier.priceCents == null) {
    lines.push({ id: "package", label: tier.name, amountCents: null });
  } else {
    lines.push({ id: "package", label: `${tier.name} package`, amountCents: tier.priceCents });
  }

  if (extra > 0) {
    const each =
      normalized.extraPageLayout === "custom"
        ? ADDONS.extraPageCustomCents
        : ADDONS.extraPageStandardCents;
    const layoutName = normalized.extraPageLayout === "custom" ? "custom layout" : "standard layout";
    lines.push({
      id: "pages",
      label: `${extra} extra ${extra === 1 ? "page" : "pages"}, ${layoutName}`,
      amountCents: extra * each,
    });
  }

  if (normalized.copyPages > 0) {
    lines.push({
      id: "copy",
      label: copyLabel(normalized.copyPages),
      amountCents: copywritingCents(normalized.copyPages),
    });
  }

  if (normalized.serviceAreaPages && normalized.tier !== "custom") {
    lines.push({
      id: "areas",
      label: "Service-area pages, set of 5",
      amountCents: ADDONS.serviceAreaSetCents,
    });
  }

  if (normalized.logoRefresh) {
    lines.push({
      id: "logo",
      label: "Logo refresh",
      amountCents: ADDONS.logoRefreshCents,
    });
  }

  if (normalized.extraReviewRounds > 0) {
    const count = normalized.extraReviewRounds;
    lines.push({
      id: "reviews",
      label: `${count} extra review ${count === 1 ? "round" : "rounds"}`,
      amountCents: count * ADDONS.extraReviewCents,
    });
  }

  const pricedBeforeRush = lines.reduce((sum, line) => sum + (line.amountCents ?? 0), 0);
  const rushApplies = normalized.rush && normalized.tier !== "custom" && tier.priceCents != null;
  const rushCents = rushApplies ? Math.round(pricedBeforeRush * ADDONS.rushRate) : 0;
  if (rushCents > 0) {
    lines.push({ id: "rush", label: "Rush, 25% of the one-time build", amountCents: rushCents });
  }

  const pricedSum = lines.reduce((sum, line) => sum + (line.amountCents ?? 0), 0);
  const addOnSubtotal = lines
    .filter((line) => line.id !== "package" && line.id !== "rush")
    .reduce((sum, line) => sum + (line.amountCents ?? 0), 0);
  const oneTimeCents = normalized.tier === "custom" || tier.priceCents == null ? null : pricedSum;

  const display = foundingApplied
    ? {
        kind: "range" as const,
        lowCents: FOUNDING_PRICES[normalized.tier as "essentials" | "optimum" | "growth"],
        highCents: oneTimeCents ?? tier.priceCents ?? 0,
      }
    : oneTimeCents == null
      ? { kind: "quote" as const, addonCents: addOnSubtotal }
      : { kind: "exact" as const, cents: oneTimeCents };

  const careResult = careFor(normalized, foundingApplied);
  const notices = buildNotices(normalized, {
    extra,
    windowOpen,
    foundingApplied,
    ignoredLite: careResult.ignoredLite,
    ignoredCustomCare: careResult.ignoredCustomCare,
  });

  const notes: string[] = [
    "Work outside this list is a change request. We quote it in writing before we start.",
  ];
  if (normalized.tier === "seed") {
    notes.unshift(
      `The full ${formatMoney(UPGRADES.seedCreditCents)} counts toward Essentials if you upgrade within ${UPGRADES.seedUpgradeMonths} months. You would pay the ${formatMoney(UPGRADES.seedToEssentialsDifferenceCents)} difference.`,
    );
  }
  if (normalized.tier === "essentials") {
    notes.unshift(
      `You can move up to Optimum later by paying the ${formatMoney(UPGRADES.essentialsToOptimumDifferenceCents)} difference.`,
    );
  }
  if (
    normalized.tier === "seed" &&
    (normalized.care === "care" || normalized.care === "plus") &&
    careResult.care
  ) {
    notes.push(
      "On a one-page site, a monthly care plan costs more than the build within a year. Care Lite is $150 a year, and other edits are $75 an hour.",
    );
  }
  if (foundingApplied && !careResult.care) {
    notes.push(
      "If a Founding spot is open and you add Care or Care Plus, the first 2 months are free.",
    );
  }

  return {
    input: normalized,
    lines,
    oneTimeCents,
    addonCents: addOnSubtotal,
    display,
    care: careResult.care,
    framer: framerFor(normalized.tier, normalized.hasExistingSite),
    payment: buildPayment(
      oneTimeCents,
      normalized.tier,
      foundingApplied && display.kind === "range" ? display.lowCents : null,
    ),
    notices,
    notes,
    turnaround: turnaroundFor(normalized),
    included: [...tier.included],
    pages: {
      included: tier.includedPages,
      selected: normalized.contentPages,
      extra,
      privacyIncluded: tier.privacyIncluded,
    },
    reviewsIncluded: tier.includedReviews,
    foundingApplied,
  };
}

function copyLabel(pages: number): string {
  if (pages < 5) return `Copywriting, ${pages} ${pages === 1 ? "page" : "pages"}`;
  if (pages === 5) return "Copywriting, 5-page set";
  const rest = pages - 5;
  return `Copywriting, 5-page set + ${rest} ${rest === 1 ? "page" : "pages"}`;
}

function careFor(
  input: EstimateInput,
  foundingApplied: boolean,
): { care: CareQuote | null; ignoredLite: boolean; ignoredCustomCare: boolean } {
  if (input.care === "none") {
    return { care: null, ignoredLite: false, ignoredCustomCare: false };
  }
  if (input.tier === "custom") {
    return { care: null, ignoredLite: false, ignoredCustomCare: true };
  }
  if (input.care === "lite" && input.tier !== "seed") {
    return { care: null, ignoredLite: true, ignoredCustomCare: false };
  }
  const plan = CARE_PLANS[input.care];
  const foundingMonthsFree =
    foundingApplied && (input.care === "care" || input.care === "plus") ? 2 : 0;
  return {
    care: {
      id: input.care,
      cents: plan.cents,
      interval: plan.interval,
      foundingMonthsFree,
    },
    ignoredLite: false,
    ignoredCustomCare: false,
  };
}

function turnaroundFor(input: EstimateInput): string[] {
  const lines = [
    "We reply to quote requests the same business day if they reach us by 3 PM ET, and the next business day if they come in later.",
  ];
  if (input.tier === "seed") {
    lines.push("First draft within 2 business days of your content and the deposit.");
    lines.push(
      "Launch about 5 business days after that content arrives, assuming one quick review round.",
    );
  } else if (input.tier === "custom") {
    lines.push("The build timeline is part of the written quote.");
  } else {
    lines.push("We'll name the build timeline in the written quote.");
  }
  if (input.rush && input.tier !== "custom") {
    lines.push("Rush is about half the normal timeline, and it adds 25% to the one-time build.");
  }
  if (input.hasExistingSite && input.tier !== "custom") {
    lines.push("You have a site already, so the free quote can include a short mini-audit.");
  }
  if (input.readiness === "gathering") {
    lines.push(
      "The build clock starts when we have your content and the deposit, not when this email arrives.",
    );
  }
  return lines;
}

function buildNotices(
  input: EstimateInput,
  flags: {
    extra: number;
    windowOpen: boolean;
    foundingApplied: boolean;
    ignoredLite: boolean;
    ignoredCustomCare: boolean;
  },
): Notice[] {
  const notices: Notice[] = [];
  const seedNotice = input.tier === "seed" ? seedScopeNotice(input, flags.extra) : null;
  if (seedNotice) notices.push(seedNotice);

  if (input.tier === "essentials" && input.hasExistingSite) {
    notices.push({
      id: "essentials-existing",
      suggestTier: "optimum",
      body: "Essentials does not include moving a site you already have. Optimum ($2,000) includes that move and redirects. If you stay on Essentials and need the old addresses to keep working, you pay Framer for the Pro plan at $360/yr.",
    });
  }

  if (input.multipleForms && input.tier !== "growth" && input.tier !== "custom") {
    notices.push({
      id: "multiple-forms",
      suggestTier: "growth",
      body: "Growth ($4,000) is the package with more than one form. It also includes Careers, Framer CMS, richer motion, and 3 review rounds.",
    });
  }

  if (input.askFounding && !flags.foundingApplied) {
    const foundingNotice = foundingDeclineNotice(input, flags);
    if (foundingNotice) notices.push(foundingNotice);
  }

  if (flags.ignoredLite) {
    notices.push({
      id: "care-lite-ignored",
      suggestTier: "seed",
      body: "Care Lite is $150 a year and only comes with Seed, so it is not in this total.",
    });
  }

  if (flags.ignoredCustomCare) {
    notices.push({
      id: "custom-care",
      body: "Care and Care Plus are for Framer sites we launch. Upkeep for a custom build is part of the written quote.",
    });
  }

  if (input.tier === "custom" && input.rush) {
    notices.push({
      id: "custom-rush",
      body: "Rush is 25% on a fixed package. For a custom build we price a faster schedule in the quote, so there is no percentage here.",
    });
  }

  if (input.tier === "custom" && input.serviceAreaPages) {
    notices.push({
      id: "custom-areas",
      body: "The $600 service-area set is a Framer add-on. On a custom build, location pages are part of the written quote.",
    });
  }

  if (input.readiness === "need-copy" && input.copyPages === 0) {
    notices.push({
      id: "need-copy",
      body: "Copywriting is $150 a page, or $600 for a set of 5. Turn it on if you want it in this total.",
    });
  }

  return notices.slice(0, 4);
}

function seedScopeNotice(input: EstimateInput, extra: number): Notice | null {
  const parts: string[] = [];
  if (input.hasExistingSite) {
    parts.push(
      "Keeping an old site's addresses means Optimum ($2,000), which includes the move and redirects. Seed does not.",
    );
  }
  if (input.businessKind === "trades") {
    parts.push("Trades and other quote-driven businesses start at Essentials ($1,200), not Seed.");
  }
  if (input.serviceAreaPages) {
    parts.push(
      "The service-area set is 5 town pages for $600, on a trades package rather than on Seed.",
    );
  }
  if (input.mainAction === "quote-form") {
    parts.push("A quote form with service choices is part of Essentials.");
  }
  if (extra >= 2) {
    const each =
      input.extraPageLayout === "custom"
        ? ADDONS.extraPageCustomCents
        : ADDONS.extraPageStandardCents;
    const pageCost = extra * each;
    const withPages = (TIERS.seed.priceCents ?? 0) + pageCost;
    parts.push(
      `${extra} extra pages are ${formatMoney(pageCost)}, which puts Seed at ${formatMoney(withPages)} before other add-ons. Essentials is $1,200 with 3 pages, a Privacy page, and a quote form.`,
    );
  }
  if (parts.length === 0) return null;
  return {
    id: "seed-scope",
    suggestTier: input.hasExistingSite ? "optimum" : "essentials",
    body: parts.join(" "),
  };
}

function foundingDeclineNotice(
  input: EstimateInput,
  flags: { windowOpen: boolean; extra: number },
): Notice | null {
  if (!flags.windowOpen) {
    return {
      id: "founding-closed",
      body: "The Founding Client offer ended January 31, 2027. This total is the published price.",
    };
  }
  if (input.tier === "seed") {
    return {
      id: "founding-seed",
      body: "The Founding Client offer does not apply to Seed. The price stays $500.",
    };
  }
  if (input.tier === "custom") {
    return {
      id: "founding-custom",
      body: "Founding Client pricing is for Essentials, Optimum, and Growth. A custom build is quoted on its own.",
    };
  }
  if (!standardScope(input, flags.extra)) {
    const price =
      input.tier === "essentials" || input.tier === "optimum" || input.tier === "growth"
        ? formatMoney(FOUNDING_PRICES[input.tier])
        : "";
    return {
      id: "founding-scope",
      body: `The Founding Client price for ${TIERS[input.tier].name} is ${price}, and only on the standard package. Extra pages, copy, logo work, service-area pages, extra review rounds, and rush stay at the published rates, so this total does too.`,
    };
  }
  return null;
}
