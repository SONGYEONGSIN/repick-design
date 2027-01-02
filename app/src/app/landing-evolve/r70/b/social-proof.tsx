import Image from "next/image";
import { Reveal } from "./reveal";
import { ACCENT, EYEBROW, INK, MUTED_TEXT, PROSE_WIDTH_QUOTE } from "./tokens";

const QUOTES = [
  {
    quote: "We drove to Millhaven on a Saturday, checked the sectional ourselves, and left without a freight invoice.",
    name: "Dana Whitfield",
    context: "Bought a sofa, Millhaven hub",
    avatar: { id: "1494790108377-be9c29b29330", alt: "Portrait of Dana Whitfield" },
  },
  {
    quote: "The table's intake notes mentioned a leaf wobble before I even asked. Fixed it myself in ten minutes.",
    name: "Marcus Oyelaran",
    context: "Bought a dining table, Port Elden hub",
    avatar: { id: "1500648767791-00dcc994a43e", alt: "Portrait of Marcus Oyelaran" },
  },
  {
    quote: "Picking a nearer hub shaved three days and a real chunk off the price. Didn't expect either to move that much.",
    name: "Priya Nandakumar",
    context: "Bought a lounge chair, Stonebridge hub",
    avatar: { id: "1534528741775-53994a69daeb", alt: "Portrait of Priya Nandakumar" },
  },
];

const PROOF_STATS = [
  { value: "12,400+", label: "Intake inspections logged" },
  { value: "4.8 / 5", label: "Average pickup rating" },
  { value: "6", label: "Staffed inspection hubs" },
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
            People who drove out and picked one up
          </h2>
        </Reveal>

        <ul className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6">
          {QUOTES.map((q, i) => (
            <Reveal key={q.name} as="li" delay={i * 0.06} className="flex h-full flex-col">
              <p
                aria-hidden="true"
                className="text-[40px] font-extrabold leading-none"
                style={{ color: ACCENT }}
              >
                &ldquo;
              </p>
              <p className={`-mt-3 flex-1 text-[15px] font-normal leading-[1.6] text-zinc-700 ${PROSE_WIDTH_QUOTE}`}>
                {q.quote}
              </p>
              <div className="mt-4 flex items-center gap-2.5">
                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-zinc-100">
                  <Image
                    src={`https://images.unsplash.com/photo-${q.avatar.id}?w=72&h=72&fit=crop&q=80`}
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
