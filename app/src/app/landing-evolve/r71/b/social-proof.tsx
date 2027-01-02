import Image from "next/image";
import { Reveal } from "./reveal";
import { ACCENT, EYEBROW, INK, MUTED_TEXT, PROSE_WIDTH_QUOTE } from "./tokens";

const QUOTES = [
  {
    quote: "I passed on four cameras before the fifth one's match reasoning actually matched what I'd searched for. Kept that one.",
    name: "Jordan Pak",
    context: "Bought a camera body, kept 1 of 6 reviewed",
    avatar: { id: "1472099645785-5658abf4ff4e", alt: "Portrait of Jordan Pak" },
  },
  {
    quote: "Watching the combined price climb as I kept pieces made the budget real in a way a wishlist never did — I stopped one card earlier than I meant to.",
    name: "Resa Okafor",
    context: "Bought a jacket and a backpack",
    avatar: { id: "1500648767791-00dcc994a43e", alt: "Portrait of Resa Okafor" },
  },
  {
    quote: "The grade on the chair I kept matched what showed up at my door. That's the part secondhand sites usually get wrong.",
    name: "Milo Fenwick",
    context: "Bought an office chair, condition grade B+",
    avatar: { id: "1519244703995-f4e0f30006d5", alt: "Portrait of Milo Fenwick" },
  },
];

const PROOF_STATS = [
  { value: "41,000+", label: "Listings graded by a repick specialist" },
  { value: "96%", label: "Grades matching the item on arrival" },
  { value: "4.8 / 5", label: "Average buyer rating" },
];

export function SocialProof() {
  return (
    <section className="bg-white px-4 py-24 sm:px-8 sm:py-28 lg:px-14">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className={EYEBROW} style={{ color: ACCENT }}>
            Social proof
          </p>
          <h2 className="mt-2 text-[26px] font-extrabold leading-tight sm:text-[30px]" style={{ color: INK }}>
            People who swiped through a deck of their own
          </h2>
        </Reveal>

        <ul className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6">
          {QUOTES.map((q, i) => (
            <Reveal key={q.name} as="li" delay={i * 0.06} className="flex h-full flex-col">
              <p aria-hidden="true" className="text-[40px] font-extrabold leading-none" style={{ color: ACCENT }}>
                &ldquo;
              </p>
              <p className={`-mt-3 flex-1 text-[15px] font-normal leading-[1.6] text-zinc-700 ${PROSE_WIDTH_QUOTE}`}>
                {q.quote}
              </p>
              <div className="mt-4 flex items-center gap-2.5">
                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-zinc-100">
                  <Image
                    src={`https://images.unsplash.com/photo-${q.avatar.id}?w=72&h=72&fit=facearea&facepad=2.5&q=80`}
                    alt={q.avatar.alt}
                    fill
                    sizes="36px"
                    className="object-cover"
                  />
                </div>
                <div className="leading-tight">
                  <p className="text-[13px] font-extrabold" style={{ color: INK }}>
                    {q.name}
                  </p>
                  <p className={`text-[11px] font-normal ${MUTED_TEXT}`}>{q.context}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </ul>

        <Reveal delay={0.18} className="mt-16 grid grid-cols-1 gap-6 border-t border-zinc-100 pt-10 sm:grid-cols-3">
          {PROOF_STATS.map((s) => (
            <div key={s.label}>
              <p className="text-[28px] font-extrabold" style={{ color: INK }}>
                {s.value}
              </p>
              <p className={`mt-1 text-[12px] font-normal ${MUTED_TEXT}`}>{s.label}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
