import { CARE_PLANS, FRAMER, TIERS } from "./catalog";
import type { Contact, Estimate, MainAction, Readiness } from "./types";
import { formatCarePrice, formatMoney } from "./format";

const ACTION_LABEL: Record<MainAction, string> = {
  link: "Contact or booking link",
  "simple-form": "Simple contact form",
  "quote-form": "Quote form with service choices",
};

const READINESS_LABEL: Record<Readiness, string> = {
  ready: "Content is ready to send.",
  gathering: "Content is still being gathered.",
  "need-copy": "They would like help writing the copy.",
};

export function framerLines(estimate: Estimate): string[] {
  const domain = "The domain is paid by you, to your registrar. The price depends on the name.";
  switch (estimate.framer) {
    case "basic":
      return [
        `Framer Basic is ${formatMoney(FRAMER.basicCents)}/yr, paid by you, in your name.`,
        "Basic is enough when the site does not need redirects.",
        domain,
      ];
    case "pro":
      return [
        `Framer Pro is ${formatMoney(FRAMER.proCents)}/yr, paid by you, in your name.`,
        "Pro is required for Growth, and for a site that needs redirects.",
        domain,
      ];
    case "basic-or-pro":
      return [
        `A new Essentials site with no redirects uses Framer Basic at ${formatMoney(FRAMER.basicCents)}/yr.`,
        `If old addresses need to keep working, Framer Pro is ${formatMoney(FRAMER.proCents)}/yr.`,
        "You pay Framer directly, in your name.",
        domain,
      ];
    default:
      return ["Hosting and the domain depend on the build. We'll state both in the quote."];
  }
}

export function paymentLines(estimate: Estimate): string[] {
  const { payment } = estimate;
  if (payment.kind === "custom") {
    return ["We'll set the payment schedule in the written quote, before any work starts."];
  }

  const lines: string[] = [];
  if (payment.kind === "seed") {
    lines.push(
      `${formatMoney(payment.parts[0].cents)} at kickoff and ${formatMoney(payment.parts[1].cents)} before we publish. There isn't a 3-payment option at this price.`,
    );
  } else if (payment.kind === "essentials") {
    lines.push(
      `${formatMoney(payment.parts[0].cents)} at kickoff and ${formatMoney(payment.parts[1].cents)} before we publish, or 3 payments of ${formatMoney(40_000)}.`,
    );
  } else {
    lines.push(
      `${payment.parts.map((part) => `${part.label}: ${formatMoney(part.cents)}`).join(". ")}.`,
    );
  }

  if (payment.tradesMonthlyNote) {
    lines.push(
      "If you're a trade business, Optimum can instead be split into 3 monthly payments. We'll set the amounts in the quote. You own the site after the last payment.",
    );
  }
  lines.push("The deposit is non-refundable once design starts.");
  lines.push("We publish the site and transfer ownership only after the final payment.");
  return lines;
}

export function careLines(estimate: Estimate): string[] {
  if (!estimate.care) return ["No care plan selected. Care is optional. The site is still yours once it's paid in full."];
  const plan = CARE_PLANS[estimate.care.id];
  const price = formatCarePrice(estimate.care.cents, estimate.care.interval);
  if (estimate.care.id === "lite") {
    return [
      `${plan.name}, ${price}. Only with Seed.`,
      "One yearly pass: hours, dates, the footer year, links, the form or booking link, about an hour of text or photo swaps, and a check that Framer and the domain will renew.",
      "Anything else is $75/hr, quoted in writing before we start.",
    ];
  }
  const lines = [
    `${plan.name}, ${price}, billed monthly in advance. First invoice at launch.`,
    `${plan.hours}. Hours do not roll over.`,
    `We reply ${plan.response.toLowerCase()}.`,
    "Extra edits are $75/hr, quoted before we start.",
    "Month to month, with 30 days' notice to cancel. You still pay Framer.",
  ];
  return lines;
}

function priceLead(estimate: Estimate): string {
  if (estimate.display.kind === "exact") {
    return `Published one-time price: ${formatMoney(estimate.display.cents)}`;
  }
  if (estimate.display.kind === "range") {
    return `Published one-time price: ${formatMoney(estimate.display.highCents)}`;
  }
  if (estimate.display.addonCents > 0) {
    return `Build price: written quote. Published add-ons selected: ${formatMoney(estimate.display.addonCents)}.`;
  }
  return "Build price: written quote. No published add-on is selected.";
}

