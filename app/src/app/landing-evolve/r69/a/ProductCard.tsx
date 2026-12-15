"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Backpack, Shirt, CloudRain, Moon, Target, Gauge, ShieldCheck, Percent, Plus, Minus, type LucideIcon } from "lucide-react";
import { type Product, discountPct } from "./data";

const SILHOUETTE_ICON: Record<Product["silhouette"], LucideIcon> = {
  pack: Backpack,
  jacket: Shirt,
  shell: CloudRain,
  sleep: Moon,
};

function Badge({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-1 text-[12px] font-semibold text-zinc-600">
      <Icon aria-hidden="true" className="h-3 w-3 shrink-0 text-blue-700" />
      {label}
    </span>
  );
}

export function ProductCard({ product, categoryKey }: { product: Product; categoryKey: string }) {
  const [expanded, setExpanded] = useState(false);
  const reduceMotion = useReducedMotion();
  const Icon = SILHOUETTE_ICON[product.silhouette];
  const panelId = `why-match-${categoryKey}-${product.id}`;
  const discount = discountPct(product);

  return (
    <motion.article
      className="flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-4"
      whileHover={reduceMotion ? undefined : { y: -4 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      <div className="flex aspect-[4/3] w-full items-center justify-center rounded-xl bg-blue-50">
        <Icon aria-hidden="true" className="h-12 w-12 text-blue-700" strokeWidth={1.5} />
      </div>

      <h3 className="mt-3 text-[15px] font-semibold leading-snug text-zinc-900">
        {product.brand} {product.model}
      </h3>
      <p className="mt-0.5 flex items-baseline gap-2 text-[13px] text-zinc-600">
        <span className="font-semibold tabular-nums text-zinc-900">${product.priceResale}</span>
        <span className="tabular-nums line-through decoration-zinc-400">${product.priceOriginal}</span>
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge icon={Target} label={`${product.matchPct}% match`} />
        <Badge icon={Gauge} label={`${product.conditionScore}/10 · ${product.conditionLabel}`} />
        <Badge icon={ShieldCheck} label="Verified" />
        <Badge icon={Percent} label={`${discount}% off`} />
      </div>

      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded((v) => !v)}
        className="mt-3 inline-flex items-center gap-1.5 self-start rounded text-[13px] font-semibold text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
      >
        <span className="relative flex h-4 w-4 items-center justify-center">
          <AnimatePresence initial={false} mode="wait">
            {expanded ? (
              <motion.span
                key="minus"
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <Minus aria-hidden="true" className="h-3.5 w-3.5" />
              </motion.span>
            ) : (
              <motion.span
                key="plus"
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <Plus aria-hidden="true" className="h-3.5 w-3.5" />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
        {expanded ? "Hide the match reasons" : "Why this match"}
      </button>

      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.div
            id={panelId}
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <ul className="mt-2 space-y-1 border-t border-zinc-100 pt-2 text-[13px] text-zinc-600">
              {product.tags.map((tag) => (
                <li key={tag} className="flex gap-1.5">
                  <span aria-hidden="true" className="text-blue-700">
                    •
                  </span>
                  {tag}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[13px] text-zinc-600">{product.verification}</p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.article>
  );
}
