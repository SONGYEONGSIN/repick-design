import { CompareControls, CompareTable } from "./compare-table";
import { ValueBar } from "./value-bar";
import { Reveal } from "./reveal";
import { EYEBROW, H2, H2_STYLE, PROSE } from "./ui";

export function ValueSection({
  checkedIds,
  onToggle,
}: {
  checkedIds: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <section id="compare" className="border-t border-zinc-900 px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className={EYEBROW}>Your comparison</p>
          <h2 className={`mt-4 ${H2}`} style={H2_STYLE}>
            Nothing here is fixed until you check it.
          </h2>
          <p className={`mt-4 ${PROSE}`}>
            Every spec cell, every bar, and the line waiting at the bottom of this page all read
            off the same checked set — check or uncheck a listing and all three move together.
          </p>
        </Reveal>

        <Reveal delay={0.05} className="mt-10">
          <CompareControls checkedIds={checkedIds} onToggle={onToggle} />
          <CompareTable checkedIds={checkedIds} />
          <ValueBar checkedIds={checkedIds} />
        </Reveal>
      </div>
    </section>
  );
}
