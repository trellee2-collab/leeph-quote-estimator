import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { BUSINESS_KINDS } from "../pricing/catalog";
import { calculate } from "../pricing/calculate";
import { DEFAULT_CONTACT, DEFAULT_INPUT } from "../pricing/defaults";
import { buildMailto, buildSummaryText } from "../pricing/present";
import { parseEstimateQuery } from "../pricing/query";
import { withTier } from "../pricing/selection";
import type { BusinessKind, Contact, Estimate, EstimateInput, Notice, TierId } from "../pricing/types";
import { clamp } from "../pricing/number";
import { embedRequested, watchEmbedHeight } from "../embed";
import { AddonsStep } from "./AddonsStep";
import { EstimateStep } from "./EstimateStep";
import { DetailsSheet, PhoneBar, RunningLedger } from "./Ledger";
import { ScopeStep } from "./ScopeStep";
import { TimingStep } from "./TimingStep";
import { ArrowLeft, ArrowRight, FinePrint } from "./ui";

type Step = 1 | 2 | 3 | 4;

const STEPS: { id: string; label: string }[] = [
  { id: "scope", label: "Scope" },
  { id: "addons", label: "Add-ons" },
  { id: "timing", label: "Timing" },
  { id: "estimate", label: "Estimate" },
];

const NEXT_LABEL = ["Continue to add-ons", "Continue to timing", "See your estimate"] as const;

const SCOPE_NOTICES = ["seed-scope", "essentials-existing", "multiple-forms"];
const ADDON_NOTICES = ["seed-scope", "essentials-existing", "multiple-forms", "need-copy", "custom-areas"];
const TIMING_NOTICES = ["care-lite-ignored", "custom-care", "custom-rush"];

function noticesFor(estimate: Estimate, ids: readonly string[]): Notice[] {
  return estimate.notices.filter(
    (notice) => ids.includes(notice.id) && !notice.id.startsWith("founding") && !/founding/i.test(notice.body),
  );
}

