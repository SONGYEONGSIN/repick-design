// native/src/evolve/r78/a/TakedownFeeWaiverRequestScreen.tsx
//
// Seller-facing "Request a Takedown Fee Waiver" screen.
//
// A seller's listing was auto-removed by moderation (counterfeit flag,
// duplicate flag, prohibited-category flag, ...) and the listing fee was
// charged anyway. This screen lets the seller dispute that specific
// takedown and ask for the fee back — but submission is a genuinely
// blocked workflow: it cannot proceed until (1) a removed case is chosen,
// (2) a dispute reason is chosen, and (3) a real evidence note of at least
// MIN_EVIDENCE_NOTE_CHARS characters is written. The bottom band is the
// single source of truth for which of those is still missing, and it only
// becomes the real submit control once all three are satisfied.

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  SafeAreaView,
  StyleSheet,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  removalCases,
  disputeReasonOptions,
  pastWaiverRequests,
  MIN_EVIDENCE_NOTE_CHARS,
  formatCentsAsDollars,
  type RemovalCase,
  type DisputeReasonKey,
  type PastWaiverRequest,
  type WaiverRequestOutcome,
} from "./data";

// Named gate states — the band renders exactly one sentence per state and
// only state "readyToSubmit" makes the band itself pressable.
type WaiverGateState =
  | "chooseCase"
  | "chooseReason"
  | "addEvidence"
  | "readyToSubmit"
  | "waiverRequestSent";

function deriveGateState(
  hasCase: boolean,
  hasReason: boolean,
  hasEvidence: boolean,
  isSubmitted: boolean
): WaiverGateState {
  if (isSubmitted) return "waiverRequestSent";
  if (!hasCase) return "chooseCase";
  if (!hasReason) return "chooseReason";
  if (!hasEvidence) return "addEvidence";
  return "readyToSubmit";
}

// Collapses the five-state machine down to the three-way "can the seller
// make progress right now" signal the a11y alert is keyed to: 0 = blocked,
// 1 = unblocked/ready, 2 = done. Sub-states that stay blocked (chooseCase
// -> chooseReason -> addEvidence) must NOT retrigger the alert — only an
// actual crossing between these three phases should.
function phaseOf(state: WaiverGateState): 0 | 1 | 2 {
  if (state === "readyToSubmit") return 1;
  if (state === "waiverRequestSent") return 2;
  return 0;
}

function bandSentenceFor(
  state: WaiverGateState,
  selectedCase: RemovalCase | null,
  stillNeededChars: number
): string {
  switch (state) {
    case "chooseCase":
      return "Select the removed listing you're disputing to start a fee waiver request.";
    case "chooseReason":
      return selectedCase
        ? `Choose the reason the takedown of "${selectedCase.listingTitle}" was a mistake.`
        : "Choose the reason the takedown was a mistake.";
    case "addEvidence":
      return stillNeededChars > 0
        ? `Describe what happened in ${stillNeededChars} more character${
            stillNeededChars === 1 ? "" : "s"
          } before you can submit.`
        : "Describe what happened before you can submit.";
    case "readyToSubmit":
      return selectedCase
        ? `Ready to submit — requesting ${formatCentsAsDollars(
            selectedCase.feeChargedCents
          )} back for this listing fee.`
        : "Ready to submit your fee waiver request.";
    case "waiverRequestSent":
      return selectedCase
        ? `Request sent for "${selectedCase.listingTitle}". It now shows as awaiting review below.`
        : "Request sent. It now shows as awaiting review below.";
    default:
      return "";
  }
}

function outcomeLabelFor(outcome: WaiverRequestOutcome): string {
  if (outcome === "awaiting_review") return "Awaiting review";
  if (outcome === "credited") return "Fee credited";
  return "Takedown upheld";
}

