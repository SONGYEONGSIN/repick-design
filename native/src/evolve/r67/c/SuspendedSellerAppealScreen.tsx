// native/src/evolve/r67/c/SuspendedSellerAppealScreen.tsx — auto-native-r67 candidate c.
//
// "Appeal a Suspended Seller Account" — a seller whose account was
// suspended submits a written appeal for trust & safety review.
//
// Blocked-workflow band: submit is blocked until a reason is picked AND the
// statement reaches a minimum length. `appealIsUnblocked` below is a plain
// value recomputed fresh on every render straight from `reasonId` and
// `statement` — there is no separate cached "canSubmit" flag to go stale.
// Typing enough text unblocks the band; deleting most of it back out
// immediately re-blocks it and the band sentence re-names whichever
// requirement (reason, length, or both) is still missing.
//
// Terminal transition: tapping Submit does not just flip the band label in
// place. It freezes the current answers into `submittedAppeal` (set exactly
// once, inside submitSuspensionAppeal) and flips `hasSubmittedAppeal` to
// true, which swaps the ENTIRE return value of this component to a
// separate, read-only confirmation subtree. The live form fields
// (`reasonId`, `statement`, `hasEvidence`, `evidenceItemCount`) stay mounted
// in React state but are never rendered again once submitted — the
// confirmation view reads only `submittedAppeal`, so further edits to the
// (now invisible) live state can never make the confirmation text drift.
//
// Accessibility: the band's outer container (accessibilityLiveRegion) is
// mounted for the entire lifetime of the form view, unconditioned on
// blocked/unblocked — only the inner sentence text varies. Because the form
// subtree (and its live region) is fully replaced by the confirmation
// subtree (with its own, single live region) on submit, exactly one live
// region is ever mounted at a time across the whole screen's lifecycle.

import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  ScrollView,
  SafeAreaView,
  StyleSheet,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  SUSPENSION_RECORD,
  SUSPENSION_APPEAL_REASONS,
  MIN_STATEMENT_LENGTH,
  MAX_EVIDENCE_ITEM_COUNT,
  buildSuspensionAppealCaseReference,
  type SuspensionAppealReasonId,
} from "./data";

// The frozen record the confirmation view renders from — captured once, at
// submit time, and never written to again.
interface SubmittedSuspensionAppeal {
  caseReference: string;
  reasonLabel: string;
  statement: string;
  hasEvidence: boolean;
  evidenceItemCount: number;
}

