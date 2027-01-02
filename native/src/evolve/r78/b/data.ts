// native/src/evolve/r78/b/data.ts — auto-native-r78 candidate b.
//
// Domain: Profile Visibility & Discovery — a privacy-style settings screen, distinct from
// this archive's prior dirty-diff "alerts you receive" screens (r41/c Notification
// Preferences, r56/b Price Drop Alert Settings) and its prior "reorder/limit" dirty-diff
// screens (r58/a Search Preset Priority, r67/a Teen Spending Limits). This one controls
// what OTHER people can see about the seller/buyer — profile fields, live activity status,
// and storefront search discoverability — not what gets sent to the account holder.
//
// Deliberately NOT a single uniform boolean map (unlike r41/c's `PreferenceSnapshot`):
// the draft mixes plain per-field booleans with one three-way enum setting
// (`storefrontSearchVisibility`), so the dirty-diff comparison has to walk two different
// shapes rather than one flat record. No randomness, no clock reads — every value below is
// a literal, standing in for "what the account currently has on file".

export type VisibilityToggleKey =
  | "showCity"
  | "showMemberSince"
  | "showItemsSold"
  | "showOnlineStatus"
  | "showTypingIndicator"
  | "allowSearchEngineIndexing";

export interface VisibilityToggleFieldDef {
  key: VisibilityToggleKey;
  label: string;
  hint: string;
}

export const PROFILE_DETAIL_FIELDS: VisibilityToggleFieldDef[] = [
  {
    key: "showCity",
    label: "Show your city",
    hint: "Buyers see the city on your profile, never your exact address.",
  },
  {
    key: "showMemberSince",
    label: "Show member-since date",
    hint: "Displays the year you joined repick on your public profile.",
  },
  {
    key: "showItemsSold",
    label: "Show total items sold",
    hint: "Displays your lifetime sold count as a trust signal to buyers.",
  },
];

export const ACTIVITY_STATUS_FIELDS: VisibilityToggleFieldDef[] = [
  {
    key: "showOnlineStatus",
    label: "Show when you're online",
    hint: "A small dot appears beside your name in chat while the app is open.",
  },
  {
    key: "showTypingIndicator",
    label: "Show typing indicator",
    hint: "The other side of a chat sees \"typing…\" while you compose a reply.",
  },
];

export const DISCOVERY_TOGGLE_FIELD: VisibilityToggleFieldDef = {
  key: "allowSearchEngineIndexing",
  label: "Allow search engines to index your storefront",
  hint: "Your public storefront page may then appear in outside search results.",
};

/** Every toggle key, in catalog order — used to walk the draft and saved toggle maps in lockstep. */
export const ALL_VISIBILITY_TOGGLE_KEYS: VisibilityToggleKey[] = [
  ...PROFILE_DETAIL_FIELDS.map((field) => field.key),
  ...ACTIVITY_STATUS_FIELDS.map((field) => field.key),
  DISCOVERY_TOGGLE_FIELD.key,
];

export type StorefrontSearchVisibility = "everyone" | "buyersOnly" | "nobody";

export interface StorefrontSearchOptionDef {
  level: StorefrontSearchVisibility;
  label: string;
  hint: string;
}

export const STOREFRONT_SEARCH_OPTIONS: StorefrontSearchOptionDef[] = [
  {
    level: "everyone",
    label: "Everyone",
    hint: "Any repick user can find your storefront in search results.",
  },
  {
    level: "buyersOnly",
    label: "Buyers you've messaged",
    hint: "Only people who've messaged you about a listing can find it.",
  },
  {
    level: "nobody",
    label: "Nobody",
    hint: "Your storefront is left out of in-app search entirely.",
  },
];

export interface VisibilitySettingsDraft {
  toggles: Record<VisibilityToggleKey, boolean>;
  storefrontSearchVisibility: StorefrontSearchVisibility;
}

// The last-saved visibility state as of this screen's mount — dummy data standing in for a
// server-fetched settings record.
export const SAVED_VISIBILITY_SETTINGS: VisibilitySettingsDraft = {
  toggles: {
    showCity: true,
    showMemberSince: true,
    showItemsSold: true,
    showOnlineStatus: false,
    showTypingIndicator: true,
    allowSearchEngineIndexing: false,
  },
  storefrontSearchVisibility: "buyersOnly",
};
