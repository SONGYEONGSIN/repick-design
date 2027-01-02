// native/src/evolve/r81/a/VideoAuthenticationCallScreen.tsx
//
// "Schedule a Live Video Authentication Call" — a buyer or seller books a
// short live video call with a repick authenticator as a real-time
// alternative/supplement to mail-in authentication.
//
// Mechanic: pick an open time slot -> the screen enters a booked state
// showing the confirmed call time and a join-ready note -> once the
// simulated clock says the call window has opened, the same panel swaps the
// note for a "Join call" primary action. Cancelling a booked call does not
// open a native Alert — the confirming panel itself turns into a
// Keep/End-booking two-button row in place, inside the one live region this
// screen uses.
//
// The gating condition (which of the three states we're in) is recomputed
// fresh from `selectedSlotId` + the fixed slot data on every render — it is
// never stored as its own piece of state that could go stale.

import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  SafeAreaView,
  StyleSheet,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  AUTHENTICATOR_NAME,
  AUTHENTICATOR_ROLE,
  CALL_SLOTS,
  type CallSlot,
  ITEM_NAME,
  ITEM_SUBLABEL,
  JOIN_WINDOW_MINUTES,
  findSlotById,
  slotCapacityLabel,
  slotTimingLabel,
  slotWhenLabel,
} from "./data";

// Where the call stands, derived fresh each time it's asked for — never
// cached in state of its own.
type CallPhase = "awaitingSlot" | "confirmed" | "open";

function callPhaseFor(selectedSlotId: string | null): CallPhase {
  const slot = findSlotById(selectedSlotId);
  if (!slot) return "awaitingSlot";
  return slot.startOffsetMinutes <= JOIN_WINDOW_MINUTES ? "open" : "confirmed";
}

// The band also has a fourth, transient face — the cancel confirmation row —
// layered on top of "confirmed"/"open". This key is what the single live
// region actually tracks transitions against.
type AnnounceKey = CallPhase | "cancelPrompt";

function announceKeyFor(selectedSlotId: string | null, cancelPromptOpen: boolean): AnnounceKey {
  if (cancelPromptOpen) return "cancelPrompt";
  return callPhaseFor(selectedSlotId);
}

function announcementFor(prev: AnnounceKey, next: AnnounceKey, nextSlot: CallSlot | null): string {
  if (next === "cancelPrompt") {
    return "Cancel this authentication call? You'll lose this time slot and need to rebook.";
  }
  if (prev === "cancelPrompt" && next === "awaitingSlot") {
    return "Call cancelled. Pick a new time slot to rebook.";
  }
  if (prev === "cancelPrompt") {
    return "Booking kept. Your call is still scheduled.";
  }
  if (prev === "awaitingSlot" && next === "confirmed" && nextSlot) {
    return `Call booked for ${slotWhenLabel(nextSlot)} with ${AUTHENTICATOR_NAME}.`;
  }
  if (prev === "awaitingSlot" && next === "open" && nextSlot) {
    return `Call booked for ${slotWhenLabel(nextSlot)}. The call window is already open — you can join now.`;
  }
  if (next === "awaitingSlot") {
    return "Pick a new time slot for your authentication call.";
  }
  if (next === "open") {
    return "Your call window is open. You can join now.";
  }
  return "";
}

