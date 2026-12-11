import { Fragment } from "react";
import { TIERS } from "../pricing/catalog";
import { formatMoney } from "../pricing/format";
import type { Contact, Estimate } from "../pricing/types";
import { addonLines, carePlain, Chevron, embedLinkProps, headline } from "./ui";

export function EstimateStep({
  estimate,
  contact,
  contactOpen,
  mailto,
  copied,
  embed,
  onContact,
  onContactOpen,
  onCopy,
  onEdit,
}: {
  estimate: Estimate;
  contact: Contact;
  contactOpen: boolean;
  mailto: string;
  copied: boolean;
  embed: boolean;
  onContact: (contact: Contact) => void;
  onContactOpen: (open: boolean) => void;
  onCopy: () => void;
  onEdit: (step: 1 | 2 | 3) => void;
}) {
  const tier = TIERS[estimate.input.tier];
  const adds = addonLines(estimate);
  const addSum = adds.reduce((sum, line) => sum + (line.amountCents ?? 0), 0);
  const rush = estimate.lines.find((line) => line.id === "rush");
  const care = carePlain(estimate);
  const head = headline(estimate);
  const linkProps = embedLinkProps(embed);

  function patch(partial: Partial<Contact>) {
    onContact({ ...contact, ...partial });
  }

  return (
    <>
      <p className="kicker">Step 4 of 4</p>
      <h2 id="step-title" tabIndex={-1}>
        Your estimate
      </h2>
      <p className="hint">Check it, then email it to us. Nothing is sent until you send that email.</p>
      <div className="step-body">
        <ul className="recap">
          <li>
            <span className="k">Package</span>
            <span className="v">{tier.name}</span>
            <span className="amt num">{tier.priceCents == null ? "Quoted later" : formatMoney(tier.priceCents)}</span>
            <button type="button" className="link" onClick={() => onEdit(1)}>
              Edit<span className="sr"> package</span>
            </button>
          </li>
          <li>
            <span className="k">Add-ons</span>
            <span className="v">
              {adds.length === 0
                ? "None"
                : adds.map((line, index) =>
                    index === 0 ? (
                      <Fragment key={line.id}>{line.label}</Fragment>
                    ) : (
                      <span key={line.id}>{line.label}</span>
                    ),
                  )}
            </span>
            <span className="amt num">{adds.length ? formatMoney(addSum) : "—"}</span>
            <button type="button" className="link" onClick={() => onEdit(2)}>
              Edit<span className="sr"> add-ons</span>
            </button>
          </li>
          <li>
            <span className="k">Timing</span>
            <span className="v">
              {rush ? "Rush, +25%" : "Standard timeline"}
              <span>{care ?? "No care plan"}</span>
            </span>
            <span className="amt num">{rush && rush.amountCents != null ? formatMoney(rush.amountCents) : "—"}</span>
            <button type="button" className="link" onClick={() => onEdit(3)}>
              Edit<span className="sr"> timing and care</span>
            </button>
          </li>
        </ul>
        <div className="grand">
          <span className="label">{head.kind === "quote" ? "Build price" : "One-time build"}</span>
          <span className="figure num" aria-live="polite">
            {head.text}
          </span>
        </div>
        <p className="grand-note">
          {head.kind === "quote"
            ? "Custom builds are quoted in writing after we scope them."
            : "Published price for this scope. The free quote confirms it in writing."}
          {care ? ` Plus ${care}.` : ""}
        </p>
        <details
          className="more contact-more"
          open={contactOpen}
          onToggle={(event) => onContactOpen(event.currentTarget.open)}
        >
          <summary>
            <span>
              <span className="name">Add your details</span>
              <span className="desc">Optional. They go into the email, nothing else.</span>
            </span>
            <Chevron />
          </summary>
          <div className="more-body">
            <div className="fields">
              <label className="field">
                <span>Your name</span>
                <input
                  type="text"
                  autoComplete="name"
                  value={contact.name}
                  onChange={(event) => patch({ name: event.target.value })}
                />
              </label>
              <label className="field">
                <span>Business name</span>
                <input
                  type="text"
                  autoComplete="organization"
                  value={contact.business}
                  onChange={(event) => patch({ business: event.target.value })}
                />
              </label>
              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={contact.email}
                  onChange={(event) => patch({ email: event.target.value })}
                />
              </label>
              <label className="field">
                <span>Phone, if you want a call</span>
                <input
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  value={contact.phone}
                  onChange={(event) => patch({ phone: event.target.value })}
                />
              </label>
              <label className="field wide">
                <span>Current website</span>
                <input
                  type="url"
                  inputMode="url"
                  placeholder="https://"
                  value={contact.website}
                  disabled={contact.noWebsite}
                  onChange={(event) => patch({ website: event.target.value })}
                />
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={contact.noWebsite}
                  onChange={(event) =>
                    patch({
                      noWebsite: event.target.checked,
                      website: event.target.checked ? "" : contact.website,
                    })
                  }
                />
                No website yet
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={contact.callRequested}
                  onChange={(event) => patch({ callRequested: event.target.checked })}
                />
                Please call me about this
              </label>
              <label className="field wide">
                <span>Anything we should know</span>
                <textarea
                  rows={4}
                  maxLength={500}
                  value={contact.note}
                  onChange={(event) => patch({ note: event.target.value })}
                />
              </label>
            </div>
          </div>
        </details>
        <div className="cta-row">
          <a className="btn btn-primary" href={mailto} {...linkProps}>
            Email this estimate
          </a>
          <button type="button" className="btn btn-outline" onClick={onCopy}>
            {copied ? "Copied" : "Copy summary"}
          </button>
        </div>
        <p className="footnote">Opens your email to leeph@leephstudio.com with this scope filled in.</p>
      </div>
    </>
  );
}
