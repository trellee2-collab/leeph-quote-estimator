import { CARE_PLANS, TIERS } from "../pricing/catalog";
import { careLines, framerLines, paymentLines, publicNotes } from "../pricing/present";
import type { Estimate } from "../pricing/types";
import { formatCarePrice, formatMoney } from "../pricing/format";

function priceText(estimate: Estimate): { text: string; kind: "exact" | "quote" } {
  if (estimate.display.kind === "quote") return { text: "Written quote", kind: "quote" };
  const cents = estimate.display.kind === "range" ? estimate.display.highCents : estimate.display.cents;
  return { text: formatMoney(cents), kind: "exact" };
}

export function SummaryPanel({
  estimate,
  mailto,
  copied,
  open,
  embed,
  onCopy,
  onToggle,
}: {
  estimate: Estimate;
  mailto: string;
  copied: boolean;
  open: boolean;
  embed: boolean;
  onCopy: () => void;
  onToggle: () => void;
}) {
  const price = priceText(estimate);
  const tier = TIERS[estimate.input.tier];
  const care = estimate.care ? CARE_PLANS[estimate.care.id] : null;

  return (
    <aside className={open ? "summary is-open" : "summary"} aria-label="Your estimate">
      <div className="summary-details">
        <p className="eyebrow">One-time build</p>
        <p className={`figure ${price.kind}`} data-testid="one-time-total" aria-live="polite">
          <span key={price.text} className="figure-in">
            {price.text}
          </span>
        </p>
        {price.kind === "quote" ? (
          <p className="figure-note">
            {estimate.display.kind === "quote" && estimate.display.addonCents > 0
              ? `Published add-ons selected: ${formatMoney(estimate.display.addonCents)}. The build itself is quoted after we scope it.`
              : "Custom code builds are quoted in writing. We won't put a number on the build until then."}
          </p>
        ) : (
          <p className="figure-note">Published price for this scope. The free quote confirms it in writing.</p>
        )}

        <ul className="lines">
          {estimate.lines.map((line) => (
            <li key={line.id}>
              <span>{line.label}</span>
              <span className="amt">{line.amountCents == null ? "Quoted later" : formatMoney(line.amountCents)}</span>
            </li>
          ))}
          {estimate.oneTimeCents != null ? (
            <li className="total-row">
              <span>Published total</span>
              <span className="amt">{formatMoney(estimate.oneTimeCents)}</span>
            </li>
          ) : null}
        </ul>

        <section className="block">
          <h3>Care</h3>
          <ul className="plain">
            {careLines(estimate).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>

        <div className="actions">
          <a className="button button-primary" href={mailto} target={embed ? "_blank" : undefined} rel={embed ? "noopener noreferrer" : undefined}>
            Request this free quote
          </a>
          <button type="button" className="button button-secondary" onClick={onCopy}>
            {copied ? "Copied" : "Copy estimate"}
          </button>
          <p className="hint">Opens your email to leeph@leephstudio.com with this scope filled in.</p>
        </div>

        <section className="block">
          <h3>You also pay</h3>
          <ul className="plain">
            {framerLines(estimate).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>

        <section className="block">
          <h3>How you can pay</h3>
          <ul className="plain">
            {paymentLines(estimate).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>

        <section className="block">
          <h3>Timing</h3>
          <ul className="plain">
            {estimate.turnaround.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>

        <section className="block">
          <h3>Included with {tier.name}</h3>
          <ul className="plain">
            {estimate.included.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>

        {publicNotes(estimate).length > 0 ? (
          <section className="block">
            <h3>Good to know</h3>
            <ul className="plain">
              {publicNotes(estimate).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      <div className="summary-bar">
        <div className="bar-top">
          <div>
            <p className="bar-price" data-testid="mobile-total">
              {price.text}
            </p>
            <p className="bar-sub">
              {care && estimate.care
                ? `${care.name} ${formatCarePrice(estimate.care.cents, estimate.care.interval)}`
                : price.kind === "quote"
                  ? "Build quoted in writing"
                  : "One-time build"}
            </p>
          </div>
          <div className="bar-links">
            <button type="button" className="details-toggle" onClick={onCopy}>
              {copied ? "Copied" : "Copy"}
            </button>
            <button type="button" className="details-toggle" aria-expanded={open} onClick={onToggle}>
              {open ? "Close" : "Details"}
            </button>
          </div>
        </div>
        <a className="button button-primary" href={mailto} target={embed ? "_blank" : undefined} rel={embed ? "noopener noreferrer" : undefined}>
          Request this free quote
        </a>
      </div>
    </aside>
  );
}