function gbpLine(estimate: Estimate): string {
  if (estimate.input.tier === "essentials") {
    return "Google Business Profile: included with Essentials.";
  }
  if (estimate.input.linkGoogleBusiness) {
    return "Google Business Profile: please confirm it in the quote. Linking it is included with Essentials.";
  }
  return "Google Business Profile: not requested beyond the package.";
}

function isPublicLine(line: string): boolean {
  return !/founding/i.test(line);
}

export function publicNotes(estimate: Estimate): string[] {
  return estimate.notes.filter(isPublicLine);
}

export function publicNotices(estimate: Estimate): Estimate["notices"] {
  return estimate.notices.filter((notice) => !notice.id.startsWith("founding") && isPublicLine(notice.body));
}

function blank(value: string): string {
  const clean = value.replace(/\s+/g, " ").trim();
  return clean.length > 0 ? clean : "Not given";
}

export function buildSummaryText(estimate: Estimate, contact: Contact): string {
  const tier = TIERS[estimate.input.tier];
  const input = estimate.input;
  const pages =
    tier.includedPages == null
      ? `Screens to discuss: ${input.contentPages}`
      : `Pages: ${input.contentPages} selected, ${tier.includedPages} included${estimate.pages.extra > 0 ? `, ${estimate.pages.extra} extra (${input.extraPageLayout} layout)` : ""}`;

  const lines = [
    "Leeph Studio website quote",
    "Charlotte, NC-based. Working with businesses anywhere.",
    "",
    `Package: ${tier.name}`,
    priceLead(estimate),
    "",
    "Breakdown",
    ...estimate.lines.map((line) => {
      const amount = line.amountCents == null ? "Quoted later" : formatMoney(line.amountCents);
      return `- ${line.label}: ${amount}`;
    }),
    "",
    "Scope",
    `- ${pages}`,
    `- Main action: ${ACTION_LABEL[input.mainAction]}`,
    `- More than one form: ${input.multipleForms ? "Yes" : "No"}`,
    `- Copywriting pages: ${input.copyPages}`,
    `- Existing site: ${input.hasExistingSite ? "Yes" : "No"}`,
    `- ${gbpLine(estimate)}`,
    `- Service-area page set: ${input.serviceAreaPages ? "Yes, $600" : "No"}`,
    `- Logo refresh: ${input.logoRefresh ? "Yes. Cleanup or modernization, not a new identity." : "No"}`,
    `- Extra review rounds: ${input.extraReviewRounds}${estimate.reviewsIncluded ? ` (${estimate.reviewsIncluded} included)` : ""}`,
    `- Rush: ${input.rush ? "Yes" : "No"}`,
    `- ${READINESS_LABEL[input.readiness]}`,
    "",
    "Care",
    ...careLines(estimate).map((line) => `- ${line}`),
    "",
    "You also pay",
    ...framerLines(estimate).map((line) => `- ${line}`),
    "",
    "Payment",
    ...paymentLines(estimate).map((line) => `- ${line}`),
    "",
    "Timing",
    ...estimate.turnaround.map((line) => `- ${line}`),
    "",
    "Included",
    ...estimate.included.map((line) => `- ${line}`),
    "",
    "Notes",
    ...publicNotes(estimate).map((line) => `- ${line}`),
    ...publicNotices(estimate).map((notice) => `- ${notice.body}`),
    "",
    `Phone call requested: ${contact.callRequested ? "Yes" : "No"}`,
    `Name: ${blank(contact.name)}`,
    `Business: ${blank(contact.business)}`,
    `Email: ${blank(contact.email)}`,
    `Phone: ${blank(contact.phone)}`,
    `Website: ${contact.noWebsite ? "No website yet" : blank(contact.website)}`,
    "",
    "Note",
    blank(contact.note).slice(0, 500),
  ];

  return lines.join("\n");
}

export function buildMailto(estimate: Estimate, contact: Contact): string {
  const business = contact.business.replace(/\s+/g, " ").trim();
  const subject = business
    ? `Website quote — ${business}`
    : `Website quote — ${TIERS[estimate.input.tier].name}`;
  const body = buildSummaryText(estimate, contact);
  return `mailto:leeph@leephstudio.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
