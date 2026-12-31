// native/src/evolve/r82/c/BulkArchiveListingsScreen.tsx
//
// Bulk Archive Listings — SELLER-side housekeeping screen. A seller's
// listings go stale for one of two reasons: nobody's buying it (unsold a
// long time) or the seller already sold it somewhere else and just hasn't
// cleaned up repick. Either way, archiving ≠ deleting: it pulls the
// listing off the active storefront but keeps the record, which is why an
// Undo window after the action makes sense here in a way it wouldn't for a
// true delete.
//
// Band form (native/GENERATION.md §3, third form — selection-count-derived
// contextual bar): `actionDock` below is mounted for the screen's entire
// lifetime with accessibilityLiveRegion="polite" fixed on its container
// from the first render — it never mounts/unmounts across the
// selectedCount 0 -> 1+ boundary. What changes is only (a) the dock's own
// open/closed chrome and (b) the single <Text accessibilityRole="alert">
// inside it. `selectedCount` itself is read straight off `selectedIds.size`
// every render — there is no parallel "dock is open" boolean that could
// drift from the real selection; dockVisible = selectedCount > 0 ||
// pendingUndo !== null is the only derivation used to decide the dock's
// chrome.
//
// Mutual exclusivity with the undo overlay is structural, not a rule you
// have to remember to keep true: both the "N selected" state and the
// "N archived — Undo" state render inside the exact same dock container,
// so only one of the two bodies can ever be on screen, and starting a new
// selection (selectAt) immediately clears any pending undo before it can
// coexist with a fresh "N selected" readout.

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { View, Text, Pressable, FlatList, SafeAreaView, StyleSheet } from "react-native";
import { tokens } from "../../../tokens";
import {
  INITIAL_STALE_LISTINGS,
  formatUsd,
  pluralListings,
  describeStaleCause,
  type StaleListing,
} from "./data";

// Fixed UI timing constant — how long the post-archive Undo window stays
// open. Not a piece of dummy data and not derived from the clock; it only
// configures a setTimeout duration.
const UNDO_WINDOW_MS = 6000;

const SELECT_HINT = "Adds or removes this listing from your archive batch.";

type PendingUndo = {
  count: number;
  listings: readonly StaleListing[];
};

function swatchStyle(index: 1 | 2 | 3) {
  if (index === 1) return styles.swatch1;
  if (index === 2) return styles.swatch2;
  return styles.swatch3;
}

