"use client";

import { Circle, CircleCheck, Clock, FileText } from "lucide-react";
import { useState } from "react";
import type { Postmortem } from "./data";
import { RESPONDERS } from "./data";
import { BORDER, TEXT_AUX, TEXT_MUTED, TEXT_PRIMARY, TRANSITION, FOCUS, cx } from "./tokens";
import { Avatar, Card, CardHead, ProgressBar } from "./ui";

export default function PostmortemTab({ incidentId, postmortem }: { incidentId: string; postmortem: Postmortem | undefined }) {
  const [expanded, setExpanded] = useState(false);

  if (!postmortem) {
    return (
      <Card>
        <CardHead title="Postmortem" hint="Opens automatically once this incident resolves." />
        <div className={cx("mt-4 flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-10 text-center", BORDER)}>
          <FileText size={22} aria-hidden="true" className={TEXT_AUX} />
          <p className={cx("text-sm font-normal", TEXT_AUX)}>No postmortem yet for {incidentId}. One will be drafted automatically once this incident is resolved.</p>
        </div>
      </Card>
    );
  }

  const owner = RESPONDERS[postmortem.owner];
  const done = postmortem.actionItems.filter((a) => a.done).length;
  const total = postmortem.actionItems.length;

  return (
    <Card>
      <CardHead
        title="Postmortem"
        hint={`Owned by ${owner.name}.`}
        action={
          <span
            className={cx(
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-none",
              postmortem.status === "published" ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300" : "border-white/10 bg-white/[0.04] text-zinc-300",
            )}
          >
            {postmortem.status === "published" ? <CircleCheck size={11} aria-hidden="true" /> : <Clock size={11} aria-hidden="true" />}
            {postmortem.status === "published" ? "Published" : "Draft"}
          </span>
        }
      />

      <div className="mt-3 flex items-start gap-2.5">
        <Avatar photoId={owner.avatarId} alt={owner.name} size={24} />
        <div className="min-w-0 flex-1">
          <p className={cx(expanded ? "" : "line-clamp-2", "text-sm font-normal leading-relaxed", TEXT_MUTED)}>{postmortem.summary}</p>
          <button type="button" onClick={() => setExpanded((v) => !v)} className={cx("mt-1 text-xs font-medium text-amber-300 hover:text-amber-200", TRANSITION, FOCUS)}>
            {expanded ? "Show less" : "Read full summary"}
          </button>
        </div>
      </div>

      <div className={cx("mt-4 border-t pt-4", BORDER)}>
        <div className="flex items-center justify-between gap-3">
          <h4 className={cx("text-xs font-semibold uppercase tracking-[0.06em]", TEXT_PRIMARY)}>Action items</h4>
          <span className={cx("text-xs font-normal tabular-nums", TEXT_AUX)}>
            {done}/{total} complete
          </span>
        </div>
        <div className="mt-2">
          <ProgressBar pct={(done / total) * 100} label={`${done} of ${total} postmortem action items complete`} tone="emerald" />
        </div>
        <ul className="mt-3 space-y-2">
          {postmortem.actionItems.map((item) => (
            <li key={item.id} className="flex items-start gap-2">
              {item.done ? (
                <CircleCheck size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-emerald-400" />
              ) : (
                <Circle size={15} aria-hidden="true" className={cx("mt-0.5 shrink-0", TEXT_AUX)} />
              )}
              <span className={cx("text-sm font-normal leading-snug", item.done ? TEXT_AUX : TEXT_PRIMARY, item.done && "line-through decoration-zinc-600")}>{item.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
