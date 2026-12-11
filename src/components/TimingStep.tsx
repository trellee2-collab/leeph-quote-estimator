import { CARE_PLANS } from "../pricing/catalog";
import { formatCarePrice } from "../pricing/format";
import type { CareId, EstimateInput, Notice, Readiness, TierId } from "../pricing/types";
import { ChoiceRow, Notices, Segmented } from "./ui";

const CARE: { value: CareId; title: string; detail: string; price: string; seedOnly?: boolean; customOff?: boolean }[] = [
  {
    value: "none",
    title: "No care plan",
    detail: "You still own the site. Edits after launch are $75/hr, quoted first.",
    price: "—",
  },
  {
    value: "lite",
    title: "Care Lite",
    detail: "Seed only. One yearly pass and about an hour of updates.",
    price: formatCarePrice(CARE_PLANS.lite.cents, CARE_PLANS.lite.interval),
    seedOnly: true,
  },
  {
    value: "care",
    title: "Care",
    detail: "1 hour of edits a month. Reply within 2 business days.",
    price: formatCarePrice(CARE_PLANS.care.cents, CARE_PLANS.care.interval),
    customOff: true,
  },
  {
    value: "plus",
    title: "Care Plus",
    detail: "3 hours of edits a month. Reply within 1 business day.",
    price: formatCarePrice(CARE_PLANS.plus.cents, CARE_PLANS.plus.interval),
    customOff: true,
  },
];

export function TimingStep({
  input,
  notices,
  onPatch,
  onTier,
}: {
  input: EstimateInput;
  notices: Notice[];
  onPatch: (partial: Partial<EstimateInput>) => void;
  onTier: (tier: TierId) => void;
}) {
  const custom = input.tier === "custom";

  return (
    <>
      <p className="kicker">Step 3 of 4</p>
      <h2 id="step-title" tabIndex={-1}>
        Timing and care
      </h2>
      <p className="hint">Three quick choices. Standard and no care plan are fine for most.</p>
      <div className="step-body">
        <div className="group">
          <span className="group-label" id="schedule-label">
            Schedule
          </span>
          {custom ? (
            <p className="hint">
              Tell us if the timing is tight. Rush is 25% on a fixed package, so a custom build gets its schedule in the quote.
            </p>
          ) : (
            <Segmented<"standard" | "rush">
              name="schedule"
              labelId="schedule-label"
              tall
              value={input.rush ? "rush" : "standard"}
              onChange={(value) => onPatch({ rush: value === "rush" })}
              options={[
                {
                  value: "standard",
                  label: "Standard timeline",
                  small:
                    input.tier === "seed"
                      ? "Draft in 2 business days, launch about 5 after"
                      : "Dates named in the written quote",
                },
                {
                  value: "rush",
                  label: "Rush, about half the time",
                  small: "Adds 25% to the one-time build",
                },
              ]}
            />
          )}
        </div>
        <div className="group">
          <span className="group-label" id="readiness-label">
            Where the content stands
          </span>
          <Segmented<Readiness>
            name="readiness"
            labelId="readiness-label"
            value={input.readiness}
            onChange={(readiness) => onPatch({ readiness })}
            options={[
              { value: "ready", label: "Words and photos ready" },
              { value: "gathering", label: "Still gathering them" },
              { value: "need-copy", label: "We need you to write it" },
            ]}
          />
        </div>
        <fieldset className="group">
          <legend className="group-label">Care after launch</legend>
          <div className="rows">
            {CARE.map((plan) => {
              const disabled = (plan.seedOnly && input.tier !== "seed") || (plan.customOff && custom);
              return (
                <ChoiceRow
                  key={plan.value}
                  type="radio"
                  name="care"
                  value={plan.value}
                  checked={input.care === plan.value}
                  disabled={disabled}
                  title={plan.title}
                  description={plan.detail}
                  price={plan.price}
                  onSelect={() => onPatch({ care: plan.value })}
                />
              );
            })}
          </div>
        </fieldset>
        <Notices notices={notices} onSuggest={onTier} />
      </div>
    </>
  );
}
