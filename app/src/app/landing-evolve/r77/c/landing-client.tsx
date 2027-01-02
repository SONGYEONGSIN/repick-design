"use client";

import { useCallback, useState } from "react";
import type { Step1Id } from "./data";
import { SiteHeader, SiteFooter } from "./frame";
import { Hero } from "./hero";
import { ValueSplit } from "./value-split";
import { Showcase } from "./showcase";
import { SocialProof } from "./social-proof";
import { ClosingCta } from "./closing-cta";

// The quiz's two answers are lifted to this top-level component (not kept local to the quiz
// device) specifically so the SAME live state can be read again in <ClosingCta/> far down the
// page — the brief's "manipulated state must survive to the end of the page" rule.
export default function LandingClient() {
  const [step1, setStep1State] = useState<Step1Id | null>(null);
  const [step2, setStep2State] = useState<string | null>(null);

  const setStep1 = useCallback((id: Step1Id) => {
    setStep1State(id);
    setStep2State(null); // picking a new top-level category always clears the stale sub-answer
  }, []);

  const setStep2 = useCallback((id: string) => {
    setStep2State(id);
  }, []);

  const reset = useCallback(() => {
    setStep1State(null);
    setStep2State(null);
  }, []);

  return (
    <div className="bg-white">
      <SiteHeader />
      <main>
        <Hero step1={step1} step2={step2} setStep1={setStep1} setStep2={setStep2} reset={reset} />
        <ValueSplit />
        <Showcase />
        <SocialProof />
        <ClosingCta step1={step1} step2={step2} />
      </main>
      <SiteFooter />
    </div>
  );
}
