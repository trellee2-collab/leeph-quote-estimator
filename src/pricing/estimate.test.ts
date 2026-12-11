import { describe, expect, it } from "vitest";
import {
  ADDONS,
  CARE_PLANS,
  CATALOG,
  EDIT_HOURLY_CENTS,
  FOUNDING_PRICES,
  FRAMER,
  TIERS,
  UPGRADES,
} from "./catalog";
import {
  buildPayment,
  calculate,
  copywritingCents,
  extraPageCount,
  isFoundingWindowOpen,
} from "./calculate";
import { splitCents } from "./number";
import { DEFAULT_CONTACT, DEFAULT_INPUT } from "./defaults";
import { formatMoney } from "./format";
import { buildMailto, buildSummaryText, careLines, paymentLines } from "./present";
import { embedContentHeight } from "../embed";
import { parseEstimateQuery } from "./query";
import { withTier } from "./selection";
import type { Estimate, EstimateInput } from "./types";

function input(overrides: Partial<EstimateInput> = {}): EstimateInput {
  return { ...DEFAULT_INPUT, ...overrides };
}

function pricedSum(estimate: Estimate): number {
  return estimate.lines.reduce((sum, line) => sum + (line.amountCents ?? 0), 0);
}

function expectBalanced(estimate: Estimate) {
  const sum = pricedSum(estimate);
  if (estimate.oneTimeCents == null) {
    expect(estimate.display.kind).toBe("quote");
    expect(sum).toBe(estimate.addonCents);
  } else {
    expect(sum).toBe(estimate.oneTimeCents);
    if (estimate.display.kind === "exact") expect(estimate.display.cents).toBe(estimate.oneTimeCents);
    if (estimate.display.kind === "range") expect(estimate.display.highCents).toBe(estimate.oneTimeCents);
  }
}

const OPEN = new Date("2026-12-11T17:00:00Z");
const CLOSED = new Date("2027-02-01T12:00:00Z");

describe("approved price sheet", () => {
  it("keeps the published package prices", () => {
    expect(TIERS.seed.priceCents).toBe(50_000);
    expect(TIERS.essentials.priceCents).toBe(120_000);
    expect(TIERS.optimum.priceCents).toBe(200_000);
    expect(TIERS.growth.priceCents).toBe(400_000);
    expect(TIERS.custom.priceCents).toBeNull();
  });

  it("keeps the published add-ons, care, Framer plans, and edit rate", () => {
    expect(ADDONS.extraPageStandardCents).toBe(17_500);
    expect(ADDONS.extraPageCustomCents).toBe(29_500);
    expect(ADDONS.copyPerPageCents).toBe(15_000);
    expect(ADDONS.copyFivePageSetCents).toBe(60_000);
    expect(ADDONS.extraReviewCents).toBe(25_000);
    expect(ADDONS.logoRefreshCents).toBe(45_000);
    expect(ADDONS.serviceAreaSetCents).toBe(60_000);
    expect(ADDONS.rushRate).toBe(0.25);
    expect(CARE_PLANS.lite.cents).toBe(15_000);
    expect(CARE_PLANS.care.cents).toBe(12_900);
    expect(CARE_PLANS.plus.cents).toBe(24_900);
    expect(FRAMER.basicCents).toBe(12_000);
    expect(FRAMER.proCents).toBe(36_000);
    expect(EDIT_HOURLY_CENTS).toBe(7_500);
    expect(FOUNDING_PRICES.essentials).toBe(96_000);
    expect(FOUNDING_PRICES.optimum).toBe(160_000);
    expect(FOUNDING_PRICES.growth).toBe(320_000);
    expect(UPGRADES.seedToEssentialsDifferenceCents).toBe(70_000);
    expect(UPGRADES.essentialsToOptimumDifferenceCents).toBe(80_000);
  });

  it("does not carry Fiverr-only offers or invented proof", () => {
    expect(JSON.stringify(CATALOG)).not.toMatch(/Fiverr|Trade Starter|\bEPD\b|Zoom|testimonial/i);
  });
});

describe("formatMoney", () => {
  it("formats whole dollars and cents", () => {
    expect(formatMoney(120_000)).toBe("$1,200");
    expect(formatMoney(96_000)).toBe("$960");
    expect(formatMoney(50_000)).toBe("$500");
    expect(formatMoney(171_875)).toBe("$1,718.75");
    expect(formatMoney(84_875)).toBe("$848.75");
  });
});