export function BulkArchiveListingsScreen() {
  const [listings, setListings] = useState<readonly StaleListing[]>(INITIAL_STALE_LISTINGS);
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());
  const [pendingUndo, setPendingUndo] = useState<PendingUndo | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const selectedCount = selectedIds.size;
  const dockVisible = selectedCount > 0 || pendingUndo !== null;

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    };
  }, []);

  const clearUndoTimer = useCallback(() => {
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
  }, []);

  const selectAt = useCallback(
    (id: string) => {
      // Touching selection always wins over a still-open undo window — the
      // two states share one dock and never both apply at once.
      clearUndoTimer();
      setPendingUndo(null);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    },
    [clearUndoTimer]
  );

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const archiveSelected = useCallback(() => {
    const count = selectedIds.size;
    if (count === 0) return;
    const archivedBatch = listings.filter((l) => selectedIds.has(l.id));
    setListings((prev) => prev.filter((l) => !selectedIds.has(l.id)));
    setSelectedIds(new Set());
    setPendingUndo({ count, listings: archivedBatch });
    clearUndoTimer();
    undoTimerRef.current = setTimeout(() => {
      setPendingUndo(null);
      undoTimerRef.current = null;
    }, UNDO_WINDOW_MS);
  }, [listings, selectedIds, clearUndoTimer]);

  const undoArchive = useCallback(() => {
    if (!pendingUndo) return;
    clearUndoTimer();
    setListings((prev) => [...pendingUndo.listings, ...prev]);
    setPendingUndo(null);
  }, [pendingUndo, clearUndoTimer]);

  const dismissUndo = useCallback(() => {
    clearUndoTimer();
    setPendingUndo(null);
  }, [clearUndoTimer]);

  // Recomputed every render from current truth — the one live-region Text
  // only ever reads what is genuinely true right now: how many are
  // selected, or the outcome of the last archive action while its Undo
  // window is still open. Never both.
  const dockStatusText = useMemo(() => {
    if (pendingUndo) {
      return `${pendingUndo.count} ${pluralListings(pendingUndo.count)} archived.`;
    }
    if (selectedCount > 0) {
      return `${selectedCount} ${pluralListings(selectedCount)} selected.`;
    }
    return "";
  }, [pendingUndo, selectedCount]);

  const subtitleText = useMemo(() => {
    if (listings.length === 0) {
      return "No stale listings left to archive.";
    }
    return `${listings.length} stale ${pluralListings(listings.length)} on your storefront`;
  }, [listings.length]);

  const renderItem = useCallback(
    ({ item }: { item: StaleListing }) => {
      const isSelected = selectedIds.has(item.id);
      const cause = describeStaleCause(item);
      const selectionWord = isSelected ? "selected" : "not selected";

      return (
        <Pressable
          onPress={() => selectAt(item.id)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: isSelected }}
          accessibilityLabel={`${item.title}, ${formatUsd(item.priceUsd)}, ${item.statusLabel}, ${selectionWord}`}
          accessibilityHint={SELECT_HINT}
          hitSlop={4}
          style={({ pressed }) => [
            styles.listingCard,
            isSelected && styles.listingCardSelected,
            pressed && styles.listingCardPressed,
          ]}
        >
          <View style={[styles.checkMark, isSelected && styles.checkMarkOn]}>
            {isSelected ? <Text style={styles.checkGlyph}>{"✓"}</Text> : null}
          </View>

          <View style={[styles.thumb, swatchStyle(item.swatchIndex)]}>
            <Text style={styles.thumbTag}>{item.categoryTag}</Text>
          </View>

          <View style={styles.cardBody}>
            <Text style={styles.listingTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.listingPrice}>{formatUsd(item.priceUsd)}</Text>

            <View style={styles.statusRow}>
              <View
                style={[
                  styles.staleBadge,
                  cause.tone === "warning" ? styles.staleBadgeWarning : styles.staleBadgeNeutral,
                ]}
              >
                <Text
                  style={[
                    styles.staleBadgeText,
                    cause.tone === "warning" ? styles.staleBadgeTextWarning : styles.staleBadgeTextNeutral,
                  ]}
                >
                  {cause.tone === "warning" ? "▲ " : "● "}
                  {cause.label}
                </Text>
              </View>
              <Text style={styles.statusDetail} numberOfLines={1}>
                {item.statusLabel}
              </Text>
            </View>
          </View>
        </Pressable>
      );
    },
    [selectedIds, selectAt]
  );

  const listHeader = (
    <View style={styles.headerBlock}>
      <Text accessibilityRole="header" style={styles.screenHeading}>
        Bulk Archive Listings
      </Text>
      <Text style={styles.screenSubhead}>{subtitleText}</Text>
      <Text style={styles.screenHint}>
        Select any listings that are unsold or already sold elsewhere, then archive them together. Archived
        listings leave your active storefront but their record is kept — this isn't deleting.
      </Text>
    </View>
  );

  const emptyState = (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateTitle}>Nothing stale right now</Text>
      <Text style={styles.emptyStateBody}>
        Every listing on your storefront is active. Listings that go unsold for a long time, or that you mark
        sold elsewhere, will show up here to archive in bulk.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.screenSafe}>
      <FlatList
        data={listings}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={emptyState}
        style={styles.listFill}
        contentContainerStyle={[styles.listPad, listings.length === 0 && styles.listPadEmpty]}
      />

      {/* Permanently mounted — accessibilityLiveRegion never toggles on or
          off. Only dockVisible (chrome) and the single <Text
          accessibilityRole="alert"> inside change across 0 selected,
          1+ selected, and the post-archive Undo window. */}
      <View accessibilityLiveRegion="polite" style={[styles.actionDock, dockVisible && styles.actionDockOpen]}>
        <Text
          accessibilityRole="alert"
          style={[styles.dockStatusText, !dockVisible && styles.dockStatusTextCollapsed]}
        >
          {dockStatusText}
        </Text>

        {pendingUndo ? (
          <View style={styles.dockActionRow}>
            <Pressable
              onPress={undoArchive}
              accessibilityRole="button"
              accessibilityLabel={`Undo archiving ${pendingUndo.count} ${pluralListings(pendingUndo.count)}`}
              accessibilityHint="Restores the listings you just archived back to your active storefront."
              style={({ pressed }) => [styles.undoButton, pressed && styles.undoButtonPressed]}
            >
              <Text style={styles.undoButtonLabel}>Undo</Text>
            </Pressable>
            <Pressable
              onPress={dismissUndo}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Dismiss"
              accessibilityHint="Closes this message. The archived listings stay archived."
              style={styles.dismissButton}
            >
              <Text style={styles.dismissButtonLabel}>{"✕"}</Text>
            </Pressable>
          </View>
        ) : selectedCount > 0 ? (
          <View style={styles.dockActionRow}>
            <Pressable
              onPress={archiveSelected}
              accessibilityRole="button"
              accessibilityLabel={`Archive ${selectedCount} selected ${pluralListings(selectedCount)}`}
              accessibilityHint="Removes the selected listings from your active storefront. You can undo right after."
              style={({ pressed }) => [styles.archiveButton, pressed && styles.archiveButtonPressed]}
            >
              <Text style={styles.archiveButtonLabel}>Archive selected</Text>
            </Pressable>
            <Pressable
              onPress={clearSelection}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Clear selection"
              style={styles.clearButton}
            >
              <Text style={styles.clearButtonLabel}>{"✕"}</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenSafe: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  listFill: {
    flex: 1,
  },
  listPad: {
    paddingHorizontal: tokens.space(4),
    paddingBottom: tokens.space(6),
  },
  listPadEmpty: {
    flexGrow: 1,
  },
  headerBlock: {
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(3),
    gap: tokens.space(2),
  },
  screenHeading: {
    fontSize: 26,
    lineHeight: 33,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  screenSubhead: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.muted,
    fontVariant: ["tabular-nums"],
  },
  screenHint: {
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.faint,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(6),
    paddingVertical: tokens.space(10),
    gap: tokens.space(2),
  },
  emptyStateTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  emptyStateBody: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.faint,
    textAlign: "center",
  },
  listingCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: tokens.space(3),
    padding: tokens.space(3),
    marginBottom: tokens.space(3),
    borderRadius: tokens.radius.md,
    borderWidth: 1.5,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  listingCardSelected: {
    borderColor: tokens.color.accent,
    borderWidth: 2,
    // Small, per-row selection highlight only — exactly the intended use
    // of accentBg, never spread across a whole card/section background.
    backgroundColor: tokens.color.accentBg,
  },
  listingCardPressed: {
    opacity: 0.85,
  },
  checkMark: {
    width: 22,
    height: 22,
    marginTop: tokens.space(1),
    borderRadius: tokens.radius.sm,
    borderWidth: 1.5,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.color.bg,
  },
  checkMarkOn: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  checkGlyph: {
    color: tokens.color.onAccent,
    fontSize: 14,
    fontWeight: "700",
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: tokens.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  thumbTag: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.faint,
  },
  swatch1: { backgroundColor: tokens.color.swatch1 },
  swatch2: { backgroundColor: tokens.color.swatch2 },
  swatch3: { backgroundColor: tokens.color.swatch3 },
  cardBody: {
    flex: 1,
    gap: tokens.space(1),
  },
  listingTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  listingPrice: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(2),
    flexWrap: "wrap",
    marginTop: tokens.space(1),
  },
  staleBadge: {
    paddingHorizontal: tokens.space(2),
    paddingVertical: 2,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
  },
  staleBadgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  staleBadgeWarning: {
    backgroundColor: tokens.color.warningBg,
    borderColor: tokens.color.warningBorder,
  },
  staleBadgeTextWarning: {
    color: tokens.color.warning,
  },
  staleBadgeNeutral: {
    backgroundColor: tokens.color.bg,
    borderColor: tokens.color.border,
  },
  staleBadgeTextNeutral: {
    color: tokens.color.muted,
  },
  statusDetail: {
    flex: 1,
    fontSize: 12,
    color: tokens.color.faint,
    fontVariant: ["tabular-nums"],
  },
  actionDock: {
    paddingHorizontal: tokens.space(4),
    overflow: "hidden",
    height: 0,
  },
  actionDockOpen: {
    height: undefined,
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(4),
  },
  dockStatusText: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink,
    marginBottom: tokens.space(3),
    fontVariant: ["tabular-nums"],
  },
  // Collapses the status line itself (rather than unmounting the live
  // region container it lives in) while the dock has nothing to show —
  // the Text node and its content still exist for a screen reader.
  dockStatusTextCollapsed: {
    fontSize: 0,
    lineHeight: 0,
    marginBottom: 0,
  },
  dockActionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(2),
  },
  archiveButton: {
    minHeight: 48,
    flex: 1,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(3),
  },
  archiveButtonPressed: {
    backgroundColor: tokens.color.ink2,
  },
  archiveButtonLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  clearButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  clearButtonLabel: {
    fontSize: 16,
    color: tokens.color.faint,
  },
  undoButton: {
    minHeight: 48,
    flex: 1,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(3),
  },
  undoButtonPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  undoButtonLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    color: tokens.color.accent,
  },
  dismissButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  dismissButtonLabel: {
    fontSize: 16,
    color: tokens.color.faint,
  },
});

export default BulkArchiveListingsScreen;
