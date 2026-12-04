# Candidate A — Manage Accessibility Settings

Concept: an instant-apply, band-less settings screen with a 4-step text-size radio group (with a live preview and a single polite announcement confirming the new size), plus two custom switch-pattern toggles for Reduce Motion and Haptic Feedback, each paired with non-color secondary signals (checkmark glyph / bold label / thumb position + On/Off text).

## 브리프에 없던 것

1. **Number of text-size steps.**
   Decided: exactly 4 — Small / Default / Large / Extra Large.
   Why: the brief's own example list named these four by name; no reason to add or drop a step.

2. **Text-size scale factors (the actual multiplier per step).**
   Decided: 0.88 / 1.0 / 1.22 / 1.48, applied only to a preview sample's `fontSize`.
   Why: arbitrary but monotonic and clearly distinguishable at a glance; kept as named constants in `data.ts` per the determinism rule rather than computed at render time.

3. **Whether the screen should visibly prove the text-size choice "did" something.**
   Decided: added a small live "Preview" card whose sample sentence re-renders at the selected scale, plus one `accessibilityLiveRegion="polite"` status line ("Text size set to Large.").
   Why: the brief itself flagged this as the one case in this screen "worth" an announcement (visual-only font-size change is otherwise invisible to a screen reader); a silent toggle elsewhere (motion/haptics) does not get one, per the same guidance, to keep to one live region total.

4. **Toggle switch implementation (no RN `Switch` import was offered in the idiom list).**
   Decided: built a custom track/thumb using plain `View`/`Pressable`, with `accessibilityRole="switch"` and `accessibilityState={{checked}}` on the row's `Pressable`.
   Why: the given import line omits `Switch`; a hand-built control keeps the screen inside the stated idiom set and lets the thumb-position + On/Off text act as the required non-color secondary signal.

5. **Haptic/Reduce-Motion `accessibilityHint` wording, given these settings are described as affecting "elsewhere in the app" but this screen only holds local `useState`.**
   Decided: hints describe only the literal, verifiable action ("Double tap to turn off/on."); the app-wide effect is described in visible body copy (the caption under each toggle), not in the hint.
   Why: GENERATION.md section 4 explicitly forbids an `accessibilityHint` promising an effect the code doesn't perform, and this screen has no cross-screen wiring to actually enforce — so the cross-screen claim stays in plain-sight copy, not in an assistive-tech-only promise.

6. **Whether to add a Save/Apply band.**
   Decided: no band at all.
   Why: explicitly directed by the task brief — every control here is instant-apply with nothing to submit or block.

7. **Icons.**
   Decided: none; typography/color/shape only (checkmark glyph "✓" for the selected text-size chip, border-weight change, thumb position for toggles).
   Why: DNA calls for "clean typography/color-based indicators without icons" as an explicitly valid option, and no confirmed icon set was available to import safely.
