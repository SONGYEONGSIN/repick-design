const QUOTES = [
  {
    initials: "ML",
    name: "Mara L.",
    role: "Bought a graded laptop",
    quote:
      "The grade matched exactly what showed up — light edge wear, nothing hidden. Buyback Lock paid for itself when I traded up eight months later.",
  },
  {
    initials: "DK",
    name: "Devon K.",
    role: "Sold a phone, bought a phone",
    quote:
      "I stacked Shield Guard with Buyback Lock on a whim and the price barely moved. Didn't expect the discount to actually show up in the total.",
  },
  {
    initials: "RA",
    name: "Priya R.",
    role: "First-time buyer",
    quote:
      "Match score, grade, and verified seller were all right there on the card. I didn't have to dig through a listing to trust it.",
  },
] as const;

export default function SocialProof() {
  return (
    <section aria-labelledby="proof-heading" className="bg-white py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2
            id="proof-heading"
            className="max-w-[30rem] text-2xl font-extrabold tracking-[-0.02em] text-zinc-900 sm:text-3xl"
          >
            Buyers who stacked their own bundle
          </h2>
          <p className="text-sm tabular-nums text-zinc-500">
            <span className="font-extrabold text-zinc-900">4.8/5</span> average buyer rating
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {QUOTES.map((q) => (
            <figure key={q.initials} className="rounded-2xl border border-zinc-200 bg-white p-6">
              <blockquote className="text-sm leading-[1.6] text-zinc-700">
                &ldquo;{q.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-semibold text-zinc-900"
                >
                  {q.initials}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-zinc-900">{q.name}</span>
                  <span className="block text-xs text-zinc-500">{q.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
