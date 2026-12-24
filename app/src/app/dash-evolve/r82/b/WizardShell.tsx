"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { BRAND, DEFAULT_WIZARD_STATE, INITIAL_ENDPOINTS, STEPS } from "./data";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { CommandPalette } from "./CommandPalette";
import { StepRail } from "./StepRail";
import { LivePreviewPane } from "./LivePreviewPane";
import { EndpointsTable } from "./EndpointsTable";
import { Card, CardHeader, EyebrowLabel, SecondaryButton, PrimaryButton } from "./ui";
import { validateStep } from "./validation";
import { Step1Events } from "./steps/Step1Events";
import { Step2Destination } from "./steps/Step2Destination";
import { Step3Auth } from "./steps/Step3Auth";
import { Step4Payload } from "./steps/Step4Payload";
import { Step5Retry } from "./steps/Step5Retry";
import { Step6Filters } from "./steps/Step6Filters";
import { Step7Review } from "./steps/Step7Review";
import { Step8Activate } from "./steps/Step8Activate";
import type { EndpointRow, StepStatus, WizardState } from "./types";

function computeUnlockedMax(state: WizardState): number {
  let n = 1;
  for (let i = 1; i <= STEPS.length; i++) {
    const key = STEPS[i - 1].key;
    if (!validateStep(key, state).valid) break;
    n = i + 1;
  }
  return Math.min(n, STEPS.length);
}