export default function TakedownFeeWaiverRequestScreen() {
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [reasonKey, setReasonKey] = useState<DisputeReasonKey | null>(null);
  const [noteText, setNoteText] = useState("");
  const [ticketRefText, setTicketRefText] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [evidenceTipOpen, setEvidenceTipOpen] = useState(false);

  const selectedCase = useMemo(
    () => removalCases.find((entry) => entry.id === selectedCaseId) ?? null,
    [selectedCaseId]
  );

  const trimmedNoteLength = noteText.trim().length;
  const hasEvidence = trimmedNoteLength >= MIN_EVIDENCE_NOTE_CHARS;
  const stillNeededChars = Math.max(0, MIN_EVIDENCE_NOTE_CHARS - trimmedNoteLength);

  const gateState = deriveGateState(
    selectedCase !== null,
    reasonKey !== null,
    hasEvidence,
    isSubmitted
  );

  const phase = phaseOf(gateState);
  const previousPhaseRef = useRef<0 | 1 | 2>(phase);
  const phaseJustCrossed = previousPhaseRef.current !== phase;
  useEffect(() => {
    previousPhaseRef.current = phase;
  }, [phase]);

  const handlePickCase = useCallback(
    (caseId: string) => {
      if (isSubmitted) return;
      setSelectedCaseId((current) => (current === caseId ? current : caseId));
    },
    [isSubmitted]
  );

  const handlePickReason = useCallback(
    (key: DisputeReasonKey) => {
      if (isSubmitted) return;
      setReasonKey((current) => (current === key ? current : key));
    },
    [isSubmitted]
  );

  const handleSubmit = useCallback(() => {
    if (gateState !== "readyToSubmit") return;
    setIsSubmitted(true);
  }, [gateState]);

  const bandSentence = bandSentenceFor(gateState, selectedCase, stillNeededChars);

  const renderHistoryRow = useCallback(({ item }: { item: PastWaiverRequest }) => {
    const outcomeStyle =
      item.outcome === "credited"
        ? styles.outcomePillCredited
        : item.outcome === "upheld"
        ? styles.outcomePillUpheld
        : styles.outcomePillPending;
    const outcomeTextStyle =
      item.outcome === "credited"
        ? styles.outcomeTextCredited
        : item.outcome === "upheld"
        ? styles.outcomeTextUpheld
        : styles.outcomeTextPending;
    return (
      <View style={styles.historyRow}>
        <View style={styles.historyRowTop}>
          <Text style={styles.historyCaseTitle}>{item.caseTitle}</Text>
          <View style={[styles.outcomePill, outcomeStyle]}>
            <Text style={[styles.outcomePillText, outcomeTextStyle]}>
              {outcomeLabelFor(item.outcome)}
            </Text>
          </View>
        </View>
        <Text style={styles.historyMeta}>
          {item.submittedOnLabel} · {item.reasonLabel}
        </Text>
        {item.outcome === "upheld" && item.upheldNote ? (
          <Text style={styles.historyUpheldNote}>{item.upheldNote}</Text>
        ) : null}
      </View>
    );
  }, []);

  const headerContent = (
    <View>
      <Text accessibilityRole="header" style={styles.title}>
        Request a Takedown Fee Waiver
      </Text>
      <Text style={styles.subtitle}>
        If an automated moderation takedown charged you a listing fee by
        mistake, dispute it here with your evidence.
      </Text>

      <Text style={styles.sectionLabel}>1. Which removed listing is this about?</Text>
      <View style={styles.caseList}>
        {removalCases.map((entry) => {
          const selected = entry.id === selectedCaseId;
          return (
            <Pressable
              key={entry.id}
              onPress={() => handlePickCase(entry.id)}
              accessibilityRole="button"
              accessibilityState={{ selected, disabled: isSubmitted }}
              accessibilityLabel={`${entry.listingTitle}. ${entry.removalReasonLabel}. Removed ${entry.removedOnLabel}. Fee charged ${formatCentsAsDollars(
                entry.feeChargedCents
              )}.`}
              disabled={isSubmitted}
              style={[styles.caseCard, selected && styles.caseCardSelected]}
            >
              <Text style={styles.caseTitle}>{entry.listingTitle}</Text>
              <Text style={styles.caseReason}>{entry.removalReasonLabel}</Text>
              <View style={styles.caseFooterRow}>
                <Text style={styles.caseMeta}>Removed {entry.removedOnLabel}</Text>
                <Text style={styles.caseFee}>
                  {formatCentsAsDollars(entry.feeChargedCents)} fee
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.sectionLabel}>2. Why was this a mistake?</Text>
      <View style={styles.reasonList}>
        {disputeReasonOptions.map((option) => {
          const selected = option.key === reasonKey;
          return (
            <Pressable
              key={option.key}
              onPress={() => handlePickReason(option.key)}
              accessibilityRole="button"
              accessibilityState={{ selected, disabled: isSubmitted }}
              accessibilityLabel={`${option.label}. ${option.helperText}`}
              disabled={isSubmitted}
              style={[styles.reasonChip, selected && styles.reasonChipSelected]}
            >
              <Text
                style={[styles.reasonChipLabel, selected && styles.reasonChipLabelSelected]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.evidenceLabelRow}>
        <Text style={styles.sectionLabel}>3. Evidence note</Text>
        <Pressable
          onPress={() => setEvidenceTipOpen((open) => !open)}
          accessibilityRole="button"
          accessibilityLabel={
            evidenceTipOpen ? "Hide what counts as evidence" : "Show what counts as evidence"
          }
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={styles.tipToggle}
        >
          <Text style={styles.tipToggleGlyph}>{evidenceTipOpen ? "–" : "?"}</Text>
        </Pressable>
      </View>
      {evidenceTipOpen ? (
        <Text style={styles.tipText}>
          Describe the specific mismatch: what the scan flagged versus what the
          listing actually is. A link to the other listing, or the exact photo
          that was misread, counts as evidence; "please fix this" does not.
        </Text>
      ) : null}
      <TextInput
        value={noteText}
        onChangeText={setNoteText}
        editable={!isSubmitted}
        multiline
        numberOfLines={4}
        placeholder="Example: the scan flagged a brand patch, but this is a licensed vintage reissue, not a counterfeit..."
        placeholderTextColor={tokens.color.faint}
        accessibilityLabel="Evidence note describing why the takedown was a mistake"
        style={styles.noteInput}
      />
      <Text style={styles.noteCounter}>
        {trimmedNoteLength}/{MIN_EVIDENCE_NOTE_CHARS} characters minimum
      </Text>

      <Text style={styles.sectionLabel}>Support ticket reference (optional)</Text>
      <TextInput
        value={ticketRefText}
        onChangeText={setTicketRefText}
        editable={!isSubmitted}
        placeholder="e.g. support thread #48213"
        placeholderTextColor={tokens.color.faint}
        accessibilityLabel="Optional support ticket reference"
        style={styles.refInput}
      />

      <View style={styles.band} accessibilityLiveRegion="polite">
        <Text
          style={[
            styles.bandText,
            gateState === "readyToSubmit" && styles.bandTextReady,
            gateState === "waiverRequestSent" && styles.bandTextSent,
          ]}
          accessibilityRole={phaseJustCrossed ? "alert" : undefined}
        >
          {bandSentence}
        </Text>
        {gateState === "readyToSubmit" ? (
          <Pressable
            onPress={handleSubmit}
            accessibilityRole="button"
            accessibilityLabel="Submit fee waiver request"
            style={styles.submitButton}
          >
            <Text style={styles.submitButtonText}>Submit request</Text>
          </Pressable>
        ) : null}
      </View>

      <Text style={styles.historyHeading}>Your past fee waiver requests</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={pastWaiverRequests}
        keyExtractor={(item) => item.id}
        renderItem={renderHistoryRow}
        ListHeaderComponent={headerContent}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  listContent: {
    paddingHorizontal: tokens.space(4),
    paddingBottom: tokens.space(10),
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
    marginTop: tokens.space(4),
  },
  subtitle: {
    fontSize: 14,
    color: tokens.color.muted,
    marginTop: tokens.space(2),
    lineHeight: 20,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink2,
    marginTop: tokens.space(6),
    marginBottom: tokens.space(2),
  },
  caseList: {
    gap: tokens.space(2),
  },
  caseCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    backgroundColor: tokens.color.bg,
    marginBottom: tokens.space(2),
    minHeight: 44,
  },
  caseCardSelected: {
    borderColor: tokens.color.accent,
    borderWidth: 2,
  },
  caseTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  caseReason: {
    fontSize: 13,
    color: tokens.color.muted,
    marginTop: tokens.space(1),
  },
  caseFooterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: tokens.space(2),
  },
  caseMeta: {
    fontSize: 12,
    color: tokens.color.faint,
  },
  caseFee: {
    fontSize: 12,
    fontWeight: "600",
    color: tokens.color.ink2,
    fontVariant: ["tabular-nums"],
  },
  reasonList: {
    gap: tokens.space(2),
  },
  reasonChip: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.sm,
    paddingVertical: tokens.space(3),
    paddingHorizontal: tokens.space(3),
    marginBottom: tokens.space(2),
    minHeight: 44,
    justifyContent: "center",
  },
  reasonChipSelected: {
    backgroundColor: tokens.color.accentBg,
    borderColor: tokens.color.accent,
  },
  reasonChipLabel: {
    fontSize: 14,
    color: tokens.color.ink2,
    fontWeight: "500",
  },
  reasonChipLabelSelected: {
    color: tokens.color.accent,
    fontWeight: "700",
  },
  evidenceLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: tokens.space(6),
  },
  tipToggle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
  },
  tipToggleGlyph: {
    fontSize: 12,
    fontWeight: "700",
    color: tokens.color.muted,
  },
  tipText: {
    fontSize: 13,
    color: tokens.color.muted,
    marginTop: tokens.space(2),
    lineHeight: 18,
  },
  noteInput: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    marginTop: tokens.space(2),
    fontSize: 14,
    color: tokens.color.ink,
    minHeight: 96,
    textAlignVertical: "top",
  },
  noteCounter: {
    fontSize: 12,
    color: tokens.color.faint,
    marginTop: tokens.space(1),
    fontVariant: ["tabular-nums"],
  },
  refInput: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    marginTop: tokens.space(1),
    fontSize: 14,
    color: tokens.color.ink,
    minHeight: 44,
  },
  band: {
    marginTop: tokens.space(6),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    backgroundColor: tokens.color.bg,
  },
  bandText: {
    fontSize: 14,
    color: tokens.color.muted,
    lineHeight: 20,
  },
  bandTextReady: {
    color: tokens.color.ink,
    fontWeight: "600",
  },
  bandTextSent: {
    color: tokens.color.success,
    fontWeight: "600",
  },
  submitButton: {
    backgroundColor: tokens.color.accent,
    borderRadius: tokens.radius.md,
    paddingVertical: tokens.space(3),
    marginTop: tokens.space(3),
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  submitButtonText: {
    color: tokens.color.onAccent,
    fontSize: 15,
    fontWeight: "700",
  },
  historyHeading: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
    marginTop: tokens.space(8),
    marginBottom: tokens.space(2),
  },
  historyRow: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    marginBottom: tokens.space(2),
  },
  historyRowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  historyCaseTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
    flexShrink: 1,
    marginRight: tokens.space(2),
  },
  historyMeta: {
    fontSize: 12,
    color: tokens.color.faint,
    marginTop: tokens.space(1),
  },
  historyUpheldNote: {
    fontSize: 12,
    color: tokens.color.muted,
    marginTop: tokens.space(2),
    lineHeight: 17,
  },
  outcomePill: {
    borderRadius: tokens.radius.sm,
    paddingVertical: tokens.space(1),
    paddingHorizontal: tokens.space(2),
    borderWidth: 1,
  },
  outcomePillPending: {
    backgroundColor: tokens.color.bg,
    borderColor: tokens.color.border,
  },
  outcomePillCredited: {
    backgroundColor: tokens.color.successBg,
    borderColor: tokens.color.successBorder,
  },
  outcomePillUpheld: {
    backgroundColor: tokens.color.dangerBg,
    borderColor: tokens.color.dangerBorder,
  },
  outcomePillText: {
    fontSize: 11,
    fontWeight: "700",
  },
  outcomeTextPending: {
    color: tokens.color.muted,
  },
  outcomeTextCredited: {
    color: tokens.color.success,
  },
  outcomeTextUpheld: {
    color: tokens.color.danger,
  },
});
