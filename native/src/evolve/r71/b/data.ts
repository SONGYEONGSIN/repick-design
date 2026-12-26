// Deterministic dummy data for the Early Access Program opt-in screen.
// No Math.random / Date.now / bare new Date — every value below is a fixed literal.

export type BetaIncludedItem = {
  id: string;
  title: string;
  detail: string;
};

export const PROGRAM_NAME = "AI-assisted listing descriptions";

export const PROGRAM_TAGLINE = "Experimental · Early Access";

export const PROGRAM_SUMMARY =
  "Early Access lets you try features we're still testing before everyone else gets them. Turn this one on and Repick will draft a description for your listing from your photos and a few tags, which you can edit or discard before you publish.";

// Fixed snapshot shown on the screen, not a live counter.
export const ENROLLED_SELLER_COUNT = 1204;

export const BETA_INCLUDED_ITEMS: BetaIncludedItem[] = [
  {
    id: "draft-description",
    title: "Drafted descriptions",
    detail:
      "A starting description is generated from your listing photos and condition tags.",
  },
  {
    id: "tag-suggestions",
    title: "Tag suggestions",
    detail:
      "Suggested category and condition tags based on similar listings that sold recently.",
  },
  {
    id: "tone-matching",
    title: "Tone matching",
    detail:
      "Drafts follow the tone of your last 5 published listings instead of a generic template.",
  },
  {
    id: "feedback-channel",
    title: "Early feedback channel",
    detail:
      "A direct line to the team building this feature, separate from general support.",
  },
];

export const PROGRAM_RISKS: string[] = [
  "This feature may change or be removed without notice.",
  "Generated descriptions should be checked before publishing — they may not be accurate.",
  "Early Access features are not covered by the standard support response times.",
];

export const PROGRAM_UNENROLLED_STATUS =
  "Not enrolled. Your listings are unaffected until you join.";

export const PROGRAM_ENROLLED_STATUS = "You're enrolled in Early Access.";

export const PROGRAM_ENROLLED_DETAIL =
  "Drafted descriptions will now appear as an option on new listings. You can leave the program at any time — leaving removes the feature immediately and does not affect listings you've already published.";