describe("copywriting", () => {
  it("charges $150 a page under 5, and the $600 set at 5 plus $150 after that", () => {
    expect(copywritingCents(0)).toBe(0);
    expect(copywritingCents(1)).toBe(15_000);
    expect(copywritingCents(3)).toBe(45_000);
    expect(copywritingCents(4)).toBe(60_000);
    expect(copywritingCents(5)).toBe(60_000);
    expect(copywritingCents(6)).toBe(75_000);
    expect(copywritingCents(10)).toBe(135_000);
  });
});

describe("packages", () => {
  it("prices each fixed package with nothing extra", () => {
    expect(calculate(input()).oneTimeCents).toBe(120_000);
    expect(calculate(input({ tier: "seed", contentPages: 1, mainAction: "link" })).oneTimeCents).toBe(50_000);
    expect(calculate(input({ tier: "optimum", contentPages: 5 })).oneTimeCents).toBe(200_000);
    expect(calculate(input({ tier: "growth", contentPages: 6 })).oneTimeCents).toBe(400_000);
    expect(calculate(input({ tier: "custom" })).oneTimeCents).toBeNull();
  });

  it("does not charge for pages inside the package", () => {
    expect(extraPageCount("essentials", 3)).toBe(0);
    expect(extraPageCount("optimum", 5)).toBe(0);
    expect(extraPageCount("growth", 6)).toBe(0);
    expect(extraPageCount("seed", 1)).toBe(0);
    expect(calculate(input({ contentPages: 2 })).oneTimeCents).toBe(120_000);
  });

  it("charges extra pages at $175 standard or $295 custom", () => {
    const standard = calculate(input({ contentPages: 4 }));
    expect(standard.oneTimeCents).toBe(137_500);
    expect(standard.lines.find((line) => line.id === "pages")?.amountCents).toBe(17_500);

    const custom = calculate(input({ contentPages: 5, extraPageLayout: "custom" }));
    expect(custom.lines.find((line) => line.id === "pages")?.amountCents).toBe(59_000);
    expect(custom.oneTimeCents).toBe(179_000);
    expectBalanced(custom);
  });

  it("prices Growth's 7th page and Optimum's 6th page as extras", () => {
    expect(calculate(input({ tier: "growth", contentPages: 6 })).pages.extra).toBe(0);
    expect(calculate(input({ tier: "growth", contentPages: 7 })).oneTimeCents).toBe(417_500);
    expect(calculate(input({ tier: "optimum", contentPages: 6 })).oneTimeCents).toBe(217_500);
  });

  it("adds the service-area set, logo refresh, and extra review rounds", () => {
    expect(calculate(input({ serviceAreaPages: true })).oneTimeCents).toBe(180_000);
    expect(calculate(input({ logoRefresh: true })).oneTimeCents).toBe(165_000);
    expect(calculate(input({ extraReviewRounds: 2 })).oneTimeCents).toBe(170_000);
    expect(calculate(input({ copyPages: 3 })).oneTimeCents).toBe(165_000);
    expect(calculate(input({ copyPages: 5 })).oneTimeCents).toBe(180_000);
  });

  it("adds 25% rush on the one-time build and not on care", () => {
    const estimate = calculate(input({ rush: true, care: "plus" }));
    expect(estimate.oneTimeCents).toBe(150_000);
    expect(estimate.lines.find((line) => line.id === "rush")?.amountCents).toBe(30_000);
    expect(estimate.care?.cents).toBe(24_900);
    expect(estimate.turnaround.join(" ")).toMatch(/half/);
    expect(estimate.turnaround.join(" ")).toMatch(/25%/);
    expectBalanced(estimate);
  });

  it("prices a full Essentials build with every add-on, including rush cents", () => {
    const estimate = calculate(
      input({
        contentPages: 4,
        extraPageLayout: "custom",
        copyPages: 5,
        serviceAreaPages: true,
        logoRefresh: true,
        extraReviewRounds: 1,
        rush: true,
        care: "care",
      }),
    );
    expect(estimate.lines.map((line) => [line.id, line.amountCents])).toEqual([
      ["package", 120_000],
      ["pages", 29_500],
      ["copy", 60_000],
      ["areas", 60_000],
      ["logo", 45_000],
      ["reviews", 25_000],
      ["rush", 84_875],
    ]);
    expect(estimate.oneTimeCents).toBe(424_375);
    expect(estimate.care?.cents).toBe(12_900);
    expect(estimate.payment.kind).toBe("half");
    expect(estimate.payment.parts.map((part) => part.cents)).toEqual([212_188, 212_187]);
    expectBalanced(estimate);
  });

  it("leaves custom builds unpriced and still prices published add-ons", () => {
    const estimate = calculate(
      input({
        tier: "custom",
        copyPages: 2,
        logoRefresh: true,
        rush: true,
        care: "care",
        serviceAreaPages: true,
        extraReviewRounds: 1,
      }),
    );
    expect(estimate.oneTimeCents).toBeNull();
    expect(estimate.display).toEqual({ kind: "quote", addonCents: 45_000 + 30_000 + 25_000 });
    expect(estimate.lines.find((line) => line.id === "package")?.amountCents).toBeNull();
    expect(estimate.lines.some((line) => line.id === "rush")).toBe(false);
    expect(estimate.lines.some((line) => line.id === "areas")).toBe(false);
    expect(estimate.care).toBeNull();
    expect(estimate.notices.map((notice) => notice.id)).toEqual(
      expect.arrayContaining(["custom-care", "custom-rush", "custom-areas"]),
    );
    expectBalanced(estimate);
  });
});

