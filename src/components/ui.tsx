import type { ReactNode } from "react";
import { TIERS } from "../pricing/catalog";
import type { Notice, TierId } from "../pricing/types";

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function Section({
  id,
  step,
  title,
  children,
}: {
  id: string;
  step: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="section" id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>
        <span className="step">{step}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Stepper({
  id,
  label,
  value,
  min,
  max,
  onChange,
  hint,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  hint: string;
}) {
  const hintId = `${id}-hint`;
  return (
    <div className="stepper-row">
      <div className="stepper-copy">
        <span id={`${id}-label`}>{label}</span>
        <p id={hintId} className="hint">
          {hint}
        </p>
      </div>
      <div className="stepper" role="group" aria-labelledby={`${id}-label`} aria-describedby={hintId}>
        <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`Decrease ${label}`}>
          −
        </button>
        <output id={id}>{value}</output>
        <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`Increase ${label}`}>
          +
        </button>
      </div>
    </div>
  );
}

export function Check({
  checked,
  onChange,
  label,
  detail,
  disabled = false,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  detail?: string;
  disabled?: boolean;
}) {
  return (
    <label className={cx("check", disabled && "is-disabled")}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>
        <span className="choice-label">{label}</span>
        {detail ? <span className="choice-detail">{detail}</span> : null}
      </span>
    </label>
  );
}

export function RadioChoices<T extends string>({
  legend,
  name,
  value,
  onChange,
  options,
}: {
  legend: string;
  name: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; detail?: string; disabled?: boolean }[];
}) {
  return (
    <fieldset className="choices">
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option.value} className={cx("choice", option.disabled && "is-disabled")}>
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            disabled={option.disabled}
            onChange={() => onChange(option.value)}
          />
          <span>
            <span className="choice-label">{option.label}</span>
            {option.detail ? <span className="choice-detail">{option.detail}</span> : null}
          </span>
        </label>
      ))}
    </fieldset>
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
    <div className="notices">
      {notices.map((notice) => (
        <aside key={notice.id} className="notice">
          <p>{notice.body}</p>
          {notice.suggestTier ? (
            <button type="button" className="text-button" onClick={() => onSuggest(notice.suggestTier as TierId)}>
              {notice.suggestTier === "custom" ? "Switch to a custom quote" : `Use ${TIERS[notice.suggestTier].name}`}
            </button>
          ) : null}
        </aside>
      ))}
    </div>
  );
}

export function CheckMark({ selected }: { selected: boolean }) {
  return (
    <span className="tier-check" aria-hidden="true">
      <svg viewBox="0 0 16 16" width="12" height="12" style={{ opacity: selected ? 1 : 0 }}>
        <path
          d="M3.5 8.2 6.4 11.1 12.5 4.8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
