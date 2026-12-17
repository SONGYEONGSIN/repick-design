// native/src/evolve/r73/a/AuthenticityAppealScreen.tsx — auto-native-r73 candidate a.
//
// Domain: "Appeal a Failed Authenticity Check" — a seller's personal appeal of
// one already-decided item rejection. This is a blocked-workflow screen: the
// listing stays off-market until the seller appeals or the appeal window
// closes, so GENERATION.md §3's rule applies directly — "a blocked workflow
// gets a state-machine band." The rejection + item (the seller's "case") stay
// visible at every phase; only the band at the bottom and one footer card
// change shape as the appeal moves forward.
//
// Band mechanism (state machine; style keys/copy below are written fresh for
// this screen, not reused from any sibling screen):
//   unsubmitted -> submitted -> under_review -> resolved (overturned|upheld)
//   under_review can branch to confirming_withdraw -> withdrawn (a destructive
//   exit: the band itself flips to a Cancel/Withdraw two-button row, per §3's
//   destructive-confirmation convention, rather than a separate Alert).
//   Each primary band button both (a) states in a sentence why the listing is
//   still blocked and (b) advances to the next incomplete point when pressed.
//   Once resolved or withdrawn, the band stops being a "why blocked" sentence
//   and becomes a plain read-only action bar (§3): one real action
//   ("Acknowledge Decision" / "Submit a New Appeal") that actually changes
//   state, not a decorative button.
//
// Accessibility transition announcements (provisional delta #1): the band's
// persistent explanatory sentence is plain text and free to re-render on any
// state change (typing a note, toggling evidence). The *transition*
// announcement is isolated in a React.memo'd `Announcer` that only re-renders
// when the announcement string itself changes — i.e. only at a genuine phase
// transition, never from ordinary evidence-list browsing/selection — so it
// doesn't over-announce. Exactly one accessibilityRole="alert" node exists at
// a time, inside a single accessibilityLiveRegion="polite" band container.
import React, { useCallback, useMemo, useState } from "react";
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
  APPEAL_WINDOW_CLOSES_LABEL,
  CAN_FILE_NEW_APPEAL,
  CASE_NUMBER,
  EVIDENCE_OPTIONS,
  ITEM,
  REJECTION,
  RESOLUTION,
  TIMELINE_LABELS,
  TODAY_LABEL,
  UPHELD_REVIEWER_NOTE,
  formatUsdFromCents,
  type EvidenceOption,
} from "./data";

export const CHECK_HEADING = "Appeal Authenticity Decision";

type Phase =
  | "unsubmitted"
  | "submitted"
  | "under_review"
  | "confirming_withdraw"
  | "withdrawn"
  | "resolved";

type FrozenAppeal = {
  evidenceIds: string[];
  note: string;
};

function stepFor(phase: Phase): { activeIndex: -1 | 0 | 1 | 2; endedEarly: boolean } {
  switch (phase) {
    case "unsubmitted":
      return { activeIndex: -1, endedEarly: false };
    case "submitted":
      return { activeIndex: 0, endedEarly: false };
    case "under_review":
    case "confirming_withdraw":
      return { activeIndex: 1, endedEarly: false };
    case "withdrawn":
      return { activeIndex: 1, endedEarly: true };
    case "resolved":
      return { activeIndex: 2, endedEarly: false };
    default:
      return { activeIndex: -1, endedEarly: false };
  }
}

const STEP_LABELS = ["Appeal filed", "Authenticator review", "Decision"];

// Isolated so an announcement only re-renders (and so only genuinely
// re-announces to assistive tech) when its own text value changes — not when
// the parent re-renders for an unrelated reason like a chip toggle.
const Announcer = React.memo(function Announcer({ text }: { text: string }) {
  if (!text) {
    return null;
  }
  return (
    <Text accessibilityRole="alert" style={styles.announcementText}>
      {text}
    </Text>
  );
});

