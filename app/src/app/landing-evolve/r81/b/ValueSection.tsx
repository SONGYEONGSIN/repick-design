"use client";

import { FileText } from "lucide-react";
import { Reveal } from "./Reveal";
import { SegmentedControl } from "./SegmentedControl";
import {
  CATEGORIES,
  discountPctOf,
  gradeOf,
  matchPercentOf,
  priceOf,
  RETAIL_NEW,
  verdictParagraph,
  type InspectionState,
  type WearId,
} from "./data";
import { ACCENT_PANEL, DISPLAY_FONT } from "./tokens";

function LineItem({
  index,
  title,
  deduction,
  sentence,
  value,
  onChange,
  categoryId,
}: {
  index: string;
  title: string;
  deduction: number;
  sentence: string;
  value: WearId;
  onChange: (id: string, wear: WearId) => void;
  categoryId: string;
}) {
  return (
    <li className="flex flex-col gap-3 border-b border-white/10 py-6 first:pt-0 last:border-none last:pb-0 md:flex-row md:items-start md:justify-between md:gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          {/* Small, open-tracked retreating label rather than a large
              decorative numeral — reads as a document index, not a
              competing headline, so it needs no extra contrast treatment. */}
          <span className="text-[13px] font-semibold tracking-[0.12em] text-[#84CC16]">
            {index}
          </span>
          <h3 className="text-[16px] font-bold text-[#F5F5F7]">{title}</h3>
        </div>
        {/* Capped at 440px so a rendered line never outgrows the 75-char
            ceiling even on a wide card: 440/(0.44*14) ≈ 71.4 chars
            (tokens.proseWidthPx; full derivation in candidates/b.md). */}
        <p className="max-w-[440px] text-[14px] leading-[1.6] text-[#A1A1AA] tabular-nums">{sentence}</p>
        <SegmentedControl
          categoryId={categoryId}
          scope="memo"
          label={title}
          value={value}
          onChange={onChange}
          size="sm"
        />
      </div>
      <p className="shrink-0 text-[14px] font-bold tabular-nums text-[#F5F5F7] md:text-right">
        {deduction === 0 ? "$0" : `\u2212$${deduction}`}
      </p>
    </li>
  );
}

export function ValueSection({
  state,
  onChange,
}: {
  state: InspectionState;
  onChange: (id: string, wear: WearId) => void;
}) {
  const { grade, gradeLabel } = gradeOf(state);
  const price = priceOf(state);
  const discount = discountPctOf(price);
  const match = matchPercentOf(state);
  const verdict = verdictParagraph(state);

  return (
    <section id="value" className="bg-[#0B0B0F] py-24">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <Reveal>
          <p className="text-[12px] font-semibold uppercase tracking-[0.28em] text-[#84CC16]">
            The valuation memo
          </p>
          <h2
            style={DISPLAY_FONT}
            className="mt-4 max-w-[20ch] text-[clamp(1.75rem,1.2rem+2.4vw,2.75rem)] font-bold tracking-[-0.02em] text-[#F5F5F7]"
          >
            Adjust the inspection, re-read the memo.
          </h2>
          {/* 480px at 16px body copy -> 480/(0.44*16) ≈ 68.2 chars, under
              the 75-char cap (see candidates/b.md). */}
          <p className="mt-4 max-w-[480px] text-[16px] leading-[1.6] text-[#A1A1AA]">
            Every sentence below is generated from the three controls, not
            typed by a person — change one and the grade, price, and
            closing paragraph all recompute together.
          </p>
        </Reveal>

        <Reveal delay={0.06}>
          <div className="mt-10 rounded-[28px] border border-white/10 bg-[#141419] p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#84CC16]" aria-hidden="true" />
                <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                  Memo &middot; Canon EOS R6 Mark II kit
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[12px] font-semibold tabular-nums text-[#F5F5F7]">
                Grade {grade} &middot; {gradeLabel}
              </span>
            </div>

            <ul className="flex flex-col">
              {CATEGORIES.map((c) => (
                <LineItem
                  key={c.id}
                  index={c.index}
                  title={c.title}
                  deduction={c.deductions[state[c.id]]}
                  sentence={c.sentence[state[c.id]]}
                  value={state[c.id]}
                  onChange={onChange}
                  categoryId={c.id}
                />
              ))}
            </ul>

            <div
              className="mt-2 flex flex-col gap-4 rounded-2xl border border-[#84CC16]/30 p-5"
              style={{ backgroundColor: ACCENT_PANEL }}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#84CC16]">
                Verdict
              </p>
              {/* 480px at 15px body copy -> 480/(0.44*15) ≈ 72.7 chars,
                  under the 75-char cap (tokens.proseWidthPx). */}
              <p className="max-w-[480px] text-[15px] leading-[1.6] text-[#F5F5F7] tabular-nums">{verdict}</p>
              <dl className="mt-1 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                    Grade
                  </dt>
                  <dd className="mt-1 text-[20px] font-bold tabular-nums text-[#F5F5F7]">
                    {grade}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                    List price
                  </dt>
                  <dd className="mt-1 text-[20px] font-bold tabular-nums text-[#F5F5F7]">
                    ${price}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                    Vs. ${RETAIL_NEW} retail
                  </dt>
                  <dd className="mt-1 text-[20px] font-bold tabular-nums text-[#F5F5F7]">
                    &minus;{discount}%
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                    Buyer match
                  </dt>
                  <dd className="mt-1 text-[20px] font-bold tabular-nums text-[#F5F5F7]">
                    {match}%
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
