import { useRef, type ReactNode } from "react";
import { CARE_PLANS, TIERS } from "../pricing/catalog";
import { formatCarePrice, formatMoney } from "../pricing/format";
import { careLines, framerLines, paymentLines, publicNotes } from "../pricing/present";
import type { Estimate, Notice, TierId } from "../pricing/types";

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function headline(estimate: Estimate): { text: string; kind: "exact" | "quote" } {
  if (estimate.display.kind === "quote") return { text: "Written quote", kind: "quote" };
  const cents = estimate.display.kind === "range" ? estimate.display.highCents : estimate.display.cents;
  return { text: formatMoney(cents), kind: "exact" };
}

export function addonLines(estimate: Estimate) {
  return estimate.lines.filter((line) => line.id !== "package" && line.id !== "rush");
}

export function carePlain(estimate: Estimate): string | null {
  if (!estimate.care) return null;
  const plan = CARE_PLANS[estimate.care.id];
  return `${plan.name}, ${formatCarePrice(estimate.care.cents, estimate.care.interval)}`;
}

export function careLine(estimate: Estimate): string {
  const plain = carePlain(estimate);
  return plain ? `${plain}, billed separately.` : "No care plan. Care is optional.";
}

export function embedLinkProps(embed: boolean): { target?: "_blank"; rel?: string } {
  if (!embed) return {};
  return { target: "_blank", rel: "noopener noreferrer" };
}

export function ArrowLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M13 8H3M7 4 3 8l4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M3 8h10M9 4l4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Chevron() {
  return (
    <svg className="chev" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="m4 6 4 4 4-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M3.5 8.2 6.4 11.1 12.5 4.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChoiceRow({
  type,
  name,
  value,
  checked,
  disabled = false,
  title,
  description,
  price = "",
  onSelect,
}: {
  type: "radio" | "checkbox";
  name: string;
  value: string;
  checked: boolean;
  disabled?: boolean;
  title: string;
  description?: string;
  price?: string;
  onSelect: () => void;
}) {
  return (
    <label className={cx("row", checked && "is-on", disabled && "is-disabled")}>
      <input
        type={type}
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={() => {
          if (!disabled) onSelect();
        }}
      />
      <span className={type === "radio" ? "dot" : "box"} aria-hidden="true">
        {type === "checkbox" ? <CheckIcon /> : null}
      </span>
      <span>
        <span className="name">{title}</span>
        {description ? <span className="desc">{description}</span> : null}
      </span>
      <span className="price num">{price}</span>
    </label>
  );
}

export function Stepper({
  id,
  label,
  hint,
  value,
  min,
  max,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="row stepper-row">
      <span>
        <span className="name" id={`${id}-l`}>
          {label}
        </span>
        <span className="desc">{hint}</span>
      </span>
      <span className="stepper" role="group" aria-labelledby={`${id}-l`}>
        <button
          type="button"
          onClick={() => onChange(value - 1)}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
        >
          −
        </button>
        <output className="num">{value}</output>
        <button
          type="button"
          onClick={() => onChange(value + 1)}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
        >
          +
        </button>
      </span>
    </div>
  );
}

export function HintRow({ children }: { children: ReactNode }) {
  return (
    <div className="row stepper-row">
      <span className="desc">{children}</span>
    </div>
  );
}

export function Segmented<T extends string>({
  name,
  value,
  onChange,
  options,
  tall = false,
  labelId,
}: {
  name: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; small?: string }[];
  tall?: boolean;
  labelId?: string;
}) {
  return (
    <div className={cx("seg", tall && "tall")} role="radiogroup" aria-labelledby={labelId}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <label key={option.value} className={selected ? "is-on" : undefined}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={selected}
              onChange={() => onChange(option.value)}
            />
            {option.label}
            {option.small ? <small>{option.small}</small> : null}
          </label>
        );
      })}
    </div>
  );
}

export function Notices({
  notices,
  onSuggest,
}: {
  notices: Notice[];
  onSuggest: (tier: TierId) => void;
}) {
  if (notices.length === 0) return null;
  return (
    <>
      {notices.map((notice) => {
        const suggestion = notice.suggestTier;
        return (
          <aside key={notice.id} className="notice">
            <p>{notice.body}</p>
            {suggestion ? (
              <button type="button" className="link" onClick={() => onSuggest(suggestion)}>
                {suggestion === "custom" ? "Switch to a custom quote" : `Use ${TIERS[suggestion].name}`}
              </button>
            ) : null}
          </aside>
        );
      })}
    </>
  );
}

export function FinePrint({ estimate, openFirst = false }: { estimate: Estimate; openFirst?: boolean }) {
  const blocks = [
    { title: "How you can pay", lines: paymentLines(estimate) },
    { title: "Care", lines: careLines(estimate) },
    { title: "You also pay", lines: framerLines(estimate) },
    { title: "Timing", lines: estimate.turnaround },
    { title: `Included with ${TIERS[estimate.input.tier].name}`, lines: [...estimate.included] },
    { title: "Good to know", lines: publicNotes(estimate) },
  ].filter((block) => block.lines.length > 0);

  return (
    <div className="fine">
      {blocks.map((block, index) => (
        <FineBlock key={block.title} title={block.title} lines={block.lines} startOpen={openFirst && index === 0} />
      ))}
    </div>
  );
}

function FineBlock({ title, lines, startOpen }: { title: string; lines: string[]; startOpen: boolean }) {
  const applied = useRef<HTMLDetailsElement | null>(null);
  return (
    <details
      ref={(node) => {
        if (!node || !startOpen || applied.current === node) return;
        node.open = true;
        applied.current = node;
      }}
    >
      <summary>
        {title}
        <Chevron />
      </summary>
      <ul>
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </details>
  );
}
