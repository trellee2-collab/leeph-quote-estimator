import { BUSINESS_KINDS } from "./catalog";
import { DEFAULT_INPUT } from "./defaults";
import { clamp, whole } from "./number";
import { withTier } from "./selection";
import type {
  BusinessKind,
  CareId,
  EstimateInput,
  MainAction,
  PageLayout,
  Readiness,
  TierId,
} from "./types";

const TIERS: readonly TierId[] = ["seed", "essentials", "optimum", "growth", "custom"];
const KINDS: readonly BusinessKind[] = ["trades", "one-page", "revamp", "hiring", "product", "unsure"];
const ACTIONS: readonly MainAction[] = ["link", "simple-form", "quote-form"];
const CARE: readonly CareId[] = ["none", "lite", "care", "plus"];
const READY: readonly Readiness[] = ["ready", "gathering", "need-copy"];
const KNOWN = new Set([
  "tier",
  "pages",
  "layout",
  "copy",
  "action",
  "forms",
  "site",
  "gbp",
  "areas",
  "logo",
  "reviews",
  "rush",
  "care",
  "ready",
  "for",
]);

function isOneOf<T extends string>(value: string | null, options: readonly T[]): value is T {
  return value != null && (options as readonly string[]).includes(value);
}

function flag(value: string | null): boolean {
  return value === "1" || value === "true" || value === "yes";
}

/** Read a shared or embedded link. `embed` alone does not change the estimate. */
export function parseEstimateQuery(search: string): EstimateInput | null {
  const raw = search.startsWith("?") ? search.slice(1) : search;
  const params = new URLSearchParams(raw);
  const relevant = [...params.keys()].filter((key) => KNOWN.has(key));
  if (relevant.length === 0) return null;

  let next: EstimateInput = { ...DEFAULT_INPUT };
  const kind = params.get("for");
  if (isOneOf(kind, KINDS) && kind !== "unsure") {
    next.businessKind = kind;
    if (kind === "revamp") next.hasExistingSite = true;
  }

  const tier = params.get("tier");
  if (isOneOf(tier, TIERS)) {
    next = withTier(next, tier);
  } else if (isOneOf(kind, KINDS) && kind !== "unsure") {
    const mapped = BUSINESS_KINDS.find((item) => item.id === kind);
    if (mapped) next = withTier(next, mapped.tier);
  }

  if (params.has("pages")) {
    next.contentPages = clamp(whole(Number(params.get("pages"))), 1, 20);
  }
  const layout = params.get("layout");
  if (layout === "standard" || layout === "custom") {
    next.extraPageLayout = layout satisfies PageLayout;
  }
  if (params.has("copy")) next.copyPages = clamp(whole(Number(params.get("copy"))), 0, 20);
  if (isOneOf(params.get("action"), ACTIONS)) next.mainAction = params.get("action") as MainAction;
  if (params.get("forms") === "multiple") next.multipleForms = true;
  if (params.get("forms") === "one") next.multipleForms = false;
  if (params.has("site")) next.hasExistingSite = flag(params.get("site"));
  if (params.has("gbp")) next.linkGoogleBusiness = flag(params.get("gbp"));
  if (params.has("areas")) next.serviceAreaPages = flag(params.get("areas"));
  if (params.has("logo")) next.logoRefresh = flag(params.get("logo"));
  if (params.has("reviews")) next.extraReviewRounds = clamp(whole(Number(params.get("reviews"))), 0, 6);
  if (params.has("rush")) next.rush = flag(params.get("rush"));
  if (isOneOf(params.get("care"), CARE)) next.care = params.get("care") as CareId;
  next.askFounding = false;
  if (isOneOf(params.get("ready"), READY)) next.readiness = params.get("ready") as Readiness;

  return next;
}
