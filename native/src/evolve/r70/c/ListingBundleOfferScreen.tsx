// native/src/evolve/r70/c/ListingBundleOfferScreen.tsx
//
// Listing Bundle Offer — a seller picks two or more of their OWN active
// listings out of a FlatList and folds them into a single discounted
// bundle offer. Running totals (combined individual price vs. the
// computed bundle price) update live as the selection changes; the
// terminal "Confirm bundle offer" action only ever exists once there is
// something that actually qualifies as a bundle.
//
// Band form (native/GENERATION.md §3, third form): a selection-count-
// derived contextual tray, not a boolean "bar visible" flag and not the
// blocked-workflow state machine. It does not exist at 0 selected or at 1
// selected (one item is not a bundle, so the threshold is 2, not >0) and
// only appears once selectedIds.size >= MIN_ITEMS_FOR_BUNDLE. selectedCount is
// read straight off a Set every render — there is no separate "show tray"
// boolean that could drift from the real selection.
//
// Live-region wiring (§4): `dealTray` below is mounted once, for the whole
// lifetime of the screen, with accessibilityLiveRegion="polite" fixed on
// it from the first render — it is never conditionally mounted/unmounted
// on crossing the threshold. Only its own chrome (via dealTrayOpen) and the
// single <Text accessibilityRole="alert"> inside it change across 0, 1 and
// 2+ selected. At 0-1 selected that text is an empty string, so nothing is
// announced; crossing to 2+ is the only transition a screen reader hears.
// There is exactly one live region on the whole screen.
//
// Terminal action (§4): once "Confirm bundle offer" is pressed, the confirmation
// freezes a snapshot (which listings, the bundle price) taken at that
// instant into `confirmedBundle` — it does not keep re-deriving from
// `selectedIds`, which the seller could otherwise go on changing after the
// fact. Rows belonging to a confirmed bundle stop accepting taps instead of
// silently reinterpreting a stale selection.

import React, { useCallback, useMemo, useRef, useState } from "react";
import { View, Text, Pressable, FlatList, SafeAreaView, StyleSheet } from "react-native";
import { tokens } from "../../../tokens";
import {
  OWN_ACTIVE_LISTINGS,
  MIN_ITEMS_FOR_BUNDLE,
  quoteBundle,
  wonLabel,
  type OwnListing,
  type BundleOfferQuote,
} from "./data";

type ConfirmedBundle = {
  bundleNumber: number;
  listingNames: readonly string[];
  quote: BundleOfferQuote;
};

