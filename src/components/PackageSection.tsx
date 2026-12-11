import { BUSINESS_KINDS, TIER_ORDER, TIERS } from "../pricing/catalog";
import { formatMoney } from "../pricing/format";
import type { BusinessKind, EstimateInput, Notice, TierId } from "../pricing/types";
import { CheckMark, Notices, Section } from "./ui";

export function PackageSection({
  input,
  notices,
  onTier,
  onKind,
}: {
  input: EstimateInput;
  notices: Notice[];
  onTier: (tier: TierId) => void;
  onKind: (kind: BusinessKind) => void;
}) {
  return (
    <Section id="package" step="01" title="Package">
      <p className="hint section-intro">What is this for? We'll open the closest package. You can change it.</p>
      <div className="chips" role="group" aria-label="What the site is for">
        {BUSINESS_KINDS.map((kind) => (
          <button
            key={kind.id}
            type="button"
            className="chip"
            aria-pressed={input.businessKind === kind.id}
            onClick={() => onKind(kind.id)}
          >
            {kind.label}
          </button>
        ))}
      </div>
      <div className="tiers" role="radiogroup" aria-labelledby="package-title">
        {TIER_ORDER.map((id) => {
          const tier = TIERS[id];
          const selected = input.tier === id;
          return (
            <label key={id} className="tier" data-selected={selected ? "true" : "false"}>
              <input type="radio" name="tier" value={id} checked={selected} onChange={() => onTier(id)} />
              <CheckMark selected={selected} />
              <span className="tier-copy">
                <span className="tier-name">{tier.name}</span>
                <span className="tier-line">{tier.cardLine}</span>
              </span>
              <span className="tier-price">{tier.priceCents == null ? "Quote" : formatMoney(tier.priceCents)}</span>
            </label>
          );
        })}
      </div>
      <p className="hint">
        Care is optional, from $129/mo. You pay Framer and your domain yourself, from $120/yr.
      </p>
      <Notices notices={notices} onSuggest={onTier} />
    </Section>
  );
}
