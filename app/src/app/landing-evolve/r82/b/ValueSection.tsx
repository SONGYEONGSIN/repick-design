"use client";

import { useId } from "react";
import { ShieldCheck, Tag, Truck } from "lucide-react";
import { Reveal } from "./Reveal";
import { VennDevice, type Active } from "./VennDevice";
import { FILTER_META, LISTINGS, regionCounts, soloCount } from "./data";
import { FILTER_KEYS, type FilterKey } from "./venn-geometry";
import { ACCENT_SOFT, ACCENT_TEXT, BORDER, INK, MUTED, PROSE_480, SURFACE } from "./tokens";

const FILTER_ICON: Record<FilterKey, typeof ShieldCheck> = {
  verified: ShieldCheck,
  fairPrice: Tag,
  ships48h: Truck,
};

export function ValueSection({
  active,
  onToggle,
}: {
  active: Active;
  onToggle: (key: FilterKey) => void;
}) {
  const legendHeadingId = useId();
  const regions = regionCounts();

  return (
    <section id="value" className="py-20 lg:py-24" style={{ backgroundColor: SURFACE }}>
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-12">
        <Reveal>
          <p className="text-[12px] font-semibold uppercase tracking-[0.28em]" style={{ color: ACCENT_TEXT }}>
            Triple Check
          </p>
          <h2
            style={{ color: INK }}
            className="[font-family:var(--font-display-grotesk)] mt-3 max-w-[20ch] text-[clamp(1.6rem,1.15rem+2.2vw,2.5rem)] font-bold tracking-[-0.02em]"
          >
            Three checks. Any combination.
          </h2>
          {/* 480px at 16px body copy -> 480/(0.44*16) ≈ 68.2 chars, under the 70-char target. */}
          <p className={`${PROSE_480} mt-3 text-[16px] leading-[1.6]`} style={{ color: MUTED }}>
            Every listing in this pool genuinely does or doesn&apos;t clear each of three checks.
            Switching one off doesn&apos;t hide anything — it recomputes which listings count as
            a match, in the same diagram, in real time.
          </p>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {FILTER_KEYS.map((key, i) => {
            const meta = FILTER_META[key];
            const Icon = FILTER_ICON[key];
            const count = soloCount(key);
            return (
              <Reveal key={key} delay={i * 0.06}>
                <div className="flex h-full flex-col gap-3 rounded-2xl border p-5" style={{ borderColor: BORDER, backgroundColor: "#FFFFFF" }}>
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 items-center justify-center rounded-full"
                    style={{ backgroundColor: ACCENT_SOFT, color: ACCENT_TEXT }}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-[16px] font-bold" style={{ color: INK }}>
                    {meta.label}
                  </h3>
                  <p className="text-[13px] font-normal leading-[1.5]" style={{ color: MUTED }}>
                    {meta.description}
                  </p>
                  <p className="mt-auto text-[13px] font-semibold tabular-nums" style={{ color: ACCENT_TEXT }}>
                    {count} of {LISTINGS.length} listings clear this on their own
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.12} className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div className="rounded-3xl border p-5 sm:p-7" style={{ borderColor: BORDER, backgroundColor: "#FFFFFF" }}>
            <p className="text-[12px] font-normal tracking-[0.04em]" style={{ color: MUTED }}>
              Fig. 01 — live set diagram, real listing positions
            </p>
            <div className="mt-3">
              <VennDevice active={active} onToggle={onToggle} variant="full" />
            </div>
          </div>

          <div>
            <h3 id={legendHeadingId} className="text-[13px] font-semibold uppercase tracking-[0.16em]" style={{ color: MUTED }}>
              Every region, by the numbers
            </h3>
            <dl aria-labelledby={legendHeadingId} className="mt-3 flex flex-col gap-2.5">
              {regions.map((r) => (
                <div key={r.code} className="flex items-baseline justify-between gap-3 border-b pb-2.5 last:border-b-0" style={{ borderColor: BORDER }}>
                  <dt className="text-[13px] font-normal leading-[1.4]" style={{ color: INK }}>
                    {r.label}
                  </dt>
                  <dd className="shrink-0 text-[14px] font-bold tabular-nums" style={{ color: INK }}>
                    {r.count}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
