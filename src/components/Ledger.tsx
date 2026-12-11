import { TIERS } from "../pricing/catalog";
import { formatMoney } from "../pricing/format";
import type { Estimate } from "../pricing/types";
import {
  addonLines,
  ArrowRight,
  careLine,
  embedLinkProps,
  FinePrint,
  headline,
} from "./ui";

export function RunningLedger({
  estimate,
  mailto,
  copied,
  embed,
  onCopy,
}: {
  estimate: Estimate;
  mailto: string;
  copied: boolean;
  embed: boolean;
  onCopy: () => void;
}) {
  const head = headline(estimate);
  const linkProps = embedLinkProps(embed);

  return (
    <>
      <p className="kicker">Your estimate</p>
      <p className={`figure num ${head.kind}`} aria-live="polite">
        {head.text}
      </p>
      <p className="figure-note">
        {head.kind === "quote" ? "Custom builds are quoted in writing." : "One-time build, at published prices."}
      </p>
      <ul className="lines">
        {estimate.lines.map((line) => (
          <li key={line.id}>
            <span>{line.label}</span>
            <span className="amt num">{line.amountCents == null ? "Quoted later" : formatMoney(line.amountCents)}</span>
          </li>
        ))}
        {estimate.lines.length === 1 ? (
          <li className="muted">
            <span>Add-ons</span>
            <span>None yet</span>
          </li>
        ) : null}
        {estimate.oneTimeCents != null && estimate.lines.length > 1 ? (
          <li className="total">
            <span>Published total</span>
            <span className="amt num">{formatMoney(estimate.oneTimeCents)}</span>
          </li>
        ) : null}
      </ul>
      <p className="care-line">{careLine(estimate)}</p>
      <div className="actions">
        <a className="btn btn-primary" href={mailto} {...linkProps}>
          Email this estimate
        </a>
        <button type="button" className="btn btn-outline" onClick={onCopy}>
          {copied ? "Copied" : "Copy summary"}
        </button>
      </div>
      <p className="send-note">Starting estimate. We confirm the final scope in a free written quote.</p>
    </>
  );
}

export function PhoneBar({
  estimate,
  step,
  mailto,
  embed,
  onOpen,
  onNext,
}: {
  estimate: Estimate;
  step: 1 | 2 | 3 | 4;
  mailto: string;
  embed: boolean;
  onOpen: () => void;
  onNext: () => void;
}) {
  const head = headline(estimate);
  const count = addonLines(estimate).length;
  const addons = count === 0 ? "no add-ons" : `${count} add-on${count === 1 ? "" : "s"}`;
  const linkProps = embedLinkProps(embed);

  return (
    <div className="bar">
      <button
        type="button"
        className="sum"
        id="open-details"
        aria-haspopup="dialog"
        onClick={onOpen}
      >
        <span className="bar-price num" aria-live={step < 4 ? "polite" : undefined}>
          {head.text}
        </span>
        <span className="bar-sub">
          {TIERS[estimate.input.tier].name} · {addons} · <u>Details</u>
        </span>
      </button>
      {step < 4 ? (
        <button type="button" className="btn btn-primary" onClick={onNext}>
          Continue
          <ArrowRight />
        </button>
      ) : (
        <a className="btn btn-primary" href={mailto} {...linkProps}>
          Email estimate
        </a>
      )}
    </div>
  );
}

export function DetailsSheet({
  open,
  estimate,
  mailto,
  copied,
  embed,
  onClose,
  onCopy,
}: {
  open: boolean;
  estimate: Estimate;
  mailto: string;
  copied: boolean;
  embed: boolean;
  onClose: () => void;
  onCopy: () => void;
}) {
  return (
    <div
      className={open ? "sheet is-open" : "sheet"}
      id="details-sheet"
      role="dialog"
      aria-modal="true"
      aria-label="Your estimate"
      aria-hidden={open ? undefined : true}
    >
      <div className="sheet-head">
        <p className="kicker">Your estimate</p>
        <button type="button" className="btn btn-ghost" id="sheet-close" onClick={onClose}>
          Close
        </button>
      </div>
      <div className="sheet-body">
        <RunningLedger estimate={estimate} mailto={mailto} copied={copied} embed={embed} onCopy={onCopy} />
        <div className="sheet-fine">
          <FinePrint estimate={estimate} />
        </div>
      </div>
    </div>
  );
}
