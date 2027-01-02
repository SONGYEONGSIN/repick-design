// native/src/evolve/r72/b/ShippingLabelRefundScreen.tsx
//
// Domain: "Request a Refund for an Unused Shipping Label" — a seller bought a
// carrier shipping label through the app, the sale fell through (or they
// printed the wrong size/service), and the label was never scanned into the
// carrier's network. This is NOT "Return Shipping Label" (buyer returning an
// item — see evolve/r38/c), NOT "Shipping Rate Cards" (a reference table —
// evolve/r33/c) and NOT "Shipping Protection Claim" (loss/damage insurance —
// evolve/r28/c). Here the item never shipped at all; the ask is "give me my
// label money back."
//
// Band mechanism: blocked-workflow state machine (GENERATION.md §3). Each
// unused label has its own scan-status check that must resolve before a
// refund can be requested. The bottom strip is driven by that per-label
// state, not by a generic wizard step counter:
//   awaitingCheck  -> tap reveals the (fixed, deterministic) carrier result
//   eligible       -> tap files the refund request (freezes -> requested)
//   scannedBlock   -> dead end: carrier already scanned it, explained in a
//                     sentence, tap moves on to the next label that still
//                     needs a decision
//   windowBlock    -> dead end: refund window closed, explained in a
//                     sentence, tap moves on
//   requested      -> terminal, frozen, tap moves on
//   (all settled)  -> wrap-up summary, no further tap target
//
// Deliberately NOT reused from elsewhere in this catalog: the `bandBlocked` /
// `bandReady` / `bandDone` key triad (ItemAuthenticationScreen,
// DisputeCenterScreen, ConditionAssessmentScreen), the `dockBlocked` /
// `dockReady` / `dockDone` triad (ShipmentPickupScreen), and the `rail*` /
// `footer*` / `gate*` / `tray*` prefixes used elsewhere for similar bottom
// strips. This screen's state names, style keys and copy are written fresh
// for the scan-status domain (see styles.statusStrip* below) — grepped
// `native/src/` first to confirm (see candidate concept note).

import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  SafeAreaView,
  StyleSheet,
} from "react-native";
import { tokens } from "../../../tokens";
import { UNUSED_LABELS, REQUEST_DATE_LABEL, UnusedLabel, formatUsd } from "./data";

const CHECK_HEADING = "Refund an Unused Label";

interface Interaction {
  checked: boolean;
  requestedOn: string | null;
}

type Stage =
  | { kind: "awaitingCheck" }
  | { kind: "eligible" }
  | { kind: "scannedBlock" }
  | { kind: "windowBlock"; daysOver: number }
  | { kind: "requested"; requestedOn: string };

function deriveStage(label: UnusedLabel, interaction: Interaction): Stage {
  if (interaction.requestedOn) {
    return { kind: "requested", requestedOn: interaction.requestedOn };
  }
  if (!interaction.checked) {
    return { kind: "awaitingCheck" };
  }
  if (label.scanStatus === "scanned") {
    return { kind: "scannedBlock" };
  }
  if (label.daysSincePurchase > label.refundWindowDays) {
    return { kind: "windowBlock", daysOver: label.daysSincePurchase - label.refundWindowDays };
  }
  return { kind: "eligible" };
}

function isSettled(stage: Stage): boolean {
  return stage.kind === "scannedBlock" || stage.kind === "windowBlock" || stage.kind === "requested";
}

function statusPillText(stage: Stage): string {
  switch (stage.kind) {
    case "awaitingCheck":
      return "Not checked yet";
    case "eligible":
      return "Eligible for refund";
    case "scannedBlock":
      return "Already scanned";
    case "windowBlock":
      return "Window closed";
    case "requested":
      return "Refund requested";
  }
}

