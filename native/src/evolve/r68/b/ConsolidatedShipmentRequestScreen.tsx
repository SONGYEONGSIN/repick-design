// native/src/evolve/r68/b/ConsolidatedShipmentRequestScreen.tsx
//
// Consolidated Shipment Request — a buyer's view of one seller's pending
// (purchased, not-yet-shipped) orders. Pick 2 or more and ask that seller
// to pack them into a single outbound parcel instead of shipping each one
// separately.
//
// Mechanism: this reuses the selection-count-derived contextual bar *form*
// already sanctioned in this codebase (production BulkRelistScreen; past
// evolve rounds). The reuse here is deliberately literal about the gating
// threshold — a consolidation only ever means something at 2+ items, so
// the bar is withheld not just at 0 selected but at 1 selected too. No
// multi-step wizard: pressing the bar's call to action commits immediately
// (the estimate is a deterministic lookup, not something a human reviews
// later) and the same bar swaps its content to a terminal confirmation.
//
// Live-region structure: the bottom `contextualBar` View below is mounted
// unconditionally on first render and keeps accessibilityLiveRegion=
// "polite" for the screen's entire lifetime; only its visual chrome
// (height/padding/border, via contextualBarActive) and the <Text> inside it
// (announcementText) ever change. The confirmation sentence is never
// introduced by mounting a fresh container in the same commit as its own
// text, which is what would make the announcement unreliable.

import React, { useCallback, useMemo, useRef, useState } from "react";
import { View, Text, Pressable, FlatList, SafeAreaView, StyleSheet } from "react-native";
import { tokens } from "../../../tokens";
import {
  getPendingPurchasesForSeller,
  otherNonQualifyingSellers,
  estimateConsolidatedShipment,
  formatWon,
  formatWeight,
  MIN_CONSOLIDATE_COUNT,
  TARGET_SELLER_ID,
  type PendingPurchase,
} from "./data";

type ConfirmedRequest = {
  requestNumber: number;
  itemCount: number;
  estimate: ReturnType<typeof estimateConsolidatedShipment>;
};

