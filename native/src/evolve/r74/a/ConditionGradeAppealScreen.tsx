// native/src/evolve/r74/a/ConditionGradeAppealScreen.tsx — auto-native-r74
// candidate a.
//
// "Appeal a Condition-Grade Downgrade" — repick's inspection team graded a
// submitted item lower than the seller's own self-assessment, which lowers
// the computed payout. The seller reviews the exact discrepancy (claimed vs.
// assigned grade, with the inspection note that caused it), picks one of
// three fixed dispute reasons, may add a short capped-length note and toggle
// a placeholder "additional photos submitted" flag, then submits.
//
// Band mechanism (blocked-workflow state machine, GENERATION.md §3's first
// band form — scoped to exactly the three phases the brief calls for, no
// withdraw/poll states):
//   needsReason -> readyToSubmit -> submitted
// The fixed bottom rail (a) always states why it can't proceed yet while
// needsReason, and (b) advances for real on press: tapping the blocked
// rail scrolls the reason list into view and highlights it (there is
// nothing for the rail itself to "submit" until a reason exists), and
// tapping the ready rail actually submits and locks the form. A distinct
// secondary "Cancel" (visible only before submission) clears the in-
// progress selections back to the blocked state — a real, local action,
// not a destructive two-button confirm (this isn't a withdrawal/refund).
//
// Accessibility: exactly one accessibilityLiveRegion="polite" container
// (the rail). Its headline text is rendered by a single `switch` so only
// one accessibilityRole="alert" node is ever mounted, and that node is
// swapped (not merely re-styled) at each of the three real phase
// boundaries above — never on unrelated re-renders like typing a note or
// toggling the photo placeholder.
import React, { useCallback, useMemo, useRef, useState } from "react";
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
  APPEAL_NOTE_MAX_LENGTH,
  DISPUTE_REASONS,
  DOWNGRADE_CASE,
  PLACEHOLDER_PHOTO_COUNT,
  formatUsdFromCents,
  type DisputeReasonId,
  type DisputeReasonOption,
} from "./data";

export const SCREEN_HEADING = "Appeal a Condition-Grade Downgrade";

type AppealPhase = "needsReason" | "readyToSubmit" | "submitted";

type SubmittedAppeal = {
  reasonId: DisputeReasonId;
  note: string;
  photosAttached: boolean;
};

function phaseFor(
  selectedReasonId: DisputeReasonId | null,
  locked: SubmittedAppeal | null
): AppealPhase {
  if (locked) return "submitted";
  return selectedReasonId ? "readyToSubmit" : "needsReason";
}

