import type { CareId, EstimateInput, Notice, Readiness, TierId } from "../pricing/types";
import { Notices, RadioChoices, Section } from "./ui";

export function TimingSection({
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
    <Section id="timing" step="03" title="Timing and care">
      <div className="stack">
        <RadioChoices<Readiness>
          legend="Where the content stands"
          name="readiness"
          value={input.readiness}
          onChange={(readiness) => onPatch({ readiness })}
          options={[
            { value: "ready", label: "The words and photos are ready" },
            { value: "gathering", label: "We're still gathering them" },
            { value: "need-copy", label: "We need you to write the copy" },
          ]}
        />

        {custom ? (
          <p className="hint">
            Tell us if the timing is tight. Rush is 25% on a fixed package, so a custom build gets its schedule in the quote.
          </p>
        ) : (
          <RadioChoices<"standard" | "rush">
            legend="Schedule"
            name="schedule"
            value={input.rush ? "rush" : "standard"}
            onChange={(value) => onPatch({ rush: value === "rush" })}
            options={[
              {
                value: "standard",
                label: "Standard timeline",
                detail:
                  input.tier === "seed"
                    ? "First draft in 2 business days once we have your content and the deposit. Launch about 5 business days after that."
                    : "We'll name the dates in the written quote.",
              },
              {
                value: "rush",
                label: "Rush, about half the time",
                detail: "Adds 25% to the one-time build. It does not change Care.",
              },
            ]}
          />
        )}

        <RadioChoices<CareId>
          legend="Care after launch"
          name="care"
          value={input.care}
          onChange={(care) => onPatch({ care })}
          options={[
            { value: "none", label: "No care plan", detail: "You still own the site. Edits after launch are $75/hr, quoted first." },
            {
              value: "lite",
              label: "Care Lite, $150/yr",
              detail: "Seed only. One yearly pass for hours, dates, links, and about an hour of updates.",
              disabled: input.tier !== "seed",
            },
            {
              value: "care",
              label: "Care, $129/mo",
              detail: "1 hour of edits a month. We reply within 2 business days. Hours don't roll over.",
              disabled: custom,
            },
            {
              value: "plus",
              label: "Care Plus, $249/mo",
              detail: "3 hours of edits a month. We reply within 1 business day.",
              disabled: custom,
            },
          ]}
        />
      </div>
      <Notices notices={notices} onSuggest={onTier} />
    </Section>
  );
}