export function WizardShell() {
  const [state, setState] = useState<WizardState>(DEFAULT_WIZARD_STATE);
  const [currentStep, setCurrentStep] = useState(1);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [rows, setRows] = useState<EndpointRow[]>(INITIAL_ENDPOINTS);
  const [created, setCreated] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const prevStepRef = useRef(currentStep);
  useEffect(() => {
    const prevKey = STEPS[prevStepRef.current - 1]?.key;
    if (prevKey && prevStepRef.current !== currentStep) {
      setTouched((t) => ({ ...t, [prevKey]: true }));
    }
    prevStepRef.current = currentStep;
  }, [currentStep]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  function update(patch: Partial<WizardState>) {
    setState((s) => ({ ...s, ...patch }));
  }

  const unlockedMax = computeUnlockedMax(state);
  const currentKey = STEPS[currentStep - 1].key;
  const currentResult = validateStep(currentKey, state);
  const currentErrors = touched[currentKey] ? currentResult.errors : [];

  function statusFor(stepId: number): StepStatus {
    if (stepId === currentStep) return "active";
    const key = STEPS[stepId - 1].key;
    const result = validateStep(key, state);
    if (stepId < currentStep) return result.valid ? "complete" : "error";
    return "upcoming";
  }

  function goNext() {
    setTouched((t) => ({ ...t, [currentKey]: true }));
    if (currentResult.valid && currentStep < STEPS.length) {
      setCurrentStep((s) => s + 1);
    }
  }

  function goBack() {
    if (currentStep > 1) setCurrentStep((s) => s - 1);
  }

  function jumpTo(stepId: number) {
    if (stepId <= unlockedMax || stepId <= currentStep) {
      setCurrentStep(stepId);
    }
  }

  function handleCreate() {
    const newRow: EndpointRow = {
      id: `ep_new_${rows.length + 1}`,
      name: state.endpointName.trim() || "Untitled endpoint",
      url: state.url.trim() || "https://your-endpoint.example/hook",
      eventCount: state.events.length,
      status: state.activateImmediately ? "active" : "draft",
      successRate: 100,
      lastDelivery: "Just now",
      lastDeliverySort: 0,
      owner: { name: "Renata Kowalski", initials: "RK" },
    };
    setRows((r) => [newRow, ...r]);
    setCreated(true);
  }

  function handleReset() {
    setState(DEFAULT_WIZARD_STATE);
    setCurrentStep(1);
    setTouched({});
    setCreated(false);
  }

  return (
    <div className="flex min-h-screen bg-zinc-950">
      <a
        href="#wizard-main"
        className="sr-only rounded-lg bg-rose-600 px-4 py-2.5 text-[13px] font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        Skip to wizard
      </a>

      <Sidebar mobileOpen={mobileNavOpen} onMobileClose={() => setMobileNavOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onMenuClick={() => setMobileNavOpen(true)}
          onSearchClick={() => setPaletteOpen(true)}
          onNewEndpoint={handleReset}
        />

        <main className="mx-auto w-full max-w-[1800px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-6">
            <EyebrowLabel>Endpoints / New</EyebrowLabel>
            <h1 className="mt-1 font-[var(--font-display-mono)] text-2xl font-semibold tracking-tight text-zinc-50 sm:text-[28px]">
              Configure a new webhook endpoint
            </h1>
            <p className="mt-1.5 max-w-2xl text-[13px] text-zinc-400">
              {BRAND} walks you through choosing events, a destination, and delivery rules before anything goes live.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
            <div className="min-w-0 lg:col-span-3">
              <Card>
                <StepRail currentStep={currentStep} statusFor={statusFor} unlockedUpTo={unlockedMax} onSelect={jumpTo} />
              </Card>
            </div>

            <div id="wizard-main" className="min-w-0 lg:col-span-6">
              <Card className="flex min-h-[480px] flex-col">
                <CardHeader
                  title={`${currentStep}. ${STEPS[currentStep - 1].title}`}
                  description={stepDescription(currentKey)}
                />
                <div className="flex-1">
                  {currentKey === "events" && <Step1Events state={state} update={update} />}
                  {currentKey === "destination" && <Step2Destination state={state} update={update} errors={currentErrors} />}
                  {currentKey === "auth" && <Step3Auth state={state} update={update} errors={currentErrors} />}
                  {currentKey === "payload" && <Step4Payload state={state} update={update} errors={currentErrors} />}
                  {currentKey === "retry" && <Step5Retry state={state} update={update} errors={currentErrors} />}
                  {currentKey === "filters" && <Step6Filters state={state} update={update} errors={currentErrors} />}
                  {currentKey === "review" && <Step7Review state={state} update={update} />}
                  {currentKey === "activate" && (
                    <Step8Activate state={state} update={update} onCreate={handleCreate} onReset={handleReset} created={created} />
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                  <SecondaryButton onClick={goBack} disabled={currentStep === 1}>
                    <ChevronLeft aria-hidden="true" className="size-3.5" />
                    Back
                  </SecondaryButton>
                  {currentStep < STEPS.length ? (
                    <PrimaryButton onClick={goNext}>
                      Next
                      <ChevronRight aria-hidden="true" className="size-3.5" />
                    </PrimaryButton>
                  ) : (
                    <span className="text-[12px] text-zinc-400">Final step</span>
                  )}
                </div>
                {touched[currentKey] && !currentResult.valid ? (
                  <p role="status" className="mt-3 text-[12px] text-rose-300">
                    Resolve the highlighted field{currentResult.errors.length > 1 ? "s" : ""} above to continue.
                  </p>
                ) : null}
              </Card>
            </div>

            <div className="min-w-0 lg:col-span-3">
              <LivePreviewPane state={state} statusFor={statusFor} />
            </div>
          </div>

          <div className="mt-5">
            <EndpointsTable rows={rows} />
          </div>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onJumpToStep={jumpTo} unlockedUpTo={unlockedMax} />
    </div>
  );
}

function stepDescription(key: string): string {
  switch (key) {
    case "events":
      return "Choose which events trigger a delivery.";
    case "destination":
      return "Where Hooksmith should send the request.";
    case "auth":
      return "How the receiving server verifies it's really Hooksmith.";
    case "payload":
      return "What the request body contains.";
    case "retry":
      return "How hard Hooksmith should try on failure.";
    case "filters":
      return "Optional conditions that narrow delivery further.";
    case "review":
      return "Double-check everything, then send a live test.";
    case "activate":
      return "Go live, or keep this as a draft.";
    default:
      return "";
  }
}