export default function SuspendedSellerAppealScreen() {
  const [reasonId, setReasonId] = useState<SuspensionAppealReasonId | null>(null);
  const [statement, setStatement] = useState("");
  const [hasEvidence, setHasEvidence] = useState(false);
  const [evidenceItemCount, setEvidenceItemCount] = useState(0);

  const [hasSubmittedAppeal, setHasSubmittedAppeal] = useState(false);
  const [submittedAppeal, setSubmittedAppeal] = useState<SubmittedSuspensionAppeal | null>(
    null,
  );

  // --- Live gate: recomputed every render, nothing cached -----------------
  const hasChosenReason = reasonId !== null;
  const trimmedStatementLength = statement.trim().length;
  const statementMeetsMinimum = trimmedStatementLength >= MIN_STATEMENT_LENGTH;
  const appealIsUnblocked = hasChosenReason && statementMeetsMinimum;

  let appealBandMessage: string;
  if (!hasChosenReason && !statementMeetsMinimum) {
    appealBandMessage = `Select a reason and write at least ${MIN_STATEMENT_LENGTH} characters explaining your appeal.`;
  } else if (!hasChosenReason) {
    appealBandMessage = "Select a reason for your appeal to continue.";
  } else if (!statementMeetsMinimum) {
    const charsRemaining = MIN_STATEMENT_LENGTH - trimmedStatementLength;
    const unit = charsRemaining === 1 ? "character" : "characters";
    appealBandMessage = `Write ${charsRemaining} more ${unit} explaining your appeal.`;
  } else {
    appealBandMessage = "Your appeal is ready. Review it, then submit for review.";
  }

  function chooseAppealReason(id: SuspensionAppealReasonId) {
    setReasonId(id);
  }

  function toggleHasEvidence() {
    setHasEvidence((previous) => {
      const next = !previous;
      if (!next) {
        setEvidenceItemCount(0);
      }
      return next;
    });
  }

  function bumpEvidenceItemCount(delta: 1 | -1) {
    setEvidenceItemCount((previous) =>
      Math.max(0, Math.min(MAX_EVIDENCE_ITEM_COUNT, previous + delta)),
    );
  }

  function submitSuspensionAppeal() {
    if (!appealIsUnblocked || reasonId === null) return;
    const chosenReason = SUSPENSION_APPEAL_REASONS.find((r) => r.id === reasonId);
    if (!chosenReason) return;
    setSubmittedAppeal({
      caseReference: buildSuspensionAppealCaseReference(reasonId),
      reasonLabel: chosenReason.label,
      statement,
      hasEvidence,
      evidenceItemCount,
    });
    setHasSubmittedAppeal(true);
  }

  if (hasSubmittedAppeal && submittedAppeal) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.appealConfirmationBand} accessibilityLiveRegion="polite">
            <Text accessibilityRole="alert" style={styles.confirmationHeadline}>
              Appeal submitted
            </Text>
            <Text style={styles.confirmationBody}>
              Our team will review your case within 3 business days.
            </Text>
          </View>

          <View style={styles.referenceCard}>
            <Text style={styles.referenceLabel}>Case reference</Text>
            <Text style={styles.referenceValue}>{submittedAppeal.caseReference}</Text>
          </View>

          <Text accessibilityRole="header" style={styles.sectionLabel}>
            Submitted reason
          </Text>
          <Text style={styles.readOnlyLine}>{submittedAppeal.reasonLabel}</Text>

          <Text accessibilityRole="header" style={styles.sectionLabel}>
            Submitted statement
          </Text>
          <View style={styles.readOnlyStatementCard}>
            <Text style={styles.readOnlyStatementText}>{submittedAppeal.statement}</Text>
          </View>

          <Text accessibilityRole="header" style={styles.sectionLabel}>
            Supporting evidence
          </Text>
          <Text style={styles.readOnlyLine}>
            {submittedAppeal.hasEvidence
              ? `You indicated ${submittedAppeal.evidenceItemCount} ${
                  submittedAppeal.evidenceItemCount === 1 ? "item" : "items"
                } of supporting evidence is available to share with the review team.`
              : "No supporting evidence was indicated."}
          </Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text accessibilityRole="header" style={styles.title}>
          Appeal Your Suspended Account
        </Text>
        <Text style={styles.subtitle}>
          Your seller account was suspended. Tell us why you believe this was
          a mistake, and our trust and safety team will review it.
        </Text>

        <View style={styles.noticeCard}>
          <View style={styles.noticeRow}>
            <Text style={styles.noticeLabel}>Suspended on</Text>
            <Text style={styles.noticeValue}>{SUSPENSION_RECORD.suspendedOnLabel}</Text>
          </View>
          <View style={styles.noticeRow}>
            <Text style={styles.noticeLabel}>Policy cited</Text>
            <Text style={styles.noticeValue}>{SUSPENSION_RECORD.policyCited}</Text>
          </View>
        </View>

        <Text accessibilityRole="header" style={styles.sectionLabel}>
          Reason for appeal
        </Text>
        <Text style={styles.sectionHelper}>
          Select the one that best matches your situation.
        </Text>
        <View accessibilityRole="radiogroup" style={styles.reasonList}>
          {SUSPENSION_APPEAL_REASONS.map((reason) => {
            const selected = reasonId === reason.id;
            return (
              <Pressable
                key={reason.id}
                onPress={() => chooseAppealReason(reason.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={reason.label}
                hitSlop={6}
                style={({ pressed }) => [
                  styles.reasonRow,
                  selected && styles.reasonRowSelected,
                  pressed && styles.rowPressed,
                ]}
              >
                <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                  {selected ? <View style={styles.radioInner} /> : null}
                </View>
                <View style={styles.reasonTextColumn}>
                  <Text style={styles.reasonLabel}>{reason.label}</Text>
                  <Text style={styles.reasonHelper}>{reason.helperText}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <Text accessibilityRole="header" style={styles.sectionLabel}>
          Your statement
        </Text>
        <Text style={styles.sectionHelper}>
          Minimum {MIN_STATEMENT_LENGTH} characters. Explain what happened and
          why you believe the suspension should be reversed.
        </Text>
        <TextInput
          value={statement}
          onChangeText={setStatement}
          multiline
          numberOfLines={6}
          placeholder="Explain what happened and why you believe this was a mistake..."
          placeholderTextColor={tokens.color.faint}
          style={styles.statementInput}
          textAlignVertical="top"
          accessibilityLabel="Your statement"
          accessibilityHint={`Minimum ${MIN_STATEMENT_LENGTH} characters required to submit your appeal.`}
        />
        <Text
          style={[
            styles.characterCount,
            styles.tabularNums,
            statementMeetsMinimum && styles.characterCountMet,
          ]}
        >
          {trimmedStatementLength} / {MIN_STATEMENT_LENGTH} characters
        </Text>

        <Text accessibilityRole="header" style={styles.sectionLabel}>
          Supporting evidence
        </Text>
        <Text style={styles.sectionHelper}>
          This is a count of what you intend to share if asked — it does not
          attach or upload any files.
        </Text>
        <Pressable
          onPress={toggleHasEvidence}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: hasEvidence }}
          accessibilityLabel="I have supporting evidence to attach"
          hitSlop={6}
          style={({ pressed }) => [
            styles.evidenceToggleRow,
            hasEvidence && styles.evidenceToggleRowSelected,
            pressed && styles.rowPressed,
          ]}
        >
          <View style={[styles.checkbox, hasEvidence && styles.checkboxChecked]}>
            {hasEvidence ? <Text style={styles.checkboxMark}>✓</Text> : null}
          </View>
          <Text style={styles.evidenceToggleText}>
            I have supporting evidence to attach
          </Text>
        </Pressable>

        {hasEvidence ? (
          <View style={styles.evidenceStepperRow}>
            <Text style={styles.evidenceStepperLabel}>Number of items</Text>
            <View style={styles.evidenceStepperControls}>
              <Pressable
                onPress={() => bumpEvidenceItemCount(-1)}
                disabled={evidenceItemCount === 0}
                accessibilityRole="button"
                accessibilityLabel="Decrease evidence item count"
                hitSlop={10}
                style={({ pressed }) => [
                  styles.evidenceStepperButton,
                  evidenceItemCount === 0 && styles.evidenceStepperButtonDisabled,
                  pressed && evidenceItemCount > 0 && styles.rowPressed,
                ]}
              >
                <Text style={styles.evidenceStepperButtonText}>-</Text>
              </Pressable>
              <Text style={[styles.evidenceStepperCount, styles.tabularNums]}>
                {evidenceItemCount}
              </Text>
              <Pressable
                onPress={() => bumpEvidenceItemCount(1)}
                disabled={evidenceItemCount === MAX_EVIDENCE_ITEM_COUNT}
                accessibilityRole="button"
                accessibilityLabel="Increase evidence item count"
                hitSlop={10}
                style={({ pressed }) => [
                  styles.evidenceStepperButton,
                  evidenceItemCount === MAX_EVIDENCE_ITEM_COUNT &&
                    styles.evidenceStepperButtonDisabled,
                  pressed &&
                    evidenceItemCount < MAX_EVIDENCE_ITEM_COUNT &&
                    styles.rowPressed,
                ]}
              >
                <Text style={styles.evidenceStepperButtonText}>+</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.appealBand} accessibilityLiveRegion="polite">
        <Text accessibilityRole="alert" style={styles.appealBandMessage}>
          {appealBandMessage}
        </Text>
        <Pressable
          onPress={submitSuspensionAppeal}
          disabled={!appealIsUnblocked}
          accessibilityRole="button"
          accessibilityLabel="Submit appeal"
          accessibilityHint={
            appealIsUnblocked
              ? "Submits your appeal for review and shows a confirmation screen."
              : undefined
          }
          hitSlop={6}
          style={({ pressed }) => [
            styles.appealBandButton,
            appealIsUnblocked && styles.appealBandButtonReady,
            pressed && appealIsUnblocked && styles.appealBandButtonPressed,
          ]}
        >
          <Text
            style={[
              styles.appealBandButtonText,
              appealIsUnblocked && styles.appealBandButtonTextReady,
            ]}
          >
            Submit appeal
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(4),
    paddingBottom: tokens.space(8),
    gap: tokens.space(5),
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  subtitle: {
    fontSize: 14,
    color: tokens.color.muted,
    lineHeight: 20,
  },
  noticeCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    gap: tokens.space(2),
  },
  noticeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: tokens.space(2),
  },
  noticeLabel: {
    fontSize: 13,
    color: tokens.color.faint,
  },
  noticeValue: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink2,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.faint,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  sectionHelper: {
    fontSize: 13,
    color: tokens.color.muted,
    marginTop: -tokens.space(3),
    lineHeight: 18,
  },
  reasonList: {
    gap: tokens.space(2),
  },
  reasonRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: tokens.space(3),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    minHeight: 44,
    backgroundColor: tokens.color.bg,
  },
  reasonRowSelected: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accentBg,
  },
  rowPressed: {
    opacity: 0.7,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  radioOuterSelected: {
    borderColor: tokens.color.accent,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: tokens.color.accent,
  },
  reasonTextColumn: {
    flex: 1,
    gap: tokens.space(1) / 2,
  },
  reasonLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  reasonHelper: {
    fontSize: 12,
    color: tokens.color.muted,
    lineHeight: 16,
  },
  statementInput: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    minHeight: 120,
    fontSize: 14,
    color: tokens.color.ink,
    marginTop: -tokens.space(2),
  },
  characterCount: {
    fontSize: 12,
    color: tokens.color.faint,
    textAlign: "right",
  },
  characterCountMet: {
    color: tokens.color.success,
  },
  evidenceToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(3),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    minHeight: 44,
    backgroundColor: tokens.color.bg,
    marginTop: -tokens.space(2),
  },
  evidenceToggleRowSelected: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accentBg,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: tokens.radius.sm,
    borderWidth: 2,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  checkboxMark: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  evidenceToggleText: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
    flex: 1,
  },
  evidenceStepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
  },
  evidenceStepperLabel: {
    fontSize: 13,
    color: tokens.color.muted,
  },
  evidenceStepperControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(3),
  },
  evidenceStepperButton: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  evidenceStepperButtonDisabled: {
    borderColor: tokens.color.border,
  },
  evidenceStepperButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: tokens.color.accent,
  },
  evidenceStepperCount: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
    minWidth: 24,
    textAlign: "center",
  },
  appealBand: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(4),
    gap: tokens.space(2),
  },
  appealBandMessage: {
    fontSize: 13,
    color: tokens.color.ink2,
    lineHeight: 18,
  },
  appealBandButton: {
    minHeight: 48,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  appealBandButtonReady: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  appealBandButtonPressed: {
    opacity: 0.85,
  },
  appealBandButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink2,
  },
  appealBandButtonTextReady: {
    color: tokens.color.onAccent,
  },
  appealConfirmationBand: {
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
    backgroundColor: tokens.color.successBg,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    gap: tokens.space(1),
  },
  confirmationHeadline: {
    fontSize: 17,
    fontWeight: "700",
    color: tokens.color.success,
  },
  confirmationBody: {
    fontSize: 14,
    color: tokens.color.ink2,
    lineHeight: 20,
  },
  referenceCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
  },
  referenceLabel: {
    fontSize: 13,
    color: tokens.color.faint,
  },
  referenceValue: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  readOnlyLine: {
    fontSize: 14,
    color: tokens.color.ink2,
    lineHeight: 20,
  },
  readOnlyStatementCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    backgroundColor: tokens.color.bg,
  },
  readOnlyStatementText: {
    fontSize: 14,
    color: tokens.color.ink2,
    lineHeight: 20,
  },
  tabularNums: {
    fontVariant: ["tabular-nums"],
  },
});
