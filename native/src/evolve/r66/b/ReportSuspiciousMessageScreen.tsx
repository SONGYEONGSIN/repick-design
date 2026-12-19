// native/src/evolve/r66/b/ReportSuspiciousMessageScreen.tsx
//
// "Report a Suspicious Message" — reached from a chat thread, lets the buyer/
// seller flag one specific message (phishing, off-platform payment ask,
// scam link, impersonation) to repick's trust & safety team.
//
// Band form: blocked-workflow state machine (GENERATION.md section 3, form 1).
// The submit band is blocked until a reason is chosen (the note is optional
// and never gates submission), and the gating condition is recomputed fresh
// from current render state every render — there is no separate cached
// boolean that could go stale. After a successful submit, the chosen reason
// and note are frozen into a standalone snapshot and the reason rows / note
// field are hard-disabled — this is a one-way "Reported" terminal state,
// not an editable-forever form.

import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  SafeAreaView,
  ScrollView,
  StyleSheet,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  reportedMessage,
  reportReasons,
  MAX_NOTE_LENGTH,
  type ReportReasonId,
} from "./data";

// A terminal, frozen record of what was actually submitted — kept separate
// from the live, still-editable `selectedReasonId` / `detailNote` state so
// the submitted copy can never drift if the live state changed afterward.
interface FiledReport {
  reasonId: ReportReasonId;
  reasonLabel: string;
  note: string;
}