export default function VideoAuthenticationCallScreen() {
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [cancelPromptOpen, setCancelPromptOpen] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const prevKeyRef = useRef<AnnounceKey>(announceKeyFor(null, false));

  // Clears the transient alert text after it's had time to be read, so a
  // stale announcement never stays mounted in the live region.
  useEffect(() => {
    if (announcement === "") return;
    const timer = setTimeout(() => setAnnouncement(""), 2500);
    return () => clearTimeout(timer);
  }, [announcement]);

  function announceTransition(nextSlotId: string | null, nextCancelPromptOpen: boolean) {
    const nextKey = announceKeyFor(nextSlotId, nextCancelPromptOpen);
    const prevKey = prevKeyRef.current;
    if (nextKey === prevKey) return;
    prevKeyRef.current = nextKey;
    setAnnouncement(announcementFor(prevKey, nextKey, findSlotById(nextSlotId)));
  }

  function onSelectSlot(slot: CallSlot) {
    if (slot.remainingCapacity <= 0) return;
    announceTransition(slot.id, false);
    setSelectedSlotId(slot.id);
  }

  function onPressReschedule() {
    announceTransition(null, false);
    setSelectedSlotId(null);
  }

  function onPressCancel() {
    announceTransition(selectedSlotId, true);
    setCancelPromptOpen(true);
  }

  function onPressKeepBooking() {
    announceTransition(selectedSlotId, false);
    setCancelPromptOpen(false);
  }

  function onPressEndBooking() {
    announceTransition(null, false);
    setCancelPromptOpen(false);
    setSelectedSlotId(null);
  }

  function onPressJoin() {
    // No live call surface exists to open yet — left as a genuine no-op
    // rather than described with a hint that would promise one.
  }

  // Recomputed fresh every render, from live state + fixed data — never
  // stored as its own state.
  const phase = callPhaseFor(selectedSlotId);
  const selectedSlot = findSlotById(selectedSlotId);

  function renderSlotRow({ item }: { item: CallSlot }) {
    const full = item.remainingCapacity <= 0;
    return (
      <Pressable
        onPress={() => onSelectSlot(item)}
        disabled={full}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityState={{ disabled: full }}
        accessibilityLabel={`${slotWhenLabel(item)}, ${slotCapacityLabel(item)}`}
        style={({ pressed }) => [
          styles.callSlotRow,
          full && styles.callSlotRowFull,
          pressed && !full && styles.callSlotRowPressed,
        ]}
      >
        <View style={styles.callSlotRowText}>
          <Text style={[styles.slotWhen, full && styles.slotWhenFull]}>{slotWhenLabel(item)}</Text>
          <Text style={styles.slotTiming}>{slotTimingLabel(item)}</Text>
        </View>
        <View
          style={[
            styles.capacityPill,
            full
              ? styles.capacityPillFull
              : item.remainingCapacity === 1
              ? styles.capacityPillLow
              : styles.capacityPillOpen,
          ]}
        >
          <Text
            style={[
              styles.capacityPillText,
              full
                ? styles.capacityPillTextFull
                : item.remainingCapacity === 1
                ? styles.capacityPillTextLow
                : styles.capacityPillTextOpen,
            ]}
          >
            {slotCapacityLabel(item)}
          </Text>
        </View>
      </Pressable>
    );
  }

  function renderStatusBand() {
    if (cancelPromptOpen) {
      return (
        <View>
          <Text style={styles.cancelPromptHeading}>Cancel this call?</Text>
          <Text style={styles.cancelPromptBody}>
            You'll lose this time slot and need to rebook with {AUTHENTICATOR_NAME}.
          </Text>
          <View style={styles.cancelPromptRow}>
            <Pressable
              onPress={onPressKeepBooking}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Keep my booking"
              style={({ pressed }) => [styles.keepButton, pressed && styles.keepButtonPressed]}
            >
              <Text style={styles.keepButtonText}>Keep booking</Text>
            </Pressable>
            <Pressable
              onPress={onPressEndBooking}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="End this booking"
              style={({ pressed }) => [styles.endCallButton, pressed && styles.endCallButtonPressed]}
            >
              <Text style={styles.endCallButtonText}>Cancel call</Text>
            </Pressable>
          </View>
        </View>
      );
    }

    if (phase === "awaitingSlot") {
      return (
        <View>
          <Text style={styles.awaitingSlotHeading}>Pick a time slot to continue</Text>
          <Text style={styles.awaitingSlotHint}>
            Choose any open slot above — your call will be confirmed instantly.
          </Text>
        </View>
      );
    }

    if (phase === "confirmed" && selectedSlot) {
      return (
        <View>
          <Text style={styles.confirmedHeading}>Call confirmed</Text>
          <Text style={styles.confirmedWhen}>{slotWhenLabel(selectedSlot)}</Text>
          <Text style={styles.confirmedJoinNote}>
            Join link activates {JOIN_WINDOW_MINUTES} min before your call.
          </Text>
          <View style={styles.confirmedActions}>
            <Pressable
              onPress={onPressReschedule}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Reschedule call"
              style={({ pressed }) => [styles.rescheduleButton, pressed && styles.rescheduleButtonPressed]}
            >
              <Text style={styles.rescheduleButtonText}>Reschedule</Text>
            </Pressable>
            <Pressable
              onPress={onPressCancel}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Cancel call"
              style={({ pressed }) => [styles.cancelLinkButton, pressed && styles.cancelLinkButtonPressed]}
            >
              <Text style={styles.cancelLinkButtonText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      );
    }

    if (phase === "open" && selectedSlot) {
      return (
        <View>
          <Text style={styles.openHeading}>Your call window is open</Text>
          <Text style={styles.openWhen}>{slotWhenLabel(selectedSlot)}</Text>
          <Pressable
            onPress={onPressJoin}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Join call"
            style={({ pressed }) => [styles.joinButton, pressed && styles.joinButtonPressed]}
          >
            <Text style={styles.joinButtonText}>Join call</Text>
          </Pressable>
          <Pressable
            onPress={onPressCancel}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Cancel call"
            style={({ pressed }) => [styles.cancelLinkButton, pressed && styles.cancelLinkButtonPressed]}
          >
            <Text style={styles.cancelLinkButtonText}>Cancel</Text>
          </Pressable>
        </View>
      );
    }

    return null;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        <Text accessibilityRole="header" style={styles.heading}>
          Schedule a Live Video Authentication Call
        </Text>

        <View style={styles.itemCard}>
          <Text style={styles.itemCardLabel}>Item to authenticate</Text>
          <Text style={styles.itemCardName}>{ITEM_NAME}</Text>
          <Text style={styles.itemCardMeta}>{ITEM_SUBLABEL}</Text>
          <Text style={styles.itemCardMeta}>
            With {AUTHENTICATOR_NAME} · {AUTHENTICATOR_ROLE}
          </Text>
        </View>

        <View style={styles.bodyArea}>
          {phase === "awaitingSlot" ? (
            <>
              <Text style={styles.sectionLabel}>Available call times</Text>
              <FlatList
                style={styles.slotList}
                data={CALL_SLOTS}
                keyExtractor={(slot) => slot.id}
                renderItem={renderSlotRow}
                contentContainerStyle={styles.slotListContent}
              />
            </>
          ) : (
            <View style={styles.bookedRecap}>
              <Text style={styles.bookedRecapLabel}>Call scheduled</Text>
              <Text style={styles.bookedRecapHint}>
                Your confirmed time and your options are below.
              </Text>
            </View>
          )}
        </View>

        <View style={styles.statusBand} accessibilityLiveRegion="polite">
          {announcement.length > 0 ? (
            <Text accessibilityRole="alert" style={styles.statusAnnouncement}>
              {announcement}
            </Text>
          ) : null}
          {renderStatusBand()}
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
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(3),
  },
  heading: {
    fontSize: 20,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(3),
  },
  itemCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    marginBottom: tokens.space(4),
  },
  itemCardLabel: {
    fontSize: 12,
    color: tokens.color.faint,
    marginBottom: tokens.space(1),
  },
  itemCardName: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  itemCardMeta: {
    fontSize: 13,
    color: tokens.color.muted,
  },
  bodyArea: {
    flex: 1,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink2,
    marginBottom: tokens.space(2),
  },
  slotList: {
    flex: 1,
  },
  slotListContent: {
    paddingBottom: tokens.space(3),
  },
  callSlotRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 44,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(3),
    marginBottom: tokens.space(2),
  },
  callSlotRowPressed: {
    borderColor: tokens.color.accent,
  },
  callSlotRowFull: {
    backgroundColor: tokens.color.bg,
    opacity: 0.55,
  },
  callSlotRowText: {
    flexShrink: 1,
    paddingRight: tokens.space(3),
  },
  slotWhen: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
    marginBottom: 2,
  },
  slotWhenFull: {
    color: tokens.color.muted,
  },
  slotTiming: {
    fontSize: 12,
    color: tokens.color.faint,
  },
  capacityPill: {
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    paddingHorizontal: tokens.space(2),
    paddingVertical: tokens.space(1),
  },
  capacityPillOpen: {
    backgroundColor: tokens.color.successBg,
    borderColor: tokens.color.successBorder,
  },
  capacityPillLow: {
    backgroundColor: tokens.color.warningBg,
    borderColor: tokens.color.warningBorder,
  },
  capacityPillFull: {
    backgroundColor: tokens.color.bg,
    borderColor: tokens.color.border,
  },
  capacityPillText: {
    fontSize: 12,
    fontWeight: "600",
  },
  capacityPillTextOpen: {
    color: tokens.color.success,
  },
  capacityPillTextLow: {
    color: tokens.color.warning,
  },
  capacityPillTextFull: {
    color: tokens.color.faint,
  },
  bookedRecap: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
  },
  bookedRecapLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  bookedRecapHint: {
    fontSize: 13,
    color: tokens.color.muted,
  },
  statusBand: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    paddingVertical: tokens.space(4),
    marginTop: tokens.space(3),
    paddingBottom: tokens.space(5),
  },
  statusAnnouncement: {
    position: "absolute",
    width: 1,
    height: 1,
    overflow: "hidden",
    opacity: 0,
  },
  awaitingSlotHeading: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  awaitingSlotHint: {
    fontSize: 13,
    color: tokens.color.muted,
  },
  confirmedHeading: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  confirmedWhen: {
    fontSize: 17,
    fontWeight: "700",
    color: tokens.color.accent,
    marginBottom: tokens.space(1),
  },
  confirmedJoinNote: {
    fontSize: 13,
    color: tokens.color.muted,
    marginBottom: tokens.space(3),
  },
  confirmedActions: {
    flexDirection: "row",
    gap: tokens.space(3),
  },
  rescheduleButton: {
    minHeight: 44,
    paddingHorizontal: tokens.space(4),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  rescheduleButtonPressed: {
    borderColor: tokens.color.accent,
  },
  rescheduleButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  cancelLinkButton: {
    minHeight: 44,
    paddingHorizontal: tokens.space(4),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.dangerBorder,
  },
  cancelLinkButtonPressed: {
    backgroundColor: tokens.color.dangerBg,
  },
  cancelLinkButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.danger,
  },
  openHeading: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  openWhen: {
    fontSize: 17,
    fontWeight: "700",
    color: tokens.color.accent,
    marginBottom: tokens.space(3),
  },
  joinButton: {
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accent,
    marginBottom: tokens.space(3),
  },
  joinButtonPressed: {
    opacity: 0.85,
  },
  joinButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  cancelPromptHeading: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  cancelPromptBody: {
    fontSize: 13,
    color: tokens.color.muted,
    marginBottom: tokens.space(3),
  },
  cancelPromptRow: {
    flexDirection: "row",
    gap: tokens.space(3),
  },
  keepButton: {
    minHeight: 44,
    paddingHorizontal: tokens.space(4),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  keepButtonPressed: {
    borderColor: tokens.color.accent,
  },
  keepButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  endCallButton: {
    minHeight: 44,
    paddingHorizontal: tokens.space(4),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.danger,
  },
  endCallButtonPressed: {
    opacity: 0.85,
  },
  endCallButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
});
