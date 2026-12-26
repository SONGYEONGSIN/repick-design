// native/src/evolve/r70/a/WarrantyClaimSubmissionScreen.tsx — auto-native-r70 candidate a.
//
// Warranty Claim Submission: a buyer files a warranty claim on an item they already bought —
// confirm the item is still inside its warranty window, pick what's wrong with it, attach photo
// evidence, and write a short note, then send the claim for review.
//
// Band-form: this is a genuinely blocked multi-step submission (eligibility confirmation + issue
// category + evidence photos + a written note all have real preconditions), so per
// native/GENERATION.md §3 this uses the state-machine blocked-workflow band — NOT the read-only
// record action bar (there is no finished record here, the claim doesn't exist until sent) and
// NOT the selection-derived contextual bar (nothing here is "pick N things from a list"; every
// field is mandatory, not optional-and-countable). While a requirement is outstanding the band
// states the exact blocker as a sentence and, pressed, scrolls the form to that requirement. Once
// every requirement is met the same control becomes the real "Submit claim" action. After submit
// it becomes a static, non-pressable confirmation showing a snapshot frozen at the moment of
// submission (not re-derived from state, which is disabled from further edits at that point).
//
// A11y: there is exactly one live region — the band's outer container carries
// accessibilityLiveRegion="polite" and stays mounted on every render (waiting/go/locked are three
// branches of its *inner* content, never three separately-mounted containers). Only the text whose
// *meaning* changes with the transition carries accessibilityRole="alert": the dynamic blocker
// sentence while blocked, and the confirmation headline once filed. The static "Submit claim"
// label in the ready state does not re-announce, since its copy never changes across renders — only
// the two genuinely-new announcements do. No wrapper here carries accessible={true} — the item
// card, category rows, and evidence tiles all expose their own leaf-level accessibilityLabel so
// nested Pressables stay reachable individually.
//
// Deliberately unlike the existing disputes/DisputeCenterScreen.tsx (accordion-of-records with a
// reason/resolution two-sided form and a resolved-case timeline): this screen has no accordion, no
// history of past claims, and no timeline — it is one single always-expanded claim form over four
// fixed sections, selectable issue categories render as a checked row list (not a chip group), and
// the evidence step renders bordered square tiles with a corner "x" removal badge rather than a
// labelled photo-slot stack.
//
// Full-archive grep also surfaced an older native/src/evolve/r26/a/WarrantyClaimScreen.tsx (same
// screen concept: camera defect / evidence / remedy / review + a rail-style band). This candidate
// was renamed to WarrantyClaimSubmissionScreen and its evidence-tile style keys to a shot*
// namespace specifically to clear that literal collision, and the step composition differs
// structurally (eligibility-confirmation step instead of a remedy/refund-amount step, no
// coverage-percentage progress bar, row-list category picker instead of a 2-column defect grid).
import { useMemo, useRef, useState } from "react";
import {
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  CASE_REFERENCE,
  CLAIMED_ITEM,
  ISSUE_CATEGORIES,
  MAX_EVIDENCE_SHOTS,
  MAX_ISSUE_NOTE_CHARS,
  MIN_EVIDENCE_SHOTS,
  MIN_ISSUE_NOTE_CHARS,
  REVIEW_ETA_LABEL,
  SUBMITTED_ON_LABEL,
  type IssueCategoryId,
} from "./data";

const TAP_PAD = { top: 8, bottom: 8, left: 8, right: 8 };

type StepId = "eligibility" | "category" | "evidence" | "note";
const STEP_ORDER: StepId[] = ["eligibility", "category", "evidence", "note"];

type Blocker = { step: StepId; sentence: string } | null;

type SectionItem =
  | { id: "eligibility"; kind: "eligibility" }
  | { id: "category"; kind: "category" }
  | { id: "evidence"; kind: "evidence" }
  | { id: "note"; kind: "note" };

const SECTIONS: SectionItem[] = [
  { id: "eligibility", kind: "eligibility" },
  { id: "category", kind: "category" },
  { id: "evidence", kind: "evidence" },
  { id: "note", kind: "note" },
];

