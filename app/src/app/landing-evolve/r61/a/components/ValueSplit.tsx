import { Gauge, Percent } from "lucide-react";
import ProtectBundleDevice from "./ProtectBundleDevice";

export default function ValueSplit() {
  return (
    <section aria-labelledby="value-heading" className="bg-zinc-50 py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2
          id="value-heading"
          className="max-w-[30rem] text-2xl font-extrabold tracking-[-0.02em] text-zinc-900 sm:text-3xl"
        >
          Three checks, before you ever pay
        </h2>
        <div className="mt-10 grid gap-6 lg:grid-cols-3 lg:items-start">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6">
            <Gauge aria-hidden="true" className="h-6 w-6 text-emerald-700" />
            <h3 className="mt-4 text-lg font-extrabold tracking-[-0.02em] text-zinc-900">
              Graded by hand
            </h3>
            <p className="mt-2 max-w-[26rem] text-sm leading-[1.6] text-zinc-600">
              A technician photographs and scores every unit against a fixed rubric — screen,
              frame, battery health, ports — so &ldquo;Grade A&rdquo; means the same thing on
              every listing.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-6">
            <Percent aria-hidden="true" className="h-6 w-6 text-emerald-700" />
            <h3 className="mt-4 text-lg font-extrabold tracking-[-0.02em] text-zinc-900">
              Priced against retail
            </h3>
            <p className="mt-2 max-w-[26rem] text-sm leading-[1.6] text-zinc-600">
              The match score and the discount percent on every card both trace back to the same
              original retail price — never a marked-up &ldquo;was&rdquo; figure invented for the
              sale.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-extrabold tracking-[-0.02em] text-zinc-900">
              Price your own protection
            </h3>
            <p className="mt-2 max-w-[26rem] text-sm leading-[1.6] text-zinc-600">
              The same bundle from the top of the page, still live — toggle it here and the
              receipt, the bar, and the final total at the bottom of this page all move together.
            </p>
            <div className="mt-4">
              <ProtectBundleDevice variant="full" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
