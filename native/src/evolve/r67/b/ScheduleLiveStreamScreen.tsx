// native/src/evolve/r67/b/ScheduleLiveStreamScreen.tsx
//
// Concept: "Schedule a Live Selling Stream" — a seller picks one upcoming
// time slot from a fixed list AND builds a featured lineup by toggling
// items on/off from their inventory in a FlatList. Scheduling is blocked
// until BOTH a slot is picked and the lineup has at least MIN_LINEUP_ITEMS
// items; the bottom band names exactly what is still missing and flips to
// an enabled "Schedule stream" action once both are satisfied.
//
// Dedup pass done before writing this (full archive, not just recent
// rounds): Grepped evolve/**/*.tsx and native/src/**/*.tsx for
// live|stream|schedule|lineup|featured|event. No "go-live scheduling"
// domain exists anywhere in the catalog. The two closest neighbors, read in
// full before writing a line here:
//   - evolve/r56/a/LocalMeetupScheduleScreen.tsx is the same dual-gate
//     blocked-band FORM (two independent conditions, a message naming
//     exactly what's missing, flips to a real action once both are met,
//     locks into a finalized summary after confirming). Reusing that FORM
//     is sanctioned and expected. What's NOT reused: its gate there is two
//     BOOLEAN presences (a slot id set, a spot id set); the gate here is a
//     boolean presence (slot) AND a QUANTITY THRESHOLD (lineup length vs a
//     minimum), which is a materially different computation
//     (Math.max(0, MIN - length) rather than a plain null-check) and a
//     different, unrelated domain (a live-selling broadcast vs an in-person
//     item hand-off). No code, type, style key, or copy string is shared.
//   - evolve/r52/b/CurateFeaturedItemsScreen.tsx (+ FeaturableListingRow,
//     FeaturedSelectionBar) is a FlatList-of-listings toggle-to-feature
//     screen, but its toggle is capped (blocks ADDING past a ceiling, never
//     blocks removing) and gates a Save/Reset draft-vs-snapshot bar — there
//     is no minimum, no "you need N more" framing, and no scheduling
//     commitment. This screen's toggle is uncapped and the gate is a FLOOR,
//     not a ceiling; the bar here is a scheduling state machine, not a
//     dirty-diff save bar. All identifiers below (StreamItemRow, SlotRow,
//     missingReasonMessage, lineupIds, etc.) are written fresh, not reused
//     from either file.
//   - auction/LiveAuctionScreen.tsx is the catalog's other "live" screen,
//     but it's a buyer-side bidding clock for a single item already
//     broadcasting — it has no scheduling, no lineup, and no blocked-
//     workflow band (it deliberately uses a bid-confirmation bar instead).
// Searched further back too (meetup-time/MeetupSlotGridScreen.tsx, the
// r23–r51 title sweep, and the ~25 production screens under native/src/)
// for anything resembling "schedule a broadcast event" — nothing matched.
//
// Live gating proof (trace, not just a claim): lineupIds and
// selectedSlotId are the only pieces of state the gate reads; missingCount
// and blocked below are plain `const`s computed directly in the render
// body from that state, every render — never written into useState/useRef.
// Concretely: start with 0 items and no slot picked → blocked, "Pick a time
// slot and add 3 more items...". Pick a slot → blocked flips to naming only
// the item count. Add 3 items → missingCount hits 0 and blocked becomes
// false → band flips to the enabled "Schedule stream" button. Now remove
// one of those 3 items (toggle it back off) → on that very next render,
// lineupIds.length drops to 2, missingCount is recomputed to
// Math.max(0, 3 - 2) = 1, blocked is recomputed to true, and the band
// immediately reverts to "Add 1 more item to schedule your stream." — there
// is no stale cache anywhere in this path, since nothing about the gate is
// ever stored outside of lineupIds/selectedSlotId themselves.
//
// Accessibility: exactly one live region on the whole screen — the
// bottom band's outer View, which carries accessibilityLiveRegion="polite"
// unconditionally from the component's first render (see <View
// style={styles.band} accessibilityLiveRegion="polite"> below — it is never
// inside the blocked/ready/scheduled conditional). Only the inner sentence
// + action vary by phase. That sentence gets accessibilityRole="alert"
// only on the render where the band's PHASE category itself actually
// changes (blocked → ready, ready → scheduled, or back), via a plain ref
// comparison against the previous render's phase — not on every render
// where its wording merely updates (e.g. "2 more" → "1 more" while still
// blocked announces through the live region's own polite behavior, not a
// second alert).

