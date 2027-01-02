// native/src/evolve/r80/c/BulkOfferTriageInboxScreen.tsx
//
// Bulk Offer Triage Inbox — SELLER-side. A single FlatList of every pending
// buyer offer across the seller's different listings (not one listing's
// thread, not one offer's status, not a buyer building an offer to send).
// Each row carries its own checkbox-shaped selection state; checking any
// row reveals a bottom contextual bar with two batch actions.
//
// Band form (native/GENERATION.md §3, third form — selection-count-derived
// contextual bar): `triageBar` below is mounted for the screen's whole
// lifetime with accessibilityLiveRegion="polite" fixed on it from the very
// first render. It is never conditionally mounted/unmounted on crossing the
// selectedCount 0 -> 1+ boundary — only its own chrome (barOpen) and the
// single <Text accessibilityRole="alert"> inside it change. selectedCount
// is read straight off a Set every render; there is no separate "bar open"
// boolean that could drift from the real selection.
//
// Decline confirmation happens IN the bar (native/GENERATION.md §3 + §4):
// pressing "Decline selected" swaps the bar's own action row from
// Accept/Decline into Cancel/Confirm — never a native Alert, which would
// sit outside the accessibility tree this screen controls. The live region
// announces the confirmation prompt itself the instant that swap happens.
// Confirming actually removes the declined rows from the list and clears
// the selection, so the bar collapses back to its 0-selected state on its
// own — there is no separate "undo" affordance to also keep in sync.
//
// Accept selected executes immediately with no safety step: accepting an
// offer is the seller choosing to sell at the terms the buyer already
// proposed, not an irreversible loss of anything the seller didn't already
// offer to give up — see candidates/c.md for the full reasoning. Decline is
// the one that gets the Cancel/Confirm step, per the brief's floor.

import React, { useCallback, useMemo, useState } from "react";
import { View, Text, Pressable, FlatList, SafeAreaView, StyleSheet } from "react-native";
import { tokens } from "../../../tokens";
import {
  INITIAL_PENDING_OFFERS,
  formatUsd,
  describeOfferDelta,
  buyerInitials,
  type PendingOffer,
  type OfferDeltaKind,
} from "./data";

type BarPhase = "selecting" | "confirmingDecline";

const SELECT_HINT = "Adds or removes this offer from your current batch selection.";

function pluralOffers(count: number): string {
  return count === 1 ? "offer" : "offers";
}

function deltaPillStyle(kind: OfferDeltaKind) {
  if (kind === "above") return styles.deltaPillAbove;
  if (kind === "below") return styles.deltaPillBelow;
  return styles.deltaPillAt;
}

function deltaTextStyle(kind: OfferDeltaKind) {
  if (kind === "above") return styles.deltaTextAbove;
  if (kind === "below") return styles.deltaTextBelow;
  return styles.deltaTextAt;
}

function swatchStyle(index: 1 | 2 | 3) {
  if (index === 1) return styles.swatch1;
  if (index === 2) return styles.swatch2;
  return styles.swatch3;
}

