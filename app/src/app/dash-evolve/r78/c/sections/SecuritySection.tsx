"use client";

import { useState } from "react";
import { Laptop, Monitor, ShieldCheck, Smartphone, Tablet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Session } from "../data";
import { Card, InlineConfirm, SectionHeading, Toggle, cx } from "../ui";

function deviceIcon(device: string): LucideIcon {
  if (/iphone/i.test(device)) return Smartphone;
  if (/ipad|tablet/i.test(device)) return Tablet;
  if (/macbook|laptop/i.test(device)) return Laptop;
  return Monitor;
}

export function SecuritySection({
  sessions,
  onRevoke,
  ssoEnabled,
  onSsoChange,
}: {
  sessions: Session[];
  onRevoke: (id: string) => void;
  ssoEnabled: boolean;
  onSsoChange: (next: boolean) => void;
}) {
  const [revokeTarget, setRevokeTarget] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      <Card>
        <SectionHeading title="Single sign-on" description="Require members to authenticate through your identity provider." />
        <div className="flex items-start justify-between gap-4 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className={cx("mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg", ssoEnabled ? "bg-rose-50 text-rose-700" : "bg-zinc-100 text-zinc-500")} aria-hidden="true">
              <ShieldCheck size={17} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-medium text-zinc-900">SAML SSO {ssoEnabled ? "enabled" : "disabled"}</p>
              <p className="mt-1 text-sm text-zinc-500">
                {ssoEnabled
                  ? "Members must sign in through your configured identity provider. Password login is disabled for non-owners."
                  : "Members currently sign in with email and password. Turn this on once your identity provider is configured."}
              </p>
            </div>
          </div>
          <Toggle checked={ssoEnabled} onChange={onSsoChange} label={`${ssoEnabled ? "Disable" : "Enable"} single sign-on`} />
        </div>
      </Card>

      <Card>
        <SectionHeading title="Active sessions" description="Devices currently signed in to this workspace." />
        <ul className="divide-y divide-zinc-100">
          {sessions.map((s) => {
            const Icon = deviceIcon(s.device);
            return (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-zinc-100 text-zinc-600" aria-hidden="true">
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 truncate text-sm font-medium text-zinc-900">
                      {s.device}
                      {s.current ? <span className="rounded-full bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">This device</span> : null}
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      {s.client} · {s.location} · {s.lastActiveLabel}
                    </p>
                  </div>
                </div>
                <div className="shrink-0">
                  {s.current ? (
                    <span className="text-xs text-zinc-400">Current session</span>
                  ) : revokeTarget === s.id ? (
                    <InlineConfirm
                      message="Revoke this session?"
                      confirmLabel="Revoke"
                      onCancel={() => setRevokeTarget(null)}
                      onConfirm={() => {
                        onRevoke(s.id);
                        setRevokeTarget(null);
                      }}
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setRevokeTarget(s.id)}
                      className={cx(
                        "rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50",
                        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600",
                      )}
                    >
                      Revoke
                    </button>
                  )}
                </div>
              </li>
            );
          })}
          {sessions.length === 0 ? <li className="px-5 py-8 text-center text-sm text-zinc-500 sm:px-6">No other active sessions.</li> : null}
        </ul>
      </Card>
    </div>
  );
}