export default function ShippingLabelRefundScreen() {
  const [interactions, setInteractions] = useState<Record<string, Interaction>>(() => {
    const initial: Record<string, Interaction> = {};
    for (const label of UNUSED_LABELS) {
      initial[label.id] = { checked: false, requestedOn: null };
    }
    return initial;
  });
  const [selectedId, setSelectedId] = useState<string>(UNUSED_LABELS[0].id);

  const stageFor = (label: UnusedLabel): Stage => deriveStage(label, interactions[label.id]);

  const allSettled = useMemo(
    () => UNUSED_LABELS.every((label) => isSettled(stageFor(label))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [interactions]
  );

  const requestedCount = useMemo(
    () => UNUSED_LABELS.filter((label) => stageFor(label).kind === "requested").length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [interactions]
  );
  const blockedCount = UNUSED_LABELS.length - requestedCount;

  const selectedLabel = UNUSED_LABELS.find((label) => label.id === selectedId) ?? UNUSED_LABELS[0];
  const selectedStage = stageFor(selectedLabel);

  function findNextUnresolvedId(fromId: string): string | null {
    const startIndex = UNUSED_LABELS.findIndex((label) => label.id === fromId);
    for (let step = 1; step <= UNUSED_LABELS.length; step += 1) {
      const candidate = UNUSED_LABELS[(startIndex + step) % UNUSED_LABELS.length];
      if (!isSettled(stageFor(candidate))) return candidate.id;
    }
    return null;
  }

  function handleCheckScanStatus() {
    setInteractions((prev) => ({
      ...prev,
      [selectedLabel.id]: { ...prev[selectedLabel.id], checked: true },
    }));
  }

  function handleRequestRefund() {
    setInteractions((prev) => ({
      ...prev,
      [selectedLabel.id]: { ...prev[selectedLabel.id], requestedOn: REQUEST_DATE_LABEL },
    }));
  }

  function handleAdvanceToNext() {
    const nextId = findNextUnresolvedId(selectedLabel.id);
    if (nextId) setSelectedId(nextId);
  }

  function renderStrip() {
    if (allSettled) {
      return (
        <View style={styles.statusStripInner}>
          <Text style={styles.statusStripHeadline} accessibilityRole="alert">
            All unused labels reviewed
          </Text>
          <Text style={styles.statusStripDetail}>
            {requestedCount} refund{requestedCount === 1 ? "" : "s"} requested ·{" "}
            {blockedCount} not eligible for a refund.
          </Text>
        </View>
      );
    }

    switch (selectedStage.kind) {
      case "awaitingCheck":
        return (
          <View style={styles.statusStripInner}>
            <Text style={styles.statusStripHeadline} accessibilityRole="alert">
              Checking carrier scan status
            </Text>
            <Text style={styles.statusStripDetail}>
              {selectedLabel.carrier} hasn't confirmed whether this label was scanned yet —
              tap to check before requesting a refund.
            </Text>
            <Pressable
              onPress={handleCheckScanStatus}
              accessibilityRole="button"
              accessibilityLabel="Check scan status"
              accessibilityHint={`Reveals whether ${selectedLabel.carrier} has scanned this label into their network yet.`}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              style={({ pressed }) => [
                styles.statusStripButton,
                styles.statusStripButtonNeutral,
                pressed && styles.statusStripButtonPressed,
              ]}
            >
              <Text style={styles.statusStripButtonTextNeutral}>Check scan status</Text>
            </Pressable>
          </View>
        );
      case "eligible":
        return (
          <View style={styles.statusStripInner}>
            <Text style={styles.statusStripHeadline} accessibilityRole="alert">
              Not yet scanned — refund requestable
            </Text>
            <Text style={styles.statusStripDetail}>
              {selectedLabel.carrier} shows no scan on this label. Request a refund of{" "}
              {formatUsd(selectedLabel.costCents)} before the {selectedLabel.refundWindowDays}-day
              window closes.
            </Text>
            <Pressable
              onPress={handleRequestRefund}
              accessibilityRole="button"
              accessibilityLabel={`Request refund of ${formatUsd(selectedLabel.costCents)}`}
              accessibilityHint="Submits a refund request for this unused label to the carrier."
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              style={({ pressed }) => [
                styles.statusStripButton,
                styles.statusStripButtonAccent,
                pressed && styles.statusStripButtonPressed,
              ]}
            >
              <Text style={styles.statusStripButtonTextAccent}>
                Request refund · {formatUsd(selectedLabel.costCents)}
              </Text>
            </Pressable>
          </View>
        );
      case "scannedBlock":
        return (
          <View style={styles.statusStripInner}>
            <Text style={styles.statusStripHeadline} accessibilityRole="alert">
              Already scanned — not eligible
            </Text>
            <Text style={styles.statusStripDetail}>
              {selectedLabel.carrier} scanned this label on {selectedLabel.scannedOnLabel}, so
              it's already moving through their network and can no longer be refunded.
            </Text>
            <Pressable
              onPress={handleAdvanceToNext}
              accessibilityRole="button"
              accessibilityLabel="Go to next label"
              accessibilityHint="Moves to the next unused label that still needs a refund decision."
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              style={({ pressed }) => [
                styles.statusStripButton,
                styles.statusStripButtonNeutral,
                pressed && styles.statusStripButtonPressed,
              ]}
            >
              <Text style={styles.statusStripButtonTextNeutral}>Go to next label →</Text>
            </Pressable>
          </View>
        );
      case "windowBlock":
        return (
          <View style={styles.statusStripInner}>
            <Text style={styles.statusStripHeadline} accessibilityRole="alert">
              Refund window closed
            </Text>
            <Text style={styles.statusStripDetail}>
              This {selectedLabel.carrier} label's {selectedLabel.refundWindowDays}-day refund
              window closed {selectedStage.daysOver} day{selectedStage.daysOver === 1 ? "" : "s"}{" "}
              ago, so it can no longer be refunded.
            </Text>
            <Pressable
              onPress={handleAdvanceToNext}
              accessibilityRole="button"
              accessibilityLabel="Go to next label"
              accessibilityHint="Moves to the next unused label that still needs a refund decision."
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              style={({ pressed }) => [
                styles.statusStripButton,
                styles.statusStripButtonNeutral,
                pressed && styles.statusStripButtonPressed,
              ]}
            >
              <Text style={styles.statusStripButtonTextNeutral}>Go to next label →</Text>
            </Pressable>
          </View>
        );
      case "requested":
        return (
          <View style={styles.statusStripInner}>
            <Text style={styles.statusStripHeadline} accessibilityRole="alert">
              Refund requested
            </Text>
            <Text style={styles.statusStripDetail}>
              {formatUsd(selectedLabel.costCents)} requested on {selectedStage.requestedOn}.{" "}
              {selectedLabel.carrier} confirms refunds within 5–10 business days.
            </Text>
            <Pressable
              onPress={handleAdvanceToNext}
              accessibilityRole="button"
              accessibilityLabel="Go to next label"
              accessibilityHint="Moves to the next unused label that still needs a refund decision."
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              style={({ pressed }) => [
                styles.statusStripButton,
                styles.statusStripButtonDone,
                pressed && styles.statusStripButtonPressed,
              ]}
            >
              <Text style={styles.statusStripButtonTextDone}>Go to next label →</Text>
            </Pressable>
          </View>
        );
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        <View style={styles.header}>
          <Text style={styles.heading} accessibilityRole="header">
            {CHECK_HEADING}
          </Text>
          <Text style={styles.subheading}>
            Get your money back for a label you bought but the carrier never scanned.
          </Text>
        </View>

        <FlatList
          data={UNUSED_LABELS}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const stage = stageFor(item);
            const isSelected = item.id === selectedId;
            const pillStyle =
              stage.kind === "eligible"
                ? styles.pillEligible
                : stage.kind === "requested"
                ? styles.pillRequested
                : stage.kind === "scannedBlock"
                ? styles.pillScanned
                : stage.kind === "windowBlock"
                ? styles.pillExpired
                : styles.pillNeutral;
            const pillTextStyle =
              stage.kind === "eligible"
                ? styles.pillTextEligible
                : stage.kind === "requested"
                ? styles.pillTextRequested
                : stage.kind === "scannedBlock"
                ? styles.pillTextScanned
                : stage.kind === "windowBlock"
                ? styles.pillTextExpired
                : styles.pillTextNeutral;

            return (
              <Pressable
                onPress={() => setSelectedId(item.id)}
                accessibilityRole="button"
                accessibilityLabel={`${item.itemTitle}, order ${item.orderId}, ${statusPillText(stage)}`}
                accessibilityHint="Shows this label's refund status in the panel below."
                style={({ pressed }) => [
                  styles.row,
                  isSelected && styles.rowSelected,
                  pressed && styles.rowPressed,
                ]}
              >
                <View style={styles.rowTextBlock}>
                  <Text style={styles.rowTitle} numberOfLines={2}>
                    {item.itemTitle}
                  </Text>
                  <Text style={styles.rowMeta}>
                    Order {item.orderId} · {item.carrier} {item.service}
                  </Text>
                  <Text style={styles.rowMeta}>
                    Purchased {item.purchasedOnLabel} · {formatUsd(item.costCents)}
                  </Text>
                </View>
                <View style={[styles.pill, pillStyle]}>
                  <Text style={pillTextStyle}>{statusPillText(stage)}</Text>
                </View>
              </Pressable>
            );
          }}
          ListFooterComponent={<View style={styles.listFooterSpace} />}
        />

        <View style={styles.statusStrip} accessibilityLiveRegion="polite">
          {renderStrip()}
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
  header: {
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(2),
  },
  heading: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  subheading: {
    marginTop: tokens.space(1),
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.muted,
  },
  listContent: {
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(1),
  },
  listFooterSpace: {
    height: tokens.space(6),
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.space(3),
    minHeight: 72,
    paddingVertical: tokens.space(3),
    paddingHorizontal: tokens.space(3),
    marginBottom: tokens.space(2),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  rowSelected: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accentBg,
  },
  rowPressed: {
    opacity: 0.85,
  },
  rowTextBlock: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  rowMeta: {
    fontSize: 12,
    color: tokens.color.muted,
  },
  pill: {
    paddingVertical: tokens.space(1),
    paddingHorizontal: tokens.space(2),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
  },
  pillNeutral: {
    backgroundColor: tokens.color.bg,
    borderColor: tokens.color.border,
  },
  pillTextNeutral: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.faint,
  },
  pillEligible: {
    backgroundColor: tokens.color.successBg,
    borderColor: tokens.color.successBorder,
  },
  pillTextEligible: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.success,
  },
  pillScanned: {
    backgroundColor: tokens.color.dangerBg,
    borderColor: tokens.color.dangerBorder,
  },
  pillTextScanned: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.danger,
  },
  pillExpired: {
    backgroundColor: tokens.color.warningBg,
    borderColor: tokens.color.warningBorder,
  },
  pillTextExpired: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.warning,
  },
  pillRequested: {
    backgroundColor: tokens.color.accentBg,
    borderColor: tokens.color.accent,
  },
  pillTextRequested: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.accent,
  },
  statusStrip: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(4),
  },
  statusStripInner: {
    gap: tokens.space(2),
  },
  statusStripHeadline: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  statusStripDetail: {
    fontSize: 12,
    lineHeight: 17,
    color: tokens.color.muted,
  },
  statusStripButton: {
    minHeight: 48,
    borderRadius: tokens.radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(4),
  },
  statusStripButtonPressed: {
    opacity: 0.85,
  },
  statusStripButtonNeutral: {
    backgroundColor: tokens.color.ink,
  },
  statusStripButtonTextNeutral: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onInk,
  },
  statusStripButtonAccent: {
    backgroundColor: tokens.color.accent,
  },
  statusStripButtonTextAccent: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  statusStripButtonDone: {
    backgroundColor: tokens.color.bg,
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  statusStripButtonTextDone: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink2,
  },
});
