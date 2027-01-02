import { BASELINE_PRICE, percentOfAnchor, BASELINE_AVERAGE } from "../lib/pricing";
import { PRODUCT, RETAIL_MSRP } from "../lib/data";

// Generative illustration — deliberately not a hot-linked photo. Fixed rectilinear geometry,
// no trig, reserved aspect box with a background color so nothing shifts on load.
function CargoBikeArt() {
  return (
    <svg
      viewBox="0 0 400 300"
      className="h-full w-full"
      role="img"
      aria-label="Line illustration of the Union CB-3 Cargo e-bike, front cargo box and rear rack."
    >
      <rect x="0" y="0" width="400" height="300" fill="#121216" />
      <line x1="30" y1="230" x2="370" y2="230" stroke="#27272a" strokeWidth="1" />
      <circle cx="120" cy="210" r="46" fill="none" stroke="#3f3f46" strokeWidth="6" />
      <circle cx="290" cy="210" r="46" fill="none" stroke="#3f3f46" strokeWidth="6" />
      <circle cx="120" cy="210" r="6" fill="#52525b" />
      <circle cx="290" cy="210" r="6" fill="#52525b" />
      <path
        d="M120 210 L185 120 L250 210 M185 120 L205 90 M250 210 L290 210"
        fill="none"
        stroke="#a1a1aa"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="55" y="150" width="70" height="60" rx="6" fill="none" stroke="#10b981" strokeWidth="4" />
      <line x1="55" y1="170" x2="125" y2="170" stroke="#10b981" strokeWidth="2" />
      <rect x="260" y="178" width="60" height="18" rx="3" fill="none" stroke="#a1a1aa" strokeWidth="3" />
      <line x1="205" y1="90" x2="225" y2="80" stroke="#a1a1aa" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

export default function ProductPreview() {
  const discountPct = Math.round(((RETAIL_MSRP - BASELINE_PRICE) / RETAIL_MSRP) * 100);
  const clearPct = Math.round(percentOfAnchor(BASELINE_AVERAGE));

  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-300">
          A listing from the same batch
        </h2>
        <p className="mt-3 max-w-[31rem] text-base font-normal leading-relaxed text-zinc-400">
          Every CB-3 Cargo that clears inspection lists with the same five facts up front — this is
          what one looks like once its own four checks are in.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] sm:p-6">
          <div className="min-w-0 overflow-hidden rounded-xl bg-[#121216]">
            <div className="aspect-[4/3] w-full">
              <CargoBikeArt />
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-xs font-normal uppercase tracking-[0.16em] text-zinc-400">
              {PRODUCT.brand}
            </p>
            <h3 className="mt-1 truncate text-xl font-extrabold tracking-[-0.01em] text-zinc-50">
              {PRODUCT.model}
            </h3>
            <p className="text-sm font-normal text-zinc-400">{PRODUCT.unitLabel}</p>

            {/* Badges as a separate row below the art, never overlaid on it. */}
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="min-w-0 rounded-full border border-[#10b981]/50 px-3 py-1 text-xs font-semibold text-[#10b981]">
                92% match to your search
              </span>
              <span className="min-w-0 rounded-full border border-zinc-700 px-3 py-1 text-xs font-semibold text-zinc-300">
                Grade B · tracks the batch average
              </span>
              <span className="min-w-0 rounded-full border border-zinc-700 px-3 py-1 text-xs font-semibold text-zinc-300">
                Union certified inspection
              </span>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-zinc-800 pt-5">
              <div className="min-w-0">
                <dt className="text-xs font-normal uppercase tracking-[0.16em] text-zinc-400">
                  Clears at
                </dt>
                <dd className="truncate text-2xl font-extrabold tabular-nums tracking-[0.12em] text-zinc-50">
                  ${BASELINE_PRICE.toLocaleString("en-US")}
                </dd>
                <dd className="text-xs font-normal text-zinc-400">
                  {clearPct}% of clean-ceiling value
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs font-normal uppercase tracking-[0.16em] text-zinc-400">
                  Below retail
                </dt>
                <dd className="truncate text-2xl font-extrabold tabular-nums tracking-[0.12em] text-zinc-50">
                  {discountPct}%
                </dd>
                <dd className="text-xs font-normal text-zinc-400">
                  vs. ${RETAIL_MSRP.toLocaleString("en-US")} new
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
