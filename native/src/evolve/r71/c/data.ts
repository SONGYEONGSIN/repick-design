// Deterministic dummy data for the Merge Duplicate Accounts screen.
// No Math.random / Date.now / bare new Date anywhere below — every
// value is a fixed literal or derived from fixed literals.

export type DuplicateAccount = {
  id: string;
  email: string;
  displayName: string;
  createdLabel: string;
  lastActiveLabel: string;
  listingCount: number;
  reviewCount: number;
  balanceWon: number;
};

export type CurrentAccount = {
  id: string;
  email: string;
  displayName: string;
  verifiedLabel: string;
};

export const CURRENT_ACCOUNT: CurrentAccount = {
  id: "acct-current-7781",
  email: "jisoo.kim@repick-mail.com",
  displayName: "Jisoo Kim",
  verifiedLabel: "Identity verified Mar 2026",
};

export const DUPLICATE_ACCOUNTS: DuplicateAccount[] = [
  {
    id: "acct-dup-2210",
    email: "jisoo.k.old@repick-mail.com",
    displayName: "Jisoo Kim",
    createdLabel: "Opened Jun 2022",
    lastActiveLabel: "Last active Oct 2023",
    listingCount: 12,
    reviewCount: 34,
    balanceWon: 45000,
  },
  {
    id: "acct-dup-5538",
    email: "jisookim.seller@repick-mail.com",
    displayName: "Jisoo Kim",
    createdLabel: "Opened Jan 2021",
    lastActiveLabel: "Last active Feb 2022",
    listingCount: 3,
    reviewCount: 8,
    balanceWon: 0,
  },
];

// Groups digits of a non-negative integer with commas, e.g. 45000 -> "45,000".
// Written by hand (no Intl/toLocaleString dependency) to stay deterministic
// and portable across RN JS engines.
function groupDigits(value: number): string {
  const whole = Math.trunc(Math.abs(value)).toString();
  let out = "";
  for (let i = 0; i < whole.length; i++) {
    const posFromEnd = whole.length - i;
    out += whole[i];
    if (posFromEnd > 1 && posFromEnd % 3 === 1) {
      out += ",";
    }
  }
  return (value < 0 ? "-" : "") + out;
}

// Renders a won amount as "KRW 45,000" — deliberately avoiding the ₩ glyph
// placed directly next to tabular-nums text (see GENERATION.md §1 / Q38).
export function formatWon(amountWon: number): string {
  return `KRW ${groupDigits(amountWon)}`;
}