export default function AuthenticityAppealScreen() {
  const [phase, setPhase] = useState<Phase>("unsubmitted");
  const [selectedEvidenceIds, setSelectedEvidenceIds] = useState<string[]>([]);
  const [noteText, setNoteText] = useState("");
  const [frozenAppeal, setFrozenAppeal] = useState<FrozenAppeal | null>(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const toggleEvidence = useCallback((id: string) => {
    setSelectedEvidenceIds((prev) =>
      prev.includes(id) ? prev.filter((existing) => existing !== id) : [...prev, id]
    );
  }, []);

  const submitAppeal = useCallback(() => {
    setFrozenAppeal({ evidenceIds: selectedEvidenceIds, note: noteText.trim() });
    setPhase("submitted");
    setAnnouncement(`Appeal submitted — case ${CASE_NUMBER} is now in the review queue.`);
  }, [selectedEvidenceIds, noteText]);

  const viewReviewStatus = useCallback(() => {
    setPhase("under_review");
    setAnnouncement(`Case ${CASE_NUMBER} is now under authenticator review.`);
  }, []);

  const checkForDecision = useCallback(() => {
    setPhase("resolved");
    setAnnouncement(
      RESOLUTION.outcome === "overturned"
        ? `Decision in: the rejection was overturned. ${ITEM.title} is reinstated.`
        : `Decision in: the rejection was upheld.`
    );
  }, []);

  const beginWithdraw = useCallback(() => {
    setPhase("confirming_withdraw");
    setAnnouncement("Withdraw this appeal? The rejection will stand, and this can't be undone.");
  }, []);

  const cancelWithdraw = useCallback(() => {
    setPhase("under_review");
    setAnnouncement(`Withdrawal canceled — case ${CASE_NUMBER} is still under review.`);
  }, []);

  const confirmWithdraw = useCallback(() => {
    setPhase("withdrawn");
    setAnnouncement("Appeal withdrawn. The rejection stands.");
  }, []);

  const acknowledgeDecision = useCallback(() => {
    setAcknowledged(true);
    setAnnouncement("Decision acknowledged.");
  }, []);

  const startNewAppeal = useCallback(() => {
    setPhase("unsubmitted");
    setFrozenAppeal(null);
    setSelectedEvidenceIds([]);
    setNoteText("");
    setAcknowledged(false);
    setAnnouncement("Starting a new appeal for this listing.");
  }, []);

  const step = stepFor(phase);
  const isEditable = phase === "unsubmitted";
  const checkedIds = frozenAppeal ? frozenAppeal.evidenceIds : selectedEvidenceIds;

  const bandBodyLine = useMemo(() => {
    switch (phase) {
      case "unsubmitted":
        return `This listing stays off-market until you appeal, or the window closes on ${APPEAL_WINDOW_CLOSES_LABEL}.`;
      case "submitted":
        return `Case ${CASE_NUMBER} is recorded and waiting to be assigned to an authenticator.`;
      case "under_review":
        return `Case ${CASE_NUMBER} is under review. Decisions typically post by ${TIMELINE_LABELS.estimatedDecisionBy}.`;
      case "confirming_withdraw":
        return "This ends your appeal early — the authenticator will not review it.";
      case "withdrawn":
        return `You withdrew case ${CASE_NUMBER} on ${TIMELINE_LABELS.withdrawnAt}. The rejection stands.`;
      case "resolved":
        return acknowledged
          ? `You acknowledged this decision on ${TODAY_LABEL}.`
          : "This appeal has been decided.";
      default:
        return "";
    }
  }, [phase, acknowledged]);

  const renderEvidenceItem = useCallback(
    ({ item }: { item: EvidenceOption }) => {
      const checked = checkedIds.includes(item.id);
      if (isEditable) {
        return (
          <Pressable
            onPress={() => toggleEvidence(item.id)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked }}
            accessibilityLabel={`${item.label}. ${item.helper}`}
            style={({ pressed }) => [
              styles.evidenceRow,
              checked && styles.evidenceRowChecked,
              pressed && styles.evidenceRowPressed,
            ]}
          >
            <View
              style={[styles.checkbox, checked && styles.checkboxChecked]}
              importantForAccessibility="no-hide-descendants"
            >
              {checked ? <Text style={styles.checkboxMark}>✓</Text> : null}
            </View>
            <View style={styles.evidenceTextBlock}>
              <Text style={styles.evidenceLabel}>{item.label}</Text>
              <Text style={styles.evidenceHelper}>{item.helper}</Text>
            </View>
          </Pressable>
        );
      }
      return (
        <View style={styles.evidenceRowReadOnly}>
          <Text style={[styles.evidenceMarkReadOnly, checked && styles.evidenceMarkReadOnlyOn]}>
            {checked ? "✓" : "—"}
          </Text>
          <Text style={[styles.evidenceLabelReadOnly, !checked && styles.evidenceLabelMuted]}>
            {item.label}
          </Text>
        </View>
      );
    },
    [checkedIds, isEditable, toggleEvidence]
  );

  const listHeader = (
    <View>
      <Text style={styles.heading} accessibilityRole="header">
        {CHECK_HEADING}
      </Text>
      <Text style={styles.subheading}>
        Listing {ITEM.id} · {ITEM.category}
      </Text>

      <View style={styles.stepperRow} accessibilityRole="summary">
        {STEP_LABELS.map((label, index) => {
          const isComplete = step.activeIndex > index;
          const isCurrent = step.activeIndex === index && !step.endedEarly;
          return (
            <View key={label} style={styles.stepItem}>
              <View
                style={[
                  styles.stepDot,
                  isCurrent && styles.stepDotCurrent,
                  isComplete && styles.stepDotComplete,
                ]}
              />
              <Text
                style={[
                  styles.stepLabel,
                  isCurrent && styles.stepLabelCurrent,
                  isComplete && styles.stepLabelComplete,
                ]}
              >
                {label}
                {isCurrent ? " (current)" : ""}
              </Text>
            </View>
          );
        })}
      </View>
      {step.endedEarly ? (
        <Text style={styles.endedEarlyTag}>Ended early — appeal withdrawn before a decision.</Text>
      ) : null}

      <View style={styles.itemCard}>
        <View
          style={[
            styles.itemSwatch,
            ITEM.swatchIndex === 1 && styles.swatch1,
            ITEM.swatchIndex === 2 && styles.swatch2,
            ITEM.swatchIndex === 3 && styles.swatch3,
          ]}
          importantForAccessibility="no-hide-descendants"
        />
        <View style={styles.itemTextBlock}>
          <Text style={styles.itemTitle} numberOfLines={2}>
            {ITEM.title}
          </Text>
          <Text style={styles.itemMeta}>{ITEM.detailLine}</Text>
          <Text style={styles.itemMeta}>
            {ITEM.conditionLabel} · {formatUsdFromCents(ITEM.priceCents)}
          </Text>
        </View>
      </View>

      <View style={styles.rejectionCard}>
        <Text style={styles.rejectionCardTitle}>Why this was rejected</Text>
        <Text style={styles.rejectionReasonLabel}>{REJECTION.reasonLabel}</Text>
        <Text style={styles.rejectionReasonText}>{REJECTION.reasonText}</Text>
        <Text style={styles.rejectionMeta}>
          {REJECTION.reviewerLabel} · {REJECTION.rejectedAtLabel}
        </Text>
      </View>

      <Text style={styles.sectionLabel}>
        {isEditable ? "Evidence (optional)" : "Evidence submitted"}
      </Text>
    </View>
  );

  const listFooter = (
    <View>
      {isEditable ? (
        <View style={styles.noteBlock}>
          <Text style={styles.noteLabel}>Add a note (optional)</Text>
          <TextInput
            value={noteText}
            onChangeText={setNoteText}
            placeholder="Explain why you believe this rejection was a mistake…"
            placeholderTextColor={tokens.color.faint}
            multiline
            style={styles.noteInput}
            accessibilityLabel="Appeal note, optional"
          />
        </View>
      ) : (
        <View style={styles.noteBlock}>
          <Text style={styles.noteLabel}>Your note</Text>
          <Text style={styles.noteReadOnly}>
            {frozenAppeal && frozenAppeal.note.length > 0 ? frozenAppeal.note : "No note was added."}
          </Text>
        </View>
      )}

      {phase === "submitted" ? (
        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>Case {CASE_NUMBER}</Text>
          <Text style={styles.infoCardLine}>Submitted {TIMELINE_LABELS.submittedAt}</Text>
          <Text style={styles.infoCardLine}>Waiting to be assigned to an authenticator.</Text>
        </View>
      ) : null}

      {phase === "under_review" || phase === "confirming_withdraw" ? (
        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>Case {CASE_NUMBER}</Text>
          <Text style={styles.infoCardLine}>Review started {TIMELINE_LABELS.reviewStartedAt}</Text>
          <Text style={styles.infoCardLine}>
            Estimated decision by {TIMELINE_LABELS.estimatedDecisionBy}
          </Text>
        </View>
      ) : null}

      {phase === "withdrawn" ? (
        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>Case {CASE_NUMBER} — withdrawn</Text>
          <Text style={styles.infoCardLine}>Withdrawn {TIMELINE_LABELS.withdrawnAt}</Text>
          <Text style={styles.infoCardLine}>The original rejection stands.</Text>
        </View>
      ) : null}

      {phase === "resolved" ? (
        <View
          style={[
            styles.decisionCard,
            RESOLUTION.outcome === "overturned" ? styles.decisionCardGood : styles.decisionCardBad,
          ]}
        >
          <Text
            style={[
              styles.decisionCardTitle,
              RESOLUTION.outcome === "overturned"
                ? styles.decisionCardTitleGood
                : styles.decisionCardTitleBad,
            ]}
          >
            {RESOLUTION.outcome === "overturned" ? "Rejection overturned" : "Rejection upheld"}
          </Text>
          <Text style={styles.decisionCardMeta}>Decided {TIMELINE_LABELS.resolvedAt}</Text>
          <Text style={styles.decisionCardNote}>
            {RESOLUTION.outcome === "overturned" ? RESOLUTION.reviewerNote : UPHELD_REVIEWER_NOTE}
          </Text>
        </View>
      ) : null}

      <View style={styles.listFooterSpace} />
    </View>
  );

  const renderBand = () => {
    if (phase === "confirming_withdraw") {
      return (
        <View style={styles.bandRow}>
          <Pressable
            onPress={cancelWithdraw}
            accessibilityRole="button"
            accessibilityLabel="Cancel"
            accessibilityHint="Keeps your appeal under review."
            style={({ pressed }) => [
              styles.bandButtonHalf,
              styles.bandButtonOutline,
              pressed && styles.bandButtonPressed,
            ]}
          >
            <Text style={styles.bandButtonOutlineText}>Cancel</Text>
          </Pressable>
          <Pressable
            onPress={confirmWithdraw}
            accessibilityRole="button"
            accessibilityLabel="Withdraw appeal"
            accessibilityHint="Ends this appeal. The rejection will stand."
            style={({ pressed }) => [
              styles.bandButtonHalf,
              styles.bandButtonDanger,
              pressed && styles.bandButtonPressed,
            ]}
          >
            <Text style={styles.bandButtonDangerText}>Withdraw Appeal</Text>
          </Pressable>
        </View>
      );
    }

    if (phase === "under_review") {
      return (
        <View>
          <Pressable
            onPress={checkForDecision}
            accessibilityRole="button"
            accessibilityLabel="Check for decision"
            accessibilityHint="Shows the authenticator's decision for this appeal."
            style={({ pressed }) => [
              styles.bandButtonFull,
              styles.bandButtonPrimary,
              pressed && styles.bandButtonPressed,
            ]}
          >
            <Text style={styles.bandButtonPrimaryText}>Check for Decision</Text>
          </Pressable>
          <Pressable
            onPress={beginWithdraw}
            accessibilityRole="button"
            accessibilityLabel="Withdraw appeal"
            accessibilityHint="Asks you to confirm withdrawing this appeal."
            style={({ pressed }) => [styles.bandLinkButton, pressed && styles.bandLinkButtonPressed]}
          >
            <Text style={styles.bandLinkButtonText}>Withdraw appeal</Text>
          </Pressable>
        </View>
      );
    }

    if (phase === "resolved") {
      if (acknowledged) {
        return null;
      }
      return (
        <Pressable
          onPress={acknowledgeDecision}
          accessibilityRole="button"
          accessibilityLabel="Acknowledge decision"
          accessibilityHint="Marks this appeal decision as seen."
          style={({ pressed }) => [
            styles.bandButtonFull,
            styles.bandButtonPrimary,
            pressed && styles.bandButtonPressed,
          ]}
        >
          <Text style={styles.bandButtonPrimaryText}>Acknowledge Decision</Text>
        </Pressable>
      );
    }

    if (phase === "withdrawn") {
      if (!CAN_FILE_NEW_APPEAL) {
        return null;
      }
      return (
        <Pressable
          onPress={startNewAppeal}
          accessibilityRole="button"
          accessibilityLabel="Submit a new appeal"
          accessibilityHint="Starts a fresh appeal for this listing."
          style={({ pressed }) => [
            styles.bandButtonFull,
            styles.bandButtonPrimary,
            pressed && styles.bandButtonPressed,
          ]}
        >
          <Text style={styles.bandButtonPrimaryText}>Submit a New Appeal</Text>
        </Pressable>
      );
    }

    if (phase === "submitted") {
      return (
        <Pressable
          onPress={viewReviewStatus}
          accessibilityRole="button"
          accessibilityLabel="View review status"
          accessibilityHint="Moves this case into authenticator review."
          style={({ pressed }) => [
            styles.bandButtonFull,
            styles.bandButtonPrimary,
            pressed && styles.bandButtonPressed,
          ]}
        >
          <Text style={styles.bandButtonPrimaryText}>View Review Status</Text>
        </Pressable>
      );
    }

    // unsubmitted
    return (
      <Pressable
        onPress={submitAppeal}
        accessibilityRole="button"
        accessibilityLabel="Submit appeal"
        accessibilityHint="Sends this appeal to the authentication team for review."
        style={({ pressed }) => [
          styles.bandButtonFull,
          styles.bandButtonPrimary,
          pressed && styles.bandButtonPressed,
        ]}
      >
        <Text style={styles.bandButtonPrimaryText}>Submit Appeal</Text>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        <FlatList
          data={EVIDENCE_OPTIONS}
          keyExtractor={(item) => item.id}
          renderItem={renderEvidenceItem}
          ListHeaderComponent={listHeader}
          ListFooterComponent={listFooter}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />

        <View style={styles.band} accessibilityLiveRegion="polite">
          <Announcer text={announcement} />
          <Text style={styles.bandBodyLine}>{bandBodyLine}</Text>
          {renderBand()}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  screen: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  listContent: {
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(3),
  },
  heading: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  subheading: {
    marginTop: tokens.space(1),
    fontSize: 13,
    color: tokens.color.muted,
  },

  stepperRow: {
    flexDirection: "row",
    marginTop: tokens.space(5),
    marginBottom: tokens.space(1),
  },
  stepItem: {
    flex: 1,
    paddingRight: tokens.space(2),
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: tokens.color.border,
    marginBottom: tokens.space(1),
  },
  stepDotCurrent: {
    backgroundColor: tokens.color.accent,
  },
  stepDotComplete: {
    backgroundColor: tokens.color.ink2,
  },
  stepLabel: {
    fontSize: 11,
    color: tokens.color.faint,
    lineHeight: 14,
  },
  stepLabelCurrent: {
    color: tokens.color.accent,
    fontWeight: "700",
  },
  stepLabelComplete: {
    color: tokens.color.ink2,
    fontWeight: "600",
  },
  endedEarlyTag: {
    fontSize: 12,
    color: tokens.color.danger,
    marginBottom: tokens.space(3),
  },

  itemCard: {
    flexDirection: "row",
    marginTop: tokens.space(3),
    padding: tokens.space(3),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  itemSwatch: {
    width: 56,
    height: 56,
    borderRadius: tokens.radius.sm,
    marginRight: tokens.space(3),
  },
  swatch1: { backgroundColor: tokens.color.swatch1 },
  swatch2: { backgroundColor: tokens.color.swatch2 },
  swatch3: { backgroundColor: tokens.color.swatch3 },
  itemTextBlock: {
    flex: 1,
    justifyContent: "center",
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  itemMeta: {
    marginTop: tokens.space(1) / 2,
    fontSize: 12,
    color: tokens.color.muted,
    fontVariant: ["tabular-nums"],
  },

  rejectionCard: {
    marginTop: tokens.space(3),
    padding: tokens.space(3),
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.dangerBg,
    borderWidth: 1,
    borderColor: tokens.color.dangerBorder,
  },
  rejectionCardTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: tokens.color.danger,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  rejectionReasonLabel: {
    marginTop: tokens.space(2),
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  rejectionReasonText: {
    marginTop: tokens.space(1),
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.ink2,
  },
  rejectionMeta: {
    marginTop: tokens.space(2),
    fontSize: 12,
    color: tokens.color.muted,
  },

  sectionLabel: {
    marginTop: tokens.space(5),
    marginBottom: tokens.space(2),
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.ink,
  },

  evidenceRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: 44,
    paddingVertical: tokens.space(2),
    paddingHorizontal: tokens.space(2),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    marginBottom: tokens.space(2),
  },
  evidenceRowChecked: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accentBg,
  },
  evidenceRowPressed: {
    opacity: 0.85,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    marginRight: tokens.space(2),
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: tokens.color.accent,
    borderColor: tokens.color.accent,
  },
  checkboxMark: {
    color: tokens.color.onAccent,
    fontSize: 12,
    fontWeight: "700",
  },
  evidenceTextBlock: {
    flex: 1,
  },
  evidenceLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  evidenceHelper: {
    marginTop: 2,
    fontSize: 12,
    color: tokens.color.muted,
  },

  evidenceRowReadOnly: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 36,
    marginBottom: tokens.space(1),
  },
  evidenceMarkReadOnly: {
    width: 20,
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.accent,
  },
  evidenceMarkReadOnlyOn: {
    color: tokens.color.accent,
  },
  evidenceLabelReadOnly: {
    fontSize: 13,
    color: tokens.color.ink2,
  },
  evidenceLabelMuted: {
    color: tokens.color.faint,
  },

  noteBlock: {
    marginTop: tokens.space(4),
  },
  noteLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  noteInput: {
    minHeight: 80,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.sm,
    padding: tokens.space(2),
    fontSize: 13,
    color: tokens.color.ink,
    textAlignVertical: "top",
  },
  noteReadOnly: {
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.ink2,
    padding: tokens.space(2),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.sm,
  },

  infoCard: {
    marginTop: tokens.space(4),
    padding: tokens.space(3),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  infoCardTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  infoCardLine: {
    marginTop: tokens.space(1),
    fontSize: 12,
    color: tokens.color.muted,
  },

  decisionCard: {
    marginTop: tokens.space(4),
    padding: tokens.space(3),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
  },
  decisionCardGood: {
    backgroundColor: tokens.color.successBg,
    borderColor: tokens.color.successBorder,
  },
  decisionCardBad: {
    backgroundColor: tokens.color.dangerBg,
    borderColor: tokens.color.dangerBorder,
  },
  decisionCardTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  decisionCardTitleGood: {
    color: tokens.color.success,
  },
  decisionCardTitleBad: {
    color: tokens.color.danger,
  },
  decisionCardMeta: {
    marginTop: tokens.space(1),
    fontSize: 12,
    color: tokens.color.muted,
  },
  decisionCardNote: {
    marginTop: tokens.space(2),
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.ink2,
  },

  listFooterSpace: {
    height: tokens.space(8),
  },

  band: {
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(4),
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  announcementText: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  bandBodyLine: {
    fontSize: 13,
    color: tokens.color.muted,
    marginBottom: tokens.space(3),
  },

  bandButtonFull: {
    minHeight: 44,
    borderRadius: tokens.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  bandButtonPrimary: {
    backgroundColor: tokens.color.accent,
  },
  bandButtonPrimaryText: {
    color: tokens.color.onAccent,
    fontSize: 15,
    fontWeight: "700",
  },
  bandButtonPressed: {
    opacity: 0.85,
  },

  bandRow: {
    flexDirection: "row",
  },
  bandButtonHalf: {
    flex: 1,
    minHeight: 44,
    borderRadius: tokens.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  bandButtonOutline: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    marginRight: tokens.space(2),
  },
  bandButtonOutlineText: {
    color: tokens.color.ink,
    fontSize: 15,
    fontWeight: "600",
  },
  bandButtonDanger: {
    backgroundColor: tokens.color.danger,
  },
  bandButtonDangerText: {
    color: tokens.color.onAccent,
    fontSize: 15,
    fontWeight: "700",
  },

  bandLinkButton: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    marginTop: tokens.space(1),
  },
  bandLinkButtonPressed: {
    opacity: 0.6,
  },
  bandLinkButtonText: {
    color: tokens.color.danger,
    fontSize: 13,
    fontWeight: "600",
  },
});
