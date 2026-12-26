"use client";

import { useState } from "react";
import { Hero } from "./hero";
import { GradingSteps } from "./grading-steps";
import { FloorMetrics } from "./floor-metrics";
import { ClosingCta } from "./closing-cta";
import type { PersonaId } from "./data";

export function LandingClient() {
  const [personaId, setPersonaId] = useState<PersonaId>("first-drop");

  return (
    <main className="min-h-screen bg-white">
      {/* framer-motion writes its entrance `initial` style straight into the server-rendered
          HTML. Without JavaScript nothing ever runs the `whileInView`/`animate` step that brings
          it back to full opacity, so a no-JS visitor would otherwise be stuck looking at
          opacity:0 content forever. */}
      <noscript>
        <style>{`.fm-reveal{opacity:1!important;transform:none!important;}`}</style>
      </noscript>
      <Hero personaId={personaId} onChangePersona={setPersonaId} />
      <GradingSteps />
      <FloorMetrics />
      <ClosingCta personaId={personaId} />
    </main>
  );
}
