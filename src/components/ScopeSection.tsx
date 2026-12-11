import { ADDONS, TIERS } from "../pricing/catalog";
import type { Estimate, EstimateInput, MainAction, PageLayout } from "../pricing/types";
import { formatMoney } from "../pricing/format";
import { Check, RadioChoices, Section, Stepper } from "./ui";

export function ScopeSection({
  input,
  estimate,
  onPatch,
  onPages,
}: {
  input: EstimateInput;
  estimate: Estimate;
  onPatch: (partial: Partial<EstimateInput>) => void;
  onPages: (pages: number) => void;
}) {
  const tier = TIERS[input.tier];
  const extra = estimate.pages.extra;
  const pagePrice =
    input.extraPageLayout === "custom" ? ADDONS.extraPageCustomCents : ADDONS.extraPageStandardCents;

  const pageHint =
    estimate.pages.included == null
      ? tier.pageNote
      : extra === 0
        ? tier.pageNote
        : `${extra} extra ${extra === 1 ? "page" : "pages"} at ${formatMoney(pagePrice)} each. ${tier.pageNote}`;

  const reviewHint =
    estimate.reviewsIncluded == null
      ? "Extra rounds are $250. The written quote says how many are included."
      : `${estimate.reviewsIncluded} ${estimate.reviewsIncluded === 1 ? "review round is" : "review rounds are"} included. Extra rounds are $250 each.`;

  return (
    <Section id="scope" step="02" title="Scope">
      <div className="stack">
        <Stepper
          id="pages"
          label={input.tier === "custom" ? "Screens to discuss" : input.tier === "essentials" ? "Content pages" : "Pages"}
          value={input.contentPages}
          min={1}
          max={20}
          onChange={onPages}
          hint={pageHint}
        />

        {extra > 0 ? (
          <RadioChoices<PageLayout>
            legend="Extra-page layout"
            name="layout"
            value={input.extraPageLayout}
            onChange={(layout) => onPatch({ extraPageLayout: layout })}
            options={[
              { value: "standard", label: "Standard layout", detail: "$175 a page" },
              { value: "custom", label: "Custom layout", detail: "$295 a page" },
            ]}
          />
        ) : null}

        <div>
          <Check
            checked={input.copyPages > 0}
            onChange={(checked) => onPatch({ copyPages: checked ? Math.max(1, input.contentPages) : 0 })}
            label="Write the copy"
            detail="$150 a page, or $600 for a set of 5."
          />
          {input.copyPages > 0 ? (
            <div className="inset">
              <Stepper
                id="copy-pages"
                label="Pages of copy"
                value={input.copyPages}
                min={1}
                max={20}
                onChange={(copyPages) => onPatch({ copyPages })}
                hint="A set of 5 is $600. Each page past that is $150."
              />
            </div>
          ) : null}
        </div>

        <RadioChoices<MainAction>
          legend="The main action on the site"
          name="action"
          value={input.mainAction}
          onChange={(mainAction) => onPatch({ mainAction })}
          options={[
            { value: "link", label: "Contact or booking link", detail: "Included on every package." },
            { value: "simple-form", label: "Simple contact form", detail: "One form. Included on Seed and up." },
            {
              value: "quote-form",
              label: "Quote form with service choices",
              detail: "Included with Essentials. Seed doesn't cover this.",
            },
          ]}
        />

        <Check
          checked={input.multipleForms}
          onChange={(multipleForms) => onPatch({ multipleForms })}
          label="More than one form"
          detail="Several forms are part of Growth, along with Careers and a CMS."
        />

        <Check
          checked={input.hasExistingSite}
          onChange={(hasExistingSite) => onPatch({ hasExistingSite })}
          label="There's a site to replace"
          detail="Moving content and keeping old addresses is Optimum. Redirects need Framer Pro, which you pay."
        />

        {input.tier === "essentials" ? (
          <p className="hint">
            Basic SEO is included, and so is a link to your Google Business Profile.
          </p>
        ) : (
          <Check
            checked={input.linkGoogleBusiness}
            onChange={(linkGoogleBusiness) => onPatch({ linkGoogleBusiness })}
            label="Link the Google Business Profile"
            detail="Basic SEO is included on every package. Profile linking is included with Essentials. On this package we'll confirm it in the quote."
          />
        )}

        {input.tier === "custom" ? (
          <p className="hint">Location pages on a custom build are part of the written quote.</p>
        ) : (
          <Check
            checked={input.serviceAreaPages}
            onChange={(serviceAreaPages) => onPatch({ serviceAreaPages })}
            label="Add 5 service-area pages"
            detail="A published set for trades, $600. Not five times the extra-page rate."
          />
        )}

        <Check
          checked={input.logoRefresh}
          onChange={(logoRefresh) => onPatch({ logoRefresh })}
          label="Refresh the logo"
          detail="$450. A cleanup or modernization, not a new identity."
        />

        <Stepper
          id="reviews"
          label="Extra review rounds"
          value={input.extraReviewRounds}
          min={0}
          max={6}
          onChange={(extraReviewRounds) => onPatch({ extraReviewRounds })}
          hint={reviewHint}
        />
      </div>
    </Section>
  );
}
