"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import Image from "next/image";
import {
  ACCOUNTS,
  WEEK_LABELS,
  arrAtRisk,
  defaultAccountId,
  healthScore,
  riskTierOf,
  type Account,
  type RiskTier,
} from "./data";
import { daysBetween, formatCurrency, formatDate } from "./format";
import { AppSidebarContent } from "./AppSidebar";
import { Topbar } from "./Topbar";
import { CommandPalette } from "./CommandPalette";
import { AccountRail } from "./AccountRail";
import { HealthGauge } from "./HealthGauge";
import { UsageSparkline } from "./UsageSparkline";
import { SignalTimeline } from "./SignalTimeline";
import { RiskFactorList } from "./RiskFactorList";
import { RecommendedActions } from "./RecommendedActions";
import { FOCUS_RING, IconButton, SectionEyebrow, SeverityBadge } from "./ui";

const REVIEW_AS_OF = "2026-12-22";

const TIER_LABEL: Record<RiskTier, string> = { critical: "Critical", watch: "Watch", healthy: "Healthy" };
const TIER_TONE: Record<RiskTier, "critical" | "medium" | "good"> = { critical: "critical", watch: "medium", healthy: "good" };

function AccountSwitcher({ selected, onSelect }: { selected: Account; onSelect: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative min-w-0">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex min-w-0 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-800 hover:border-zinc-300 ${FOCUS_RING}`}
      >
        <span className="min-w-0 truncate">Switch account: {selected.name}</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
      </button>
      {open && (
        <>
          <button type="button" aria-label="Close account list" onClick={() => setOpen(false)} className="fixed inset-0 z-10" />
          <ul role="listbox" aria-label="Choose an account" className="absolute left-0 top-full z-20 mt-1 max-h-80 w-72 overflow-y-auto rounded-lg border border-zinc-200 bg-white py-1 shadow-sm">
            {ACCOUNTS.map((a) => {
              const score = healthScore(a);
              const selectedNow = a.id === selected.id;
              return (
                <li key={a.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selectedNow}
                    onClick={() => {
                      onSelect(a.id);
                      setOpen(false);
                    }}
                    className={`flex w-full min-w-0 items-center gap-2 px-3 py-2 text-left text-sm hover:bg-zinc-50 ${FOCUS_RING}`}
                  >
                    <span className="w-4 shrink-0">{selectedNow && <Check className="h-3.5 w-3.5 text-violet-700" aria-hidden="true" />}</span>
                    <span className="min-w-0 flex-1 truncate font-medium text-zinc-800">{a.name}</span>
                    <span className="shrink-0 text-xs font-bold tabular-nums text-zinc-500">{score}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

export function NorthlightReport() {
  const [selectedId, setSelectedId] = useState<string>(() => defaultAccountId());
  const [tierFilter, setTierFilter] = useState<RiskTier | "all">("all");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const account = useMemo(() => ACCOUNTS.find((a) => a.id === selectedId) ?? ACCOUNTS[0], [selectedId]);
  const score = healthScore(account);
  const tier = riskTierOf(score);
  const riskArr = arrAtRisk(account);
  const daysToRenewal = daysBetween(REVIEW_AS_OF, account.renewalDate);

  function handleSelect(id: string) {
    setSelectedId(id);
  }

  return (
    <div className="flex h-dvh min-w-0 bg-white">
      <aside className="hidden w-60 shrink-0 border-r border-zinc-200 bg-white lg:flex">
        <AppSidebarContent />
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <button type="button" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} className="absolute inset-0 bg-zinc-900/30" />
          <div className="relative z-10 flex h-full w-72 max-w-[80vw] flex-col border-r border-zinc-200 bg-white shadow-sm">
            <div className="flex justify-end px-2 pt-2">
              <IconButton aria-label="Close navigation" onClick={() => setMobileNavOpen(false)}>
                <X className="h-4 w-4" aria-hidden="true" />
              </IconButton>
            </div>
            <AppSidebarContent onNavigate={() => setMobileNavOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenPalette={() => setPaletteOpen(true)} onOpenMobileNav={() => setMobileNavOpen(true)} />

        <div className="flex min-w-0 flex-1 overflow-hidden">
          <main className="min-w-0 flex-1 overflow-y-auto">
            <article className="max-w-[880px] px-6 py-10 sm:px-10 lg:px-14">
              {/* ACCOUNT SUMMARY HEADER */}
              <header className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <SectionEyebrow>Account health review</SectionEyebrow>
                  <AccountSwitcher selected={account} onSelect={handleSelect} />
                </div>

                <h1
                  className="mt-2 min-w-0 text-[28px] font-bold leading-tight tracking-tight text-zinc-900 sm:text-[32px]"
                  style={{ fontFamily: "var(--font-display-grotesk)" }}
                >
                  {account.name}
                </h1>

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-zinc-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Image
                      src={`https://images.unsplash.com/photo-${account.csm.photoId}?q=80&w=96&auto=format&fit=facearea&facepad=2.4`}
                      alt={`${account.csm.name}, ${account.csm.title}`}
                      width={22}
                      height={22}
                      className="shrink-0 rounded-full border border-zinc-200 bg-zinc-100 object-cover"
                      style={{ width: 22, height: 22, aspectRatio: "1 / 1" }}
                    />
                    <span className="font-medium text-zinc-800">{account.csm.name}</span>
                    <span className="text-zinc-400">·</span>
                    <span>{account.csm.title}</span>
                  </span>
                  <span>{account.segment} segment</span>
                  <span className="tabular-nums">{formatCurrency(account.arr)} ARR</span>
                  <span className="tabular-nums">
                    Renews {formatDate(account.renewalDate)} ({daysToRenewal} days)
                  </span>
                </div>

                <p className="mt-4 max-w-[65ch] text-sm leading-relaxed text-zinc-600">
                  Reviewed as of {formatDate(REVIEW_AS_OF)}. This account is currently{" "}
                  <SeverityBadge tone={TIER_TONE[tier]} className="mx-0.5 align-middle">
                    {TIER_LABEL[tier]}
                  </SeverityBadge>{" "}
                  with {formatCurrency(riskArr)} of its {formatCurrency(account.arr)} in annual revenue
                  attached to the risk factors below.
                </p>
              </header>

              <div className="my-8 border-t border-zinc-100" aria-hidden="true" />

              {/* HEALTH & RISK */}
              <section aria-labelledby="health-heading" className="min-w-0">
                <h2 id="health-heading" className="text-xl font-bold text-zinc-900" style={{ fontFamily: "var(--font-display-grotesk)" }}>
                  Health &amp; risk
                </h2>
                <p className="mt-2 max-w-[65ch] text-[15px] leading-relaxed text-zinc-600">
                  The composite score blends usage, support load, and renewal readiness into one number
                  measured against this book&apos;s healthy threshold. {account.name} currently scores{" "}
                  <strong className="font-bold text-zinc-900">{score}</strong>, placing it in the{" "}
                  <strong className="font-bold text-zinc-900">{TIER_LABEL[tier]}</strong> tier. Hover or
                  focus any segment of the breakdown bar below the gauge for exactly what is driving that
                  number.
                </p>

                <div className="mt-6 flex flex-col items-start gap-8 sm:flex-row sm:items-center">
                  <div className="w-full shrink-0 sm:w-[280px]">
                    <HealthGauge score={score} tierLabel={TIER_LABEL[tier]} usage={account.usage} support={account.support} renewalReadiness={account.renewalReadiness} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="max-w-[65ch] text-[15px] leading-relaxed text-zinc-600">
                      Usage has moved{" "}
                      {account.usageTrend[account.usageTrend.length - 1] >= account.usageTrend[0] ? "up" : "down"} over the
                      last twelve weeks, the single heaviest input into the composite score. The trend line below
                      is keyboard-navigable: tab through it to inspect any week&apos;s exact reading.
                    </p>
                    <UsageSparkline points={account.usageTrend} dates={WEEK_LABELS} />
                  </div>
                </div>
              </section>

              <div className="my-10 border-t border-zinc-100" aria-hidden="true" />

              {/* RECENT SIGNALS */}
              <section aria-labelledby="signals-heading" className="min-w-0">
                <h2 id="signals-heading" className="text-xl font-bold text-zinc-900" style={{ fontFamily: "var(--font-display-grotesk)" }}>
                  Recent signals
                </h2>
                <p className="mt-2 max-w-[65ch] text-[15px] leading-relaxed text-zinc-600">
                  The events below are what moved the score, newest first. Each one can expand into the
                  analyst&apos;s note that was attached when it was logged.
                </p>
                <div className="mt-6">
                  <SignalTimeline signals={account.signals} />
                </div>
              </section>

              <div className="my-10 border-t border-zinc-100" aria-hidden="true" />

              {/* RISK FACTORS */}
              <section aria-labelledby="risk-heading" className="min-w-0">
                <h2 id="risk-heading" className="text-xl font-bold text-zinc-900" style={{ fontFamily: "var(--font-display-grotesk)" }}>
                  Risk factors
                </h2>
                <p className="mt-2 max-w-[65ch] text-[15px] leading-relaxed text-zinc-600">
                  Every open factor behind the {formatCurrency(riskArr)} figure above, with its own ARR
                  exposure and five-check trend. Sort or filter to focus on what matters most right now.
                </p>
                <div className="mt-6">
                  <RiskFactorList factors={account.riskFactors} />
                </div>
              </section>

              <div className="my-10 border-t border-zinc-100" aria-hidden="true" />

              {/* RECOMMENDED ACTIONS */}
              <section aria-labelledby="actions-heading" className="min-w-0 pb-16">
                <h2 id="actions-heading" className="text-xl font-bold text-zinc-900" style={{ fontFamily: "var(--font-display-grotesk)" }}>
                  Recommended actions
                </h2>
                <p className="mt-2 max-w-[65ch] text-[15px] leading-relaxed text-zinc-600">
                  Ordered by urgency. Mark an action planned once it has an owner and a date on the
                  calendar — this view resets when you switch accounts.
                </p>
                <div className="mt-6">
                  <RecommendedActions accountId={account.id} actions={account.actions} />
                </div>
              </section>
            </article>
          </main>

          <aside className="hidden w-[300px] shrink-0 overflow-y-auto border-l border-zinc-200 bg-zinc-50 lg:block">
            <AccountRail selectedId={account.id} onSelect={handleSelect} tierFilter={tierFilter} onTierFilterChange={setTierFilter} />
          </aside>
        </div>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onSelectAccount={handleSelect} />
    </div>
  );
}