describe("payments", () => {
  it("uses the approved schedules, including the $5,000 boundary", () => {
    expect(buildPayment(50_000, "seed", null)).toMatchObject({
      kind: "seed",
      parts: [
        { cents: 25_000 },
        { cents: 25_000 },
      ],
    });
    expect(buildPayment(65_000, "seed", null).kind).toBe("half");
    expect(buildPayment(65_000, "seed", null).parts.map((part) => part.cents)).toEqual([32_500, 32_500]);

    const essentials = buildPayment(120_000, "essentials", null);
    expect(essentials.kind).toBe("essentials");
    expect(essentials.parts.map((part) => part.cents)).toEqual([60_000, 60_000]);
    expect(paymentLines(calculate(input())).join(" ")).toContain("3 payments of $400");

    expect(buildPayment(137_500, "essentials", null).kind).toBe("half");
    expect(calculate(input({ tier: "optimum", contentPages: 5 })).payment.tradesMonthlyNote).toBe(true);

    const atThreshold = buildPayment(500_000, "growth", null);
    expect(atThreshold.kind).toBe("milestone");
    expect(atThreshold.parts.map((part) => part.cents)).toEqual([200_000, 150_000, 150_000]);
    expect(atThreshold.tradesMonthlyNote).toBe(false);
    expect(buildPayment(499_900, "growth", null).kind).toBe("half");

    const rushed = calculate(input({ tier: "growth", contentPages: 6, rush: true }));
    expect(rushed.oneTimeCents).toBe(500_000);
    expect(rushed.payment.kind).toBe("milestone");
  });

  it("splits cents so the parts add back to the total", () => {
    expect(splitCents(101, [0.5, 0.5])).toEqual([51, 50]);
    expect(splitCents(100, [0.4, 0.3, 0.3])).toEqual([40, 30, 30]);
    const parts = splitCents(424_375, [0.5, 0.5]);
    expect(parts[0] + parts[1]).toBe(424_375);
  });

  it("states ownership and the non-refundable deposit", () => {
    const text = paymentLines(calculate(input())).join(" ");
    expect(text).toMatch(/non-refundable once design starts/);
    expect(text).toMatch(/transfer ownership only after the final payment/);
  });
});

