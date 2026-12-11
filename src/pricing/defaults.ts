import type { Contact, EstimateInput, MainAction, TierId } from "./types";

export const DEFAULT_INPUT: EstimateInput = {
  tier: "essentials",
  businessKind: "unsure",
  contentPages: 3,
  extraPageLayout: "standard",
  copyPages: 0,
  mainAction: "quote-form",
  multipleForms: false,
  hasExistingSite: false,
  linkGoogleBusiness: false,
  serviceAreaPages: false,
  logoRefresh: false,
  extraReviewRounds: 0,
  rush: false,
  care: "none",
  askFounding: false,
  readiness: "ready",
};

export const DEFAULT_CONTACT: Contact = {
  name: "",
  business: "",
  email: "",
  phone: "",
  website: "",
  noWebsite: false,
  callRequested: false,
  note: "",
};

export const DEFAULT_ACTION: Record<TierId, MainAction> = {
  seed: "link",
  essentials: "quote-form",
  optimum: "simple-form",
  growth: "simple-form",
  custom: "link",
};
