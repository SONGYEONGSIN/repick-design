// native/src/evolve/r76/b/RecoverPayoutTransferScreen.tsx
//
// "Recover a Failed Payout Transfer" — shown when a seller's payout transfer
// to their primary payout method failed. States the specific named failure
// reason plus the amount/date that failed, and drives a real state machine:
//   failed -> retrying            -> resolved | failed (escalates after
//                                               MAX_RETRIES attempts)
//   failed -> backupSetup         -> retrying -> resolved
//   failed -> supportRequested    -> backupSetup (still reachable)
//
// This is deliberately not the "Payout Method Order" screen (no ranking of
// already-working methods) and not "Linked Bank Accounts" (no plain list/link
// management) — the whole point here is the failure-and-recovery workflow.

import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  BACKUP_METHODS,
  FAILED_AMOUNT_CENTS,
  FAILED_ON,
  FAILURE_REASON_DETAIL,
  FAILURE_REASON_LABEL,
  MAX_RETRIES,
  ORIGINAL_METHOD,
  PayoutMethodInfo,
  RETRY_OUTCOMES,
  RETRY_SIMULATION_MS,
  SUPPORT_CONFIRMATION_LABEL,
  formatCalendarDate,
  formatUsd,
} from "./data";

type Stage = "failed" | "retrying" | "backupSetup" | "supportRequested" | "resolved";

interface AttemptLogEntry {
  id: string;
  methodLabel: string;
  attempt: number;
  succeeded: boolean;
  statusLabel: string;
}