describe("founding client offer", () => {
  it("is open through January 31, 2027 Eastern time", () => {
    expect(isFoundingWindowOpen(OPEN)).toBe(true);
    expect(isFoundingWindowOpen(new Date("2027-01-31T12:00:00Z"))).toBe(true);
    expect(isFoundingWindowOpen(new Date("2027-02-01T04:30:00Z"))).toBe(true);
    expect(isFoundingWindowOpen(CLOSED)).toBe(false);
  });

  it("shows the approved discount as a range on a standard package", () => {
    const essentials = calculate(input({ askFounding: true }), { today: OPEN });
    expect(essentials.foundingApplied).toBe(true);
    expect(essentials.display).toEqual({ kind: "range", lowCents: 96_000, highCents: 120_000 });
    expect(essentials.payment.foundingParts?.map((part) => part.cents)).toEqual([48_000, 48_000]);

    const optimum = calculate(input({ tier: "optimum", contentPages: 5, askFounding: true }), { today: OPEN });
    expect(optimum.display).toEqual({ kind: "range", lowCents: 160_000, highCents: 200_000 });

    const growth = calculate(input({ tier: "growth", contentPages: 6, askFounding: true, multipleForms: true }), {
      today: OPEN,
    });
    expect(growth.display).toEqual({ kind: "range", lowCents: 320_000, highCents: 400_000 });
    expect(growth.payment.foundingParts?.map((part) => part.cents)).toEqual([160_000, 160_000]);
  });

  it("does not discount Seed, custom, add-ons, rush, or a closed window", () => {
    const seed = calculate(input({ tier: "seed", contentPages: 1, mainAction: "link", askFounding: true }), {
      today: OPEN,
    });
    expect(seed.oneTimeCents).toBe(50_000);
    expect(seed.foundingApplied).toBe(false);
    expect(seed.notices.some((notice) => notice.id === "founding-seed")).toBe(true);

    const withLogo = calculate(input({ askFounding: true, logoRefresh: true }), { today: OPEN });
    expect(withLogo.oneTimeCents).toBe(165_000);
    expect(withLogo.display.kind).toBe("exact");
    expect(withLogo.notices.some((notice) => notice.id === "founding-scope")).toBe(true);

    const rushed = calculate(input({ askFounding: true, rush: true }), { today: OPEN });
    expect(rushed.oneTimeCents).toBe(150_000);
    expect(rushed.foundingApplied).toBe(false);

    const forms = calculate(input({ askFounding: true, multipleForms: true }), { today: OPEN });
    expect(forms.foundingApplied).toBe(false);

    const closed = calculate(input({ askFounding: true }), { today: CLOSED });
    expect(closed.display).toEqual({ kind: "exact", cents: 120_000 });
    expect(closed.notices.some((notice) => notice.id === "founding-closed")).toBe(true);
  });

  it("keeps the offer off the public summary, copy, and email", () => {
    const applied = calculate(input({ askFounding: true, care: "care" }), { today: OPEN });
    expect(applied.care?.foundingMonthsFree).toBe(2);
    const careText = careLines(applied).join(" ");
    expect(careText).toMatch(/\$129\/mo/);
    expect(careText).not.toMatch(/Founding|first 2 months are free/);
    expect(paymentLines(applied).join(" ")).not.toMatch(/Founding|\$960/);

    const summary = buildSummaryText(applied, DEFAULT_CONTACT);
    expect(summary).toContain("Published one-time price: $1,200");
    expect(summary).not.toMatch(/Founding|\$960/);
    expect(buildMailto(applied, DEFAULT_CONTACT)).not.toMatch(/Founding|%24960/);

    const blocked = calculate(input({ askFounding: true, care: "care", logoRefresh: true }), { today: OPEN });
    expect(blocked.care?.foundingMonthsFree).toBe(0);
  });
});

describe("care and running costs", () => {
  it("keeps Care Lite on Seed only", () => {
    const seed = calculate(input({ tier: "seed", contentPages: 1, mainAction: "link", care: "lite" }));
    expect(seed.care).toMatchObject({ id: "lite", cents: 15_000, interval: "year" });
    expect(careLines(seed).join(" ")).not.toMatch(/30 days/);
    expect(careLines(seed).join(" ")).toMatch(/\$75\/hr/);

    const essentials = calculate(input({ care: "lite" }));
    expect(essentials.care).toBeNull();
    expect(essentials.notices.some((notice) => notice.id === "care-lite-ignored")).toBe(true);
  });

  it("states Care and Care Plus hours, response, and the edit rate", () => {
    const care = calculate(input({ care: "care" }));
    const text = careLines(care).join(" ");
    expect(text).toMatch(/\$129\/mo/);
    expect(text).toMatch(/1 hour of edits a month/);
    expect(text).toMatch(/2 business days/);
    expect(text).toMatch(/30 days/);
    expect(text).toMatch(/\$75\/hr/);

    const plus = careLines(calculate(input({ care: "plus" }))).join(" ");
    expect(plus).toMatch(/\$249\/mo/);
    expect(plus).toMatch(/3 hours/);
    expect(plus).toMatch(/1 business day/);
  });

  it("picks the Framer plan from the package and whether a site is being replaced", () => {
    expect(calculate(input({ tier: "seed", contentPages: 1 })).framer).toBe("basic");
    expect(calculate(input()).framer).toBe("basic");
    expect(calculate(input({ hasExistingSite: true })).framer).toBe("basic-or-pro");
    expect(calculate(input({ tier: "optimum", contentPages: 5 })).framer).toBe("basic");
    expect(calculate(input({ tier: "optimum", contentPages: 5, hasExistingSite: true })).framer).toBe("pro");
    expect(calculate(input({ tier: "growth", contentPages: 6 })).framer).toBe("pro");
    expect(calculate(input({ tier: "custom" })).framer).toBe("none");
  });
});

