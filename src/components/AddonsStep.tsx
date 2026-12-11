import { ADDONS, TIERS } from "../pricing/catalog";
import { formatMoney } from "../pricing/format";
import type { Estimate, EstimateInput, MainAction, Notice, PageLayout, TierId } from "../pricing/types";
import { Chevron, ChoiceRow, HintRow, Notices, Segmented, Stepper } from "./ui";

const ACTIONS: { value: MainAction; title: string; detail: string }[] = [
  { value: "link", title: "Contact or booking link", detail: "Included on every package." },
  { value: "simple-form", title: "Simple contact form", detail: "One form. Included on Seed and up." },
  {
    value: "quote-form",
    title: "Quote form with service choices",
    detail: "Included with Essentials. Seed doesn’t cover this.",
  },
];

export function AddonsStep({
  input,
  estimate,
  notices,
  detailsOpen,
  onPatch,
  onPages,
  onTier,
  onDetails,
}: {
  input: EstimateInput;
  estimate: Estimate;
  notices: Notice[];
  detailsOpen: boolean;
  onPatch: (partial: Partial<EstimateInput>) => void;
  onPages: (pages: number) => void;
  onTier: (tier: TierId) => void;
  onDetails: (open: boolean) => void;
}) {
  const tier = TIERS[input.tier];
  const custom = input.tier === "custom";
  const pageLabel = custom ? "Screens to discuss" : input.tier === "essentials" ? "Content pages" : "Pages";
  const copyLine = estimate.lines.find((line) => line.id === "copy");
  const copyPrice = input.copyPages > 0 ? formatMoney(copyLine?.amountCents ?? 0) : `From ${formatMoney(ADDONS.copyPerPageCents)}`;
  const included = estimate.reviewsIncluded;
  const reviewHint =
    (included != null ? `${included} review ${included === 1 ? "round is" : "rounds are"} included. ` : "") +
    "Extra rounds are $250 each.";
  const action = ACTIONS.find((item) => item.value === input.mainAction) ?? ACTIONS[0];
  const summary = `${action.title} · ${input.multipleForms ? "Several forms" : "One form"} · ${input.hasExistingSite ? "Replacing a site" : "New site"}`;

  return (
    <>
      <p className="kicker">Step 2 of 4</p>
      <h2 id="step-title" tabIndex={-1}>
        Anything to add?
      </h2>
      <p className="hint">All optional. Skip what you don’t need.</p>
      <div className="step-body">
        <div className="rows">
          <Stepper
            id="pages"
            label={pageLabel}
            hint={tier.pageNote}
            value={input.contentPages}
            min={1}
            max={20}
            onChange={onPages}
          />
          {estimate.pages.extra > 0 ? (
            <div className="row choice-row">
              <span className="group-label" id="layout-label">
                Extra-page layout
              </span>
              <Segmented<PageLayout>
                name="layout"
                labelId="layout-label"
                value={input.extraPageLayout}
                onChange={(extraPageLayout) => onPatch({ extraPageLayout })}
                options={[
                  { value: "standard", label: "Standard layout", small: `${formatMoney(ADDONS.extraPageStandardCents)} a page` },
                  { value: "custom", label: "Custom layout", small: `${formatMoney(ADDONS.extraPageCustomCents)} a page` },
                ]}
              />
            </div>
          ) : null}
          <ChoiceRow
            type="checkbox"
            name="copy"
            value="copy"
            checked={input.copyPages > 0}
            title="Write the copy"
            description="$150 a page, or $600 for a set of 5."
            price={copyPrice}
            onSelect={() => onPatch({ copyPages: input.copyPages > 0 ? 0 : Math.max(1, input.contentPages) })}
          />
          {input.copyPages > 0 ? (
            <Stepper
              id="copyp"
              label="Pages of copy"
              hint="A set of 5 is $600. Each page past that is $150."
              value={input.copyPages}
              min={1}
              max={20}
              onChange={(copyPages) => onPatch({ copyPages })}
            />
          ) : null}
          {custom ? (
            <HintRow>Location pages on a custom build are part of the written quote.</HintRow>
          ) : (
            <ChoiceRow
              type="checkbox"
              name="areas"
              value="areas"
              checked={input.serviceAreaPages}
              title="Add 5 service-area pages"
              description="A published set for trades. Not five times the extra-page rate."
              price={formatMoney(ADDONS.serviceAreaSetCents)}
              onSelect={() => onPatch({ serviceAreaPages: !input.serviceAreaPages })}
            />
          )}
          <ChoiceRow
            type="checkbox"
            name="logo"
            value="logo"
            checked={input.logoRefresh}
            title="Refresh the logo"
            description="A cleanup or modernization, not a new identity."
            price={formatMoney(ADDONS.logoRefreshCents)}
            onSelect={() => onPatch({ logoRefresh: !input.logoRefresh })}
          />
          <Stepper
            id="reviews"
            label="Extra review rounds"
            hint={reviewHint}
            value={input.extraReviewRounds}
            min={0}
            max={6}
            onChange={(extraReviewRounds) => onPatch({ extraReviewRounds })}
          />
        </div>

        <details
          className="more"
          open={detailsOpen}
          onToggle={(event) => onDetails(event.currentTarget.open)}
        >
          <summary>
            <span>
              <span className="name">Site details</span>
              <span className="desc">{summary}</span>
            </span>
            <Chevron />
          </summary>
          <div className="more-body">
            <div className="group">
              <span className="group-label">The main action on the site</span>
              <div className="rows">
                {ACTIONS.map((item) => (
                  <ChoiceRow
                    key={item.value}
                    type="radio"
                    name="action"
                    value={item.value}
                    checked={input.mainAction === item.value}
                    title={item.title}
                    description={item.detail}
                    onSelect={() => onPatch({ mainAction: item.value })}
                  />
                ))}
              </div>
            </div>
            <div className="group">
              <div className="rows">
                <ChoiceRow
                  type="checkbox"
                  name="forms"
                  value="forms"
                  checked={input.multipleForms}
                  title="More than one form"
                  description="Several forms are part of Growth, along with Careers and a CMS."
                  onSelect={() => onPatch({ multipleForms: !input.multipleForms })}
                />
                <ChoiceRow
                  type="checkbox"
                  name="site"
                  value="site"
                  checked={input.hasExistingSite}
                  title="There’s a site to replace"
                  description="Moving content and keeping old addresses is Optimum. Redirects need Framer Pro, which you pay."
                  onSelect={() => onPatch({ hasExistingSite: !input.hasExistingSite })}
                />
                {input.tier === "essentials" ? (
                  <HintRow>Basic SEO is included, and so is a link to your Google Business Profile.</HintRow>
                ) : (
                  <ChoiceRow
                    type="checkbox"
                    name="gbp"
                    value="gbp"
                    checked={input.linkGoogleBusiness}
                    title="Link the Google Business Profile"
                    description="Basic SEO is included on every package. Profile linking is included with Essentials. On this package we’ll confirm it in the quote."
                    onSelect={() => onPatch({ linkGoogleBusiness: !input.linkGoogleBusiness })}
                  />
                )}
              </div>
            </div>
          </div>
        </details>
        <Notices notices={notices} onSuggest={onTier} />
      </div>
    </>
  );
}