export function BulkOfferTriageInboxScreen() {
  const [offers, setOffers] = useState<readonly PendingOffer[]>(INITIAL_PENDING_OFFERS);
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());
  const [barPhase, setBarPhase] = useState<BarPhase>("selecting");
  const [resultAnnouncement, setResultAnnouncement] = useState("");

  const selectedCount = selectedIds.size;
  const barOpen = selectedCount > 0;

  const uniqueListingCount = useMemo(() => new Set(offers.map((o) => o.listingId)).size, [offers]);

  const toggleSelect = useCallback((id: string) => {
    // Picking a different row always wins over a still-open decline
    // confirmation — the confirm step and a fresh selection change never
    // coexist, and any stale result announcement is cleared so it can't
    // reappear once the count returns to 0 for an unrelated reason.
    setBarPhase("selecting");
    setResultAnnouncement("");
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const clearSelection = useCallback(() => {
    setBarPhase("selecting");
    setResultAnnouncement("");
    setSelectedIds(new Set());
  }, []);

  const requestDeclineConfirm = useCallback(() => {
    if (selectedIds.size === 0) return;
    setBarPhase("confirmingDecline");
  }, [selectedIds]);

  const cancelDeclineConfirm = useCallback(() => {
    setBarPhase("selecting");
  }, []);

  const acceptSelected = useCallback(() => {
    const count = selectedIds.size;
    if (count === 0) return;
    setOffers((prev) => prev.filter((offer) => !selectedIds.has(offer.id)));
    setSelectedIds(new Set());
    setBarPhase("selecting");
    setResultAnnouncement(`${count} ${pluralOffers(count)} accepted.`);
  }, [selectedIds]);

  const confirmDecline = useCallback(() => {
    const count = selectedIds.size;
    if (count === 0) return;
    setOffers((prev) => prev.filter((offer) => !selectedIds.has(offer.id)));
    setSelectedIds(new Set());
    setBarPhase("selecting");
    setResultAnnouncement(`${count} ${pluralOffers(count)} declined.`);
  }, [selectedIds]);

  // Recomputed every render from the current truth — the one live-region
  // Text only ever reads out what is genuinely happening right now: how
  // many are selected, the decline confirmation prompt, or the outcome of
  // the last batch action once the selection has returned to zero.
  const announceText = useMemo(() => {
    if (barPhase === "confirmingDecline") {
      return `Decline ${selectedCount} selected ${pluralOffers(selectedCount)}? This can't be undone.`;
    }
    if (selectedCount > 0) {
      return `${selectedCount} ${pluralOffers(selectedCount)} selected.`;
    }
    return resultAnnouncement;
  }, [barPhase, selectedCount, resultAnnouncement]);

  const subtitleText =
    offers.length === 0
      ? "You're all caught up."
      : `${offers.length} pending ${pluralOffers(offers.length)} across ${uniqueListingCount} listing${
          uniqueListingCount === 1 ? "" : "s"
        }`;

  const renderItem = useCallback(
    ({ item }: { item: PendingOffer }) => {
      const isSelected = selectedIds.has(item.id);
      const delta = describeOfferDelta(item.offerAmountUsd, item.askingPriceUsd);
      const selectionLabel = isSelected ? "selected" : "not selected";

      return (
        <Pressable
          onPress={() => toggleSelect(item.id)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: isSelected }}
          accessibilityLabel={`${item.listingTitle}, offer ${formatUsd(item.offerAmountUsd)} versus asking ${formatUsd(
            item.askingPriceUsd
          )}, ${delta.label}, from ${item.buyerName}, received ${item.timeReceivedLabel}, ${selectionLabel}`}
          accessibilityHint={SELECT_HINT}
          style={({ pressed }) => [
            styles.offerRow,
            isSelected && styles.offerRowSelected,
            pressed && styles.offerRowPressed,
          ]}
        >
          <View style={[styles.checkbox, isSelected && styles.checkboxOn]}>
            {isSelected ? <Text style={styles.checkboxGlyph}>{"✓"}</Text> : null}
          </View>

          <View style={[styles.thumbnail, swatchStyle(item.swatchIndex)]}>
            <Text style={styles.thumbnailTag}>{item.listingTag}</Text>
          </View>

          <View style={styles.rowBody}>
            <Text style={styles.listingTitle} numberOfLines={1}>
              {item.listingTitle}
            </Text>

            <View style={styles.buyerMetaRow}>
              <View style={styles.buyerInitialsBadge}>
                <Text style={styles.buyerInitialsText}>{buyerInitials(item.buyerName)}</Text>
              </View>
              <Text style={styles.buyerMetaText} numberOfLines={1}>
                {item.buyerName} · {item.timeReceivedLabel}
              </Text>
            </View>

            <View style={styles.priceRow}>
              <Text style={styles.offerAmountText}>{formatUsd(item.offerAmountUsd)}</Text>
              <Text style={styles.askingAmountText}>asking {formatUsd(item.askingPriceUsd)}</Text>
            </View>

            <View style={[styles.deltaPill, deltaPillStyle(delta.kind)]}>
              <Text style={[styles.deltaPillText, deltaTextStyle(delta.kind)]}>
                {delta.glyph} {delta.label}
              </Text>
            </View>
          </View>
        </Pressable>
      );
    },
    [selectedIds, toggleSelect]
  );

  const listHeader = (
    <View style={styles.headerBlock}>
      <Text accessibilityRole="header" style={styles.screenHeading}>
        Pending Offers
      </Text>
      <Text style={styles.screenSubhead}>{subtitleText}</Text>
    </View>
  );

  const emptyState = (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateTitle}>All caught up</Text>
      <Text style={styles.emptyStateBody}>
        Every pending offer has been triaged. New offers from buyers will appear here as they come in.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.screenSafe}>
      <FlatList
        data={offers}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={emptyState}
        contentContainerStyle={[styles.listPad, offers.length === 0 && styles.listPadEmpty]}
      />

      {/* Permanently mounted — accessibilityLiveRegion never toggles. Only
          barOpen (visual chrome) and the single <Text accessibilityRole=
          "alert"> inside change across 0 selected, 1+ selected, the decline
          confirmation prompt, and the final accept/decline outcome. */}
      <View accessibilityLiveRegion="polite" style={[styles.triageBar, barOpen && styles.triageBarOpen]}>
        <Text
          accessibilityRole="alert"
          style={[styles.announceLine, !barOpen && styles.announceLineCollapsed]}
        >
          {announceText}
        </Text>

        {barOpen && barPhase === "confirmingDecline" ? (
          <View style={styles.actionRow}>
            <Pressable
              onPress={cancelDeclineConfirm}
              accessibilityRole="button"
              accessibilityLabel="Cancel"
              accessibilityHint="Keeps the selected offers pending with no changes made."
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.secondaryButtonPressed]}
            >
              <Text style={styles.secondaryButtonLabel}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={confirmDecline}
              accessibilityRole="button"
              accessibilityLabel={`Confirm decline of ${selectedCount} selected ${pluralOffers(selectedCount)}`}
              accessibilityHint="Removes the selected offers from your inbox. This can't be undone."
              style={({ pressed }) => [styles.dangerButton, pressed && styles.dangerButtonPressed]}
            >
              <Text style={styles.dangerButtonLabel}>Confirm</Text>
            </Pressable>
          </View>
        ) : barOpen ? (
          <View style={styles.actionRow}>
            <Pressable
              onPress={acceptSelected}
              accessibilityRole="button"
              accessibilityLabel={`Accept ${selectedCount} selected ${pluralOffers(selectedCount)}`}
              accessibilityHint="Immediately accepts the selected offers and removes them from this list."
              style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]}
            >
              <Text style={styles.primaryButtonLabel}>Accept selected</Text>
            </Pressable>
            <Pressable
              onPress={requestDeclineConfirm}
              accessibilityRole="button"
              accessibilityLabel={`Decline ${selectedCount} selected ${pluralOffers(selectedCount)}`}
              accessibilityHint="Opens a confirmation step before declining the selected offers."
              style={({ pressed }) => [styles.secondaryDangerButton, pressed && styles.secondaryDangerButtonPressed]}
            >
              <Text style={styles.secondaryDangerButtonLabel}>Decline selected</Text>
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
    gap: tokens.space(1),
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
  offerRow: {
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
  offerRowSelected: {
    borderColor: tokens.color.accent,
    borderWidth: 2,
    backgroundColor: tokens.color.accentBg,
  },
  offerRowPressed: {
    opacity: 0.85,
  },
  checkbox: {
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
  checkboxOn: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  checkboxGlyph: {
    color: tokens.color.onAccent,
    fontSize: 14,
    fontWeight: "700",
  },
  thumbnail: {
    width: 52,
    height: 52,
    borderRadius: tokens.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  thumbnailTag: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.faint,
  },
  swatch1: { backgroundColor: tokens.color.swatch1 },
  swatch2: { backgroundColor: tokens.color.swatch2 },
  swatch3: { backgroundColor: tokens.color.swatch3 },
  rowBody: {
    flex: 1,
    gap: tokens.space(1),
  },
  listingTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  buyerMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(2),
  },
  buyerInitialsBadge: {
    width: 22,
    height: 22,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.ink2,
    alignItems: "center",
    justifyContent: "center",
  },
  buyerInitialsText: {
    fontSize: 10,
    fontWeight: "700",
    color: tokens.color.onInk,
  },
  buyerMetaText: {
    flex: 1,
    fontSize: 12,
    color: tokens.color.faint,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: tokens.space(2),
    flexWrap: "wrap",
  },
  offerAmountText: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  askingAmountText: {
    fontSize: 12,
    color: tokens.color.faint,
    fontVariant: ["tabular-nums"],
  },
  deltaPill: {
    alignSelf: "flex-start",
    marginTop: tokens.space(1),
    paddingHorizontal: tokens.space(2),
    paddingVertical: 2,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
  },
  deltaPillText: {
    fontSize: 11,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  deltaPillAbove: {
    backgroundColor: tokens.color.successBg,
    borderColor: tokens.color.successBorder,
  },
  deltaTextAbove: {
    color: tokens.color.success,
  },
  deltaPillBelow: {
    backgroundColor: tokens.color.warningBg,
    borderColor: tokens.color.warningBorder,
  },
  deltaTextBelow: {
    color: tokens.color.warning,
  },
  deltaPillAt: {
    backgroundColor: tokens.color.bg,
    borderColor: tokens.color.border,
  },
  deltaTextAt: {
    color: tokens.color.muted,
  },
  triageBar: {
    paddingHorizontal: tokens.space(4),
    overflow: "hidden",
    height: 0,
  },
  triageBarOpen: {
    height: undefined,
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(4),
  },
  announceLine: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink,
    marginBottom: tokens.space(3),
    fontVariant: ["tabular-nums"],
  },
  // Collapses the announcement line itself (rather than unmounting the
  // live-region container it lives in) while the bar has nothing to show —
  // the Text node and its content still exist for a screen reader to read.
  announceLineCollapsed: {
    fontSize: 0,
    lineHeight: 0,
    marginBottom: 0,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(2),
  },
  primaryButton: {
    minHeight: 48,
    flex: 1,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(3),
  },
  primaryButtonPressed: {
    backgroundColor: tokens.color.ink2,
  },
  primaryButtonLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  secondaryDangerButton: {
    minHeight: 48,
    flex: 1,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.dangerBorder,
    backgroundColor: tokens.color.dangerBg,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(3),
  },
  secondaryDangerButtonPressed: {
    opacity: 0.75,
  },
  secondaryDangerButtonLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    color: tokens.color.danger,
  },
  secondaryButton: {
    minHeight: 48,
    flex: 1,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(3),
  },
  secondaryButtonPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  secondaryButtonLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    color: tokens.color.ink2,
  },
  dangerButton: {
    minHeight: 48,
    flex: 1,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.danger,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(3),
  },
  dangerButtonPressed: {
    backgroundColor: tokens.color.ink2,
  },
  dangerButtonLabel: {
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
});

export default BulkOfferTriageInboxScreen;
