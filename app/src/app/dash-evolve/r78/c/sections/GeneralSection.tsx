"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ImageIcon, Upload } from "lucide-react";
import { Button, Card, Field, INPUT_CLASS, SectionHeading, cx } from "../ui";

const TIMEZONES = [
  "Pacific Time (US & Canada)",
  "Mountain Time (US & Canada)",
  "Central Time (US & Canada)",
  "Eastern Time (US & Canada)",
  "Coordinated Universal Time (UTC)",
];

export interface GeneralState {
  workspaceName: string;
  timezone: string;
  logoFileName: string | null;
}

export function GeneralSection({
  state,
  onChange,
}: {
  state: GeneralState;
  onChange: (next: GeneralState) => void;
}) {
  const [draft, setDraft] = useState(state);
  const [prevState, setPrevState] = useState(state);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep the local draft in sync if the lifted state changes from elsewhere (e.g. first mount).
  // Adjusting state during render (not in an effect) avoids an extra render + the
  // react-hooks/set-state-in-effect anti-pattern for derived/mirrored state.
  if (state !== prevState) {
    setPrevState(state);
    setDraft(state);
  }

  useEffect(() => {
    return () => {
      if (savedTimer.current) clearTimeout(savedTimer.current);
    };
  }, []);

  const dirty = draft.workspaceName !== state.workspaceName || draft.timezone !== state.timezone || draft.logoFileName !== state.logoFileName;

  function handleLogoFile(file: File | undefined) {
    if (!file) return;
    setDraft((d) => ({ ...d, logoFileName: file.name }));
  }

  function handleSave() {
    onChange(draft);
    setSaved(true);
    if (savedTimer.current) clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setSaved(false), 2400);
  }

  const initials = draft.workspaceName
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="space-y-5">
      <Card>
        <SectionHeading title="Workspace profile" description="Visible to every member of this workspace." />
        <div className="space-y-5 p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl border border-zinc-200 bg-rose-50 text-sm font-semibold text-rose-700" aria-hidden="true">
              {initials || "W"}
            </div>
            <div>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/svg+xml"
                className="sr-only"
                id="logo-upload"
                onChange={(e) => handleLogoFile(e.target.files?.[0])}
              />
              <label htmlFor="logo-upload" className="sr-only">
                Upload workspace logo
              </label>
              <Button size="sm" icon={Upload} onClick={() => fileRef.current?.click()}>
                Upload logo
              </Button>
              {draft.logoFileName ? (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-zinc-600">
                  <ImageIcon size={12} aria-hidden="true" />
                  {draft.logoFileName} selected — initials shown until processed.
                </p>
              ) : (
                <p className="mt-1.5 text-xs text-zinc-500">PNG, JPG or SVG. Recommended 256×256.</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field id="workspace-name" label="Workspace name">
              <input
                id="workspace-name"
                type="text"
                value={draft.workspaceName}
                onChange={(e) => setDraft((d) => ({ ...d, workspaceName: e.target.value }))}
                className={INPUT_CLASS}
              />
            </Field>
            <Field id="workspace-slug" label="Workspace URL" hint="Contact support to change your slug.">
              <div className="flex items-center overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50">
                <span className="truncate px-3 py-2 text-sm text-zinc-500">kestrel.app/</span>
                <input id="workspace-slug" type="text" readOnly value="acme-robotics" className="w-full bg-transparent py-2 pr-3 text-sm text-zinc-500 tabular-nums" />
              </div>
            </Field>
            <Field id="workspace-timezone" label="Timezone" hint="Used for invoice dates and session timestamps.">
              <select
                id="workspace-timezone"
                value={draft.timezone}
                onChange={(e) => setDraft((d) => ({ ...d, timezone: e.target.value }))}
                className={cx(INPUT_CLASS, "appearance-none bg-white")}
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="flex items-center gap-3 border-t border-zinc-100 pt-4">
            <Button variant="primary" onClick={handleSave} disabled={!dirty && !saved}>
              Save changes
            </Button>
            <span role="status" aria-live="polite" className={cx("flex items-center gap-1 text-sm text-emerald-700 transition-opacity motion-reduce:transition-none", saved ? "opacity-100" : "opacity-0")}>
              <Check size={14} aria-hidden="true" />
              Saved
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}