export default function RecoverPayoutTransferScreen() {
  const [stage, setStage] = useState<Stage>("failed");
  const [originalAttempts, setOriginalAttempts] = useState(0);
  const [retryingMethod, setRetryingMethod] = useState<PayoutMethodInfo>(ORIGINAL_METHOD);
  const [resolvedMethod, setResolvedMethod] = useState<PayoutMethodInfo | null>(null);
  const [selectedBackupId, setSelectedBackupId] = useState<string | null>(null);
  const [attemptLog, setAttemptLog] = useState<AttemptLogEntry[]>([]);
  const [announcement, setAnnouncement] = useState<string | null>(null);

  // Drives the simulated in-flight delay while a retry is "in progress".
  // Fixed duration (RETRY_SIMULATION_MS), never random/timer-seeded.
  useEffect(() => {
    if (stage !== "retrying") {
      return;
    }
    const isOriginal = retryingMethod.id === ORIGINAL_METHOD.id;
    const timer = setTimeout(() => {
      if (isOriginal) {
        const outcome = RETRY_OUTCOMES[Math.min(originalAttempts, RETRY_OUTCOMES.length - 1)];
        const nextAttempts = originalAttempts + 1;
        setOriginalAttempts(nextAttempts);
        setAttemptLog((log) => [
          ...log,
          {
            id: `original-${nextAttempts}`,
            methodLabel: retryingMethod.label,
            attempt: nextAttempts,
            succeeded: outcome.succeeded,
            statusLabel: outcome.statusLabel,
          },
        ]);
        if (outcome.succeeded) {
          setResolvedMethod(retryingMethod);
          setStage("resolved");
          setAnnouncement(
            `Retry succeeded. ${formatUsd(FAILED_AMOUNT_CENTS)} was sent to ${retryingMethod.label}.`
          );
        } else {
          setStage("failed");
          setAnnouncement(`Retry attempt ${nextAttempts} failed: ${outcome.statusLabel}`);
        }
      } else {
        setAttemptLog((log) => [
          ...log,
          {
            id: `backup-${retryingMethod.id}`,
            methodLabel: retryingMethod.label,
            attempt: 1,
            succeeded: true,
            statusLabel: "Approved on first attempt.",
          },
        ]);
        setResolvedMethod(retryingMethod);
        setStage("resolved");
        setAnnouncement(
          `Transfer resolved. ${formatUsd(FAILED_AMOUNT_CENTS)} was sent to ${retryingMethod.label}.`
        );
      }
    }, RETRY_SIMULATION_MS);
    return () => clearTimeout(timer);
  }, [stage, retryingMethod, originalAttempts]);

  const startOriginalRetry = useCallback(() => {
    setRetryingMethod(ORIGINAL_METHOD);
    setStage("retrying");
  }, []);

  const goToBackupSetup = useCallback(() => {
    setStage("backupSetup");
  }, []);

  const cancelBackupSetup = useCallback(() => {
    setSelectedBackupId(null);
    setStage("failed");
  }, []);

  const selectBackupMethod = useCallback((id: string) => {
    setSelectedBackupId(id);
  }, []);

  const confirmBackupRetry = useCallback(() => {
    const method = BACKUP_METHODS.find((m) => m.id === selectedBackupId);
    if (!method) {
      return;
    }
    setRetryingMethod(method);
    setStage("retrying");
  }, [selectedBackupId]);

  const submitSupportRequest = useCallback(() => {
    setStage("supportRequested");
    setAnnouncement(SUPPORT_CONFIRMATION_LABEL);
  }, []);

  const retriesExhausted = originalAttempts >= MAX_RETRIES;

  const band = (() => {
    if (stage === "resolved") {
      return null;
    }
    if (stage === "retrying") {
      return {
        message: `Retrying transfer to ${retryingMethod.label}\u2026 this usually takes a few seconds.`,
        actionLabel: "Retrying\u2026",
        onPress: () => {},
        disabled: true,
        hint: undefined as string | undefined,
      };
    }
    if (stage === "backupSetup") {
      const method = BACKUP_METHODS.find((m) => m.id === selectedBackupId);
      if (method) {
        return {
          message: `Ready to retry the transfer with ${method.label}.`,
          actionLabel: `Confirm & retry with ${method.label}`,
          onPress: confirmBackupRetry,
          disabled: false,
          hint: `Sets ${method.label} as your payout method and retries the transfer`,
        };
      }
      return {
        message: "Select a backup payout method below to continue.",
        actionLabel: "Select a method below",
        onPress: () => {},
        disabled: true,
        hint: undefined as string | undefined,
      };
    }
    if (stage === "supportRequested") {
      return {
        message:
          "Support has been notified about this failed payout. You can still switch to a backup method while you wait.",
        actionLabel: "Switch to a backup method",
        onPress: goToBackupSetup,
        disabled: false,
        hint: "Shows your linked backup payout methods to choose from",
      };
    }
    // stage === "failed"
    if (!retriesExhausted) {
      const attemptNumber = originalAttempts + 1;
      return {
        message: `Your ${formatUsd(FAILED_AMOUNT_CENTS)} payout is on hold because ${ORIGINAL_METHOD.label} ${
          originalAttempts === 0 ? "declined the transfer" : "declined the transfer again"
        }.`,
        actionLabel:
          originalAttempts === 0
            ? `Retry transfer to ${ORIGINAL_METHOD.label}`
            : `Retry again (attempt ${attemptNumber} of ${MAX_RETRIES})`,
        onPress: startOriginalRetry,
        disabled: false,
        hint: `Retries the transfer to ${ORIGINAL_METHOD.label}`,
      };
    }
    return {
      message: `We couldn't move your ${formatUsd(
        FAILED_AMOUNT_CENTS
      )} payout after ${MAX_RETRIES} attempts with ${ORIGINAL_METHOD.label}.`,
      actionLabel: "Contact payout support",
      onPress: submitSupportRequest,
      disabled: false,
      hint: "Submits a support request for this payout failure",
    };
  })();

  const showBackupLink = stage === "failed" || stage === "supportRequested";

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text accessibilityRole="header" style={styles.title}>
          Recover payout transfer
        </Text>
        <Text style={styles.subtitle}>{"Seller payouts \u00b7 failed transfer"}</Text>

        <View accessibilityLiveRegion="polite" style={styles.liveRegion}>
          {announcement ? (
            <Text accessibilityRole="alert" style={styles.liveRegionText}>
              {announcement}
            </Text>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>Amount that failed to transfer</Text>
          <Text style={styles.amount}>{formatUsd(FAILED_AMOUNT_CENTS)}</Text>
          <Text style={styles.cardMuted}>Scheduled for {formatCalendarDate(FAILED_ON)}</Text>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Payout method</Text>
            <Text style={styles.rowValue}>
              {stage === "resolved" && resolvedMethod ? resolvedMethod.label : ORIGINAL_METHOD.label}
            </Text>
          </View>
        </View>

        <View style={[styles.card, styles.reasonCard]}>
          <Text style={styles.sectionLabel}>Why it failed</Text>
          <Text style={styles.reasonLabel}>{FAILURE_REASON_LABEL}</Text>
          <Text style={styles.cardMuted}>{FAILURE_REASON_DETAIL}</Text>
        </View>

        {attemptLog.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Attempt history</Text>
            <FlatList
              data={attemptLog}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <View style={styles.logRow}>
                  <Text style={styles.logMethod}>
                    {`${item.methodLabel} \u2014 attempt ${item.attempt}`}
                  </Text>
                  <Text style={item.succeeded ? styles.logSuccess : styles.logFailure}>
                    {item.statusLabel}
                  </Text>
                </View>
              )}
            />
          </View>
        ) : null}

        {stage === "retrying" ? (
          <View style={styles.card}>
            <View style={styles.progressRow}>
              <ActivityIndicator color={tokens.color.accent} />
              <Text style={[styles.cardMuted, styles.progressText]}>{`Contacting ${retryingMethod.label}\u2026`}</Text>
            </View>
          </View>
        ) : null}

        {stage === "backupSetup" ? (
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Choose a backup payout method</Text>
            <View
              accessibilityRole="radiogroup"
              accessibilityLabel="Backup payout methods"
              style={styles.radioGroup}
            >
              <FlatList
                data={BACKUP_METHODS}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => {
                  const selected = item.id === selectedBackupId;
                  return (
                    <Pressable
                      onPress={() => selectBackupMethod(item.id)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected, checked: selected }}
                      accessibilityLabel={item.label}
                      accessibilityHint="Selects this as your backup payout method"
                      style={({ pressed }) => [
                        styles.methodRow,
                        selected ? styles.methodRowSelected : null,
                        pressed ? styles.methodRowPressed : null,
                      ]}
                    >
                      <View style={[styles.radioDot, selected ? styles.radioDotSelected : null]} />
                      <View style={styles.methodText}>
                        <Text style={styles.rowValue}>{item.label}</Text>
                        <Text style={styles.cardMuted}>{item.subtitle}</Text>
                      </View>
                    </Pressable>
                  );
                }}
              />
            </View>
            <Pressable
              onPress={cancelBackupSetup}
              accessibilityRole="button"
              accessibilityHint="Returns to the failed-transfer screen without changing your payout method"
              style={styles.linkButton}
            >
              <Text style={styles.linkButtonText}>Cancel, keep current method</Text>
            </Pressable>
          </View>
        ) : null}

        {stage === "resolved" && resolvedMethod ? (
          <View style={[styles.card, styles.resolvedCard]}>
            <Text style={styles.resolvedLabel}>Transfer resolved</Text>
            <Text style={styles.cardMuted}>
              {formatUsd(FAILED_AMOUNT_CENTS)} was sent to {resolvedMethod.label}.
            </Text>
          </View>
        ) : null}

        {stage === "supportRequested" ? (
          <View style={[styles.card, styles.supportCard]}>
            <Text style={styles.sectionLabel}>Support request sent</Text>
            <Text style={styles.cardMuted}>{SUPPORT_CONFIRMATION_LABEL}</Text>
          </View>
        ) : null}

        {showBackupLink ? (
          <Pressable
            onPress={goToBackupSetup}
            accessibilityRole="button"
            accessibilityHint="Shows your linked backup payout methods to choose from"
            style={styles.linkButton}
          >
            <Text style={styles.linkButtonText}>Use a different payout method instead</Text>
          </Pressable>
        ) : null}
      </ScrollView>

      {band ? (
        <View style={styles.band}>
          <Text style={styles.bandMessage}>{band.message}</Text>
          <Pressable
            onPress={band.onPress}
            disabled={band.disabled}
            accessibilityRole="button"
            accessibilityState={{ disabled: band.disabled, busy: stage === "retrying" }}
            accessibilityHint={band.hint}
            style={({ pressed }) => [
              styles.bandButton,
              band.disabled ? styles.bandButtonDisabled : null,
              pressed && !band.disabled ? styles.bandButtonPressed : null,
            ]}
          >
            <Text style={band.disabled ? styles.bandButtonTextDisabled : styles.bandButtonText}>
              {band.actionLabel}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  scrollContent: {
    padding: tokens.space(4),
    paddingBottom: tokens.space(8),
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  subtitle: {
    marginTop: tokens.space(1),
    fontSize: 13,
    color: tokens.color.faint,
  },
  liveRegion: {
    marginTop: tokens.space(2),
  },
  liveRegionText: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink2,
  },
  card: {
    marginTop: tokens.space(4),
    padding: tokens.space(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  reasonCard: {
    borderColor: tokens.color.dangerBorder,
  },
  cardLabel: {
    fontSize: 12,
    color: tokens.color.faint,
  },
  amount: {
    marginTop: tokens.space(1),
    fontSize: 28,
    fontWeight: "700",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  cardMuted: {
    marginTop: tokens.space(1),
    fontSize: 13,
    color: tokens.color.muted,
  },
  divider: {
    height: 1,
    backgroundColor: tokens.color.border,
    marginVertical: tokens.space(3),
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rowLabel: {
    fontSize: 13,
    color: tokens.color.muted,
  },
  rowValue: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.ink2,
  },
  reasonLabel: {
    marginTop: tokens.space(2),
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.danger,
  },
  logRow: {
    marginTop: tokens.space(3),
  },
  logMethod: {
    fontSize: 13,
    color: tokens.color.ink2,
  },
  logSuccess: {
    marginTop: 2,
    fontSize: 13,
    color: tokens.color.success,
  },
  logFailure: {
    marginTop: 2,
    fontSize: 13,
    color: tokens.color.danger,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  progressText: {
    marginTop: 0,
    marginLeft: tokens.space(3),
  },
  radioGroup: {
    marginTop: tokens.space(3),
  },
  methodRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 56,
    paddingVertical: tokens.space(3),
    paddingHorizontal: tokens.space(3),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    marginBottom: tokens.space(2),
  },
  methodRowSelected: {
    borderColor: tokens.color.accent,
  },
  methodRowPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  radioDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: tokens.color.border,
    marginRight: tokens.space(3),
  },
  radioDotSelected: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  methodText: {
    flex: 1,
  },
  resolvedCard: {
    borderColor: tokens.color.successBorder,
  },
  resolvedLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.success,
  },
  supportCard: {
    borderColor: tokens.color.warningBorder,
  },
  linkButton: {
    marginTop: tokens.space(4),
    alignSelf: "flex-start",
    minHeight: 44,
    justifyContent: "center",
    paddingVertical: tokens.space(4),
    paddingHorizontal: tokens.space(2),
  },
  linkButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.accent,
  },
  band: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(4),
  },
  bandMessage: {
    fontSize: 13,
    color: tokens.color.ink2,
    marginBottom: tokens.space(3),
  },
  bandButton: {
    minHeight: 48,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: tokens.space(3),
    paddingHorizontal: tokens.space(4),
  },
  bandButtonPressed: {
    backgroundColor: tokens.color.ink2,
  },
  bandButtonDisabled: {
    backgroundColor: tokens.color.bg,
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  bandButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  bandButtonTextDisabled: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.faint,
  },
});
