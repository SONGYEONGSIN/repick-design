"use client";

import { useRef, useState } from "react";
import { Plus, X, ChevronLeft } from "lucide-react";
import type { FilterField, FilterToken } from "../lib/filters";
import { FIELD_LABELS, FIELD_VALUE_OPTIONS } from "../lib/filters";

const FIELDS: FilterField[] = ["service", "level", "status", "region", "text"];

type PopoverState =
  | { mode: "closed" }
  | { mode: "field-select" }
  | { mode: "value-select"; field: FilterField; editingId: string | null };

export function QueryBar({
  tokens,
  onAdd,
  onRemove,
  onEdit,
}: {
  tokens: FilterToken[];
  onAdd: (field: FilterField, value: string) => void;
  onRemove: (id: string) => void;
  onEdit: (id: string, value: string) => void;
}) {
  const [popover, setPopover] = useState<PopoverState>({ mode: "closed" });
  const [textDraft, setTextDraft] = useState("");
  const addBtnRef = useRef<HTMLButtonElement>(null);

  function close() {
    setPopover({ mode: "closed" });
    setTextDraft("");
  }

  function openAdd() {
    setPopover({ mode: "field-select" });
  }

  function openEdit(token: FilterToken) {
    setTextDraft(token.field === "text" ? token.value : "");
    setPopover({ mode: "value-select", field: token.field, editingId: token.id });
  }

  function pickField(field: FilterField) {
    setTextDraft("");
    setPopover({ mode: "value-select", field, editingId: null });
  }

  function pickValue(value: string) {
    if (popover.mode !== "value-select") return;
    if (popover.editingId) {
      onEdit(popover.editingId, value);
    } else {
      onAdd(popover.field, value);
    }
    close();
    addBtnRef.current?.focus();
  }

  const isOpen = popover.mode !== "closed";

  return (
    <div className="relative" onKeyDown={(e) => e.key === "Escape" && close()}>
      {isOpen && (
        <button
          type="button"
          aria-label="Close filter menu"
          onClick={close}
          className="fixed inset-0 z-30 cursor-default"
          tabIndex={-1}
        />
      )}

      <div className="flex flex-wrap items-center gap-2">
        {tokens.map((t) => (
          <span
            key={t.id}
            className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 pl-3 pr-1.5 py-1.5 text-xs font-medium text-blue-800"
          >
            <button
              type="button"
              onClick={() => openEdit(t)}
              className="rounded focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
            >
              {t.label}
            </button>
            <button
              type="button"
              aria-label={`Remove filter ${t.label}`}
              onClick={() => onRemove(t.id)}
              className="flex h-5 w-5 items-center justify-center rounded-full text-blue-700 hover:bg-blue-100 hover:text-blue-900 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </span>
        ))}

        <div className="relative">
          <button
            ref={addBtnRef}
            type="button"
            onClick={() => (isOpen ? close() : openAdd())}
            aria-expanded={isOpen}
            aria-haspopup="true"
            className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 hover:border-zinc-400 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add filter
          </button>

          {popover.mode === "field-select" && (
            <div
              role="menu"
              aria-label="Choose a field to filter on"
              className="absolute left-0 top-full z-40 mt-2 w-56 rounded-lg border border-zinc-200 bg-white p-1.5 shadow-lg"
            >
              {FIELDS.map((f) => (
                <button
                  key={f}
                  type="button"
                  role="menuitem"
                  onClick={() => pickField(f)}
                  className="block w-full rounded-md px-2.5 py-2 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
                >
                  {FIELD_LABELS[f]}
                </button>
              ))}
            </div>
          )}

          {popover.mode === "value-select" && (
            <div
              role="menu"
              aria-label={`Choose a value for ${FIELD_LABELS[popover.field]}`}
              className="absolute left-0 top-full z-40 mt-2 w-64 rounded-lg border border-zinc-200 bg-white p-1.5 shadow-lg"
            >
              {popover.editingId === null && (
                <button
                  type="button"
                  onClick={() => setPopover({ mode: "field-select" })}
                  className="mb-1 flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-zinc-500 hover:bg-zinc-50 hover:text-zinc-700 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
                >
                  <ChevronLeft className="h-3 w-3" aria-hidden="true" />
                  Back
                </button>
              )}
              <p className="px-2.5 pb-1 text-xs font-medium text-zinc-500">
                {FIELD_LABELS[popover.field]}
              </p>
              {popover.field === "text" ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (textDraft.trim()) pickValue(textDraft.trim());
                  }}
                  className="flex items-center gap-1.5 px-2 pb-1"
                >
                  <label htmlFor="query-text-draft" className="sr-only">
                    Message contains
                  </label>
                  <input
                    id="query-text-draft"
                    type="text"
                    autoFocus
                    value={textDraft}
                    onChange={(e) => setTextDraft(e.target.value)}
                    placeholder="contains…"
                    className="min-w-0 flex-1 rounded-md border border-zinc-300 px-2 py-1.5 text-sm font-normal text-zinc-900 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-md bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
                  >
                    Apply
                  </button>
                </form>
              ) : (
                FIELD_VALUE_OPTIONS[popover.field].map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="menuitem"
                    onClick={() => pickValue(v)}
                    className="block w-full rounded-md px-2.5 py-2 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
                  >
                    {v}
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