export default function ReportSuspiciousMessageScreen() {
  const [selectedReasonId, setSelectedReasonId] = useState<ReportReasonId | null>(null);
  const [detailNote, setDetailNote] = useState("");
  const [filedReport, setFiledReport] = useState<FiledReport | null>(null);

  // --- Live gate ---------------------------------------------------------
  // Recomputed directly from current render state on every render. Nothing
  // here is written into a separate "canSubmit" boolean that could go stale
  // after selectedReasonId changes — this is an L2 rule in this design
  // system (a prior round shipped a cached gate that failed to re-enable
  // once its blocking condition cleared).
  const isReported = filedReport !== null;
  const missingReason = selectedReasonId === null;
  const submitBlocked = !isReported && missingReason;

  function selectReason(id: ReportReasonId) {
    if (isReported) return; // terminal snapshot — picker is frozen
    setSelectedReasonId(id);
  }

  function fileReport() {
    if (submitBlocked || isReported || selectedReasonId === null) return;
    const chosen = reportReasons.find((r) => r.id === selectedReasonId);
    if (!chosen) return;
    setFiledReport({
      reasonId: chosen.id,
      reasonLabel: chosen.label,
      note: detailNote.trim(),
    });
  }

  // --- Band content (single live region swaps between these) -------------
  let bandHeadline: string;
  let bandBody: string;
  let bandHint: string;
  if (isReported) {
    bandHeadline = "Reported";
    bandBody =
      "Thanks — this message has been sent to the repick trust & safety team for review.";
    bandHint = "Already submitted. This report cannot be changed or sent again.";
  } else if (missingReason) {
    bandHeadline = "Submit is blocked";
    bandBody = "Select a reason above before you can submit this report.";
    bandHint = "Submit is disabled until a reason is selected.";
  } else {
    bandHeadline = "Ready to submit";
    bandBody = "A reason is selected. You can submit this report now.";
    bandHint = "Submits this report to repick trust & safety with the selected reason and note.";
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text accessibilityRole="header" style={styles.title}>
          Report a Suspicious Message
        </Text>
        <Text style={styles.intro}>
          Tell us what's wrong with this message. Our team reviews every report.
        </Text>

        <View style={styles.quoteCard}>
          <View style={styles.quoteLabelRow}>
            <Text style={styles.quoteLabelMark} accessibilityElementsHidden>
              !
            </Text>
            <Text style={styles.quoteLabel}>Reported message</Text>
          </View>
          <Text style={styles.quoteMeta}>
            {reportedMessage.senderName} · {reportedMessage.sentAt}
          </Text>
          <Text style={styles.quoteBody}>{reportedMessage.body}</Text>
        </View>

        <Text accessibilityRole="header" style={styles.sectionTitle}>
          Why are you reporting this message?
        </Text>
        <View accessibilityRole="radiogroup" style={styles.reasonList}>
          {reportReasons.map((reason) => {
            const checked = selectedReasonId === reason.id;
            return (
              <Pressable
                key={reason.id}
                onPress={() => selectReason(reason.id)}
                disabled={isReported}
                accessibilityRole="radio"
                accessibilityState={{ checked, disabled: isReported }}
                accessibilityLabel={`${reason.label}. ${reason.helper}`}
                style={({ pressed }) => [
                  styles.reasonRow,
                  checked && styles.reasonRowSelected,
                  isReported && styles.reasonRowFrozen,
                  pressed && !isReported && styles.reasonRowPressed,
                ]}
              >
                <View style={[styles.radioMark, checked && styles.radioMarkSelected]}>
                  {checked ? <Text style={styles.radioMarkGlyph}>✓</Text> : null}
                </View>
                <View style={styles.reasonTextCol}>
                  <Text
                    style={[styles.reasonLabel, checked && styles.reasonLabelSelected]}
                  >
                    {reason.label}
                  </Text>
                  <Text style={styles.reasonHelper}>{reason.helper}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <Text accessibilityRole="header" style={styles.sectionTitle}>
          Additional detail (optional)
        </Text>
        <TextInput
          value={isReported ? filedReport?.note ?? "" : detailNote}
          onChangeText={(text) => setDetailNote(text.slice(0, MAX_NOTE_LENGTH))}
          placeholder="Anything else that would help us review this?"
          placeholderTextColor={tokens.color.faint}
          multiline
          editable={!isReported}
          maxLength={MAX_NOTE_LENGTH}
          accessibilityLabel="Additional detail about this report, optional"
          accessibilityHint="Free text. Not required to submit the report."
          style={[styles.noteInput, isReported && styles.noteInputFrozen]}
        />
        <Text style={styles.noteCounter}>
          {(isReported ? filedReport?.note.length ?? 0 : detailNote.length)}/{MAX_NOTE_LENGTH}
        </Text>
      </ScrollView>

      <View
        accessibilityLiveRegion="polite"
        style={[
          styles.band,
          isReported ? styles.bandReported : submitBlocked ? styles.bandBlocked : styles.bandClear,
        ]}
      >
        <Text accessibilityRole="alert" style={styles.bandHeadline}>
          {isReported ? "✓ " : submitBlocked ? "⚠ " : ""}
          {bandHeadline}
        </Text>
        <Text style={styles.bandBody}>{bandBody}</Text>
        {!isReported ? (
          <Pressable
            onPress={fileReport}
            disabled={submitBlocked}
            accessibilityRole="button"
            accessibilityLabel="Submit report"
            accessibilityState={{ disabled: submitBlocked }}
            accessibilityHint={bandHint}
            style={({ pressed }) => [
              styles.submitButton,
              submitBlocked && styles.submitButtonDisabled,
              pressed && !submitBlocked && styles.submitButtonPressed,
            ]}
          >
            <Text
              style={[
                styles.submitButtonLabel,
                submitBlocked && styles.submitButtonLabelDisabled,
              ]}
            >
              Submit report
            </Text>
          </Pressable>
        ) : (
          <View style={styles.reportedChip}>
            <Text style={styles.reportedChipLabel}>Reported for: {filedReport?.reasonLabel}</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const s = tokens.space;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: s(5),
    paddingTop: s(4),
    paddingBottom: s(8),
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: s(1),
  },
  intro: {
    fontSize: 14,
    color: tokens.color.muted,
    marginBottom: s(5),
  },
  quoteCard: {
    backgroundColor: tokens.color.dangerBg,
    borderColor: tokens.color.dangerBorder,
    borderWidth: 1,
    borderRadius: tokens.radius.md,
    padding: s(4),
    marginBottom: s(6),
  },
  quoteLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: s(2),
  },
  quoteLabelMark: {
    width: 18,
    height: 18,
    borderRadius: 9,
    textAlign: "center",
    lineHeight: 18,
    fontSize: 12,
    fontWeight: "800",
    color: tokens.color.onAccent,
    backgroundColor: tokens.color.danger,
    marginRight: s(2),
    overflow: "hidden",
  },
  quoteLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.danger,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  quoteMeta: {
    fontSize: 12,
    color: tokens.color.muted,
    marginBottom: s(2),
  },
  quoteBody: {
    fontSize: 15,
    lineHeight: 21,
    color: tokens.color.ink2,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: s(3),
  },
  reasonList: {
    marginBottom: s(6),
  },
  reasonRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: 44,
    paddingVertical: s(3),
    paddingHorizontal: s(3),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    marginBottom: s(2),
    backgroundColor: tokens.color.bg,
  },
  reasonRowSelected: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accentBg,
  },
  reasonRowFrozen: {
    opacity: 0.6,
  },
  reasonRowPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  radioMark: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: tokens.color.faint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: s(3),
    marginTop: 1,
  },
  radioMarkSelected: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  radioMarkGlyph: {
    color: tokens.color.onAccent,
    fontSize: 12,
    fontWeight: "800",
  },
  reasonTextCol: {
    flex: 1,
  },
  reasonLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
    marginBottom: 2,
  },
  reasonLabelSelected: {
    color: tokens.color.accent,
  },
  reasonHelper: {
    fontSize: 12.5,
    lineHeight: 17,
    color: tokens.color.muted,
  },
  noteInput: {
    minHeight: 88,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: s(3),
    fontSize: 14,
    color: tokens.color.ink,
    textAlignVertical: "top",
    backgroundColor: tokens.color.bg,
  },
  noteInputFrozen: {
    backgroundColor: tokens.color.accentBg,
    color: tokens.color.muted,
  },
  noteCounter: {
    fontSize: 11,
    color: tokens.color.faint,
    textAlign: "right",
    marginTop: s(1),
  },
  band: {
    borderTopWidth: 1,
    paddingHorizontal: s(5),
    paddingTop: s(4),
    paddingBottom: s(5),
  },
  bandBlocked: {
    backgroundColor: tokens.color.bg,
    borderTopColor: tokens.color.border,
  },
  bandClear: {
    backgroundColor: tokens.color.accentBg,
    borderTopColor: tokens.color.accent,
  },
  bandReported: {
    backgroundColor: tokens.color.successBg,
    borderTopColor: tokens.color.successBorder,
  },
  bandHeadline: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: s(1),
  },
  bandBody: {
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.muted,
    marginBottom: s(3),
  },
  submitButton: {
    minHeight: 48,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: s(3),
  },
  submitButtonPressed: {
    opacity: 0.85,
  },
  submitButtonDisabled: {
    backgroundColor: tokens.color.border,
  },
  submitButtonLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  submitButtonLabelDisabled: {
    color: tokens.color.faint,
  },
  reportedChip: {
    minHeight: 44,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
    backgroundColor: tokens.color.bg,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: s(3),
    paddingHorizontal: s(3),
  },
  reportedChipLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.success,
    textAlign: "center",
  },
});
