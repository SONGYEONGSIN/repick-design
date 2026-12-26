import Image from "next/image";
import Reveal from "./Reveal";
import { eyebrow, caption } from "../lib/ui";

const STATS = [
  { value: "41%", label: "Average price drop logged across the catalogue" },
  { value: "4.8/5", label: "Average seller rating across verified sellers" },
  { value: "6", label: "Categories a single tray can hold at once" },
];

export default function SocialProof() {
  return (
    <section aria-labelledby="proof-heading" className="border-t border-zinc-200 bg-zinc-50">
      <div className="mx-auto max-w-[1180px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-7">
            <h2 id="proof-heading" className="sr-only">
              What someone who used the compare tray said
            </h2>
            <figure>
              <span aria-hidden className="block font-extrabold text-5xl leading-none text-amber-700">
                &ldquo;
              </span>
              <blockquote className="mt-2 max-w-[33rem] font-extrabold text-xl leading-snug text-zinc-900 lg:text-2xl">
                I had the lounge chair and the task chair both sitting in my tray for a week.
                Dropping the one that needed a $400 cushion fix was obvious once the row put the
                condition notes right next to the price.
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-3">
                <span className="relative h-10 w-10 overflow-hidden rounded-full bg-zinc-200">
                  <Image
                    src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=80&q=70"
                    alt=""
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                </span>
                <span>
                  <span className="block font-semibold text-sm text-zinc-800">Priya N.</span>
                  <span className={[caption, "block text-zinc-600"].join(" ")}>
                    Bought the mesh-back task chair &middot; Portland, OR
                  </span>
                </span>
              </figcaption>
            </figure>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-5">
            <p className={[eyebrow, "text-zinc-600"].join(" ")}>In the catalogue right now</p>
            <dl className="mt-4 flex flex-col divide-y divide-zinc-200 border-y border-zinc-200">
              {STATS.map((stat) => (
                <div key={stat.label} className="flex items-baseline justify-between gap-6 py-3.5">
                  <dt className="max-w-[16rem] font-normal text-sm leading-snug text-zinc-600">
                    {stat.label}
                  </dt>
                  <dd className="font-extrabold text-2xl tabular-nums tracking-[0.12em] text-zinc-900">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
