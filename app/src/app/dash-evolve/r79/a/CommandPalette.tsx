"use client";

import { ArrowRight, Search, Siren, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import type { Incident } from "./data";
import { BORDER, FOCUS, HOVER_BG, PANEL_BG, SEVERITY_BADGE, SEVERITY_LABEL, SURFACE_INSET, TEXT_AUX, TEXT_MUTED, TEXT_PRIMARY, TRANSITION, type Severity, cx } from "./tokens";
import { Segmented } from "./ui";

const SEVERITY_OPTIONS: { id: Severity; label: string }[] = [
  { id: "critical", label: "Critical" },
  { id: "major", label: "Major" },
  { id: "minor", label: "Minor" },
];

export default function CommandPalette({
  mode,
  incidents,
  onClose,
  onSelectIncident,
  onDeclare,
}: {
  mode: "search" | "declare";
  incidents: Incident[];
  onClose: () => void;
  onSelectIncident: (id: string) => void;
  onDeclare: (title: string, severity: Severity, service: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("");
  const [severity, setSeverity] = useState<Severity>("major");
  const [service, setService] = useState("Checkout API");
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return incidents.slice(0, 6);
    return incidents.filter((i) => i.title.toLowerCase().includes(q) || i.id.toLowerCase().includes(q) || i.service.toLowerCase().includes(q)).slice(0, 8);
  }, [incidents, query]);

  function onBackdropKey(e: React.KeyboardEvent) {
    if (e.key === "Escape") onClose();
  }

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-[12vh]" onKeyDown={onBackdropKey}>
      <button aria-label="Close command palette" onClick={onClose} className={cx("absolute inset-0 cursor-default", FOCUS)} />
      <div role="dialog" aria-modal="true" aria-label={mode === "search" ? "Search" : "Declare incident"} className={cx("relative w-full max-w-lg rounded-2xl border", BORDER, PANEL_BG, "shadow-2xl shadow-black/60")}>
        {mode === "search" ? (
          <>
            <div className={cx("flex h-14 items-center gap-2.5 border-b px-4", BORDER)}>
              <Search size={17} aria-hidden="true" className={TEXT_AUX} />
              <input
                ref={inputRef}
                autoFocus
                aria-label="Search incidents, services, people"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search incidents, services, people…"
                className={cx(
                  "h-9 flex-1 bg-transparent text-sm font-normal placeholder:text-zinc-400",
                  TEXT_PRIMARY,
                  "focus:outline focus:outline-2 focus:-outline-offset-1 focus:outline-amber-400",
                )}
              />
              <button type="button" onClick={onClose} className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-lg", TEXT_AUX, HOVER_BG, TRANSITION, FOCUS)}>
                <X size={15} aria-hidden="true" />
                <span className="sr-only">Close</span>
              </button>
            </div>
            <ul className="max-h-80 overflow-y-auto p-1.5">
              {results.length === 0 ? <li className={cx("px-3 py-6 text-center text-sm font-normal", TEXT_AUX)}>No matches.</li> : null}
              {results.map((inc) => (
                <li key={inc.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectIncident(inc.id);
                      onClose();
                    }}
                    className={cx("flex min-h-12 w-full items-center gap-2.5 rounded-lg px-2.5 text-left", TRANSITION, FOCUS, HOVER_BG)}
                  >
                    <span className={cx("inline-flex shrink-0 items-center rounded-full border px-1.5 py-0.5 text-[10px] font-medium", SEVERITY_BADGE[inc.severity])}>{SEVERITY_LABEL[inc.severity]}</span>
                    <span className="min-w-0 flex-1">
                      <span className={cx("block truncate text-sm font-normal", TEXT_PRIMARY)}>{inc.title}</span>
                      <span className={cx("block truncate text-[11px] font-normal", TEXT_AUX)}>
                        {inc.id} · {inc.service}
                      </span>
                    </span>
                    <ArrowRight size={14} aria-hidden="true" className={cx("shrink-0", TEXT_AUX)} />
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!title.trim()) {
                inputRef.current?.focus();
                return;
              }
              onDeclare(title.trim(), severity, service);
              onClose();
            }}
            className="p-4"
          >
            <div className="flex items-center gap-2">
              <Siren size={16} aria-hidden="true" className="text-amber-400" />
              <h2 className={cx("text-sm font-semibold", TEXT_PRIMARY)}>Declare a new incident</h2>
            </div>

            <label className={cx("mt-3 block text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_AUX)} htmlFor="declare-title">
              What&apos;s happening
            </label>
            <input
              id="declare-title"
              ref={inputRef}
              autoFocus
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Elevated error rate on billing service"
              className={cx(
                "mt-1.5 h-11 w-full rounded-lg border px-3 text-sm font-normal placeholder:text-zinc-400",
                BORDER,
                SURFACE_INSET,
                TEXT_PRIMARY,
                "focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-amber-400",
              )}
            />

            <p className={cx("mt-3 text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_AUX)}>Severity</p>
            <div className="mt-1.5">
              <Segmented options={SEVERITY_OPTIONS} value={severity} onChange={setSeverity} ariaLabel="Severity" />
            </div>

            <label className={cx("mt-3 block text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_AUX)} htmlFor="declare-service">
              Affected service
            </label>
            <select
              id="declare-service"
              value={service}
              onChange={(e) => setService(e.target.value)}
              className={cx(
                "mt-1.5 h-11 w-full rounded-lg border px-3 text-sm font-normal",
                BORDER,
                SURFACE_INSET,
                TEXT_PRIMARY,
                "focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-amber-400",
              )}
            >
              {["Checkout API", "Auth Gateway", "Search Index", "Payouts Worker", "Webhooks", "API Gateway"].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <div className="mt-4 flex items-center justify-end gap-2">
              <button type="button" onClick={onClose} className={cx("flex h-10 items-center rounded-lg px-3.5 text-sm font-medium", TEXT_MUTED, HOVER_BG, TRANSITION, FOCUS)}>
                Cancel
              </button>
              <button type="submit" className={cx("flex h-10 items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 text-sm font-semibold text-zinc-950 hover:bg-amber-300 active:bg-amber-500", TRANSITION, FOCUS)}>
                <Siren size={14} aria-hidden="true" />
                Create incident
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
