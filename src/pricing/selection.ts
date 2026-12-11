import { TIERS } from "./catalog";
import { DEFAULT_ACTION } from "./defaults";
import { whole } from "./number";
import type { EstimateInput, TierId } from "./types";

/** Switch packages without carrying add-ons that the new package does not allow. */
export function withTier(input: EstimateInput, tier: TierId): EstimateInput {
  const contentPages =
    tier === "custom"
      ? Math.max(1, whole(input.contentPages))
      : (TIERS[tier].includedPages ?? 1);
  const copyCap = tier === "custom" ? input.copyPages : contentPages;
  let care = input.care;
  if (tier === "custom") care = "none";
  else if (tier !== "seed" && care === "lite") care = "none";

  return {
    ...input,
    tier,
    contentPages,
    copyPages: Math.min(whole(input.copyPages), whole(copyCap)),
    mainAction: DEFAULT_ACTION[tier],
    multipleForms: tier === "growth" ? true : input.multipleForms,
    rush: tier === "custom" ? false : input.rush,
    serviceAreaPages: tier === "custom" ? false : input.serviceAreaPages,
    care,
  };
}
