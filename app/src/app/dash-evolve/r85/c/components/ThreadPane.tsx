"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ArrowUpCircle, CheckCircle2, Lock, Send, StickyNote, UserRound } from "lucide-react";
import { Avatar, FOCUS_RING, SlaChip, SlaRing, StatusBadge, TierBadge } from "./ui";
import {
  AGENT,
  STATUS_LABEL,
  STATUS_SEQUENCE,
  formatSlaLabel,
  slaPercentUsed,
  slaState,
  type EscalationStatus,
  type MessageVisibility,
  type Thread,
} from "../lib/data";

type ComposerMode = Extract<MessageVisibility, "customer" | "internal">;

export function ThreadPane({
  thread,
  onSetStatus,
  onEscalateFurther,
  onSendMessage,
  onBackToInbox,
}: {
  thread: Thread;
  onSetStatus: (id: string, status: EscalationStatus) => void;
  onEscalateFurther: (id: string) => void;
  onSendMessage: (id: string, body: string, visibility: ComposerMode) => void;
  onBackToInbox: () => void;
}) {
  // Interaction 4: escalation-status control. Clicking a stage writes the
  // thread's status directly on the shared `threads` state in the parent —
  // the same status then renders from that one source in both this header
  // badge and the rail row badge, so there is nothing to keep in sync by hand.
  const state = slaState(thread);

  // Interaction 3 (composer): local mode toggle + textarea, appends a real
  // message to this thread's own message list on submit.
  const [mode, setMode] = useState<ComposerMode>("customer");
  const [draft, setDraft] = useState("");
  const [justSentLabel, setJustSentLabel] = useState<string | null>(null);
  const sendTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const draftId = useId();

  useEffect(() => {
    return () => {
      if (sendTimeoutRef.current) clearTimeout(sendTimeoutRef.current);
    };
  }, []);

  function handleSend() {
    const body = draft.trim();
    if (!body) return;
    onSendMessage(thread.id, body, mode);
    setDraft("");
    const confirmText = mode === "customer" ? "Sent to the customer — now in the thread above." : "Internal note added — now in the thread above.";
    setJustSentLabel(confirmText);
    if (sendTimeoutRef.current) clearTimeout(sendTimeoutRef.current);
    sendTimeoutRef.current = setTimeout(() => setJustSentLabel(null), 4000);
  }

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col bg-zinc-50">
      <div className="flex flex-col gap-3 border-b border-zinc-200 bg-white px-5 py-4 sm:px-7">
        <button
          type="button"
          onClick={onBackToInbox}
          className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-xs font-medium text-zinc-600 hover:bg-zinc-100 lg:hidden ${FOCUS_RING}`}
        >
          <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Back to inbox
        </button>
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <Avatar name={thread.contactName} photoId={thread.contactPhotoId} size={40} />
            <div className="min-w-0">
              <h2 className="min-w-0 truncate text-base font-semibold text-zinc-900">{thread.accountName}</h2>
              <p className="min-w-0 truncate text-xs font-normal text-zinc-500">
                {thread.contactName} · {thread.contactTitle}
              </p>
              <p className="mt-1 min-w-0 truncate text-sm font-medium text-zinc-700">{thread.subject}</p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-1.5">
            <div className="flex items-center gap-1.5">
              <StatusBadge status={thread.status} label={STATUS_LABEL[thread.status]} />
              <TierBadge tier={thread.tier} />
            </div>
            {thread.status !== "resolved" ? (
              <span className="inline-flex items-center gap-1.5">
                <SlaRing state={state} percentUsed={slaPercentUsed(thread)} size={18} />
                <SlaChip state={state} label={formatSlaLabel(thread.slaMinutesRemaining)} />
              </span>
            ) : (
              thread.resolvedInLabel && <span className="whitespace-nowrap text-xs font-normal text-zinc-500">{thread.resolvedInLabel}</span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Escalation status" className="flex flex-wrap items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 p-1">
            {STATUS_SEQUENCE.map((s) => {
              const active = s === thread.status;
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSetStatus(thread.id, s)}
                  className={`h-9 whitespace-nowrap rounded-md px-3 text-xs font-medium transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
                    active ? "bg-teal-700 text-white" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                  }`}
                >
                  {STATUS_LABEL[s]}
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onEscalateFurther(thread.id)}
              disabled={thread.tier >= 3}
              className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-200 px-3 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent ${FOCUS_RING}`}
            >
              <ArrowUpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {thread.tier >= 3 ? "Highest tier" : "Escalate further"}
            </button>
            <button
              type="button"
              onClick={() => onSetStatus(thread.id, "resolved")}
              disabled={thread.status === "resolved"}
              className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-emerald-700 ${FOCUS_RING}`}
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Resolve
            </button>
          </div>
        </div>
      </div>

      <ol role="log" aria-live="polite" aria-relevant="additions" aria-label="Message history" className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7">
        {thread.messages.map((m) => {
          if (m.role === "system") {
            return (
              <li key={m.id} className="my-3 flex justify-center">
                <span className="rounded-full bg-zinc-100 px-3 py-1 text-[11px] font-medium text-zinc-600">{m.body}</span>
              </li>
            );
          }
          if (m.visibility === "internal") {
            return (
              <li key={m.id} className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                    <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Internal note · {m.authorName}
                  </span>
                  <span className="shrink-0 whitespace-nowrap text-[11px] font-normal text-amber-700">{m.timeLabel}</span>
                </div>
                <p className="mt-1.5 text-sm font-normal leading-relaxed text-amber-900">{m.body}</p>
              </li>
            );
          }
          const fromCustomer = m.role === "customer";
          return (
            <li key={m.id} className={`mb-3 flex min-w-0 ${fromCustomer ? "justify-start" : "justify-end"}`}>
              <div className={`min-w-0 max-w-[85%] rounded-xl border px-4 py-3 sm:max-w-[32rem] ${fromCustomer ? "border-zinc-200 bg-white" : "border-teal-200 bg-teal-50"}`}>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-zinc-800">{m.authorName}</span>
                  <span className="shrink-0 whitespace-nowrap text-[11px] font-normal text-zinc-500">{m.timeLabel}</span>
                </div>
                <p className="mt-1 break-words text-sm font-normal leading-relaxed text-zinc-800">{m.body}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="border-t border-zinc-200 bg-white px-5 py-4 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="radiogroup" aria-label="Message type" className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 p-1">
            <button
              type="button"
              role="radio"
              aria-checked={mode === "customer"}
              onClick={() => setMode("customer")}
              className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-xs font-medium ${FOCUS_RING} ${
                mode === "customer" ? "bg-teal-700 text-white" : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              <Send className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Customer reply
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={mode === "internal"}
              onClick={() => setMode("internal")}
              className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-xs font-medium ${FOCUS_RING} ${
                mode === "internal" ? "bg-amber-700 text-white" : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              <StickyNote className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Internal note
            </button>
          </div>
          {justSentLabel && <p className="text-xs font-medium text-emerald-700">{justSentLabel}</p>}
        </div>

        <label htmlFor={draftId} className="mb-1.5 mt-3 block text-[11px] font-medium uppercase tracking-wide text-zinc-500">
          {mode === "customer" ? `Reply to ${thread.contactName}` : "Internal note (not visible to customer)"}
        </label>
        <div className="flex items-end gap-2">
          <textarea
            id={draftId}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={2}
            placeholder={mode === "customer" ? "Write a customer-visible reply…" : "Leave a note for your team…"}
            className={`min-h-[2.75rem] flex-1 resize-none rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm font-normal text-zinc-900 placeholder:text-zinc-500 ${FOCUS_RING}`}
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={draft.trim().length === 0}
            className={`flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
              mode === "customer" ? "bg-teal-700 hover:bg-teal-800 disabled:hover:bg-teal-700" : "bg-amber-700 hover:bg-amber-800 disabled:hover:bg-amber-700"
            } ${FOCUS_RING}`}
          >
            <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
            Send
          </button>
        </div>
        <p className="mt-2 flex items-center gap-1 text-xs font-normal text-zinc-500">
          <UserRound className="h-3 w-3 shrink-0" aria-hidden="true" />
          Sending as {AGENT.name}, {AGENT.title}
        </p>
      </div>
    </div>
  );
}
