// native/src/evolve/r66/a/data.ts
// Deterministic constants for the Accessibility Settings screen.
// No Math.random()/Date.now()/new Date() — every value here is a fixed literal.

export type TextSizeStepId = "small" | "default" | "large" | "xlarge";

export interface TextSizeStep {
  id: TextSizeStepId;
  /** Short label shown on the step chip. */
  label: string;
  /** Multiplier applied to the preview sample's base font size. */
  scale: number;
}

// Four discrete steps, as specified (not a continuous slider).
export const TEXT_SIZE_STEPS: TextSizeStep[] = [
  { id: "small", label: "Small", scale: 0.88 },
  { id: "default", label: "Default", scale: 1 },
  { id: "large", label: "Large", scale: 1.22 },
  { id: "xlarge", label: "Extra Large", scale: 1.48 },
];

export const DEFAULT_TEXT_SIZE_STEP_ID: TextSizeStepId = "default";

// Base font size the preview sample scales from.
export const PREVIEW_BASE_FONT_SIZE = 15;

export const PREVIEW_SAMPLE_TEXT =
  "This is a preview of body text at the size you choose.";

export const REDUCE_MOTION_DEFAULT = false;
export const HAPTIC_FEEDBACK_DEFAULT = true;
