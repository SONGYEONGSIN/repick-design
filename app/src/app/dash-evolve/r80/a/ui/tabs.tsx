"use client";

export interface TabItem<T extends string> {
  value: T;
  label: string;
  count?: number;
}

export function TabList<T extends string>({
  items,
  value,
  onChange,
  idPrefix,
}: {
  items: TabItem<T>[];
  value: T;
  onChange: (v: T) => void;
  idPrefix: string;
}) {
  return (
    <div role="tablist" aria-label="Model detail views" className="flex items-center gap-1 border-b border-white/10">
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${item.value}`}
            aria-selected={active}
            aria-controls={`${idPrefix}-panel-${item.value}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(item.value)}
            className={`relative -mb-px inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium transition-colors focus-visible:outline-2 outline-offset-2 outline-rose-400 ${
              active ? "text-zinc-50" : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {item.label}
            {item.count !== undefined ? (
              <span className="rounded-full bg-white/10 px-1.5 text-[10px] tabular-nums text-zinc-300">
                {item.count}
              </span>
            ) : null}
            {active ? <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-rose-500" /> : null}
          </button>
        );
      })}
    </div>
  );
}

export function TabPanel({
  value,
  active,
  idPrefix,
  children,
}: {
  value: string;
  active: boolean;
  idPrefix: string;
  children: React.ReactNode;
}) {
  if (!active) return null;
  return (
    <div
      role="tabpanel"
      id={`${idPrefix}-panel-${value}`}
      aria-labelledby={`${idPrefix}-tab-${value}`}
      tabIndex={0}
      className="focus-visible:outline-2 outline-offset-2 outline-rose-400"
    >
      {children}
    </div>
  );
}