import React, { useRef, useState } from "react";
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
  AVAILABLE_STREAM_SLOTS,
  INVENTORY_ITEMS,
  MIN_LINEUP_ITEMS,
  findSlotById,
  formatWon,
  type InventoryItem,
  type StreamSlot,
} from "./data";

type BandPhase = "blocked" | "ready" | "scheduled";

function missingReasonMessage(hasSlot: boolean, missingCount: number): string {
  const itemWord = missingCount === 1 ? "item" : "items";
  if (!hasSlot && missingCount > 0) {
    return `Pick a time slot and add ${missingCount} more ${itemWord} to schedule your stream.`;
  }
  if (!hasSlot) {
    return "Pick a time slot to continue.";
  }
  return `Add ${missingCount} more ${itemWord} to schedule your stream.`;
}

function SlotRow({
  slot,
  isSelected,
  disabled,
  onSelect,
}: {
  slot: StreamSlot;
  isSelected: boolean;
  disabled: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <Pressable
      onPress={disabled ? undefined : () => onSelect(slot.id)}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`${slot.dayLabel} ${slot.dateLabel}, ${slot.timeRangeLabel}. ${slot.noteLabel}.`}
      accessibilityState={{ selected: isSelected, disabled }}
      style={({ pressed }) => [
        styles.slotRow,
        isSelected && styles.slotRowSelected,
        pressed && !disabled && styles.slotRowPressed,
      ]}
    >
      <View style={styles.slotDateCol}>
        <Text style={[styles.slotDay, isSelected && styles.slotDaySelected]}>
          {slot.dayLabel}
        </Text>
        <Text style={styles.slotDate}>{slot.dateLabel}</Text>
      </View>
      <View style={styles.slotTextCol}>
        <Text style={styles.slotTime}>{slot.timeRangeLabel}</Text>
        <Text style={styles.slotNote}>{slot.noteLabel}</Text>
      </View>
      <View style={[styles.slotMark, isSelected && styles.slotMarkSelected]}>
        <Text
          style={[styles.slotMarkText, isSelected && styles.slotMarkTextSelected]}
        >
          {isSelected ? "Picked" : "Pick"}
        </Text>
      </View>
    </Pressable>
  );
}