describe("scope guidance", () => {
  it("leaves a straightforward package alone", () => {
    expect(calculate(input()).notices).toEqual([]);
    const seed = calculate(input({ tier: "seed", contentPages: 1, mainAction: "link", businessKind: "one-page" }));
    expect(seed.notices).toEqual([]);
  });

  it("moves trades, quote forms, and two extra pages off Seed", () => {
    const quote = calculate(input({ tier: "seed", contentPages: 1, mainAction: "quote-form" }));
    expect(quote.notices[0]).toMatchObject({ id: "seed-scope", suggestTier: "essentials" });
    expect(quote.notices[0].body).toMatch(/quote form/);

    const trades = calculate(
      input({ tier: "seed", contentPages: 1, mainAction: "link", businessKind: "trades" }),
    );
    expect(trades.notices[0].body).toMatch(/Trades/);
    expect(trades.notices[0].suggestTier).toBe("essentials");

    const pages = calculate(input({ tier: "seed", contentPages: 3, mainAction: "link" }));
    expect(pages.oneTimeCents).toBe(85_000);
    expect(pages.notices[0].body).toMatch(/\$850/);
    expect(pages.notices[0].body).toMatch(/\$1,200/);

    const oneExtra = calculate(input({ tier: "seed", contentPages: 2, mainAction: "link" }));
    expect(oneExtra.oneTimeCents).toBe(67_500);
    expect(oneExtra.notices).toEqual([]);
  });

  it("sends an existing site to Optimum", () => {
    const seed = calculate(input({ tier: "seed", contentPages: 1, mainAction: "link", hasExistingSite: true }));
    expect(seed.notices[0]).toMatchObject({ id: "seed-scope", suggestTier: "optimum" });
    expect(seed.notices[0].body).toMatch(/\$2,000/);
    expect(seed.notices[0].body).toMatch(/redirects/);

    const essentials = calculate(input({ hasExistingSite: true }));
    expect(essentials.notices[0]).toMatchObject({ id: "essentials-existing", suggestTier: "optimum" });
    expect(essentials.turnaround.join(" ")).toMatch(/mini-audit/);
  });

  it("points multiple forms at Growth", () => {
    const estimate = calculate(input({ multipleForms: true }));
    expect(estimate.notices[0]).toMatchObject({ id: "multiple-forms", suggestTier: "growth" });
    expect(estimate.oneTimeCents).toBe(120_000);
  });

  it("names Seed and package timelines without inventing the others", () => {
    const seed = calculate(input({ tier: "seed", contentPages: 1, mainAction: "link" })).turnaround.join(" ");
    expect(seed).toMatch(/2 business days/);
    expect(seed).toMatch(/5 business days/);
    expect(seed).toMatch(/3 PM ET/);

    const essentials = calculate(input()).turnaround.join(" ");
    expect(essentials).toMatch(/3 PM ET/);
    expect(essentials).not.toMatch(/2 business days/);
    expect(essentials).toMatch(/written quote/);
  });

  it("mentions the published upgrade differences", () => {
    expect(calculate(input({ tier: "seed", contentPages: 1, mainAction: "link" })).notes.join(" ")).toMatch(/\$700/);
    expect(calculate(input()).notes.join(" ")).toMatch(/\$800/);
  });
});

