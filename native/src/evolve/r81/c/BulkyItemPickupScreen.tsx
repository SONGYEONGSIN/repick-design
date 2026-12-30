// native/src/evolve/r81/c/BulkyItemPickupScreen.tsx
//
// Concept: "Schedule a White-Glove Pickup for a Bulky/Large Item" — before a
// seller can book repick's logistics partner for a large/heavy item that
// doesn't fit standard parcel shipping, this screen runs an eligibility gate
// (item size category + approximate weight, via fixed preset buttons) that
// decides whether the item qualifies for white-glove handling at all. A
// non-bulky item is not silently blocked — it gets a stated reason to use
// standard shipping instead. Items that clear the gate may also need a
// 2-person crew; that's surfaced as a non-blocking informational note, not a
// second gate. Once eligible, the seller picks a 2-3 hour pickup window
// (each with a crew-capacity indicator) and may add special instructions,
// then schedules the pickup, which produces a confirmed summary and is
// added to "Your scheduled pickups" below.
//
// Band-form choice: this screen deliberately has NO fixed bottom band and
// NO blocked/ready/done state machine (that shape belongs to a different
// candidate this round — see native/GENERATION.md §3 on band choice). The
// eligibility gate and window picker are plain, always-visible sections in
// one scrollable form; the only gating is an ordinary disabled submit
// button with its block reason printed beside it as normal
// (non-live-region) text. GENERATION.md explicitly allows "no band" when
// there is no single blocked workflow that needs persistent bottom chrome.
//
// The only live region on this screen belongs to the existing-pickups list:
// cancelling one of "Your scheduled pickups" never opens a native Alert —
// that row converts in place into a Cancel / Confirm pair, and only ONE row
// may hold that live state at a time (see requestCancelPickup below), so
// this screen never has two live regions active together. The main form's
// eligibility/block-reason text is intentionally plain, non-live text.
//
// Distinct from native/src/pickup/ShipmentPickupScreen.tsx (standard parcel
// pickup, gated on billable weight purely to calculate carrier rates — no
// disqualification path) and from evolve/r68/b/ConsolidatedShipmentRequestScreen.tsx
// (merges several already-booked shipments into one, no eligibility check
// at all). This screen's own mechanic is the eligibility DISQUALIFICATION
// check for items that do not fit standard shipping, plus crew-size
// derivation from that same gate — style keys, state names and copy below
// are original to that mechanic rather than borrowed from either screen.

import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  SafeAreaView,
  TextInput,
  StyleSheet,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  CANCEL_ACK_MS,
  INITIAL_SCHEDULED_PICKUPS,
  PICKUP_WINDOWS,
  SIZE_PRESETS,
  WEIGHT_PRESETS,
  type PickupWindow,
  type ScheduledPickup,
  type SizePreset,
  type WeightPreset,
} from "./data";

const HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

type EligibilityStatus = "incomplete" | "ineligible" | "eligible";

function evaluateEligibility(
  size: SizePreset | null,
  weight: WeightPreset | null,
): { status: EligibilityStatus; crewRequired: boolean } {
  if (!size || !weight) {
    return { status: "incomplete", crewRequired: false };
  }
  if (!size.bulky) {
    return { status: "ineligible", crewRequired: false };
  }
  return { status: "eligible", crewRequired: size.forcesCrew || weight.forcesCrew };
}

function crewCapacityLabel(slot: PickupWindow): string {
  if (slot.crewSlotsLeft <= 0) return "Fully booked";
  if (slot.crewSlotsLeft === 1) return "1 crew slot left";
  return `${slot.crewSlotsLeft} crew slots left`;
}

type CancelPhase = "idle" | "confirming" | "cancelled";

type ConfirmedPickup = {
  windowId: string;
  itemLabel: string;
  dateLabel: string;
  timeLabel: string;
  crewSize: 1 | 2;
};

