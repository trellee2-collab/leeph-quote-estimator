import { BUSINESS_KINDS, TIER_ORDER, TIERS } from "../pricing/catalog";
import { formatMoney } from "../pricing/format";
import type { BusinessKind, EstimateInput, Notice, TierId } from "../pricing/types";
import { ChoiceRow, cx, Notices } from "./ui";

export function ScopeStep({
  input,
  notices,
  intentOpen,
  onTier,
  onKind,
  onOpenIntent,
}: {
  input: EstimateInput;
  notices: Notice[];
  intentOpen: boolean;
  onTier: (tier: TierId) => void;
  onKind: (kind: BusinessKind) => void;
  onOpenIntent: () => void;
}) {
  return (
    <>
      <p className="kicker">Step 1 of 4</p>
      <h2 id="step-title" tabIndex={-1}>
        Which package fits?
      </h2>
      <p className="hint">Pick one. You can change it at any step.</p>
      <div className="step-body">
        <fieldset className="tiers">
          <legend className="sr">Package</legend>
          <div className="rows">
            {TIER_ORDER.map((id) => {
              const tier = TIERS[id];
              return (
                <ChoiceRow
                  key={id}
                  type="radio"
                  name="tier"
                  value={id}
                  checked={input.tier === id}
                  title={tier.name}
                  description={tier.cardLine}
                  price={tier.priceCents == null ? "Quote" : formatMoney(tier.priceCents)}
                  onSelect={() => onTier(id)}
                />
              );
            })}
          </div>
        </fieldset>
        {intentOpen ? (
          <div className="group">
            <span className="group-label" id="intent-label">
              What is it for?
            </span>
            <div className="chips" role="group" aria-labelledby="intent-label">
              {BUSINESS_KINDS.map((kind) => (
                <button
                  key={kind.id}
                  type="button"
                  className={cx("chip", input.businessKind === kind.id && "is-on")}
                  aria-pressed={input.businessKind === kind.id}
                  onClick={() => onKind(kind.id)}
                >
                  {kind.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <button type="button" className="link" onClick={onOpenIntent}>
            Not sure which fits? Start from what it’s for
          </button>
        )}
        <p className="footnote">
          Care is optional, from $129/mo. You pay Framer and your domain yourself, from $120/yr.
        </p>
        <Notices notices={notices} onSuggest={onTier} />
      </div>
    </>
  );
}
