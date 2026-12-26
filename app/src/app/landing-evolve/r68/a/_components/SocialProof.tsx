import { Star } from "lucide-react";

interface Testimonial {
  quote: string;
  name: string;
  role: string;
  initials: string;
  rating: number;
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "I typed the exact pair I'd been hunting for three weeks and the grade plus the seller history showed up before I even scrolled. That's the part other resale sites hide.",
    name: "Priya Shah",
    role: "Buyer, size 10",
    initials: "PS",
    rating: 5,
  },
  {
    quote:
      "Changing one word in the search and watching the discount number move is a small thing, but it's the first resale search that ever felt honest about what it was averaging.",
    name: "Marcus Webb",
    role: "Buyer, streetwear",
    initials: "MW",
    rating: 5,
  },
  {
    quote:
      "Verified seller history, not a badge someone paid for. I've bought four pieces through repick and the condition notes matched every single time.",
    name: "Dana Ortiz",
    role: "Buyer, outerwear",
    initials: "DO",
    rating: 4,
  },
];

const STATS = [
  { value: "48,000+", label: "Verified sellers" },
  { value: "190,000+", label: "Trades completed" },
  { value: "4.8 / 5", label: "Average buyer rating" },
];

export function SocialProof() {
  return (
    <section className="border-b border-white/10 bg-[#0B0B0F] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 max-w-[516px] lg:mb-14">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#2DD4BF]">
            Social proof
          </p>
          <h2
            style={{ fontFamily: "var(--font-display-grotesk)" }}
            className="mt-3 text-[clamp(1.6rem,5vw,2rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-white lg:text-[clamp(1.9rem,2.6vw,2.4rem)]"
          >
            People who already trust the receipt.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="flex min-w-0 flex-col gap-4 rounded-2xl border border-white/10 bg-[#121218] p-5">
              <div className="flex gap-0.5" aria-label={`Rated ${t.rating} out of 5 stars`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Star
                    key={i}
                    aria-hidden="true"
                    className={"size-3.5 " + (i < t.rating ? "fill-[#2DD4BF] text-[#2DD4BF]" : "text-[#3F3F46]")}
                  />
                ))}
              </div>
              <blockquote className="text-[14px] font-normal leading-[1.6] text-[#D4D4D8]">
                &ldquo;{t.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-auto flex items-center gap-3 border-t border-white/10 pt-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-[11px] font-semibold tracking-[0.02em] text-[#2DD4BF]">
                  {t.initials}
                </span>
                <span>
                  <span className="block text-[13px] font-semibold text-white">{t.name}</span>
                  <span className="block text-[12px] font-normal text-[#A1A1AA]">{t.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 border-t border-white/10 pt-10 sm:grid-cols-3 lg:mt-14 lg:pt-14">
          {STATS.map((s) => (
            <div key={s.label} className="min-w-0">
              <p className="font-mono text-[26px] font-extrabold tracking-[0.12em] text-white">{s.value}</p>
              <p className="mt-1 text-[12px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