export function BulkyItemPickupScreen() {
  const [selectedSizeId, setSelectedSizeId] = useState<string | null>(null);
  const [selectedWeightId, setSelectedWeightId] = useState<string | null>(null);
  const [selectedWindowId, setSelectedWindowId] = useState<string | null>(null);
  const [accessNotes, setAccessNotes] = useState("");
  const [confirmedPickup, setConfirmedPickup] = useState<ConfirmedPickup | null>(null);

  const [scheduledPickups, setScheduledPickups] = useState<ScheduledPickup[]>(
    INITIAL_SCHEDULED_PICKUPS,
  );
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [cancelPhase, setCancelPhase] = useState<CancelPhase>("idle");
  const cancelAckTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextScheduledNum = useRef(INITIAL_SCHEDULED_PICKUPS.length + 1);

  const clearCancelAckTimer = () => {
    if (cancelAckTimer.current !== null) {
      clearTimeout(cancelAckTimer.current);
      cancelAckTimer.current = null;
    }
  };
  useEffect(() => clearCancelAckTimer, []);

  const selectedSize = SIZE_PRESETS.find((s) => s.id === selectedSizeId) ?? null;
  const selectedWeight = WEIGHT_PRESETS.find((w) => w.id === selectedWeightId) ?? null;
  const eligibility = evaluateEligibility(selectedSize, selectedWeight);
  const selectedWindow = PICKUP_WINDOWS.find((w) => w.id === selectedWindowId) ?? null;

  const blockReason: string | null = (() => {
    if (eligibility.status === "incomplete") {
      return "Confirm the item's size and weight above to check eligibility for white-glove pickup.";
    }
    if (eligibility.status === "ineligible") {
      return "This item doesn't qualify for white-glove pickup — use standard shipping instead.";
    }
    if (!selectedWindowId) {
      return "Select a pickup window to continue.";
    }
    if (confirmedPickup && confirmedPickup.windowId === selectedWindowId) {
      return "This window is already scheduled below — choose a different window to schedule another pickup.";
    }
    return null;
  })();
  const canSubmit = blockReason === null;

  const onSelectSize = (id: string) => {
    setSelectedSizeId(id);
    setConfirmedPickup(null);
  };
  const onSelectWeight = (id: string) => {
    setSelectedWeightId(id);
    setConfirmedPickup(null);
  };
  const onSelectWindow = (slot: PickupWindow) => {
    if (eligibility.status !== "eligible" || slot.crewSlotsLeft <= 0) return;
    setSelectedWindowId(slot.id);
  };

  const onSubmitSchedule = () => {
    if (!canSubmit || !selectedWindow || !selectedSize) return;
    const crewSize: 1 | 2 = eligibility.crewRequired ? 2 : 1;
    const newPickup: ScheduledPickup = {
      id: `sched-${nextScheduledNum.current++}`,
      itemLabel: selectedSize.label,
      dateLabel: selectedWindow.dateLabel,
      timeLabel: selectedWindow.timeLabel,
      crewSize,
    };
    setScheduledPickups((prev) => [newPickup, ...prev]);
    setConfirmedPickup({
      windowId: selectedWindow.id,
      itemLabel: selectedSize.label,
      dateLabel: selectedWindow.dateLabel,
      timeLabel: selectedWindow.timeLabel,
      crewSize,
    });
  };

  const rowCancelPhase = (id: string): CancelPhase =>
    cancelTargetId === id ? cancelPhase : "idle";

  // Only one row may be mid-cancel (confirming OR showing the "cancelled"
  // acknowledgement) at a time, so exactly one accessibilityLiveRegion is
  // ever live on this screen. If a second row's "Cancel pickup" is tapped
  // while the first row is still finishing its acknowledgement, that first
  // removal is finalized immediately and the new row takes the single slot.
  const requestCancelPickup = (id: string) => {
    if (cancelTargetId !== null && cancelTargetId !== id && cancelPhase === "cancelled") {
      clearCancelAckTimer();
      const finishedId = cancelTargetId;
      setScheduledPickups((prev) => prev.filter((p) => p.id !== finishedId));
    }
    setCancelTargetId(id);
    setCancelPhase("confirming");
  };

  const withdrawCancelRequest = () => {
    setCancelTargetId(null);
    setCancelPhase("idle");
  };

  const confirmCancelPickup = (id: string) => {
    setCancelPhase("cancelled");
    clearCancelAckTimer();
    cancelAckTimer.current = setTimeout(() => {
      setScheduledPickups((prev) => prev.filter((p) => p.id !== id));
      setCancelTargetId(null);
      setCancelPhase("idle");
      cancelAckTimer.current = null;
    }, CANCEL_ACK_MS);
  };

  const renderScheduledPickupRow = ({ item }: { item: ScheduledPickup }) => {
    const phase = rowCancelPhase(item.id);
    const crewLabel = item.crewSize === 2 ? "2-person crew" : "Single driver";

    return (
      <View style={styles.scheduledRow}>
        <View style={styles.scheduledInfo}>
          <Text style={styles.scheduledItemLabel}>{item.itemLabel}</Text>
          <Text style={styles.scheduledWindowLabel}>
            {item.dateLabel} - {item.timeLabel}
          </Text>
          <Text style={styles.scheduledCrewLabel}>{crewLabel}</Text>
        </View>

        {phase === "idle" && (
          <Pressable
            onPress={() => requestCancelPickup(item.id)}
            hitSlop={HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel={`Cancel pickup for ${item.itemLabel}`}
            accessibilityHint="Shows a cancel confirmation for this pickup without leaving the screen."
            style={({ pressed }) => [
              styles.cancelTriggerButton,
              pressed && styles.cancelTriggerButtonPressed,
            ]}
          >
            <Text style={styles.cancelTriggerLabel}>Cancel pickup</Text>
          </Pressable>
        )}

        {phase === "confirming" && (
          <View style={styles.cancelConfirmBlock} accessibilityLiveRegion="polite">
            <Text accessibilityRole="alert" style={styles.cancelConfirmText}>
              {`Cancel the pickup for ${item.itemLabel}? This crew slot will be released.`}
            </Text>
            <View style={styles.cancelConfirmActions}>
              <Pressable
                onPress={withdrawCancelRequest}
                hitSlop={HIT_SLOP}
                accessibilityRole="button"
                accessibilityLabel="Keep this pickup scheduled"
                style={({ pressed }) => [
                  styles.cancelKeepButton,
                  pressed && styles.cancelKeepButtonPressed,
                ]}
              >
                <Text style={styles.cancelKeepLabel}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => confirmCancelPickup(item.id)}
                hitSlop={HIT_SLOP}
                accessibilityRole="button"
                accessibilityLabel={`Confirm cancelling pickup for ${item.itemLabel}`}
                accessibilityHint="Removes this pickup from your scheduled list."
                style={({ pressed }) => [
                  styles.cancelConfirmButton,
                  pressed && styles.cancelConfirmButtonPressed,
                ]}
              >
                <Text style={styles.cancelConfirmLabel}>Confirm</Text>
              </Pressable>
            </View>
          </View>
        )}

        {phase === "cancelled" && (
          <View style={styles.cancelledAckBlock} accessibilityLiveRegion="polite">
            <Text accessibilityRole="alert" style={styles.cancelledAckText}>
              {`Pickup for ${item.itemLabel} cancelled.`}
            </Text>
          </View>
        )}
      </View>
    );
  };

  const header = (
    <View style={styles.formArea}>
      <Text style={styles.kicker}>BULKY-ITEM PICKUP</Text>
      <Text style={styles.title} accessibilityRole="header">
        Schedule a White-Glove Pickup
      </Text>
      <Text style={styles.lede}>
        For furniture, large appliances, or exercise equipment that doesn&apos;t fit standard
        parcel shipping. A repick logistics crew comes to you.
      </Text>

      <View style={styles.gateCard}>
        <Text style={styles.sectionLabel} accessibilityRole="header">
          Step 1 - Item size & weight
        </Text>

        <Text style={styles.fieldLabel}>Item size</Text>
        <View style={styles.presetRow} accessibilityRole="radiogroup" accessibilityLabel="Item size">
          {SIZE_PRESETS.map((preset) => {
            const selected = selectedSizeId === preset.id;
            return (
              <Pressable
                key={preset.id}
                onPress={() => onSelectSize(preset.id)}
                hitSlop={HIT_SLOP}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`${preset.label}, ${preset.detail}`}
                style={({ pressed }) => [
                  styles.presetButton,
                  selected && styles.presetButtonOn,
                  pressed && styles.pressedState,
                ]}
              >
                <Text style={[styles.presetButtonLabel, selected && styles.presetButtonLabelOn]}>
                  {preset.label}
                </Text>
                <Text style={styles.presetButtonDetail}>{preset.detail}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.fieldLabel}>Approximate weight</Text>
        <View
          style={styles.presetRow}
          accessibilityRole="radiogroup"
          accessibilityLabel="Approximate weight"
        >
          {WEIGHT_PRESETS.map((preset) => {
            const selected = selectedWeightId === preset.id;
            return (
              <Pressable
                key={preset.id}
                onPress={() => onSelectWeight(preset.id)}
                hitSlop={HIT_SLOP}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={preset.label}
                style={({ pressed }) => [
                  styles.presetButton,
                  selected && styles.presetButtonOn,
                  pressed && styles.pressedState,
                ]}
              >
                <Text style={[styles.presetButtonLabel, selected && styles.presetButtonLabelOn]}>
                  {preset.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {eligibility.status === "incomplete" && (
          <Text style={styles.gateHintText}>
            Choose one size category and one weight range to check eligibility.
          </Text>
        )}

        {eligibility.status === "ineligible" && (
          <View style={styles.ineligibleCard}>
            <Text style={styles.ineligibleTitle}>Not eligible for white-glove pickup</Text>
            <Text style={styles.ineligibleBody}>
              This item doesn&apos;t qualify for white-glove pickup — use standard shipping
              instead.
            </Text>
          </View>
        )}

        {eligibility.status === "eligible" && (
          <View style={styles.eligibleCard}>
            <Text style={styles.eligibleTitle}>Eligible for white-glove pickup</Text>
            <Text style={styles.eligibleBody}>
              A repick logistics crew can pick this item up. Choose a window below.
            </Text>
          </View>
        )}

        {eligibility.status === "eligible" && eligibility.crewRequired && (
          <View style={styles.crewNoteCard}>
            <Text style={styles.crewNoteText}>
              Based on its size and weight, this item needs a 2-person crew for pickup.
            </Text>
          </View>
        )}
      </View>

      <View style={styles.gateCard}>
        <Text style={styles.sectionLabel} accessibilityRole="header">
          Step 2 - Pickup window
        </Text>

        {eligibility.status !== "eligible" ? (
          <Text style={styles.windowLockedHint}>
            Confirm size and weight above to see available pickup windows.
          </Text>
        ) : (
          <View
            style={styles.windowList}
            accessibilityRole="radiogroup"
            accessibilityLabel="Pickup window"
          >
            {PICKUP_WINDOWS.map((slot) => {
              const selected = selectedWindowId === slot.id;
              const full = slot.crewSlotsLeft <= 0;
              return (
                <Pressable
                  key={slot.id}
                  onPress={() => onSelectWindow(slot)}
                  disabled={full}
                  hitSlop={HIT_SLOP}
                  accessibilityRole="radio"
                  accessibilityState={{ selected, disabled: full }}
                  accessibilityLabel={`${slot.dateLabel}, ${slot.timeLabel}, ${crewCapacityLabel(slot)}`}
                  style={({ pressed }) => [
                    styles.windowRow,
                    selected && styles.windowRowOn,
                    full && styles.windowRowFull,
                    pressed && !full && styles.pressedState,
                  ]}
                >
                  <View style={styles.windowRowBody}>
                    <Text style={[styles.windowDateLabel, full && styles.windowLabelFull]}>
                      {slot.dateLabel}
                    </Text>
                    <Text style={[styles.windowTimeLabel, full && styles.windowLabelFull]}>
                      {slot.timeLabel}
                    </Text>
                  </View>
                  <Text style={[styles.windowCapacityLabel, full && styles.windowCapacityLabelFull]}>
                    {crewCapacityLabel(slot)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        <Text style={styles.fieldLabel}>Special instructions</Text>
        <TextInput
          value={accessNotes}
          onChangeText={setAccessNotes}
          placeholder="Building access notes for the crew (gate code, stairs, elevator, parking)..."
          placeholderTextColor={tokens.color.faint}
          multiline
          numberOfLines={4}
          style={styles.instructionsInput}
          accessibilityLabel="Special instructions for the pickup crew"
        />
      </View>

      <Pressable
        onPress={onSubmitSchedule}
        disabled={!canSubmit}
        hitSlop={HIT_SLOP}
        accessibilityRole="button"
        accessibilityLabel="Schedule Pickup"
        accessibilityState={{ disabled: !canSubmit }}
        accessibilityHint={
          canSubmit
            ? "Confirms the pickup window and adds it to your scheduled pickups below."
            : undefined
        }
        style={({ pressed }) => [
          styles.submitButton,
          !canSubmit && styles.submitButtonDisabled,
          pressed && canSubmit && styles.pressedState,
        ]}
      >
        <Text style={[styles.submitButtonLabel, !canSubmit && styles.submitButtonLabelDisabled]}>
          Schedule Pickup
        </Text>
      </Pressable>
      {blockReason && <Text style={styles.submitReasonText}>{blockReason}</Text>}

      {confirmedPickup && (
        <View style={styles.confirmedCard}>
          <Text style={styles.confirmedTitle}>Pickup scheduled</Text>
          <Text style={styles.confirmedLine}>
            Window: {confirmedPickup.dateLabel} - {confirmedPickup.timeLabel}
          </Text>
          <Text style={styles.confirmedLine}>Item category: {confirmedPickup.itemLabel}</Text>
          <Text style={styles.confirmedLine}>
            Crew size needed:{" "}
            {confirmedPickup.crewSize === 2 ? "2 (2-person crew)" : "1 (single driver)"}
          </Text>
          <Text style={styles.confirmedHint}>Added to Your scheduled pickups below.</Text>
        </View>
      )}

      <Text style={styles.sectionLabel} accessibilityRole="header">
        Your scheduled pickups
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data={scheduledPickups}
        keyExtractor={(item) => item.id}
        renderItem={renderScheduledPickupRow}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No bulky-item pickups scheduled yet.</Text>
          </View>
        }
        ItemSeparatorComponent={() => <View style={styles.rowSeparator} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

export default BulkyItemPickupScreen;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.bg },
  listContent: {
    paddingHorizontal: tokens.space(5),
    paddingBottom: tokens.space(8),
  },

  formArea: {
    paddingTop: tokens.space(4),
    gap: tokens.space(4),
  },
  kicker: {
    fontSize: 11,
    letterSpacing: 1.6,
    fontWeight: "700",
    color: tokens.color.faint,
  },
  title: {
    marginTop: tokens.space(1),
    fontSize: 26,
    fontWeight: "700",
    letterSpacing: -0.4,
    color: tokens.color.ink,
  },
  lede: {
    fontSize: 14,
    lineHeight: 21,
    color: tokens.color.muted,
  },

  gateCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    gap: tokens.space(3),
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.ink2,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.muted,
  },

  presetRow: { flexDirection: "row", flexWrap: "wrap", gap: tokens.space(2) },
  presetButton: {
    minHeight: 44,
    minWidth: 100,
    flexGrow: 1,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.sm,
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(2),
    justifyContent: "center",
    gap: 2,
  },
  presetButtonOn: {
    borderColor: tokens.color.accent,
    borderWidth: 1.5,
    backgroundColor: tokens.color.accentBg,
  },
  presetButtonLabel: { fontSize: 13, fontWeight: "700", color: tokens.color.ink },
  presetButtonLabelOn: { color: tokens.color.accent },
  presetButtonDetail: { fontSize: 11, color: tokens.color.muted },
  pressedState: { opacity: 0.8 },

  gateHintText: { fontSize: 12, lineHeight: 17, color: tokens.color.faint, fontStyle: "italic" },

  ineligibleCard: {
    borderWidth: 1,
    borderColor: tokens.color.warningBorder,
    backgroundColor: tokens.color.warningBg,
    borderRadius: tokens.radius.sm,
    padding: tokens.space(3),
    gap: 2,
  },
  ineligibleTitle: { fontSize: 13, fontWeight: "700", color: tokens.color.warning },
  ineligibleBody: { fontSize: 13, lineHeight: 19, color: tokens.color.warning },

  eligibleCard: {
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
    backgroundColor: tokens.color.successBg,
    borderRadius: tokens.radius.sm,
    padding: tokens.space(3),
    gap: 2,
  },
  eligibleTitle: { fontSize: 13, fontWeight: "700", color: tokens.color.success },
  eligibleBody: { fontSize: 13, lineHeight: 19, color: tokens.color.success },

  crewNoteCard: {
    borderWidth: 1,
    borderColor: tokens.color.warningBorder,
    backgroundColor: tokens.color.warningBg,
    borderRadius: tokens.radius.sm,
    padding: tokens.space(3),
  },
  crewNoteText: { fontSize: 12, lineHeight: 18, color: tokens.color.warning },

  windowLockedHint: {
    fontSize: 12,
    lineHeight: 17,
    color: tokens.color.faint,
    fontStyle: "italic",
  },
  windowList: { gap: tokens.space(2) },
  windowRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 52,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.sm,
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(2),
  },
  windowRowOn: { borderColor: tokens.color.accent, borderWidth: 1.5, backgroundColor: tokens.color.accentBg },
  windowRowFull: { opacity: 0.45 },
  windowRowBody: { flex: 1, gap: 1 },
  windowDateLabel: { fontSize: 13, fontWeight: "700", color: tokens.color.ink },
  windowTimeLabel: { fontSize: 12, color: tokens.color.muted, fontVariant: ["tabular-nums"] },
  windowLabelFull: { color: tokens.color.faint },
  windowCapacityLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: tokens.color.muted,
    fontVariant: ["tabular-nums"],
  },
  windowCapacityLabelFull: { color: tokens.color.faint },

  instructionsInput: {
    minHeight: 88,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.sm,
    padding: tokens.space(3),
    fontSize: 13,
    color: tokens.color.ink,
    textAlignVertical: "top",
  },

  submitButton: {
    minHeight: 48,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  submitButtonDisabled: {
    backgroundColor: tokens.color.bg,
    borderWidth: 1.5,
    borderColor: tokens.color.border,
  },
  submitButtonLabel: { fontSize: 15, fontWeight: "700", color: tokens.color.onAccent },
  submitButtonLabelDisabled: { color: tokens.color.faint },
  submitReasonText: {
    fontSize: 12,
    lineHeight: 17,
    color: tokens.color.muted,
    marginTop: -tokens.space(2),
  },

  confirmedCard: {
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
    backgroundColor: tokens.color.successBg,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    gap: 2,
  },
  confirmedTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.success,
    marginBottom: 2,
  },
  confirmedLine: { fontSize: 13, lineHeight: 19, color: tokens.color.ink2 },
  confirmedHint: { fontSize: 12, color: tokens.color.muted, marginTop: 2 },

  scheduledRow: {
    paddingVertical: tokens.space(4),
    gap: tokens.space(3),
  },
  scheduledInfo: { gap: 2 },
  scheduledItemLabel: { fontSize: 15, fontWeight: "700", color: tokens.color.ink },
  scheduledWindowLabel: { fontSize: 13, color: tokens.color.muted, fontVariant: ["tabular-nums"] },
  scheduledCrewLabel: { fontSize: 12, color: tokens.color.faint },

  cancelTriggerButton: {
    alignSelf: "flex-start",
    minHeight: 44,
    paddingHorizontal: tokens.space(4),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  cancelTriggerButtonPressed: { backgroundColor: tokens.color.border },
  cancelTriggerLabel: { fontSize: 13, fontWeight: "700", color: tokens.color.muted },

  cancelConfirmBlock: { gap: tokens.space(3) },
  cancelConfirmText: { fontSize: 13, lineHeight: 19, color: tokens.color.ink },
  cancelConfirmActions: { flexDirection: "row", gap: tokens.space(3) },
  cancelKeepButton: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: tokens.space(4),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  cancelKeepButtonPressed: { backgroundColor: tokens.color.border },
  cancelKeepLabel: { fontSize: 13, fontWeight: "600", color: tokens.color.muted },
  cancelConfirmButton: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: tokens.space(4),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.danger,
  },
  cancelConfirmButtonPressed: { opacity: 0.85 },
  cancelConfirmLabel: { fontSize: 13, fontWeight: "700", color: tokens.color.onAccent },

  cancelledAckBlock: { minHeight: 44, justifyContent: "center" },
  cancelledAckText: { fontSize: 13, fontWeight: "600", color: tokens.color.danger },

  emptyState: { paddingVertical: tokens.space(5) },
  emptyStateText: { fontSize: 13, color: tokens.color.muted },
  rowSeparator: { height: 1, backgroundColor: tokens.color.border },
});