function CheckMark() {
  return (
    <View style={styles.checkMark}>
      <View style={styles.checkMarkStroke} />
    </View>
  );
}

function PlusMark() {
  return (
    <View style={styles.plusMark}>
      <View style={styles.plusMarkH} />
      <View style={styles.plusMarkV} />
    </View>
  );
}

export function WarrantyClaimSubmissionScreen() {
  const [itemConfirmed, setItemConfirmed] = useState(false);
  const [category, setCategory] = useState<IssueCategoryId | null>(null);
  const [evidenceShots, setEvidenceShots] = useState<number[]>([]);
  const [issueNote, setIssueNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [frozenSummary, setFrozenSummary] = useState<{
    categoryLabel: string;
    shotCount: number;
    noteSnippet: string;
  } | null>(null);

  const listRef = useRef<FlatList<SectionItem>>(null);
  const noteTrimmed = issueNote.trim();

  const blocker: Blocker = useMemo(() => {
    if (!itemConfirmed) {
      return {
        step: "eligibility",
        sentence: "Confirm this is the item with the issue to continue.",
      };
    }
    if (!category) {
      return {
        step: "category",
        sentence: "Choose the type of issue you're reporting.",
      };
    }
    if (evidenceShots.length < MIN_EVIDENCE_SHOTS) {
      return {
        step: "evidence",
        sentence: `Attach at least ${MIN_EVIDENCE_SHOTS} evidence photos (${evidenceShots.length} of ${MIN_EVIDENCE_SHOTS} added).`,
      };
    }
    if (noteTrimmed.length < MIN_ISSUE_NOTE_CHARS) {
      const remaining = MIN_ISSUE_NOTE_CHARS - noteTrimmed.length;
      return {
        step: "note",
        sentence: `Describe the issue in ${remaining} more character${remaining === 1 ? "" : "s"}.`,
      };
    }
    return null;
  }, [itemConfirmed, category, evidenceShots, noteTrimmed]);

  const isFocused = (step: StepId) => !submitted && blocker?.step === step;

  const goToFirstIncompleteStep = () => {
    if (!blocker) return;
    const index = STEP_ORDER.indexOf(blocker.step);
    listRef.current?.scrollToIndex({ index, viewPosition: 0.1, animated: true });
  };

  const addEvidenceShot = () => {
    setEvidenceShots((prev) =>
      prev.length >= MAX_EVIDENCE_SHOTS ? prev : [...prev, prev.length + 1],
    );
  };

  const removeEvidenceShot = (n: number) => {
    setEvidenceShots((prev) => prev.filter((x) => x !== n).map((_, i) => i + 1));
  };

  const handleBandPress = () => {
    if (blocker) {
      goToFirstIncompleteStep();
      return;
    }
    const categoryLabel =
      ISSUE_CATEGORIES.find((c) => c.id === category)?.label ?? "";
    setFrozenSummary({
      categoryLabel,
      shotCount: evidenceShots.length,
      noteSnippet: noteTrimmed,
    });
    setSubmitted(true);
  };

  const renderEligibility = () => (
    <View style={[styles.section, isFocused("eligibility") && styles.sectionFocused]}>
      <Text style={styles.sectionLabel}>1 · Confirm the item</Text>
      <View style={styles.itemCard}>
        <Text style={styles.itemName}>{CLAIMED_ITEM.name}</Text>
        <Text style={styles.itemMeta}>
          {CLAIMED_ITEM.orderId} · {CLAIMED_ITEM.purchasedLabel}
        </Text>
        <Text style={[styles.itemMeta, styles.tabularNum]}>
          {CLAIMED_ITEM.priceLabel}
        </Text>
        <View style={styles.eligibilityBadge}>
          <Text style={styles.eligibilityBadgeText}>
            {CLAIMED_ITEM.warrantyWindowLabel}
          </Text>
        </View>
      </View>
      <Pressable
        onPress={() => setItemConfirmed((v) => !v)}
        disabled={submitted}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: itemConfirmed, disabled: submitted }}
        accessibilityLabel="Confirm this is the item with the issue"
        hitSlop={TAP_PAD}
        style={({ pressed }) => [
          styles.confirmRow,
          pressed && styles.pressedDim,
        ]}
      >
        <View style={[styles.checkbox, itemConfirmed && styles.checkboxOn]}>
          {itemConfirmed ? <CheckMark /> : null}
        </View>
        <Text style={styles.confirmRowText}>
          This is the item with the issue
        </Text>
      </Pressable>
    </View>
  );

  const renderCategory = () => (
    <View style={[styles.section, isFocused("category") && styles.sectionFocused]}>
      <Text style={styles.sectionLabel}>2 · What's wrong</Text>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="Issue category"
        style={styles.categoryList}
      >
        {ISSUE_CATEGORIES.map((option) => {
          const selected = category === option.id;
          return (
            <Pressable
              key={option.id}
              onPress={() => setCategory(option.id)}
              disabled={submitted}
              accessibilityRole="radio"
              accessibilityState={{ selected, checked: selected, disabled: submitted }}
              accessibilityLabel={`${option.label}. ${option.helper}`}
              hitSlop={TAP_PAD}
              style={({ pressed }) => [
                styles.categoryRow,
                selected && styles.categoryRowOn,
                pressed && styles.pressedDim,
              ]}
            >
              <View style={[styles.radioOuter, selected && styles.radioOuterOn]}>
                {selected ? <View style={styles.radioInner} /> : null}
              </View>
              <View style={styles.categoryRowBody}>
                <Text
                  style={[styles.categoryLabel, selected && styles.categoryLabelOn]}
                >
                  {option.label}
                </Text>
                <Text style={styles.categoryHelper}>{option.helper}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  const renderEvidence = () => (
    <View style={[styles.section, isFocused("evidence") && styles.sectionFocused]}>
      <Text style={styles.sectionLabel}>3 · Attach evidence photos</Text>
      <View style={styles.shotGrid}>
        {evidenceShots.map((n) => (
          <View key={n} style={styles.shotTile}>
            <View style={styles.shotTileMark} />
            <Text style={styles.shotTileLabel}>Shot {n}</Text>
            <Pressable
              onPress={() => removeEvidenceShot(n)}
              disabled={submitted}
              accessibilityRole="button"
              accessibilityLabel={`Remove evidence shot ${n}`}
              hitSlop={TAP_PAD}
              style={({ pressed }) => [
                styles.shotRemoveBadge,
                pressed && styles.pressedDim,
              ]}
            >
              <Text style={styles.shotRemoveBadgeText}>✕</Text>
            </Pressable>
          </View>
        ))}
        {evidenceShots.length < MAX_EVIDENCE_SHOTS && !submitted ? (
          <Pressable
            onPress={addEvidenceShot}
            accessibilityRole="button"
            accessibilityLabel={`Add evidence photo, ${evidenceShots.length} of ${MAX_EVIDENCE_SHOTS} added`}
            hitSlop={TAP_PAD}
            style={({ pressed }) => [
              styles.shotAddTile,
              pressed && styles.pressedDim,
            ]}
          >
            <PlusMark />
            <Text style={styles.shotAddTileText}>Add photo</Text>
          </Pressable>
        ) : null}
      </View>
      <Text style={styles.sectionFootnote}>
        {evidenceShots.length} of {MIN_EVIDENCE_SHOTS} minimum · up to{" "}
        {MAX_EVIDENCE_SHOTS}
      </Text>
    </View>
  );

  const renderNote = () => (
    <View style={[styles.section, isFocused("note") && styles.sectionFocused]}>
      <Text style={styles.sectionLabel}>4 · Describe the issue</Text>
      <TextInput
        value={issueNote}
        onChangeText={setIssueNote}
        editable={!submitted}
        placeholder="What happened, and when did you first notice it?"
        placeholderTextColor={tokens.color.faint}
        multiline
        numberOfLines={4}
        maxLength={MAX_ISSUE_NOTE_CHARS}
        accessibilityLabel="Describe the issue"
        style={styles.noteInput}
      />
      <Text style={styles.sectionFootnote}>
        {noteTrimmed.length} / {MIN_ISSUE_NOTE_CHARS} minimum
      </Text>
    </View>
  );

  const renderItem = ({ item }: { item: SectionItem }) => {
    switch (item.kind) {
      case "eligibility":
        return renderEligibility();
      case "category":
        return renderCategory();
      case "evidence":
        return renderEvidence();
      case "note":
        return renderNote();
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        ref={listRef}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={SECTIONS}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        onScrollToIndexFailed={(info) => {
          listRef.current?.scrollToOffset({
            offset: info.averageItemLength * info.index,
            animated: true,
          });
        }}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.kicker}>REPICK WARRANTY</Text>
            <Text style={styles.title} accessibilityRole="header">
              File a warranty claim
            </Text>
            <Text style={styles.lede}>
              Walk through the four steps below to send this claim for review.
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      <View style={styles.band} accessibilityLiveRegion="polite">
        {submitted && frozenSummary ? (
          <View style={styles.bandLocked}>
            <Text style={styles.bandLockedTitle} accessibilityRole="alert">
              Claim submitted — case {CASE_REFERENCE}
            </Text>
            <Text style={styles.bandLockedHint}>
              {frozenSummary.categoryLabel} · {frozenSummary.shotCount} photo
              {frozenSummary.shotCount === 1 ? "" : "s"} · sent{" "}
              {SUBMITTED_ON_LABEL}. {REVIEW_ETA_LABEL}.
            </Text>
          </View>
        ) : blocker ? (
          <Pressable
            onPress={handleBandPress}
            accessibilityRole="button"
            accessibilityLabel={`${blocker.sentence} Tap to jump to this step.`}
            hitSlop={TAP_PAD}
            style={({ pressed }) => [
              styles.bandWaiting,
              pressed && styles.bandPressed,
            ]}
          >
            <Text style={styles.bandWaitingTitle} accessibilityRole="alert">
              {blocker.sentence}
            </Text>
            <Text style={styles.bandWaitingHint}>Tap to jump to this step</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={handleBandPress}
            accessibilityRole="button"
            accessibilityLabel={`Submit warranty claim for ${CLAIMED_ITEM.name}`}
            hitSlop={TAP_PAD}
            style={({ pressed }) => [styles.bandGo, pressed && styles.bandPressed]}
          >
            <Text style={styles.bandGoTitle}>Submit claim</Text>
            <Text style={styles.bandGoHint}>All steps complete — ready to send</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

export default WarrantyClaimSubmissionScreen;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.bg },
  list: { flex: 1 },
  listContent: {
    paddingHorizontal: tokens.space(5),
    paddingBottom: tokens.space(6),
  },

  header: {
    paddingTop: tokens.space(4),
    paddingBottom: tokens.space(2),
  },
  kicker: {
    fontSize: 11,
    letterSpacing: 1.6,
    fontWeight: "700",
    color: tokens.color.faint,
  },
  title: {
    marginTop: tokens.space(2),
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: -0.4,
    color: tokens.color.ink,
  },
  lede: {
    marginTop: tokens.space(2),
    fontSize: 14,
    lineHeight: 21,
    color: tokens.color.muted,
  },

  section: {
    marginTop: tokens.space(5),
    gap: tokens.space(3),
    borderRadius: tokens.radius.md,
    padding: tokens.space(1),
  },
  sectionFocused: {
    borderWidth: 1.5,
    borderColor: tokens.color.accent,
    padding: tokens.space(1) - 0.5,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: tokens.color.faint,
  },
  sectionFootnote: { fontSize: 11, color: tokens.color.faint },

  itemCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    gap: 3,
  },
  itemName: { fontSize: 16, fontWeight: "700", color: tokens.color.ink },
  itemMeta: { fontSize: 12, lineHeight: 17, color: tokens.color.muted },
  tabularNum: { fontVariant: ["tabular-nums"] },
  eligibilityBadge: {
    marginTop: tokens.space(2),
    alignSelf: "flex-start",
    backgroundColor: tokens.color.successBg,
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
    borderRadius: tokens.radius.sm,
    paddingHorizontal: tokens.space(2),
    paddingVertical: 4,
  },
  eligibilityBadgeText: { fontSize: 11, fontWeight: "700", color: tokens.color.success },

  confirmRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(3),
    minHeight: 44,
    paddingVertical: tokens.space(1),
  },
  confirmRowText: { fontSize: 14, fontWeight: "600", color: tokens.color.ink2, flex: 1 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: tokens.radius.sm,
    borderWidth: 1.5,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.color.bg,
  },
  checkboxOn: { borderColor: tokens.color.accent, backgroundColor: tokens.color.accent },
  checkMark: { width: 12, height: 8, justifyContent: "center" },
  checkMarkStroke: {
    width: 12,
    height: 2.5,
    borderRadius: 1,
    backgroundColor: tokens.color.onAccent,
    transform: [{ rotate: "-45deg" }],
  },

  categoryList: { gap: tokens.space(2) },
  categoryRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: tokens.space(3),
    minHeight: 44,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
  },
  categoryRowOn: { borderColor: tokens.color.accent, backgroundColor: tokens.color.accentBg },
  categoryRowBody: { flex: 1, gap: 2 },
  categoryLabel: { fontSize: 14, fontWeight: "700", color: tokens.color.ink },
  categoryLabelOn: { color: tokens.color.accent },
  categoryHelper: { fontSize: 12, lineHeight: 17, color: tokens.color.muted },
  radioOuter: {
    marginTop: 2,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.color.bg,
  },
  radioOuterOn: { borderColor: tokens.color.accent },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: tokens.color.accent,
  },

  shotGrid: { flexDirection: "row", flexWrap: "wrap", gap: tokens.space(3) },
  shotTile: {
    width: 76,
    height: 76,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  shotTileMark: {
    width: 26,
    height: 26,
    borderRadius: tokens.radius.sm,
    borderWidth: 2,
    borderColor: tokens.color.border,
  },
  shotTileLabel: { fontSize: 10, color: tokens.color.muted },
  shotRemoveBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: tokens.color.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  shotRemoveBadgeText: { fontSize: 10, fontWeight: "700", color: tokens.color.onInk },
  shotAddTile: {
    width: 76,
    height: 76,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: tokens.color.faint,
    borderRadius: tokens.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  shotAddTileText: { fontSize: 10, fontWeight: "700", color: tokens.color.muted },
  plusMark: { width: 16, height: 16, alignItems: "center", justifyContent: "center" },
  plusMarkH: {
    position: "absolute",
    width: 14,
    height: 2,
    borderRadius: 1,
    backgroundColor: tokens.color.faint,
  },
  plusMarkV: {
    position: "absolute",
    width: 2,
    height: 14,
    borderRadius: 1,
    backgroundColor: tokens.color.faint,
  },

  noteInput: {
    minHeight: 92,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink,
    textAlignVertical: "top",
  },

  pressedDim: { opacity: 0.8 },

  band: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(3),
  },
  bandPressed: { opacity: 0.85 },
  bandWaiting: {
    minHeight: 56,
    justifyContent: "center",
    borderRadius: tokens.radius.md,
    borderWidth: 1.5,
    borderColor: tokens.color.ink2,
    paddingHorizontal: tokens.space(4),
    paddingVertical: tokens.space(3),
    gap: 2,
  },
  bandWaitingTitle: { fontSize: 15, fontWeight: "700", color: tokens.color.ink },
  bandWaitingHint: { fontSize: 12, color: tokens.color.muted },
  bandGo: {
    minHeight: 56,
    justifyContent: "center",
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accent,
    paddingHorizontal: tokens.space(4),
    paddingVertical: tokens.space(3),
    gap: 2,
  },
  bandGoTitle: { fontSize: 16, fontWeight: "700", color: tokens.color.onAccent },
  bandGoHint: { fontSize: 12, color: tokens.color.onAccent },
  bandLocked: {
    minHeight: 56,
    justifyContent: "center",
    borderRadius: tokens.radius.md,
    borderWidth: 1.5,
    borderColor: tokens.color.accent,
    paddingHorizontal: tokens.space(4),
    paddingVertical: tokens.space(3),
    gap: 2,
  },
  bandLockedTitle: { fontSize: 16, fontWeight: "700", color: tokens.color.accent },
  bandLockedHint: { fontSize: 12, lineHeight: 17, color: tokens.color.muted },
});