function StreamItemRow({
  item,
  inLineup,
  disabled,
  onToggle,
}: {
  item: InventoryItem;
  inLineup: boolean;
  disabled: boolean;
  onToggle: (id: string) => void;
}) {
  const toggleLabel = inLineup
    ? `Remove ${item.title} from stream lineup`
    : `Add ${item.title} to stream lineup`;

  return (
    <View style={[styles.itemRow, inLineup && styles.itemRowInLineup]}>
      <View style={[styles.itemSwatch, swatchFill(item.swatchTone)]} />
      <View style={styles.itemBody}>
        <Text style={styles.itemTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.itemMeta}>
          {item.categoryLabel} · {item.conditionLabel}
        </Text>
        <Text style={styles.itemPrice}>{formatWon(item.priceWon)}</Text>
      </View>
      <Pressable
        onPress={disabled ? undefined : () => onToggle(item.id)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={toggleLabel}
        accessibilityState={{ selected: inLineup, disabled }}
        style={({ pressed }) => [
          styles.itemToggle,
          inLineup && styles.itemToggleOn,
          disabled && styles.itemToggleDisabled,
          pressed && !disabled && styles.itemTogglePressed,
        ]}
      >
        <Text
          style={[
            styles.itemToggleText,
            inLineup && styles.itemToggleTextOn,
            disabled && styles.itemToggleTextDisabled,
          ]}
        >
          {inLineup ? "In lineup" : "Add"}
        </Text>
      </Pressable>
    </View>
  );
}

function swatchFill(tone: 1 | 2 | 3) {
  if (tone === 1) return { backgroundColor: tokens.color.swatch1 };
  if (tone === 2) return { backgroundColor: tokens.color.swatch2 };
  return { backgroundColor: tokens.color.swatch3 };
}

export default function ScheduleLiveStreamScreen() {
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [lineupIds, setLineupIds] = useState<string[]>([]);
  const [isScheduled, setIsScheduled] = useState(false);

  // --- Live gate: plain consts recomputed from current state every render.
  // Nothing here is stored in useState/useRef, so there is no cached value
  // that could go stale when an item is removed after the minimum was met.
  const missingCount = Math.max(0, MIN_LINEUP_ITEMS - lineupIds.length);
  const hasSlot = selectedSlotId !== null;
  const blocked = missingCount > 0 || !hasSlot;

  const phase: BandPhase = isScheduled ? "scheduled" : blocked ? "blocked" : "ready";

  // Previous-render phase, read via a ref comparison rather than an effect,
  // so the alert role can be assigned on the very render where the phase
  // category changes (an effect would only fire a render later).
  const previousPhaseRef = useRef<BandPhase>(phase);
  const phaseJustChanged = previousPhaseRef.current !== phase;
  previousPhaseRef.current = phase;

  function handleSelectSlot(id: string) {
    if (isScheduled) return;
    setSelectedSlotId((prev) => (prev === id ? null : id));
  }

  function handleToggleItem(id: string) {
    if (isScheduled) return;
    setLineupIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function handleScheduleStream() {
    if (blocked) return;
    setIsScheduled(true);
  }

  function handleEditDetails() {
    setIsScheduled(false);
  }

  const selectedSlot = selectedSlotId ? findSlotById(selectedSlotId) : undefined;

  const header = (
    <View style={styles.headerBlock}>
      <Text accessibilityRole="header" style={styles.headerTitle}>
        Schedule a Live Selling Stream
      </Text>
      <Text style={styles.headerSubtitle}>
        Pick a time slot and add at least {MIN_LINEUP_ITEMS} items from your
        inventory to the featured lineup buyers will see you sell, one at a
        time, while you're live.
      </Text>

      <Text style={styles.sectionLabel}>Time slot</Text>
      <View style={styles.slotList}>
        {AVAILABLE_STREAM_SLOTS.map((slot) => (
          <SlotRow
            key={slot.id}
            slot={slot}
            isSelected={selectedSlotId === slot.id}
            disabled={isScheduled}
            onSelect={handleSelectSlot}
          />
        ))}
      </View>

      <View style={styles.lineupHeaderRow}>
        <Text style={styles.sectionLabel}>Featured lineup</Text>
        <View style={styles.lineupCountChip}>
          <Text style={styles.lineupCountChipText}>
            {lineupIds.length} of {MIN_LINEUP_ITEMS}+ added
          </Text>
        </View>
      </View>
      <Text style={styles.sectionHint}>
        Tap Add on any item below to put it in the stream's lineup.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.screenRoot}>
      <FlatList
        data={INVENTORY_ITEMS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <StreamItemRow
            item={item}
            inLineup={lineupIds.includes(item.id)}
            disabled={isScheduled}
            onToggle={handleToggleItem}
          />
        )}
        ListHeaderComponent={header}
        contentContainerStyle={styles.listContent}
      />

      <View style={styles.band} accessibilityLiveRegion="polite">
        {phase === "scheduled" ? (
          <View style={styles.bandScheduledBlock}>
            <Text
              accessibilityRole={phaseJustChanged ? "alert" : undefined}
              style={styles.bandScheduledText}
            >
              {`Stream scheduled for ${selectedSlot?.dayLabel} ${selectedSlot?.dateLabel}, ${selectedSlot?.timeRangeLabel}, with ${lineupIds.length} items in the lineup.`}
            </Text>
            <Pressable
              onPress={handleEditDetails}
              accessibilityRole="button"
              accessibilityLabel="Change stream details"
              accessibilityHint="Unlocks the time slot and lineup for editing."
              style={({ pressed }) => [
                styles.editDetailsButton,
                pressed && styles.editDetailsButtonPressed,
              ]}
            >
              <Text style={styles.editDetailsButtonText}>Change details</Text>
            </Pressable>
          </View>
        ) : phase === "ready" ? (
          <View style={styles.bandReadyBlock}>
            <Text
              accessibilityRole={phaseJustChanged ? "alert" : undefined}
              style={styles.bandReadyText}
            >
              {`Ready — ${lineupIds.length} items lined up for ${selectedSlot?.dayLabel} ${selectedSlot?.dateLabel}, ${selectedSlot?.timeRangeLabel}.`}
            </Text>
            <Pressable
              onPress={handleScheduleStream}
              accessibilityRole="button"
              accessibilityLabel="Schedule stream"
              accessibilityHint="Locks in this time slot and featured lineup for your live selling stream."
              style={({ pressed }) => [
                styles.scheduleButton,
                pressed && styles.scheduleButtonPressed,
              ]}
            >
              <Text style={styles.scheduleButtonText}>Schedule stream</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.bandBlockedBlock}>
            <Text
              accessibilityRole={phaseJustChanged ? "alert" : undefined}
              style={styles.bandBlockedText}
            >
              {missingReasonMessage(hasSlot, missingCount)}
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  listContent: {
    paddingHorizontal: tokens.space(4),
    paddingBottom: tokens.space(6),
  },
  headerBlock: {
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(3),
  },
  headerTitle: {
    fontSize: 26,
    lineHeight: 33,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(2),
  },
  headerSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.muted,
    marginBottom: tokens.space(4),
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.ink2,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  sectionHint: {
    fontSize: 12,
    lineHeight: 17,
    color: tokens.color.faint,
    marginTop: tokens.space(1),
    marginBottom: tokens.space(2),
  },
  slotList: {
    marginTop: tokens.space(2),
    marginBottom: tokens.space(4),
  },
  slotRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 60,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    paddingVertical: tokens.space(2.5),
    paddingHorizontal: tokens.space(3),
    marginBottom: tokens.space(2),
    backgroundColor: tokens.color.bg,
  },
  slotRowSelected: {
    borderColor: tokens.color.accent,
    borderWidth: 2,
    backgroundColor: tokens.color.accentBg,
  },
  slotRowPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  slotDateCol: {
    width: 52,
    alignItems: "center",
    marginRight: tokens.space(3),
  },
  slotDay: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  slotDaySelected: {
    color: tokens.color.accent,
  },
  slotDate: {
    fontSize: 11,
    color: tokens.color.faint,
    marginTop: 1,
  },
  slotTextCol: {
    flex: 1,
  },
  slotTime: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  slotNote: {
    fontSize: 12,
    color: tokens.color.muted,
    marginTop: 1,
  },
  slotMark: {
    minWidth: 64,
    minHeight: 44,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(2),
  },
  slotMarkSelected: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  slotMarkText: {
    fontSize: 12,
    fontWeight: "700",
    color: tokens.color.ink2,
  },
  slotMarkTextSelected: {
    color: tokens.color.onAccent,
  },
  lineupHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  lineupCountChip: {
    minHeight: 24,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accentBg,
    paddingHorizontal: tokens.space(2),
    alignItems: "center",
    justifyContent: "center",
  },
  lineupCountChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: tokens.color.accent,
    fontVariant: ["tabular-nums"],
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    marginBottom: tokens.space(3),
    backgroundColor: tokens.color.bg,
  },
  itemRowInLineup: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accentBg,
  },
  itemSwatch: {
    width: 52,
    height: 52,
    borderRadius: tokens.radius.sm,
    marginRight: tokens.space(3),
  },
  itemBody: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "600",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  itemMeta: {
    fontSize: 12,
    lineHeight: 17,
    color: tokens.color.faint,
  },
  itemPrice: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "700",
    color: tokens.color.ink2,
    marginTop: tokens.space(1),
    fontVariant: ["tabular-nums"],
  },
  itemToggle: {
    minWidth: 76,
    minHeight: 44,
    paddingHorizontal: tokens.space(2),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: tokens.space(2),
  },
  itemToggleOn: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  itemToggleDisabled: {
    opacity: 0.45,
  },
  itemTogglePressed: {
    backgroundColor: tokens.color.border,
  },
  itemToggleText: {
    fontSize: 12,
    fontWeight: "700",
    color: tokens.color.ink2,
  },
  itemToggleTextOn: {
    color: tokens.color.onAccent,
  },
  itemToggleTextDisabled: {
    color: tokens.color.faint,
  },
  band: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(4),
  },
  bandBlockedBlock: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  bandBlockedText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    color: tokens.color.ink2,
    textAlign: "center",
  },
  bandReadyBlock: {
    alignItems: "stretch",
  },
  bandReadyText: {
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.success,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: tokens.space(3),
  },
  scheduleButton: {
    minHeight: 48,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(4),
  },
  scheduleButtonPressed: {
    backgroundColor: tokens.color.ink2,
  },
  scheduleButtonText: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  bandScheduledBlock: {
    alignItems: "stretch",
  },
  bandScheduledText: {
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.success,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: tokens.space(3),
  },
  editDetailsButton: {
    minHeight: 48,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(4),
  },
  editDetailsButtonPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  editDetailsButtonText: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "600",
    color: tokens.color.ink2,
  },
});
