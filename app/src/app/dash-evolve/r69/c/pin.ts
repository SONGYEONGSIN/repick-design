// The one persistent selection axis on this route — axis (a) from the brief. Setting it opens the
// Pinned panel and touches nothing else: no board/calendar re-render, no filtering, no dimming.
// Deliberately a plain union, not a bare id, so a pinned day and a pinned item are distinguishable
// without guessing from string shape.
export type PinTarget = { kind: "day"; day: number } | { kind: "item"; id: string };
