// native/src/evolve/r64/a/AccountDeletionRequestScreen.tsx
//
// Account Deletion Request — a one-shot, irreversible account-closure flow for a
// repick buyer/seller account. The person picks a reason, reads the irreversible
// consequences, explicitly acknowledges them, and then requests deletion. The
// confirming surface itself (not a system Alert) flips from a single request
// button into a Cancel / Permanently-Delete button row.
import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  SafeAreaView,
  ScrollView,
  StyleSheet,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  DELETION_REASON_OPTIONS,
  DELETION_CONSEQUENCES,
  ACCOUNT_SUMMARY,
  type DeletionReasonOption,
  type DeletionConsequence,
} from "./data";

type PanelStage = "initial" | "confirming" | "submitted";

function statusCopyFor(stage: PanelStage, canProceed: boolean): string {
  if (stage === "submitted") {
    return "Account deletion requested. Your account will be permanently closed.";
  }
  if (stage === "confirming") {
    return "This is your last chance to cancel. Confirming will permanently delete your account and everything in it.";
  }
  return canProceed
    ? "You're ready to submit. Review the consequences above, then request deletion."
    : "Select a reason and confirm you understand the consequences to continue.";
}

export default function AccountDeletionRequestScreen() {
  const [reasonId, setReasonId] = useState<string | null>(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const [stage, setStage] = useState<PanelStage>("initial");

  const locked = stage === "submitted";
  const canProceed = reasonId !== null && acknowledged;

  const handleSelectReason = (id: string) => {
    if (locked) return;
    setReasonId(id);
  };

  const handleToggleAck = () => {
    if (locked) return;
    setAcknowledged((prev) => !prev);
  };

  const handleRequestDeletion = () => {
    if (!canProceed || stage !== "initial") return;
    setStage("confirming");
  };

  const handleCancelConfirm = () => {
    setStage("initial");
  };

  const handleConfirmDeletion = () => {
    setStage("submitted");
  };

  const renderReasonItem = ({ item }: { item: DeletionReasonOption }) => {
    const selected = item.id === reasonId;
    return (
      <Pressable
        onPress={() => handleSelectReason(item.id)}
        disabled={locked}
        accessibilityRole="radio"
        accessibilityLabel={item.label}
        accessibilityState={{ selected, disabled: locked }}
        hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
        style={({ pressed }) => [
          styles.reasonRow,
          selected && styles.reasonRowSelected,
          pressed && styles.reasonRowPressed,
        ]}
      >
        <View style={[styles.reasonMarker, selected && styles.reasonMarkerSelected]} />
        <Text style={styles.reasonLabel}>{item.label}</Text>
      </Pressable>
    );
  };

  const renderConsequenceItem = ({ item }: { item: DeletionConsequence }) => (
    <View style={styles.consequenceRow}>
      <View style={styles.consequenceMarker} />
      <Text style={styles.consequenceText}>{item.text}</Text>
    </View>
  );

  const statusCopy = statusCopyFor(stage, canProceed);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerBlock}>
          <Text style={styles.title} accessibilityRole="header">
            Delete Your Account
          </Text>
          <Text style={styles.subtitle}>
            This will permanently close the repick account for{" "}
            {ACCOUNT_SUMMARY.email} (member since {ACCOUNT_SUMMARY.memberSince}
            ). This cannot be reversed.
          </Text>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel} accessibilityRole="header">
            Why are you leaving?
          </Text>
          <FlatList
            data={DELETION_REASON_OPTIONS}
            keyExtractor={(item) => item.id}
            renderItem={renderReasonItem}
            scrollEnabled={false}
          />
        </View>

        <View style={styles.warningCard}>
          <Text style={styles.warningHeading} accessibilityRole="header">
            Before you continue
          </Text>
          <FlatList
            data={DELETION_CONSEQUENCES}
            keyExtractor={(item) => item.id}
            renderItem={renderConsequenceItem}
            scrollEnabled={false}
          />
        </View>

        <Pressable
          onPress={handleToggleAck}
          disabled={locked}
          accessibilityRole="checkbox"
          accessibilityLabel="I understand this action is permanent and cannot be undone, and that I must withdraw any wallet balance first."
          accessibilityState={{ checked: acknowledged, disabled: locked }}
          hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
          style={styles.ackRow}
        >
          <View style={[styles.ackBoxOuter, acknowledged && styles.ackBoxChecked]}>
            {acknowledged ? <Text style={styles.ackCheckGlyph}>✓</Text> : null}
          </View>
          <Text style={styles.ackLabel}>
            I understand this action is permanent and cannot be undone, and that
            I must withdraw any wallet balance first.
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {}}
          accessibilityRole="link"
          accessibilityLabel="Learn what happens to my data"
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          style={styles.learnMoreRow}
        >
          <Text style={styles.learnMoreText}>Learn what happens to my data</Text>
        </Pressable>

        <View style={styles.confirmPanel} accessibilityLiveRegion="polite">
          <Text style={styles.statusText} accessibilityRole="alert">
            {statusCopy}
          </Text>

          {stage === "initial" && (
            <Pressable
              onPress={handleRequestDeletion}
              disabled={!canProceed}
              accessibilityRole="button"
              accessibilityLabel="Request Account Deletion"
              accessibilityState={{ disabled: !canProceed }}
              style={[
                styles.primaryButton,
                !canProceed && styles.primaryButtonDisabled,
              ]}
            >
              <Text
                style={[
                  styles.primaryButtonLabel,
                  !canProceed && styles.primaryButtonLabelDisabled,
                ]}
              >
                Request Account Deletion
              </Text>
            </Pressable>
          )}

          {stage === "confirming" && (
            <View style={styles.buttonRow}>
              <Pressable
                onPress={handleCancelConfirm}
                accessibilityRole="button"
                accessibilityLabel="Cancel"
                style={styles.cancelButton}
              >
                <Text style={styles.cancelButtonLabel}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleConfirmDeletion}
                accessibilityRole="button"
                accessibilityLabel="Permanently delete my account"
                style={styles.confirmButton}
              >
                <Text style={styles.confirmButtonLabel}>Permanently Delete</Text>
              </Pressable>
            </View>
          )}

          {stage === "submitted" && (
            <View style={styles.submittedBadge}>
              <Text style={styles.submittedBadgeText}>
                Deletion request submitted
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  scrollContent: {
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(6),
    paddingBottom: tokens.space(10),
  },
  headerBlock: {
    marginBottom: tokens.space(6),
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(2),
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.muted,
  },
  sectionBlock: {
    marginBottom: tokens.space(6),
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
    marginBottom: tokens.space(2),
  },
  reasonRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 44,
    paddingVertical: tokens.space(3),
    paddingHorizontal: tokens.space(3),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    marginBottom: tokens.space(2),
  },
  reasonRowSelected: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accentBg,
  },
  reasonRowPressed: {
    opacity: 0.85,
  },
  reasonMarker: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: tokens.color.faint,
    marginRight: tokens.space(3),
  },
  reasonMarkerSelected: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  reasonLabel: {
    flex: 1,
    fontSize: 14,
    color: tokens.color.ink2,
  },
  warningCard: {
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.dangerBorder,
    backgroundColor: tokens.color.dangerBg,
    padding: tokens.space(4),
    marginBottom: tokens.space(6),
  },
  warningHeading: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.danger,
    marginBottom: tokens.space(3),
  },
  consequenceRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: tokens.space(2),
  },
  consequenceMarker: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: tokens.color.danger,
    marginTop: 7,
    marginRight: tokens.space(2),
  },
  consequenceText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.ink2,
  },
  ackRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: 44,
    paddingVertical: tokens.space(3),
    marginBottom: tokens.space(4),
  },
  ackBoxOuter: {
    width: 22,
    height: 22,
    borderRadius: tokens.radius.sm,
    borderWidth: 2,
    borderColor: tokens.color.faint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: tokens.space(3),
    marginTop: 1,
  },
  ackBoxChecked: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  ackCheckGlyph: {
    color: tokens.color.onAccent,
    fontSize: 13,
    fontWeight: "700",
  },
  ackLabel: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.ink2,
  },
  learnMoreRow: {
    minHeight: 44,
    justifyContent: "center",
    marginBottom: tokens.space(6),
  },
  learnMoreText: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.accent,
  },
  confirmPanel: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    paddingTop: tokens.space(5),
  },
  statusText: {
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.muted,
    marginBottom: tokens.space(4),
  },
  primaryButton: {
    minHeight: 44,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.danger,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(4),
  },
  primaryButtonDisabled: {
    backgroundColor: tokens.color.border,
  },
  primaryButtonLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  primaryButtonLabelDisabled: {
    color: tokens.color.faint,
  },
  buttonRow: {
    flexDirection: "row",
    gap: tokens.space(3),
  },
  cancelButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  confirmButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.danger,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmButtonLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  submittedBadge: {
    minHeight: 44,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
    backgroundColor: tokens.color.successBg,
    alignItems: "center",
    justifyContent: "center",
  },
  submittedBadgeText: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.success,
  },
});
