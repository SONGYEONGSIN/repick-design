/**
 * Hand-written treemap layout — no chart library.
 *
 * `layoutTreemap` is a balanced slice-and-dice: at every box it splits the (value-sorted) items
 * at whichever index makes the two sub-sums closest to even, then cuts the box along its longer
 * side and recurses. For the small N (≤7) this dataset ever produces, that reliably beats naive
 * "always cut 50/50 by index" or "always cut the same axis" for avoiding sliver tiles, without
 * the bookkeeping of a full squarified algorithm. All coordinates are rounded to 2 decimals
 * before they leave this module.
 *
 * Minimum-tile-size floor: this module only lays out whatever items it is given — the floor
 * itself (folding anything under a minimum share into one "Other" item) runs one layer up, in
 * Treemap.tsx's `buildDisplayItems`, which needs richer per-item fields (status, trend) than a
 * generic layout helper should know about. The floor is a DATA decision made before layout ever
 * runs, not a rendering trick that hides or mid-truncates a real tile's headline text.
 */

export interface TreemapInput {
  key: string;
  label: string;
  value: number;
}

export interface TreemapRect extends TreemapInput {
  x: number;
  y: number;
  w: number;
  h: number;
  share: number;
  merged: boolean;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function layoutBox(items: TreemapInput[], x: number, y: number, w: number, h: number): TreemapRect[] {
  if (items.length === 0) return [];
  const total = items.reduce((s, i) => s + i.value, 0);
  if (items.length === 1 || total <= 0) {
    return items.map((it) => ({
      ...it,
      x: round2(x),
      y: round2(y),
      w: round2(w),
      h: round2(h),
      share: 0, // filled in by caller against the view total
      merged: it.key === "other",
    }));
  }

  const prefix: number[] = [];
  let running = 0;
  for (const it of items) {
    running += it.value;
    prefix.push(running);
  }

  let bestIdx = 1;
  let bestDiff = Infinity;
  for (let k = 1; k < items.length; k++) {
    const left = prefix[k - 1];
    const diff = Math.abs(left - (total - left));
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = k;
    }
  }

  const leftItems = items.slice(0, bestIdx);
  const rightItems = items.slice(bestIdx);
  const leftFrac = prefix[bestIdx - 1] / total;

  if (w >= h) {
    const leftW = w * leftFrac;
    return [
      ...layoutBox(leftItems, x, y, leftW, h),
      ...layoutBox(rightItems, x + leftW, y, w - leftW, h),
    ];
  }
  const leftH = h * leftFrac;
  return [
    ...layoutBox(leftItems, x, y, w, leftH),
    ...layoutBox(rightItems, x, y + leftH, w, h - leftH),
  ];
}

/** Lays out `items` (any order) into a 0–100 × 0–100 percentage box. */
export function layoutTreemap(items: TreemapInput[]): TreemapRect[] {
  const sorted = [...items].sort((a, b) => b.value - a.value);
  const total = sorted.reduce((s, i) => s + i.value, 0);
  const rects = layoutBox(sorted, 0, 0, 100, 100);
  return rects.map((r) => ({ ...r, share: total > 0 ? r.value / total : 0 }));
}