describe("summary email", () => {
  it("fills a mailto for leeph@leephstudio.com with the scope and a phone-call line", () => {
    const estimate = calculate(
      input({ serviceAreaPages: true, care: "care", contentPages: 4 }),
    );
    const href = buildMailto(estimate, {
      ...DEFAULT_CONTACT,
      business: "Ace Plumbing",
      callRequested: true,
      phone: "704-555-0134",
      name: "Pat Lee",
    });
    expect(href.startsWith("mailto:leeph@leephstudio.com?")).toBe(true);
    const parsed = new URL(href);
    expect(parsed.searchParams.get("subject")).toBe("Website quote — Ace Plumbing");
    const body = parsed.searchParams.get("body") ?? "";
    expect(body).toContain("Essentials");
    expect(body).toContain("$1,975");
    expect(body).toContain("Service-area pages, set of 5: $600");
    expect(body).toContain("Phone call requested: Yes");
    expect(body).toContain("704-555-0134");
    expect(body).toContain("Pat Lee");
    expect(body.toLowerCase()).not.toContain("zoom");
    expect(body.toLowerCase()).not.toContain("video");
    expect(body).not.toMatch(/Fiverr|Trade Starter|\bEPD\b/i);
  });

  it("says when a phone call was not requested", () => {
    const text = buildSummaryText(calculate(input()), DEFAULT_CONTACT);
    expect(text).toContain("Phone call requested: No");
    expect(text).toContain("Google Business Profile: included with Essentials.");
    expect(text).toContain("1 quote-request form");
  });
});

describe("embed height", () => {
  it("reports the element box, including when the app gets shorter", () => {
    const box = (height: number) => ({ getBoundingClientRect: () => ({ height }) });
    expect(embedContentHeight(box(900.2))).toBe(901);
    expect(embedContentHeight(box(1440))).toBe(1440);
    expect(embedContentHeight(box(640.1))).toBe(641);
    expect(embedContentHeight(null)).toBe(0);
  });
});

describe("links and tier changes", () => {
  it("reads a package link and ignores embed on its own", () => {
    expect(parseEstimateQuery("")).toBeNull();
    expect(parseEstimateQuery("?embed=1")).toBeNull();

    const growth = parseEstimateQuery("?tier=growth");
    expect(growth?.tier).toBe("growth");
    expect(growth?.contentPages).toBe(6);
    expect(growth?.multipleForms).toBe(true);

    expect(parseEstimateQuery("?tier=seed&pages=4")?.contentPages).toBe(4);
    expect(parseEstimateQuery("?tier=nope")?.tier).toBe("essentials");
    expect(parseEstimateQuery("?for=revamp")).toMatchObject({ tier: "optimum", hasExistingSite: true });
    expect(parseEstimateQuery("?tier=seed&for=trades")).toMatchObject({
      tier: "seed",
      businessKind: "trades",
      contentPages: 1,
    });
    expect(parseEstimateQuery("?pages=-3")?.contentPages).toBe(1);
    expect(parseEstimateQuery("?founding=1")).toBeNull();
    expect(parseEstimateQuery("?tier=optimum&founding=1&care=plus")).toMatchObject({
      tier: "optimum",
      askFounding: false,
      care: "plus",
      contentPages: 5,
    });
  });

  it("resets package-specific choices when the tier changes", () => {
    const seed = withTier({ ...DEFAULT_INPUT, care: "lite", contentPages: 8 }, "seed");
    expect(seed).toMatchObject({ tier: "seed", contentPages: 1, care: "lite", mainAction: "link" });

    const growth = withTier({ ...DEFAULT_INPUT, care: "lite" }, "growth");
    expect(growth).toMatchObject({
      tier: "growth",
      contentPages: 6,
      care: "none",
      multipleForms: true,
      mainAction: "simple-form",
    });

    const custom = withTier(
      { ...DEFAULT_INPUT, rush: true, serviceAreaPages: true, care: "care", copyPages: 2 },
      "custom",
    );
    expect(custom).toMatchObject({
      tier: "custom",
      rush: false,
      serviceAreaPages: false,
      care: "none",
      copyPages: 2,
    });
  });

  it("clears Growth-only multiple forms when switching down to Seed", () => {
    const fromGrowth = input({
      tier: "growth",
      multipleForms: true,
      contentPages: 6,
      mainAction: "simple-form",
    });
    const seed = withTier(fromGrowth, "seed");
    expect(seed.multipleForms).toBe(false);
    expect(seed.tier).toBe("seed");
    expect(calculate(seed).notices.some((notice) => notice.id === "multiple-forms")).toBe(false);

    expect(withTier(fromGrowth, "essentials").multipleForms).toBe(true);
  });
});