export function EstimatorApp() {
  const embed = useMemo(() => embedRequested(), []);
  const [input, setInput] = useState<EstimateInput>(
    () => parseEstimateQuery(window.location.search) ?? DEFAULT_INPUT,
  );
  const [contact, setContact] = useState<Contact>(DEFAULT_CONTACT);
  const [step, setStep] = useState<Step>(1);
  const [reached, setReached] = useState<Step>(1);
  const [intentOpen, setIntentOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const moved = useRef(false);
  const restoreDetails = useRef(false);
  const copyTimer = useRef<number | null>(null);

  const estimate = useMemo(() => calculate({ ...input, askFounding: false }), [input]);
  const summary = useMemo(() => buildSummaryText(estimate, contact), [estimate, contact]);
  const mailto = useMemo(() => buildMailto(estimate, contact), [estimate, contact]);

  useLayoutEffect(() => watchEmbedHeight(embed), [embed]);

  useEffect(() => {
    if (!moved.current) return;
    const title = document.getElementById("step-title");
    title?.focus({ preventScroll: true });
    if (embed) return;
    const estimator = document.getElementById("estimator");
    if (estimator && window.scrollY > estimator.offsetTop) {
      estimator.scrollIntoView({ block: "start" });
    }
  }, [step, embed]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 960px)");
    const closeOnDesktop = () => {
      if (media.matches) setSheetOpen(false);
    };
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!sheetOpen) {
      if (restoreDetails.current) {
        restoreDetails.current = false;
        document.getElementById("open-details")?.focus();
      }
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        restoreDetails.current = true;
        setSheetOpen(false);
      }
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    document.getElementById("sheet-close")?.focus();
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [sheetOpen]);

  useEffect(() => {
    return () => {
      if (copyTimer.current != null) window.clearTimeout(copyTimer.current);
    };
  }, []);

  function patch(partial: Partial<EstimateInput>) {
    setInput((prev) => ({ ...prev, ...partial }));
  }

  function selectTier(tier: TierId) {
    setInput((prev) => withTier(prev, tier));
  }

  function selectKind(kind: BusinessKind) {
    const match = BUSINESS_KINDS.find((item) => item.id === kind);
    if (!match) return;
    setInput((prev) => {
      const next = prev.tier === match.tier ? prev : withTier(prev, match.tier);
      return {
        ...next,
        businessKind: kind,
        hasExistingSite: kind === "revamp" ? true : next.hasExistingSite,
      };
    });
  }

  function setPages(pages: number) {
    const next = clamp(pages, 1, 20);
    setInput((prev) => ({
      ...prev,
      contentPages: next,
      copyPages: prev.tier === "custom" ? prev.copyPages : Math.min(prev.copyPages, next),
    }));
  }

  function go(next: Step) {
    moved.current = true;
    setStep(next);
    setReached((current) => (next > current ? next : current));
    setSheetOpen(false);
  }

  function closeSheet() {
    restoreDetails.current = true;
    setSheetOpen(false);
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      const area = document.createElement("textarea");
      area.value = summary;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    if (copyTimer.current != null) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1600);
  }

  const quiet = sheetOpen;

  return (
    <>
      <div className="shell" inert={quiet ? true : undefined}>
        <a className="skip" href="#estimator">
          Skip to the quote
        </a>
        <header className="mast">
          <a className="brand" href="https://leephstudio.com">
            Leeph Studio
          </a>
          <p className="mast-meta">Working with businesses anywhere.</p>
        </header>

        <main id="estimator">
          <div className="intro">
            <h1>Price your website.</h1>
            <p className="lede">Four short steps, at our published prices. The free quote confirms it.</p>
          </div>
          <nav aria-label="Quote steps">
            <ol className="progress">
              {STEPS.map((item, index) => {
                const n = (index + 1) as Step;
                const cls = n === step ? "current" : n <= reached ? "done" : "";
                return (
                  <li key={item.id} className={cls}>
                    <button
                      type="button"
                      onClick={() => {
                        if (n <= reached) go(n);
                      }}
                      aria-current={n === step ? "step" : undefined}
                      disabled={n > reached}
                    >
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
          <div className="layout">
            <div>
              <section className="step-panel" key={step} aria-labelledby="step-title">
                {step === 1 ? (
                  <ScopeStep
                    input={input}
                    notices={noticesFor(estimate, SCOPE_NOTICES)}
                    intentOpen={intentOpen}
                    onTier={selectTier}
                    onKind={selectKind}
                    onOpenIntent={() => setIntentOpen(true)}
                  />
                ) : null}
                {step === 2 ? (
                  <AddonsStep
                    input={input}
                    estimate={estimate}
                    notices={noticesFor(estimate, ADDON_NOTICES)}
                    detailsOpen={detailsOpen}
                    onPatch={patch}
                    onPages={setPages}
                    onTier={selectTier}
                    onDetails={setDetailsOpen}
                  />
                ) : null}
                {step === 3 ? (
                  <TimingStep
                    input={input}
                    notices={noticesFor(estimate, TIMING_NOTICES)}
                    onPatch={patch}
                    onTier={selectTier}
                  />
                ) : null}
                {step === 4 ? (
                  <EstimateStep
                    estimate={estimate}
                    contact={contact}
                    contactOpen={contactOpen}
                    mailto={mailto}
                    copied={copied}
                    embed={embed}
                    onContact={setContact}
                    onContactOpen={setContactOpen}
                    onCopy={() => void copySummary()}
                    onEdit={go}
                  />
                ) : null}
              </section>
              <div className="nav">
                <button
                  type="button"
                  className="btn btn-ghost"
                  aria-disabled={step === 1 ? true : undefined}
                  tabIndex={step === 1 ? -1 : 0}
                  onClick={() => {
                    if (step > 1) go((step - 1) as Step);
                  }}
                >
                  <ArrowLeft />
                  Back
                </button>
                {step < 4 ? (
                  <button type="button" className="btn btn-primary" onClick={() => go((step + 1) as Step)}>
                    {NEXT_LABEL[step - 1]}
                    <ArrowRight />
                  </button>
                ) : null}
              </div>
            </div>
            <aside className="ledger" aria-label={step === 4 ? "The fine print" : "Your estimate"}>
              {step === 4 ? (
                <>
                  <p className="kicker">The fine print</p>
                  <p className="fine-intro">Everything the email will carry, in one place.</p>
                  <FinePrint estimate={estimate} openFirst />
                </>
              ) : (
                <RunningLedger
                  estimate={estimate}
                  mailto={mailto}
                  copied={copied}
                  embed={embed}
                  onCopy={() => void copySummary()}
                />
              )}
            </aside>
          </div>
        </main>

        <footer className="foot">
          <span>Leeph Studio · Working with businesses anywhere.</span>
          <span>
            <a href="mailto:leeph@leephstudio.com">leeph@leephstudio.com</a>
            {" · "}
            <a href="https://leephstudio.com">leephstudio.com</a>
          </span>
          <span>© 2026 Leeph Studio. You own the site once it’s paid in full.</span>
        </footer>
      </div>

      <div inert={quiet ? true : undefined}>
        <PhoneBar
          estimate={estimate}
          step={step}
          mailto={mailto}
          embed={embed}
          onOpen={() => setSheetOpen(true)}
          onNext={() => go((step + 1) as Step)}
        />
      </div>
      <DetailsSheet
        open={sheetOpen}
        estimate={estimate}
        mailto={mailto}
        copied={copied}
        embed={embed}
        onClose={closeSheet}
        onCopy={() => void copySummary()}
      />
      <div className={copied ? "toast is-on" : "toast"} role="status" aria-live="polite">
        {copied ? "Summary copied" : ""}
      </div>
    </>
  );
}
