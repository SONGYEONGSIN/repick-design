"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { FOCUS_RING, FOCUS_RING_INSET } from "./focus";
import { CHANNEL_META, STAGE_META, authorById, type ChannelId, type StageId } from "./data";

/**
 * Font-weight budget for this whole route is exactly three rendered weights: 400 (body copy,
 * table/card body text, captions), 500 (labels, nav, buttons, badges, tab/segmented-control text,
 * table headers) and 600 (page title, section headings, the wordmark, headline KPI numbers).
 * 700/`font-bold` never appears anywhere, and every element a browser bolds by default (`<th>`,
 * `<caption>`) carries an explicit weight override instead.
 *
 * Accent: emerald, single hue for everything interactive (buttons, active nav/tab/segmented
 * state, links, focus rings). Emerald TEXT is always emerald-700 or darker — emerald-600 on white
 * measures ~3.8:1, which clears the 3:1 non-text floor used for the focus ring but misses the
 * 4.5:1 text floor, so text never uses it. Stage badges use a separate, conventional status
 * palette (zinc/amber/sky/emerald) the way this catalog's own reference route pairs one brand
 * accent with a distinct risk/status palette — that is not a second "accent", it is semantic
 * status color, always paired with a text label, never color alone.
 */

export const ACCENT_SOLID = "bg-emerald-700 hover:bg-emerald-800 text-white";
export const ACCENT_TEXT = "text-emerald-700";

export function Card({
  children,
  className = "",
  padded = true,
  id,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
  id?: string;
  as?: "div" | "section";
}) {
  return (
    <Tag id={id} className={`min-w-0 rounded-2xl border border-zinc-200 bg-white shadow-sm ${padded ? "p-4 sm:p-5" : ""} ${className}`}>
      {children}
    </Tag>
  );
}

const STAGE_BADGE_CLASS: Record<StageId, string> = {
  idea: "text-zinc-600 bg-zinc-100 border-zinc-200",
  draft: "text-zinc-600 bg-zinc-100 border-zinc-200",
  review: "text-amber-700 bg-amber-50 border-amber-200",
  scheduled: "text-sky-700 bg-sky-50 border-sky-200",
  published: "text-emerald-700 bg-emerald-50 border-emerald-200",
};

export function StageBadge({ stage }: { stage: StageId }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide ${STAGE_BADGE_CLASS[stage]}`}
    >
      {STAGE_META[stage].label}
    </span>
  );
}

export function ChannelTag({ channel, className = "" }: { channel: ChannelId; className?: string }) {
  const meta = CHANNEL_META[channel];
  const Icon = meta.icon;
  return (
    <span className={`inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-zinc-600 ${className}`}>
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      <span className="truncate">{meta.label}</span>
    </span>
  );
}

export function Avatar({ authorId, size = 24 }: { authorId: string; size?: number }) {
  const author = authorById(authorId);
  return (
    <Image
      src={`https://images.unsplash.com/photo-${author.photoId}?w=${size * 2}&h=${size * 2}&fit=crop&crop=faces`}
      alt={author.name}
      width={size}
      height={size}
      className="shrink-0 rounded-full border border-zinc-200 object-cover"
    />
  );
}

