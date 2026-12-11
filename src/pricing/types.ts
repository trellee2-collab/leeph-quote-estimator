export type TierId = "seed" | "essentials" | "optimum" | "growth" | "custom";

export type BusinessKind =
  | "trades"
  | "one-page"
  | "revamp"
  | "hiring"
  | "product"
  | "unsure";

export type MainAction = "link" | "simple-form" | "quote-form";

export type PageLayout = "standard" | "custom";

export type CareId = "none" | "lite" | "care" | "plus";

export type Readiness = "ready" | "gathering" | "need-copy";

export type EstimateInput = {
  tier: TierId;
  businessKind: BusinessKind;
  contentPages: number;
  extraPageLayout: PageLayout;
  copyPages: number;
  mainAction: MainAction;
  multipleForms: boolean;
  hasExistingSite: boolean;
  linkGoogleBusiness: boolean;
  serviceAreaPages: boolean;
  logoRefresh: boolean;
  extraReviewRounds: number;
  rush: boolean;
  care: CareId;
  askFounding: boolean;
  readiness: Readiness;
};

export type Contact = {
  name: string;
  business: string;
  email: string;
  phone: string;
  website: string;
  noWebsite: boolean;
  callRequested: boolean;
  note: string;
};

export type LineItem = {
  id: string;
  label: string;
  amountCents: number | null;
};

export type PriceDisplay =
  | { kind: "exact"; cents: number }
  | { kind: "range"; lowCents: number; highCents: number }
  | { kind: "quote"; addonCents: number };

export type CareQuote = {
  id: Exclude<CareId, "none">;
  cents: number;
  interval: "month" | "year";
  foundingMonthsFree: number;
};

export type FramerRequirement = "basic" | "pro" | "basic-or-pro" | "none";

export type PaymentKind = "seed" | "essentials" | "half" | "milestone" | "custom";

export type PaymentPart = {
  label: string;
  cents: number;
};

export type PaymentQuote = {
  kind: PaymentKind;
  parts: PaymentPart[];
  tradesMonthlyNote: boolean;
  foundingParts: PaymentPart[] | null;
};

export type Notice = {
  id: string;
  suggestTier?: TierId;
  body: string;
};

export type Estimate = {
  input: EstimateInput;
  lines: LineItem[];
  oneTimeCents: number | null;
  addonCents: number;
  display: PriceDisplay;
  care: CareQuote | null;
  framer: FramerRequirement;
  payment: PaymentQuote;
  notices: Notice[];
  notes: string[];
  turnaround: string[];
  included: string[];
  pages: {
    included: number | null;
    selected: number;
    extra: number;
    privacyIncluded: boolean;
  };
  reviewsIncluded: number | null;
  foundingApplied: boolean;
};