export function ConsolidatedShipmentRequestScreen() {
  const items = useMemo(() => getPendingPurchasesForSeller(TARGET_SELLER_ID), []);
  const sellerName = items[0]?.sellerName ?? "This seller";
  const otherSellers = useMemo(() => otherNonQualifyingSellers(TARGET_SELLER_ID), []);

  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());
  const [includedInRequest, setIncludedInRequest] = useState<Readonly<Record<string, number>>>({});
  const [confirmedRequest, setConfirmedRequest] = useState<ConfirmedRequest | null>(null);
  const requestCounterRef = useRef(0);

  const selectedCount = selectedIds.size;
  const barIsActive = selectedCount >= MIN_CONSOLIDATE_COUNT;

  const selectedItems = useMemo(
    () => items.filter((item) => selectedIds.has(item.id)),
    [items, selectedIds]
  );
  const liveEstimate = useMemo(() => estimateConsolidatedShipment(selectedItems), [selectedItems]);

  const handleToggleItem = useCallback(
    (id: string) => {
      // A row already folded into a sent request, or the screen sitting in
      // its terminal confirmation state, doesn't accept new taps until the
      // buyer explicitly starts a fresh selection.
      if (includedInRequest[id] !== undefined || confirmedRequest) return;
      setSelectedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    },
    [includedInRequest, confirmedRequest]
  );

  const handleRequestConsolidation = useCallback(() => {
    if (selectedCount < MIN_CONSOLIDATE_COUNT) return;
    const requestNumber = requestCounterRef.current + 1;
    requestCounterRef.current = requestNumber;
    setIncludedInRequest((prev) => {
      const next = { ...prev };
      selectedIds.forEach((id) => {
        next[id] = requestNumber;
      });
      return next;
    });
    setConfirmedRequest({
      requestNumber,
      itemCount: selectedCount,
      estimate: liveEstimate,
    });
  }, [selectedCount, selectedIds, liveEstimate]);

  const handleClearSelection = useCallback(() => setSelectedIds(new Set()), []);

  const handleStartNewSelection = useCallback(() => {
    setSelectedIds(new Set());
    setConfirmedRequest(null);
  }, []);

  // The announced sentence, recomputed on every render so it always
  // reflects current state rather than a snapshot taken at some earlier
  // count.
  const announcementText = useMemo(() => {
    if (confirmedRequest) {
      const { requestNumber, itemCount, estimate } = confirmedRequest;
      const savingsPhrase =
        estimate.estimatedSavingsWon > 0
          ? ` — about ${formatWon(estimate.estimatedSavingsWon)} less than shipping separately`
          : "";
      return `Consolidation request #${requestNumber} sent to ${sellerName}: ${itemCount} items will ship together, estimated shipping ${formatWon(
        estimate.consolidatedShippingCostWon
      )}${savingsPhrase}.`;
    }
    if (!barIsActive) return "";
    const savingsPhrase =
      liveEstimate.estimatedSavingsWon > 0
        ? `, saving ${formatWon(liveEstimate.estimatedSavingsWon)} versus shipping separately`
        : "";
    return `${selectedCount} pending purchases selected · ${formatWeight(
      liveEstimate.totalWeightGrams
    )} combined weight · estimated shipping ${formatWon(
      liveEstimate.consolidatedShippingCostWon
    )}${savingsPhrase}.`;
  }, [confirmedRequest, barIsActive, selectedCount, liveEstimate, sellerName]);

  const renderItem = useCallback(
    ({ item }: { item: PendingPurchase }) => {
      const requestNumber = includedInRequest[item.id];
      const isIncluded = requestNumber !== undefined;
      const isSelected = selectedIds.has(item.id);
      return (
        <PendingPurchaseRow
          item={item}
          isSelected={isSelected}
          isIncluded={isIncluded}
          includedRequestNumber={requestNumber}
          onToggle={handleToggleItem}
        />
      );
    },
    [includedInRequest, selectedIds, handleToggleItem]
  );

  const listHeader = (
    <View style={styles.headerBlock}>
      <Text accessibilityRole="header" style={styles.headerTitle}>
        Request Consolidated Shipment
      </Text>
      <Text style={styles.headerSubtitle}>
        {sellerName} owes you {items.length} pending{" "}
        {items.length === 1 ? "purchase" : "purchases"} that {items.length === 1 ? "hasn't" : "haven't"}{" "}
        shipped yet. Select {MIN_CONSOLIDATE_COUNT} or more below to ask {sellerName} to pack them into
        one outbound package.
      </Text>
      {otherSellers.map((other) => (
        <Text key={other.sellerId} style={styles.otherSellerNote}>
          You also have {other.pendingCount} pending purchase{other.pendingCount === 1 ? "" : "s"} with{" "}
          {other.sellerName} — not enough yet to consolidate there.
        </Text>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.screenRoot}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No pending purchases with this seller right now.</Text>
        }
      />

      {/* Permanently mounted from first render — accessibilityLiveRegion
          never toggles on/off; only announcementText and the chrome below
          it change. Visually inert (zero height) until the bar is active. */}
      <View
        accessibilityLiveRegion="polite"
        style={[styles.contextualBar, (barIsActive || confirmedRequest) && styles.contextualBarActive]}
      >
        <Text accessibilityRole="alert" style={styles.announceText}>
          {announcementText}
        </Text>

        {confirmedRequest ? (
          <Pressable
            onPress={handleStartNewSelection}
            accessibilityRole="button"
            accessibilityLabel="Start a new selection"
            style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]}
          >
            <Text style={styles.primaryButtonLabel}>Done</Text>
          </Pressable>
        ) : barIsActive ? (
          <View style={styles.activeRow}>
            <Pressable
              onPress={handleRequestConsolidation}
              accessibilityRole="button"
              accessibilityLabel={`Request consolidated shipment for ${selectedCount} items`}
              style={({ pressed }) => [
                styles.primaryButton,
                styles.primaryButtonGrow,
                pressed && styles.primaryButtonPressed,
              ]}
            >
              <Text style={styles.primaryButtonLabel}>Request Consolidated Shipment</Text>
            </Pressable>
            <Pressable
              onPress={handleClearSelection}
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

type RowProps = {
  item: PendingPurchase;
  isSelected: boolean;
  isIncluded: boolean;
  includedRequestNumber: number | undefined;
  onToggle: (id: string) => void;
};

function PendingPurchaseRow({ item, isSelected, isIncluded, includedRequestNumber, onToggle }: RowProps) {
  const swatchStyle =
    item.swatchIndex === 1
      ? styles.swatch1
      : item.swatchIndex === 2
        ? styles.swatch2
        : styles.swatch3;
  const stateLabel = isIncluded
    ? `included in consolidation request ${includedRequestNumber}`
    : isSelected
      ? "selected"
      : "not selected";

  return (
    <Pressable
      onPress={() => onToggle(item.id)}
      accessibilityRole="button"
      accessibilityLabel={`${item.title}, ${formatWon(item.priceWon)}, ${stateLabel}`}
      style={({ pressed }) => [
        styles.row,
        isSelected && styles.rowSelected,
        isIncluded && styles.rowIncluded,
        pressed && !isIncluded && styles.rowPressed,
      ]}
    >
      <Pressable
        onPress={() => onToggle(item.id)}
        hitSlop={10}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isSelected || isIncluded, disabled: isIncluded }}
        accessibilityLabel={`Select ${item.title}`}
        style={[styles.checkbox, (isSelected || isIncluded) && styles.checkboxChecked]}
      >
        {isSelected || isIncluded ? <Text style={styles.checkmark}>{"✓"}</Text> : null}
      </Pressable>

      <View style={[styles.thumb, swatchStyle]} />

      <View style={styles.rowBody}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.rowMeta}>
          {item.categoryLabel} · {formatWeight(item.weightGrams)} · {item.orderCode}
        </Text>
        <View style={styles.rowFooterLine}>
          <Text style={styles.rowPrice}>{formatWon(item.priceWon)}</Text>
          <Text style={styles.rowDate}>Purchased {item.purchasedOnLabel}</Text>
        </View>
        {isIncluded ? (
          <View style={styles.includedBadge}>
            <Text style={styles.includedBadgeText}>Shipping together · Request #{includedRequestNumber}</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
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
    gap: tokens.space(2),
  },
  headerTitle: {
    fontSize: 26,
    lineHeight: 33,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  headerSubtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: tokens.color.muted,
  },
  otherSellerNote: {
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.faint,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 21,
    color: tokens.color.muted,
    textAlign: "center",
    paddingTop: tokens.space(8),
  },
  row: {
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
  rowSelected: {
    borderColor: tokens.color.accent,
    borderWidth: 2,
  },
  rowIncluded: {
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.accentBg,
  },
  rowPressed: {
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
  checkboxChecked: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  checkmark: {
    color: tokens.color.onAccent,
    fontSize: 14,
    fontWeight: "700",
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: tokens.radius.sm,
  },
  swatch1: { backgroundColor: tokens.color.swatch1 },
  swatch2: { backgroundColor: tokens.color.swatch2 },
  swatch3: { backgroundColor: tokens.color.swatch3 },
  rowBody: {
    flex: 1,
    gap: tokens.space(1),
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  rowMeta: {
    fontSize: 12,
    color: tokens.color.faint,
  },
  rowFooterLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(2),
    flexWrap: "wrap",
  },
  rowPrice: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  rowDate: {
    fontSize: 12,
    color: tokens.color.faint,
  },
  includedBadge: {
    alignSelf: "flex-start",
    marginTop: tokens.space(1),
    paddingHorizontal: tokens.space(2),
    paddingVertical: 2,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.accent,
  },
  includedBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: tokens.color.accent,
  },
  contextualBar: {
    paddingHorizontal: tokens.space(4),
    overflow: "hidden",
    height: 0,
  },
  contextualBarActive: {
    height: undefined,
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(4),
  },
  announceText: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink,
    marginBottom: tokens.space(3),
    fontVariant: ["tabular-nums"],
  },
  activeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(3),
  },
  primaryButton: {
    minHeight: 48,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(4),
  },
  primaryButtonGrow: {
    flex: 1,
  },
  primaryButtonPressed: {
    backgroundColor: tokens.color.ink2,
  },
  primaryButtonLabel: {
    fontSize: 15,
    lineHeight: 21,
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

export default ConsolidatedShipmentRequestScreen;
