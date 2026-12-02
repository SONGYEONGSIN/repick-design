import { ArrowRight } from "lucide-react";
import ProtectBundleDevice from "./ProtectBundleDevice";
import ProductCard from "./ProductCard";
import { LISTINGS } from "../data/listings";

const proofListings = LISTINGS.slice(0, 2);

/**
 * Hero. Headline/subhead/CTA AND the device AND the product-proof cards all live in this one
 * component (hero-fold rule #1). On mobile the two JSX blocks below stack in source order —
 * text first (so the headline clears the fold), then device+proof immediately after (so the
 * proof clears the fold too) — satisfying rule #3/#4 at once. At `lg:` it becomes a 2-column
 * grid instead of a taller single stack, which is what keeps rule #2 true at 1280–1920px.
 */
export default function Hero() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 lg:px-8 lg:pt-14 lg:pb-20">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-14">
          {/* Text column */}
          <div className="lg:pt-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-emerald-700">
              AI-matched resale
            </p>
            <h1
              id="hero-heading"
              className="mt-3 text-[clamp(2rem,5.5vw,3.5rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-zinc-900"
              style={{ fontFamily: "var(--font-display-grotesk)" }}
            >
              Graded resale. Protection, done right.
            </h1>
            <p className="mt-4 max-w-[30rem] text-[17px] leading-[1.6] text-zinc-600">
              Every device on repick is AI-matched, condition-graded, and seller-verified before it
              ships. Toggle your own Protect Bundle below — the price updates live, and the right
              pair of add-ons costs less than buying them apart.
            </p>
            <a
              href="#product-preview"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-zinc-900 transition-colors hover:bg-emerald-700 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              Browse verified listings
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>

          {/* Device + proof column */}
          <div className="space-y-4">
            <ProtectBundleDevice variant="compact" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                {proofListings.length} live listings matching your filters
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                {proofListings.map((listing) => (
                  <ProductCard key={listing.id} listing={listing} variant="compact" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
