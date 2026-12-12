import Reveal from "./Reveal";

type Quote = {
  text: string;
  name: string;
  detail: string;
};

const QUOTES: Quote[] = [
  {
    text: "I pulled up March before messaging the seller — same model, about $180 less than what I'd nearly paid in January.",
    name: "Priya N.",
    detail: "bought a Faro Automatic 38",
  },
  {
    text: "The condition score talked me out of one listing and into another. 7.9 and 9.1 are not the same purchase, whatever the photos suggest.",
    name: "Marcus T.",
    detail: "bought a Meridian Diver 39",
  },
  {
    text: "I didn't buy on the day I opened the page. I waited about six weeks, because the chart showed me roughly where the line tends to bend.",
    name: "Dana K.",
    detail: "bought an Ashworth GMT 40",
  },
];

export default function SocialProof() {
  return (
    <section
      aria-labelledby="proof-heading"
      className="mx-auto max-w-[1180px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      <Reveal>
        <h2
          id="proof-heading"
          className="max-w-[38rem] text-[26px] font-extrabold leading-tight tracking-[-0.02em] text-white lg:text-[32px]"
        >
          Three people who used the same handle.
        </h2>
      </Reveal>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {QUOTES.map((quote, i) => (
          <Reveal key={quote.name} delayMs={i * 90}>
            <figure className="h-full rounded-xl border border-white/10 bg-white/[0.03] p-6">
              <span aria-hidden="true" className="block text-[40px] font-extrabold leading-none text-teal-300">
                &ldquo;
              </span>
              <blockquote className="mt-1">
                <p className="max-w-[31rem] text-[15px] font-normal leading-[1.6] text-zinc-400">
                  {quote.text}
                </p>
              </blockquote>
              <figcaption className="mt-4 text-[13px] font-normal text-zinc-400">
                <span className="font-semibold text-white">{quote.name}</span>
                {" — "}
                {quote.detail}
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