export default function ConditionGradeAppealScreen() {
  const [selectedReasonId, setSelectedReasonId] =
    useState<DisputeReasonId | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [photosTogglePlaceholder, setPhotosTogglePlaceholder] =
    useState(false);
  const [lockedAppeal, setLockedAppeal] = useState<SubmittedAppeal | null>(
    null
  );
  const [reasonListFlagged, setReasonListFlagged] = useState(false);
  const reasonListRef = useRef<FlatList<DisputeReasonOption>>(null);

  const phase = phaseFor(selectedReasonId, lockedAppeal);
  const isEditable = phase !== "submitted";

  const choosePressable = useCallback(
    (id: DisputeReasonId) => {
      if (!isEditable) return;
      setSelectedReasonId(id);
      setReasonListFlagged(false);
    },
    [isEditable]
  );

  const onNoteChange = useCallback((text: string) => {
    setNoteDraft(text.slice(0, APPEAL_NOTE_MAX_LENGTH));
  }, []);

  const togglePhotosPlaceholder = useCallback(() => {
    if (!isEditable) return;
    setPhotosTogglePlaceholder((prev) => !prev);
  }, [isEditable]);

  const jumpToReasonList = useCallback(() => {
    reasonListRef.current?.scrollToOffset({ offset: 0, animated: true });
    setReasonListFlagged(true);
  }, []);

  const resetDraft = useCallback(() => {
    setSelectedReasonId(null);
    setNoteDraft("");
    setPhotosTogglePlaceholder(false);
    setReasonListFlagged(false);
  }, []);

  const submitAppeal = useCallback(() => {
    if (!selectedReasonId) return;
    setLockedAppeal({
      reasonId: selectedReasonId,
      note: noteDraft.trim(),
      photosAttached: photosTogglePlaceholder,
    });
  }, [selectedReasonId, noteDraft, photosTogglePlaceholder]);

  const activeReasonId = lockedAppeal ? lockedAppeal.reasonId : selectedReasonId;
  const chosenReason = useMemo(
    () => DISPUTE_REASONS.find((r) => r.id === activeReasonId) ?? null,
    [activeReasonId]
  );

  const payoutDeltaCents =
    DOWNGRADE_CASE.sellerEstimatedPayoutCents - DOWNGRADE_CASE.revisedPayoutCents;

  const renderReasonOption = useCallback(
    ({ item }: { item: DisputeReasonOption }) => {
      const selected = activeReasonId === item.id;
      if (!isEditable) {
        return (
          <View
            style={[
              styles.reasonOption,
              styles.reasonOptionLocked,
              selected && styles.reasonOptionLockedSelected,
            ]}
            accessible
            accessibilityLabel={
              selected ? `${item.label}, the reason given` : item.label
            }
          >
            <Text
              style={[
                styles.reasonRadioGlyph,
                selected && styles.reasonRadioGlyphOn,
              ]}
              importantForAccessibility="no"
            >
              {selected ? "●" : "○"}
            </Text>
            <View style={styles.reasonTextBlock}>
              <Text
                style={[
                  styles.reasonLabelText,
                  !selected && styles.reasonLabelTextMuted,
                ]}
                importantForAccessibility="no"
              >
                {item.label}
              </Text>
            </View>
          </View>
        );
      }
      return (
        <Pressable
          onPress={() => choosePressable(item.id)}
          accessibilityRole="radio"
          accessibilityState={{ selected, checked: selected }}
          accessibilityLabel={`${item.label}. ${item.helper}`}
          style={({ pressed }) => [
            styles.reasonOption,
            selected && styles.reasonOptionSelected,
            reasonListFlagged && !selected && styles.reasonOptionFlagged,
            pressed && styles.reasonOptionPressed,
          ]}
        >
          <View
            style={[
              styles.reasonRadioOuter,
              selected && styles.reasonRadioOuterOn,
            ]}
            importantForAccessibility="no-hide-descendants"
          >
            {selected ? <View style={styles.reasonRadioInnerDot} /> : null}
          </View>
          <View style={styles.reasonTextBlock}>
            <Text style={styles.reasonLabelText}>{item.label}</Text>
            <Text style={styles.reasonHelperText}>{item.helper}</Text>
          </View>
        </Pressable>
      );
    },
    [activeReasonId, choosePressable, isEditable, reasonListFlagged]
  );

  const listHeader = (
    <View>
      <Text accessibilityRole="header" style={styles.screenHeading}>
        {SCREEN_HEADING}
      </Text>
      <Text style={styles.caseMetaText}>
        Case {DOWNGRADE_CASE.caseRef} · Listing {DOWNGRADE_CASE.itemId}
      </Text>

      <View style={styles.itemSummaryCard}>
        <View
          style={[
            styles.itemSwatch,
            DOWNGRADE_CASE.swatchIndex === 1 && styles.swatch1,
            DOWNGRADE_CASE.swatchIndex === 2 && styles.swatch2,
            DOWNGRADE_CASE.swatchIndex === 3 && styles.swatch3,
          ]}
          importantForAccessibility="no-hide-descendants"
        />
        <View style={styles.itemTextBlock}>
          <Text style={styles.itemTitleText} numberOfLines={2}>
            {DOWNGRADE_CASE.itemTitle}
          </Text>
          <Text style={styles.itemDetailText}>
            {DOWNGRADE_CASE.itemDetailLine}
          </Text>
          <Text style={styles.itemDetailText}>
            Submitted {DOWNGRADE_CASE.submittedOnLabel}
          </Text>
        </View>
      </View>

      <View style={styles.gradeCompareCard}>
        <View style={styles.gradeColumn}>
          <Text style={styles.gradeColumnLabel}>Your self-assessment</Text>
          <Text style={styles.gradeColumnValue}>
            {DOWNGRADE_CASE.claimedGrade}
          </Text>
          <Text style={styles.payoutLineText}>
            {formatUsdFromCents(DOWNGRADE_CASE.sellerEstimatedPayoutCents)}{" "}
            est. payout
          </Text>
        </View>
        <Text style={styles.gradeArrowGlyph}>→</Text>
        <View style={styles.gradeColumn}>
          <Text style={styles.gradeColumnLabel}>Repick's assigned grade</Text>
          <Text style={[styles.gradeColumnValue, styles.gradeColumnValueDown]}>
            {DOWNGRADE_CASE.assignedGrade}
          </Text>
          <Text style={[styles.payoutLineText, styles.payoutLineTextDown]}>
            {formatUsdFromCents(DOWNGRADE_CASE.revisedPayoutCents)} revised
          </Text>
        </View>
      </View>
      <Text style={styles.payoutDeltaText}>
        This downgrade lowers your payout by{" "}
        {formatUsdFromCents(payoutDeltaCents)}.
      </Text>

      <View style={styles.inspectionNoteCard}>
        <Text style={styles.inspectionNoteLabel}>
          Inspection note that caused the downgrade
        </Text>
        <Text style={styles.inspectionNoteText}>
          {DOWNGRADE_CASE.inspectionNote}
        </Text>
        <Text style={styles.inspectionMetaText}>
          {DOWNGRADE_CASE.inspectorLabel} · {DOWNGRADE_CASE.inspectedOnLabel}
        </Text>
      </View>

      <Text style={styles.reasonSectionLabel}>
        {isEditable ? "Why are you appealing this grade?" : "Reason given"}
      </Text>
      {isEditable ? (
        <Text style={styles.reasonSectionHint}>
          Select one reason below. This is required before you can submit.
        </Text>
      ) : null}
    </View>
  );

  const listFooter = (
    <View>
      <View style={styles.noteFieldBlock}>
        <Text style={styles.noteFieldLabel}>Add a note (optional)</Text>
        {isEditable ? (
          <>
            <TextInput
              value={noteDraft}
              onChangeText={onNoteChange}
              placeholder="Add any detail that helps us re-check this grade…"
              placeholderTextColor={tokens.color.faint}
              multiline
              maxLength={APPEAL_NOTE_MAX_LENGTH}
              style={styles.noteFieldInput}
              accessibilityLabel="Appeal note, optional"
            />
            <Text style={styles.noteFieldCounter}>
              {noteDraft.length}/{APPEAL_NOTE_MAX_LENGTH}
            </Text>
          </>
        ) : (
          <Text style={styles.noteFieldReadOnly}>
            {lockedAppeal && lockedAppeal.note.length > 0
              ? lockedAppeal.note
              : "No note was added."}
          </Text>
        )}
      </View>

      <Pressable
        onPress={togglePhotosPlaceholder}
        disabled={!isEditable}
        accessibilityRole="checkbox"
        accessibilityState={{
          checked: isEditable ? photosTogglePlaceholder : !!lockedAppeal?.photosAttached,
        }}
        accessibilityLabel="Additional photos submitted"
        style={({ pressed }) => [
          styles.photoToggleRow,
          pressed && isEditable && styles.photoToggleRowPressed,
        ]}
      >
        <View
          style={[
            styles.photoToggleBox,
            (isEditable ? photosTogglePlaceholder : lockedAppeal?.photosAttached) &&
              styles.photoToggleBoxOn,
          ]}
          importantForAccessibility="no-hide-descendants"
        >
          {(isEditable ? photosTogglePlaceholder : lockedAppeal?.photosAttached) ? (
            <Text style={styles.photoToggleCheckGlyph}>✓</Text>
          ) : null}
        </View>
        <View style={styles.reasonTextBlock}>
          <Text style={styles.photoToggleLabel}>
            Additional photos submitted
          </Text>
          <Text style={styles.photoToggleHint}>
            Placeholder for this mockup — no camera or file picker attached.
          </Text>
        </View>
      </Pressable>

      {(isEditable ? photosTogglePlaceholder : lockedAppeal?.photosAttached) ? (
        <View style={styles.photoPlaceholderGrid}>
          {Array.from({ length: PLACEHOLDER_PHOTO_COUNT }).map((_, index) => (
            <View key={index} style={styles.photoPlaceholderTile}>
              <Text style={styles.photoPlaceholderTileText}>
                Photo {index + 1}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {phase === "submitted" ? (
        <View style={styles.confirmationCard}>
          <Text style={styles.confirmationTitle}>
            Appeal received — pending review
          </Text>
          <Text style={styles.confirmationBody}>
            Case {DOWNGRADE_CASE.caseRef} is now with the grading review
            team, citing "{chosenReason ? chosenReason.label : ""}."
          </Text>
          <Text style={styles.confirmationMeta}>
            The appeal window for this listing closes{" "}
            {DOWNGRADE_CASE.appealWindowClosesLabel}.
          </Text>
        </View>
      ) : null}

      <View style={styles.listFooterSpace} />
    </View>
  );

  const renderRailHeadline = () => {
    switch (phase) {
      case "needsReason":
        return (
          <Text accessibilityRole="alert" style={styles.railHeadlineBlocked}>
            Select a dispute reason to continue.
          </Text>
        );
      case "readyToSubmit":
        return (
          <Text accessibilityRole="alert" style={styles.railHeadlineReady}>
            Ready to send to repick's grading review team.
          </Text>
        );
      case "submitted":
      default:
        return (
          <Text accessibilityRole="alert" style={styles.railHeadlineDone}>
            Appeal submitted — pending review.
          </Text>
        );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screenRoot}>
        <FlatList
          ref={reasonListRef}
          data={DISPUTE_REASONS}
          keyExtractor={(item) => item.id}
          renderItem={renderReasonOption}
          ListHeaderComponent={listHeader}
          ListFooterComponent={listFooter}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />

        <View style={styles.rail} accessibilityLiveRegion="polite">
          {renderRailHeadline()}

          {phase === "needsReason" ? (
            <Pressable
              onPress={jumpToReasonList}
              accessibilityRole="button"
              accessibilityLabel="Go to the reason list"
              accessibilityHint="Scrolls up to the dispute-reason options, which are required to continue."
              style={({ pressed }) => [
                styles.railButtonFull,
                styles.railButtonOutline,
                pressed && styles.railButtonPressed,
              ]}
            >
              <Text style={styles.railButtonOutlineText}>
                Choose a reason
              </Text>
            </Pressable>
          ) : null}

          {phase === "readyToSubmit" ? (
            <View style={styles.railRow}>
              <Pressable
                onPress={resetDraft}
                accessibilityRole="button"
                accessibilityLabel="Cancel"
                accessibilityHint="Clears your selections and returns to reviewing the discrepancy."
                style={({ pressed }) => [
                  styles.railButtonHalf,
                  styles.railButtonOutline,
                  pressed && styles.railButtonPressed,
                ]}
              >
                <Text style={styles.railButtonOutlineText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={submitAppeal}
                accessibilityRole="button"
                accessibilityLabel="Submit appeal"
                accessibilityHint="Sends this appeal to repick's grading review team."
                style={({ pressed }) => [
                  styles.railButtonHalf,
                  styles.railButtonPrimary,
                  pressed && styles.railButtonPressed,
                ]}
              >
                <Text style={styles.railButtonPrimaryText}>
                  Submit Appeal
                </Text>
              </Pressable>
            </View>
          ) : null}

          {phase === "submitted" ? (
            <Text style={styles.railDoneMeta}>
              Case {DOWNGRADE_CASE.caseRef} · no further action needed right
              now.
            </Text>
          ) : null}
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
  screenRoot: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  listContent: {
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(3),
  },

  screenHeading: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  caseMetaText: {
    marginTop: tokens.space(1),
    fontSize: 13,
    color: tokens.color.muted,
  },

  itemSummaryCard: {
    flexDirection: "row",
    marginTop: tokens.space(4),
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
  itemTitleText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  itemDetailText: {
    marginTop: 2,
    fontSize: 12,
    color: tokens.color.muted,
  },

  gradeCompareCard: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: tokens.space(4),
    padding: tokens.space(3),
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.warningBg,
    borderWidth: 1,
    borderColor: tokens.color.warningBorder,
  },
  gradeColumn: {
    flex: 1,
  },
  gradeColumnLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.muted,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  gradeColumnValue: {
    marginTop: tokens.space(1),
    fontSize: 17,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  gradeColumnValueDown: {
    color: tokens.color.warning,
  },
  gradeArrowGlyph: {
    fontSize: 16,
    color: tokens.color.faint,
    marginHorizontal: tokens.space(2),
  },
  payoutLineText: {
    marginTop: tokens.space(1),
    fontSize: 12,
    color: tokens.color.muted,
    fontVariant: ["tabular-nums"],
  },
  payoutLineTextDown: {
    color: tokens.color.warning,
    fontWeight: "600",
  },
  payoutDeltaText: {
    marginTop: tokens.space(2),
    fontSize: 12,
    color: tokens.color.muted,
    fontVariant: ["tabular-nums"],
  },

  inspectionNoteCard: {
    marginTop: tokens.space(4),
    padding: tokens.space(3),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  inspectionNoteLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: tokens.color.ink2,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  inspectionNoteText: {
    marginTop: tokens.space(2),
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink,
  },
  inspectionMetaText: {
    marginTop: tokens.space(2),
    fontSize: 12,
    color: tokens.color.muted,
  },

  reasonSectionLabel: {
    marginTop: tokens.space(5),
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  reasonSectionHint: {
    marginTop: tokens.space(1),
    marginBottom: tokens.space(2),
    fontSize: 12,
    color: tokens.color.muted,
  },

  reasonOption: {
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: 44,
    paddingVertical: tokens.space(3),
    paddingHorizontal: tokens.space(3),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    marginTop: tokens.space(2),
  },
  reasonOptionSelected: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accentBg,
  },
  reasonOptionFlagged: {
    borderColor: tokens.color.ink2,
  },
  reasonOptionPressed: {
    opacity: 0.85,
  },
  reasonOptionLocked: {
    marginTop: tokens.space(2),
  },
  reasonOptionLockedSelected: {
    borderColor: tokens.color.accent,
  },
  reasonRadioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    marginRight: tokens.space(3),
    marginTop: 2,
  },
  reasonRadioOuterOn: {
    borderColor: tokens.color.accent,
  },
  reasonRadioInnerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: tokens.color.accent,
  },
  reasonRadioGlyph: {
    width: 20,
    fontSize: 14,
    color: tokens.color.faint,
    marginRight: tokens.space(3),
    marginTop: 2,
  },
  reasonRadioGlyphOn: {
    color: tokens.color.accent,
  },
  reasonTextBlock: {
    flex: 1,
  },
  reasonLabelText: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  reasonLabelTextMuted: {
    color: tokens.color.faint,
    fontWeight: "500",
  },
  reasonHelperText: {
    marginTop: 2,
    fontSize: 12,
    color: tokens.color.muted,
  },

  noteFieldBlock: {
    marginTop: tokens.space(5),
  },
  noteFieldLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  noteFieldInput: {
    minHeight: 80,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.sm,
    padding: tokens.space(2),
    fontSize: 13,
    color: tokens.color.ink,
    textAlignVertical: "top",
  },
  noteFieldCounter: {
    marginTop: tokens.space(1),
    fontSize: 11,
    color: tokens.color.faint,
    textAlign: "right",
    fontVariant: ["tabular-nums"],
  },
  noteFieldReadOnly: {
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.ink2,
    padding: tokens.space(2),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.sm,
  },

  photoToggleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: 44,
    marginTop: tokens.space(4),
    paddingVertical: tokens.space(2),
  },
  photoToggleRowPressed: {
    opacity: 0.85,
  },
  photoToggleBox: {
    width: 20,
    height: 20,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    marginRight: tokens.space(3),
    marginTop: 2,
  },
  photoToggleBoxOn: {
    backgroundColor: tokens.color.accent,
    borderColor: tokens.color.accent,
  },
  photoToggleCheckGlyph: {
    color: tokens.color.onAccent,
    fontSize: 12,
    fontWeight: "700",
  },
  photoToggleLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  photoToggleHint: {
    marginTop: 2,
    fontSize: 12,
    color: tokens.color.muted,
  },

  photoPlaceholderGrid: {
    flexDirection: "row",
    gap: tokens.space(3),
    marginTop: tokens.space(2),
  },
  photoPlaceholderTile: {
    width: 76,
    height: 76,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.swatch1,
    alignItems: "center",
    justifyContent: "center",
  },
  photoPlaceholderTileText: {
    fontSize: 11,
    fontWeight: "600",
    color: tokens.color.onInk,
  },

  confirmationCard: {
    marginTop: tokens.space(5),
    padding: tokens.space(3),
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.successBg,
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
  },
  confirmationTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.success,
  },
  confirmationBody: {
    marginTop: tokens.space(2),
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.ink2,
  },
  confirmationMeta: {
    marginTop: tokens.space(2),
    fontSize: 12,
    color: tokens.color.muted,
  },

  listFooterSpace: {
    height: tokens.space(8),
  },

  rail: {
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(4),
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  railHeadlineBlocked: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(3),
  },
  railHeadlineReady: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.accent,
    marginBottom: tokens.space(3),
  },
  railHeadlineDone: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.success,
    marginBottom: tokens.space(2),
  },
  railDoneMeta: {
    fontSize: 12,
    color: tokens.color.muted,
  },

  railRow: {
    flexDirection: "row",
  },
  railButtonFull: {
    minHeight: 44,
    borderRadius: tokens.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  railButtonHalf: {
    flex: 1,
    minHeight: 44,
    borderRadius: tokens.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  railButtonPrimary: {
    backgroundColor: tokens.color.accent,
    marginLeft: tokens.space(2),
  },
  railButtonPrimaryText: {
    color: tokens.color.onAccent,
    fontSize: 15,
    fontWeight: "700",
  },
  railButtonOutline: {
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  railButtonOutlineText: {
    color: tokens.color.ink,
    fontSize: 15,
    fontWeight: "600",
  },
  railButtonPressed: {
    opacity: 0.85,
  },
});
