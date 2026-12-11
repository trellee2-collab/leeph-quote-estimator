import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { BUSINESS_KINDS } from "../pricing/catalog";
import { calculate } from "../pricing/calculate";
import { DEFAULT_CONTACT, DEFAULT_INPUT } from "../pricing/defaults";
import { buildMailto, buildSummaryText } from "../pricing/present";
import { parseEstimateQuery } from "../pricing/query";
import { withTier } from "../pricing/selection";
import type { BusinessKind, Contact, EstimateInput, TierId } from "../pricing/types";
import { embedRequested, watchEmbedHeight } from "../embed";
import { ContactSection } from "./ContactSection";
import { PackageSection } from "./PackageSection";
import { ScopeSection } from "./ScopeSection";
import { SummaryPanel } from "./SummaryPanel";
import { TimingSection } from "./TimingSection";

const PACKAGE_NOTICES = new Set(["seed-scope", "essentials-existing", "multiple-forms"]);

export function EstimatorApp() {
  const embed = useMemo(() => embedRequested(), []);
  const [input, setInput] = useState<EstimateInput>(
    () => parseEstimateQuery(window.location.search) ?? DEFAULT_INPUT,
  );
  const [contact, setContact] = useState<Contact>(DEFAULT_CONTACT);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const estimate = useMemo(() => calculate({ ...input, askFounding: false }), [input]);
  const summary = useMemo(() => buildSummaryText(estimate, contact), [estimate, contact]);
  const mailto = useMemo(() => buildMailto(estimate, contact), [estimate, contact]);

  useLayoutEffect(() => watchEmbedHeight(embed), [embed]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 960px)");
    const closeOnDesktop = () => {
      if (media.matches) setOpen(false);
    };
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function patch(partial: Partial<EstimateInput>) {
    setInput((prev) => ({ ...prev, ...partial }));
  }

  function selectTier(tier: TierId) {
    setInput((prev) => withTier(prev, tier));
  }

  function selectKind(kind: BusinessKind) {
    const match = BUSINESS_KINDS.find((item) => item.id === kind);
    if (!match || match.id !== kind) return;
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
    setInput((prev) => ({
      ...prev,
      contentPages: pages,
      copyPages: prev.tier === "custom" ? prev.copyPages : Math.min(prev.copyPages, pages),
    }));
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
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <>
      <a className="skip" href="#estimator">
        Skip to the quote
      </a>
      <div className="shell">
        <header className="mast">
          <a className="brand" href="https://leephstudio.com">
            Leeph Studio
          </a>
          <p className="mast-meta">Charlotte, NC-based. Working with businesses anywhere.</p>
        </header>

        <div className="layout" id="estimator">
          <div className="form-col">
            <div className="hero">
              <h1>Price your website.</h1>
              <p className="lead">
                Pick a package and what you actually need. The number comes from our published prices, and the free quote confirms it.
              </p>
            </div>

            <PackageSection
              input={input}
              notices={estimate.notices.filter((notice) => PACKAGE_NOTICES.has(notice.id))}
              onTier={selectTier}
              onKind={selectKind}
            />
            <ScopeSection input={input} estimate={estimate} onPatch={patch} onPages={setPages} />
            <TimingSection
              input={input}
              notices={estimate.notices.filter((notice) => !PACKAGE_NOTICES.has(notice.id))}
              onPatch={patch}
              onTier={selectTier}
            />
            <ContactSection contact={contact} onChange={setContact} />
          </div>

          <SummaryPanel
            estimate={estimate}
            mailto={mailto}
            copied={copied}
            open={open}
            embed={embed}
            onCopy={() => void copySummary()}
            onToggle={() => setOpen((value) => !value)}
          />
        </div>

        <footer className="colophon">
          <p>Leeph Studio · Charlotte, NC-based. Working with businesses anywhere.</p>
          <p>
            <a href="mailto:leeph@leephstudio.com">leeph@leephstudio.com</a>
            <span aria-hidden="true"> · </span>
            <a href="https://leephstudio.com">leephstudio.com</a>
          </p>
          <p>© 2026 Leeph Studio. You own the site once it's paid in full.</p>
        </footer>
      </div>
    </>
  );
}