export function ListingBundleOfferScreen() {
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());
  const [lockedIds, setLockedIds] = useState<ReadonlySet<string>>(new Set());
  const [confirmedBundle, setConfirmedBundle] = useState<ConfirmedBundle | null>(null);
  const bundleCounterRef = useRef(0);

  const selectedCount = selectedIds.size;
  const trayIsOpen = selectedCount >= MIN_ITEMS_FOR_BUNDLE;

  const selectedListings = useMemo(
    () => OWN_ACTIVE_LISTINGS.filter((listing) => selectedIds.has(listing.id)),
    [selectedIds]
  );
  const liveQuote = useMemo(() => quoteBundle(selectedListings), [selectedListings]);

  const handleToggleListing = useCallback(
    (id: string) => {
      if (lockedIds.has(id) || confirmedBundle) return;
      setSelectedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    },
    [lockedIds, confirmedBundle]
  );

  const handleConfirmBundleOffer = useCallback(() => {
    if (selectedCount < MIN_ITEMS_FOR_BUNDLE) return;
    const bundleNumber = bundleCounterRef.current + 1;
    bundleCounterRef.current = bundleNumber;
    setLockedIds((prev) => {
      const next = new Set(prev);
      selectedIds.forEach((id) => next.add(id));
      return next;
    });
    setConfirmedBundle({
      bundleNumber,
      listingNames: selectedListings.map((listing) => listing.name),
      quote: liveQuote,
    });
  }, [selectedCount, selectedIds, selectedListings, liveQuote]);

  const handleResetSelection = useCallback(() => setSelectedIds(new Set()), []);

  const handleStartNewBundle = useCallback(() => {
    setSelectedIds(new Set());
    setConfirmedBundle(null);
  }, []);

  // Recomputed every render from current state, so the live region only
  // ever reads out the present truth — never a value captured earlier.
  const announceText = useMemo(() => {
    if (confirmedBundle) {
      const { bundleNumber, listingNames, quote } = confirmedBundle;
      return `Bundle offer #${bundleNumber} confirmed with ${listingNames.length} items: ${listingNames.join(
        ", "
      )}. Bundle price ${wonLabel(quote.bundlePriceWon)}, saving ${wonLabel(quote.savingsWon)} versus selling separately.`;
    }
    if (!trayIsOpen) return "";
    const tierLabel = liveQuote.tier ? liveQuote.tier.label : "";
    return `${selectedCount} items selected for bundle${
      tierLabel ? ` · ${tierLabel}` : ""
    } · combined price ${wonLabel(liveQuote.combinedPriceWon)} · bundle price ${wonLabel(
      liveQuote.bundlePriceWon
    )}, saving ${wonLabel(liveQuote.savingsWon)}.`;
  }, [confirmedBundle, trayIsOpen, selectedCount, liveQuote]);

  const renderItem = useCallback(
    ({ item }: { item: OwnListing }) => {
      const isLocked = lockedIds.has(item.id);
      const isSelected = selectedIds.has(item.id);
      return (
        <BundleListingRow item={item} isSelected={isSelected} isLocked={isLocked} onToggle={handleToggleListing} />
      );
    },
    [lockedIds, selectedIds, handleToggleListing]
  );

  const listHeader = (
    <View style={styles.headerBlock}>
      <Text accessibilityRole="header" style={styles.screenHeading}>
        Build a Bundle Offer
      </Text>
      <Text style={styles.screenSubhead}>
        Pick {MIN_ITEMS_FOR_BUNDLE}+ of the listings below from your own closet, and we'll price them
        together as one discounted bundle buyers can purchase in a single order.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.screenSafe}>
      <FlatList
        data={OWN_ACTIVE_LISTINGS}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        contentContainerStyle={styles.listPad}
      />

      {/* Permanently mounted — accessibilityLiveRegion never toggles. Only
          dealTrayOpen (visual chrome) and announceText (the one alert Text
          inside) change across 0 / 1 / 2+ selected. */}
      <View accessibilityLiveRegion="polite" style={[styles.dealTray, trayIsOpen && styles.dealTrayOpen]}>
        <Text
          accessibilityRole="alert"
          style={[styles.tallyText, !trayIsOpen && !confirmedBundle && styles.tallyTextCollapsed]}
        >
          {announceText}
        </Text>

        {confirmedBundle ? (
          <Pressable
            onPress={handleStartNewBundle}
            accessibilityRole="button"
            accessibilityLabel="Start a new bundle"
            style={({ pressed }) => [styles.createButton, pressed && styles.createButtonPressed]}
          >
            <Text style={styles.createButtonLabel}>Start New Bundle</Text>
          </Pressable>
        ) : trayIsOpen ? (
          <View style={styles.trayActionRow}>
            <Pressable
              onPress={handleConfirmBundleOffer}
              accessibilityRole="button"
              accessibilityLabel={`Confirm bundle offer for ${selectedCount} selected items, bundle price ${wonLabel(
                liveQuote.bundlePriceWon
              )}`}
              style={({ pressed }) => [
                styles.createButton,
                styles.createButtonGrow,
                pressed && styles.createButtonPressed,
              ]}
            >
              <Text style={styles.createButtonLabel}>Confirm Bundle Offer</Text>
            </Pressable>
            <Pressable
              onPress={handleResetSelection}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Clear bundle selection"
              style={styles.resetButton}
            >
              <Text style={styles.resetButtonLabel}>{"✕"}</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

type RowProps = {
  item: OwnListing;
  isSelected: boolean;
  isLocked: boolean;
  onToggle: (id: string) => void;
};

function BundleListingRow({ item, isSelected, isLocked, onToggle }: RowProps) {
  const swatchStyle =
    item.swatchIndex === 1 ? styles.swatch1 : item.swatchIndex === 2 ? styles.swatch2 : styles.swatch3;
  const stateLabel = isLocked ? "locked into a confirmed bundle offer" : isSelected ? "selected" : "not selected";

  return (
    <Pressable
      onPress={() => onToggle(item.id)}
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, ${wonLabel(item.priceWon)}, ${stateLabel}`}
      style={({ pressed }) => [
        styles.listingRow,
        isSelected && styles.listingRowSelected,
        isLocked && styles.listingRowLocked,
        pressed && !isLocked && styles.listingRowPressed,
      ]}
    >
      <View style={[styles.selectMark, (isSelected || isLocked) && styles.selectMarkActive]}>
        {isSelected || isLocked ? <Text style={styles.selectGlyph}>{"✓"}</Text> : null}
      </View>

      <View style={[styles.swatchBox, swatchStyle]}>
        <Text style={styles.swatchGlyph}>{item.tag}</Text>
      </View>

      <View style={styles.rowBody}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.rowMeta}>
          {item.categoryLabel} · {item.conditionLabel}
        </Text>
        <View style={styles.priceLine}>
          <Text style={styles.priceLineText}>{wonLabel(item.priceWon)}</Text>
          {isLocked ? <Text style={styles.lockedNote}>In a confirmed bundle</Text> : null}
        </View>
      </View>
    </Pressable>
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
    fontSize: 15,
    lineHeight: 22,
    color: tokens.color.muted,
  },
  listingRow: {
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
  listingRowSelected: {
    borderColor: tokens.color.accent,
    borderWidth: 2,
    backgroundColor: tokens.color.accentBg,
  },
  listingRowLocked: {
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    opacity: 0.6,
  },
  listingRowPressed: {
    opacity: 0.85,
  },
  selectMark: {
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
  selectMarkActive: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  selectGlyph: {
    color: tokens.color.onAccent,
    fontSize: 14,
    fontWeight: "700",
  },
  swatchBox: {
    width: 52,
    height: 52,
    borderRadius: tokens.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  swatchGlyph: {
    fontSize: 13,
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
  rowTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  rowMeta: {
    fontSize: 12,
    color: tokens.color.faint,
  },
  priceLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(2),
    flexWrap: "wrap",
  },
  priceLineText: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  lockedNote: {
    fontSize: 12,
    fontWeight: "600",
    color: tokens.color.accent,
  },
  dealTray: {
    paddingHorizontal: tokens.space(4),
    overflow: "hidden",
    height: 0,
  },
  dealTrayOpen: {
    height: undefined,
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(4),
  },
  tallyText: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink,
    marginBottom: tokens.space(3),
    fontVariant: ["tabular-nums"],
  },
  // Collapses the announcement line itself (rather than unmounting the
  // live-region container it lives in) while the tray has nothing to show.
  tallyTextCollapsed: {
    fontSize: 0,
    lineHeight: 0,
    marginBottom: 0,
  },
  trayActionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(3),
  },
  createButton: {
    minHeight: 48,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(4),
  },
  createButtonGrow: {
    flex: 1,
  },
  createButtonPressed: {
    backgroundColor: tokens.color.ink2,
  },
  createButtonLabel: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  resetButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  resetButtonLabel: {
    fontSize: 16,
    color: tokens.color.faint,
  },
});

export default ListingBundleOfferScreen;
