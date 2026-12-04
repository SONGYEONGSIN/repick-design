"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ProductCard } from "./ProductCard";
import { COLOR } from "./theme";
import { PRODUCTS } from "./data";

export function ProductPreview() {
  const reduce = useReducedMotion();

  return (
    <section id="listings" className="relative px-4 py-16 sm:px-6 lg:px-10 lg:py-28" style={{ backgroundColor: COLOR.bg }}>
      <div className="mx-auto max-w-6xl">
        <div className="relative mb-10 lg:mb-14">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-6 right-0 select-none text-6xl font-extrabold sm:text-7xl"
            style={{ color: COLOR.ghost, letterSpacing: "-0.02em" }}
          >
            02
          </span>
          <p className="text-xs font-semibold" style={{ color: COLOR.muted, letterSpacing: "0.28em" }}>
            PRODUCT PREVIEW
          </p>
          <h2
            className="mt-2 max-w-[640px] text-3xl font-extrabold sm:text-4xl"
            style={{ color: COLOR.fg, letterSpacing: "-0.02em" }}
          >
            Every listing carries its own proof.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCTS.map((p, i) => (
            <motion.div
              key={p.id}
              initial={reduce ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: reduce ? 0 : i * 0.08, ease: "easeOut" }}
              className="flex flex-col gap-2"
            >
              <ProductCard product={p} variant="rich" />
              <p
                className="text-[11px]"
                style={{ color: COLOR.muted, letterSpacing: "0.16em" }}
              >
                FIG. {String(i + 1).padStart(2, "0")} — {p.title}, {p.grade}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
