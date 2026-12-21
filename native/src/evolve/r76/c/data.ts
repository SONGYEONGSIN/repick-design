// native/src/evolve/r76/c/data.ts
// Deterministic dummy data for the "Purchase Round-Up for Charity" screen.
// Every value below is a fixed literal; the only derived value (the running
// total) is produced by a pure reduce over those literals — no Math.random,
// no Date.now, no argument-less new Date() anywhere in this file.

export type CharityPartner = {
  id: string;
  name: string;
  mission: string;
};

// Short, fixed list of charity partners the buyer can route their round-up
// contributions to. Fictional placeholder partners for this demo screen.
export const CHARITY_PARTNERS: CharityPartner[] = [
  {
    id: "harbor-food-bank",
    name: "Harbor Food Bank",
    mission: "Fights hunger in coastal communities.",
  },
  {
    id: "bright-path-literacy",
    name: "Bright Path Literacy",
    mission: "Expands children's access to books.",
  },
  {
    id: "greenroots-reforestation",
    name: "GreenRoots Reforestation",
    mission: "Plants trees in wildfire-affected regions.",
  },
  {
    id: "safe-harbor-rescue",
    name: "Safe Harbor Animal Rescue",
    mission: "Shelters and rehomes rescued animals.",
  },
];

export const DEFAULT_CHARITY_ID: string = CHARITY_PARTNERS[0].id;

type RawRoundUpEntry = {
  id: string;
  date: string;
  orderId: string;
  orderLabel: string;
  purchaseCents: number;
  roundUpCents: number;
};

// Listed oldest-first here because this is the order the contributions
// actually accrued in — the running total below is a genuine left-to-right
// accumulation over these fixed numbers, not a hand-typed figure.
const RAW_HISTORY_OLDEST_FIRST: RawRoundUpEntry[] = [
  {
    id: "ru-1",
    date: "Nov 8, 2026",
    orderId: "RP-47820",
    orderLabel: "Enamel pour-over kettle",
    purchaseCents: 3406,
    roundUpCents: 94,
  },
  {
    id: "ru-2",
    date: "Nov 19, 2026",
    orderId: "RP-47994",
    orderLabel: "Canvas tote, set of 2",
    purchaseCents: 1877,
    roundUpCents: 23,
  },
  {
    id: "ru-3",
    date: "Nov 27, 2026",
    orderId: "RP-48109",
    orderLabel: "Ceramic table lamp",
    purchaseCents: 5212,
    roundUpCents: 88,
  },
  {
    id: "ru-4",
    date: "Dec 3, 2026",
    orderId: "RP-48166",
    orderLabel: "Wool throw blanket",
    purchaseCents: 2985,
    roundUpCents: 15,
  },
  {
    id: "ru-5",
    date: "Dec 11, 2026",
    orderId: "RP-48213",
    orderLabel: "Vintage denim jacket",
    purchaseCents: 4159,
    roundUpCents: 41,
  },
  {
    id: "ru-6",
    date: "Dec 18, 2026",
    orderId: "RP-48301",
    orderLabel: "Stoneware mug, set of 4",
    purchaseCents: 2238,
    roundUpCents: 62,
  },
];

export type RoundUpLedgerEntry = RawRoundUpEntry & {
  runningTotalCents: number;
};

// Pure accumulation — same input array always produces the same output.
function withRunningTotals(entries: RawRoundUpEntry[]): RoundUpLedgerEntry[] {
  let runningTotalCents = 0;
  return entries.map((entry) => {
    runningTotalCents += entry.roundUpCents;
    return { ...entry, runningTotalCents };
  });
}

const HISTORY_OLDEST_FIRST = withRunningTotals(RAW_HISTORY_OLDEST_FIRST);

// Newest-first for display (standard history-list order). Each entry still
// carries the running total that had actually accrued as of its own date.
export const ROUND_UP_HISTORY: RoundUpLedgerEntry[] = [...HISTORY_OLDEST_FIRST].reverse();

export const TOTAL_DONATED_CENTS: number =
  HISTORY_OLDEST_FIRST[HISTORY_OLDEST_FIRST.length - 1].runningTotalCents;
