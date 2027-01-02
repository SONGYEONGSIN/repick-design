"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, ArrowUpDown, Trash2, UserPlus, X } from "lucide-react";
import { ROLE_BADGE, ROLE_OPTIONS, SEAT_LIMIT, type Member, type Role } from "../data";
import { Button, Card, Field, INPUT_CLASS, SectionHeading, cx } from "../ui";

type SortKey = "name" | "role" | "joined";
type SortDir = "asc" | "desc";

export function MembersSection({
  members,
  onAddMember,
  onRemoveMember,
  invitePanelOpen,
  onSetInvitePanelOpen,
}: {
  members: Member[];
  onAddMember: (m: Member) => void;
  onRemoveMember: (id: string) => void;
  invitePanelOpen: boolean;
  onSetInvitePanelOpen: (open: boolean) => void;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [roleFilter, setRoleFilter] = useState<Role | "All">("All");
  const [removeTarget, setRemoveTarget] = useState<string | null>(null);

  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<Role>("Member");
  const [inviteError, setInviteError] = useState<string | null>(null);
  const nextIdCounter = useRef(members.length);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  const visible = useMemo(() => {
    const filtered = roleFilter === "All" ? members : members.filter((m) => m.role === roleFilter);
    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") cmp = a.name.localeCompare(b.name);
      else if (sortKey === "role") cmp = a.role.localeCompare(b.role);
      else cmp = a.joined.localeCompare(b.joined);
      return sortDir === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [members, roleFilter, sortKey, sortDir]);

  function sortIcon(key: SortKey) {
    if (key !== sortKey) return <ArrowUpDown size={12} aria-hidden="true" className="text-zinc-400" />;
    return sortDir === "asc" ? <ArrowUp size={12} aria-hidden="true" /> : <ArrowDown size={12} aria-hidden="true" />;
  }

  function submitInvite() {
    const name = inviteName.trim();
    const email = inviteEmail.trim();
    if (!name || !email) {
      setInviteError("Name and work email are required.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setInviteError("Enter a valid email address.");
      return;
    }
    if (members.some((m) => m.email.toLowerCase() === email.toLowerCase())) {
      setInviteError("That email is already a member of this workspace.");
      return;
    }
    nextIdCounter.current += 1;
    onAddMember({
      id: `mem-new-${nextIdCounter.current}`,
      name,
      email,
      role: inviteRole,
      status: "Pending",
      joined: "2026-12-14",
      joinedLabel: "Dec 14, 2026",
      photoId: "",
    });
    setInviteName("");
    setInviteEmail("");
    setInviteRole("Member");
    setInviteError(null);
    onSetInvitePanelOpen(false);
  }

  const seatsUsed = members.length;

  return (
    <div className="space-y-5">
      <Card>
        <SectionHeading
          title="Members"
          description={`${seatsUsed} of ${SEAT_LIMIT} seats used on the Growth plan.`}
          action={
            <Button variant="primary" size="sm" icon={UserPlus} onClick={() => onSetInvitePanelOpen(!invitePanelOpen)} aria-expanded={invitePanelOpen}>
              Invite member
            </Button>
          }
        />

        {invitePanelOpen ? (
          <div className="border-b border-zinc-200 bg-zinc-50 p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-semibold text-zinc-900">Invite a new member</h3>
              <button
                type="button"
                onClick={() => onSetInvitePanelOpen(false)}
                aria-label="Close invite form"
                className={cx("rounded-md p-1 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-700", "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600")}
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field id="invite-name" label="Full name">
                <input id="invite-name" type="text" value={inviteName} onChange={(e) => setInviteName(e.target.value)} className={INPUT_CLASS} placeholder="Jordan Lee" />
              </Field>
              <Field id="invite-email" label="Work email">
                <input id="invite-email" type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} className={INPUT_CLASS} placeholder="jordan@company.com" />
              </Field>
              <Field id="invite-role" label="Role">
                <select id="invite-role" value={inviteRole} onChange={(e) => setInviteRole(e.target.value as Role)} className={cx(INPUT_CLASS, "bg-white")}>
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            {inviteError ? (
              <p role="alert" className="mt-3 text-sm text-rose-700">
                {inviteError}
              </p>
            ) : null}
            <div className="mt-4 flex items-center gap-2">
              <Button variant="primary" onClick={submitInvite}>
                Send invite
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  onSetInvitePanelOpen(false);
                  setInviteError(null);
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 px-5 py-3 sm:px-6">
          <Field id="role-filter" label="Filter by role">
            <select
              id="role-filter"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as Role | "All")}
              className={cx(
                "block w-44 rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900",
                "h-9 focus-visible:border-rose-500",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600",
              )}
            >
              <option value="All">All roles</option>
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </Field>
          <p className="ml-auto text-xs text-zinc-500">
            Showing {visible.length} of {members.length} members
          </p>
        </div>

        <div className="px-1 pb-1 sm:px-2">
          <table className="w-full table-fixed border-collapse text-sm">
            <colgroup>
              <col className="w-[34%]" />
              <col className="w-[14%]" />
              <col className="w-[16%]" />
              <col className="w-[18%]" />
              <col className="w-[18%]" />
            </colgroup>
            <thead>
              <tr className="text-left text-xs font-medium text-zinc-500">
                <th scope="col" className="px-3 py-2 font-medium">
                  <button type="button" onClick={() => toggleSort("name")} className={cx("flex items-center gap-1 font-medium", "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 rounded")}>
                    Name {sortIcon("name")}
                  </button>
                </th>
                <th scope="col" className="px-2 py-2 font-medium">
                  <button type="button" onClick={() => toggleSort("role")} className={cx("flex items-center gap-1 font-medium", "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 rounded")}>
                    Role {sortIcon("role")}
                  </button>
                </th>
                <th scope="col" className="px-2 py-2 font-medium">
                  Status
                </th>
                <th scope="col" className="px-2 py-2 font-medium">
                  <button type="button" onClick={() => toggleSort("joined")} className={cx("flex items-center gap-1 font-medium", "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 rounded")}>
                    Joined {sortIcon("joined")}
                  </button>
                </th>
                <th scope="col" className="px-2 py-2 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((m) => {
                const badge = ROLE_BADGE[m.role];
                const initials = m.name
                  .split(" ")
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join("");
                return (
                  <tr key={m.id} className="border-t border-zinc-100">
                    <td className="px-3 py-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        {m.photoId ? (
                          <Image
                            src={`https://images.unsplash.com/photo-${m.photoId}?q=80&w=64&auto=format&fit=crop`}
                            alt=""
                            width={28}
                            height={28}
                            className="h-7 w-7 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-zinc-100 text-[10px] font-semibold text-zinc-600">
                            {initials}
                          </span>
                        )}
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-zinc-900">{m.name}</span>
                          <span className="block truncate text-xs text-zinc-500">{m.email}</span>
                        </span>
                      </div>
                    </td>
                    <td className="min-w-0 px-2 py-2.5">
                      <span className={cx("block w-full truncate rounded-full px-2 py-0.5 text-center text-xs font-medium", badge.bg, badge.text)}>{m.role}</span>
                    </td>
                    <td className="min-w-0 px-2 py-2.5">
                      <span className={cx("flex min-w-0 items-center gap-1 truncate text-xs font-medium", m.status === "Pending" ? "text-amber-700" : "text-emerald-700")}>
                        <span className={cx("h-1.5 w-1.5 shrink-0 rounded-full", m.status === "Pending" ? "bg-amber-500" : "bg-emerald-500")} aria-hidden="true" />
                        <span className="truncate">{m.status}</span>
                      </span>
                    </td>
                    <td className="min-w-0 px-2 py-2.5 text-zinc-600 tabular-nums">
                      <span className="block truncate">{m.joinedLabel}</span>
                    </td>
                    <td className="px-2 py-2.5 text-right">
                      {m.role === "Owner" ? (
                        <span className="text-xs text-zinc-400">—</span>
                      ) : removeTarget === m.id ? (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setRemoveTarget(null)}
                            aria-label="Cancel removing member"
                            className={cx("rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100", "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600")}
                          >
                            <X size={14} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onRemoveMember(m.id);
                              setRemoveTarget(null);
                            }}
                            aria-label={`Confirm remove ${m.name}`}
                            className={cx("rounded-md border border-rose-300 bg-white p-1.5 text-rose-700 hover:bg-rose-50", "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600")}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setRemoveTarget(m.id)}
                          aria-label={`Remove ${m.name}`}
                          className={cx("rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-rose-700", "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600")}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-center text-sm text-zinc-500">
                    No members match this filter.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