export function Sparkline({
  values,
  width = 96,
  height = 28,
  className = "",
  ariaLabel,
}: {
  values: number[];
  width?: number;
  height?: number;
  className?: string;
  ariaLabel: string;
}) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * width;
      const y = height - ((v - min) / span) * height;
      return `${Math.round(x * 100) / 100},${Math.round(y * 100) / 100}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={`shrink-0 ${className}`} style={{ width, height }} role="img" aria-label={ariaLabel}>
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const safe = Math.min(100, Math.max(0, value));
  return (
    <div role="img" aria-label={label} className="h-1.5 w-full min-w-0 overflow-hidden rounded-full bg-zinc-100">
      <div className="h-full rounded-full bg-emerald-600" style={{ width: `${safe}%` }} />
    </div>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: Array<{ value: T; label: string; icon?: LucideIcon }>;
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex min-w-0 flex-wrap items-center gap-0.5 rounded-full border border-zinc-200 bg-zinc-100 p-1">
      {options.map((opt) => {
        const active = opt.value === value;
        const Icon = opt.icon;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`${FOCUS_RING} flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-medium transition-colors motion-reduce:transition-none ${
              active ? "bg-emerald-700 text-white" : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            {Icon && <Icon aria-hidden="true" className="size-3.5 shrink-0" />}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function Tabs<T extends string>({
  tabs,
  activeId,
  onChange,
  ariaLabel,
}: {
  tabs: Array<{ id: T; label: string; icon?: LucideIcon; count?: number }>;
  activeId: T;
  onChange: (id: T) => void;
  ariaLabel: string;
}) {
  return (
    <div role="tablist" aria-label={ariaLabel} className="flex min-w-0 flex-wrap gap-1 border-b border-zinc-200">
      {tabs.map((tab) => {
        const active = tab.id === activeId;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={active}
            aria-controls={`tabpanel-${tab.id}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
              e.preventDefault();
              const idx = tabs.findIndex((t) => t.id === activeId);
              const next = e.key === "ArrowRight" ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
              onChange(tabs[next].id);
              const nextEl = e.currentTarget.parentElement?.children[next];
              if (nextEl instanceof HTMLElement) nextEl.focus();
            }}
            className={`relative flex items-center gap-1.5 whitespace-nowrap px-3 py-2.5 text-sm font-medium ${FOCUS_RING_INSET} ${
              active ? "text-zinc-900" : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            {Icon && <Icon aria-hidden="true" className="size-4 shrink-0" />}
            {tab.label}
            {tab.count !== undefined && (
              <span className="rounded-full bg-zinc-100 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-zinc-600">{tab.count}</span>
            )}
            {active && <span aria-hidden="true" className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-emerald-700" />}
          </button>
        );
      })}
    </div>
  );
}

export function ToggleSwitch({
  id,
  checked,
  onChange,
  label,
}: {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <label htmlFor={id} className="flex min-w-0 shrink-0 items-center gap-2 text-sm font-normal text-zinc-700">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`${FOCUS_RING} relative inline-flex h-6 w-10 shrink-0 items-center rounded-full border border-zinc-200 transition-colors motion-reduce:transition-none ${
          checked ? "bg-emerald-700" : "bg-zinc-200"
        }`}
      >
        <span
          aria-hidden="true"
          className={`inline-block size-4 rounded-full bg-white shadow transition-transform motion-reduce:transition-none ${
            checked ? "translate-x-[18px]" : "translate-x-[3px]"
          }`}
        />
      </button>
      {label}
    </label>
  );
}

export function DropdownMenu<T extends string>({
  label,
  icon: Icon,
  options,
  value,
  onChange,
  open,
  onOpenChange,
}: {
  label: string;
  icon?: LucideIcon;
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const current = options.find((o) => o.value === value);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDocPointerDown(e: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) onOpenChange(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onOpenChange(false);
    }
    document.addEventListener("pointerdown", onDocPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onDocPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onOpenChange]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
        className={`${FOCUS_RING} flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md border border-zinc-200 bg-white px-3 text-sm font-normal text-zinc-700 hover:bg-zinc-50`}
      >
        {Icon && <Icon aria-hidden="true" className="size-3.5 shrink-0 text-zinc-500" />}
        {label}: <span className="font-medium text-zinc-900">{current?.label}</span>
      </button>
      {open && (
        <ul role="listbox" aria-label={label} className="absolute right-0 top-full z-20 mt-2 w-44 overflow-hidden rounded-md border border-zinc-200 bg-white shadow-lg">
          {options.map((opt) => (
            <li key={opt.value}>
              <button
                type="button"
                role="option"
                aria-selected={opt.value === value}
                onClick={() => {
                  onChange(opt.value);
                  onOpenChange(false);
                }}
                className={`${FOCUS_RING_INSET} flex w-full items-center px-3 py-2 text-left text-sm font-normal ${
                  opt.value === value ? "bg-emerald-50 text-emerald-700" : "text-zinc-700 hover:bg-zinc-50"
                }`}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
