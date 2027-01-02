"use client";

import { useCallback, useMemo, useState } from "react";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { ValueSection } from "./ValueSection";
import { SocialProof } from "./SocialProof";
import { ClosingCTA } from "./ClosingCTA";
import {
  INITIAL_CHAT_STATE,
  finalOffer,
  type ChatState,
  type ConditionId,
  type IssueId,
  type UrgencyId,
} from "./data";

export function Client() {
  const [state, setState] = useState<ChatState>(INITIAL_CHAT_STATE);

  // Each answer replaces the whole state object (never merges a stray
  // leftover field), and answering an earlier step always clears every
  // step after it — so there is no path to a half-old, half-new answer set.
  const onAnswerCondition = useCallback((id: ConditionId) => {
    setState({ condition: id, issue: null, urgency: null });
  }, []);
  const onAnswerIssue = useCallback((id: IssueId) => {
    setState((prev) => ({ ...prev, issue: id, urgency: null }));
  }, []);
  const onAnswerUrgency = useCallback((id: UrgencyId) => {
    setState((prev) => ({ ...prev, urgency: id }));
  }, []);
  // Restart snaps straight back to the one shared initial constant — the
  // transcript, chips, and every downstream section all re-derive from it,
  // so no bubble or number from the previous run-through can survive.
  const onRestart = useCallback(() => {
    setState(INITIAL_CHAT_STATE);
  }, []);

  // Single source of truth: Hero's final bubble, the Value section, and the
  // Closing CTA all read this same computed value (or all share the same
  // null fallback) — the offer threads unchanged from the chat to the close.
  const offer = useMemo(() => {
    if (!state.condition || !state.issue || !state.urgency) return null;
    return finalOffer(state.condition, state.issue, state.urgency);
  }, [state]);

  return (
    <>
      <Header />
      <main>
        <Hero
          state={state}
          offer={offer}
          onAnswerCondition={onAnswerCondition}
          onAnswerIssue={onAnswerIssue}
          onAnswerUrgency={onAnswerUrgency}
          onRestart={onRestart}
        />
        <ProductPreview />
        <ValueSection state={state} offer={offer} />
        <SocialProof />
        <ClosingCTA offer={offer} />
      </main>
    </>
  );
}
