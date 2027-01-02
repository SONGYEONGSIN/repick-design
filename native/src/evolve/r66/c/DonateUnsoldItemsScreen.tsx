// native/src/evolve/r66/c/DonateUnsoldItemsScreen.tsx
//
// "Donate Unsold Items to Charity" — browse the seller's own stale listings
// (unsold 90+ days) and multi-select any number of them to hand off to a
// charity partner in one action, instead of letting them keep sitting unsold.
//
// Band form: a selection-count-derived contextual bar. The bottom bar is not
// a separately tracked boolean — its presence is `pendingDonationCount > 0`,
// a value read straight off the selection set itself, so it can never drift
// out of sync with what is actually selected.

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  UNSOLD_LISTINGS,
  DONATION_ELIGIBILITY_THRESHOLD_DAYS,
  CHARITY_PARTNER_NAME,
  type UnsoldListing,
} from "./data";

const SWATCH_CYCLE = [
  tokens.color.swatch1,
  tokens.color.swatch2,
  tokens.color.swatch3,
] as const;

// How long a just-donated confirmation stays on screen before clearing itself.
const DONATION_CONFIRMATION_VISIBLE_MS = 4000;
// How long the selection bar is allowed to interrupt as an alert after the
// 0 -> 1 transition, before quietly falling back to a polite live update.
const SELECTION_ALERT_WINDOW_MS = 1200;

interface UnsoldItemRowProps {
  listing: UnsoldListing;
  swatchColor: string;
  isMarkedForDonation: boolean;
  onToggle: (id: string) => void;
}

function UnsoldItemRow({
  listing,
  swatchColor,
  isMarkedForDonation,
  onToggle,
}: UnsoldItemRowProps) {
  const handlePress = useCallback(() => onToggle(listing.id), [listing.id, onToggle]);

  return (
    <Pressable
      onPress={handlePress}
      accessible={false}
      style={({ pressed }) => [
        styles.listingRow,
        isMarkedForDonation && styles.listingRowMarked,
        pressed && styles.listingRowPressed,
      ]}
    >
      <View
        style={[styles.thumbnailSwatch, { backgroundColor: swatchColor }]}
        importantForAccessibility="no"
      />

      <View style={styles.listingDetails}>
        <Text style={styles.listingTitle} numberOfLines={2}>
          {listing.title}
        </Text>
        <View style={styles.listingMetaRow}>
          <Text style={styles.staleDaysText}>
            {listing.daysUnsold} days unsold
          </Text>
          <Text style={styles.listingMetaDivider}>{"·"}</Text>
          <Text style={styles.originalPriceText}>
            {"Originally $"}
            {listing.originalPrice}
          </Text>
        </View>
      </View>

      <Pressable
        onPress={handlePress}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isMarkedForDonation }}
        accessibilityLabel={`${listing.title}, unsold for ${listing.daysUnsold} days, originally $${listing.originalPrice}`}
        style={styles.donationCheckbox}
      >
        <View
          style={[
            styles.donationCheckboxBox,
            isMarkedForDonation && styles.donationCheckboxBoxChecked,
          ]}
        >
          {isMarkedForDonation ? (
            <Text style={styles.donationCheckmarkGlyph}>{"✓"}</Text>
          ) : null}
        </View>
      </Pressable>
    </Pressable>
  );
}

export default function DonateUnsoldItemsScreen() {
  const [donationPicks, setDonationPicks] = useState<Set<string>>(new Set());
  const [handedOffIds, setHandedOffIds] = useState<Set<string>>(new Set());
  const [donationReceipt, setDonationReceipt] = useState<
    { itemCount: number; valueTotal: number } | null
  >(null);
  const [announceSelectionAsAlert, setAnnounceSelectionAsAlert] = useState(false);

  const previousPickCountRef = useRef(0);
  const alertWindowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const receiptTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stillUnsoldListings = useMemo(
    () => UNSOLD_LISTINGS.filter((listing) => !handedOffIds.has(listing.id)),
    [handedOffIds],
  );

  const pendingDonationCount = donationPicks.size;

  const pendingDonationValue = useMemo(() => {
    let total = 0;
    for (const listing of UNSOLD_LISTINGS) {
      if (donationPicks.has(listing.id)) {
        total += listing.originalPrice;
      }
    }
    return total;
  }, [donationPicks]);

  // Detect the meaningful 0 -> 1 transition so the selection bar can announce
  // itself as an alert exactly once, rather than interrupting on every tap.
  useEffect(() => {
    if (previousPickCountRef.current === 0 && pendingDonationCount > 0) {
      setAnnounceSelectionAsAlert(true);
      if (alertWindowTimerRef.current) clearTimeout(alertWindowTimerRef.current);
      alertWindowTimerRef.current = setTimeout(() => {
        setAnnounceSelectionAsAlert(false);
      }, SELECTION_ALERT_WINDOW_MS);
    }
    previousPickCountRef.current = pendingDonationCount;
  }, [pendingDonationCount]);

  useEffect(() => {
    return () => {
      if (alertWindowTimerRef.current) clearTimeout(alertWindowTimerRef.current);
      if (receiptTimerRef.current) clearTimeout(receiptTimerRef.current);
    };
  }, []);

  const toggleDonationPick = useCallback((id: string) => {
    setDonationPicks((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handOffSelectedToCharity = useCallback(() => {
    if (pendingDonationCount === 0) return;

    const idsBeingHandedOff = Array.from(donationPicks);
    const itemCount = idsBeingHandedOff.length;
    const valueTotal = pendingDonationValue;

    setHandedOffIds((current) => {
      const next = new Set(current);
      idsBeingHandedOff.forEach((id) => next.add(id));
      return next;
    });
    // Clearing the picks is what makes the bar disappear again — there is no
    // separate "bar visible" flag to forget to flip back off.
    setDonationPicks(new Set());

    if (receiptTimerRef.current) clearTimeout(receiptTimerRef.current);
    setDonationReceipt({ itemCount, valueTotal });
    receiptTimerRef.current = setTimeout(() => {
      setDonationReceipt(null);
    }, DONATION_CONFIRMATION_VISIBLE_MS);
  }, [donationPicks, pendingDonationCount, pendingDonationValue]);

  const renderListingRow = useCallback(
    ({ item, index }: { item: UnsoldListing; index: number }) => (
      <UnsoldItemRow
        listing={item}
        swatchColor={SWATCH_CYCLE[index % SWATCH_CYCLE.length]}
        isMarkedForDonation={donationPicks.has(item.id)}
        onToggle={toggleDonationPick}
      />
    ),
    [donationPicks, toggleDonationPick],
  );

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.headerTitle}>
          Donate Unsold Items to Charity
        </Text>
        <Text style={styles.headerSubtitle}>
          {`Listings unsold for ${DONATION_ELIGIBILITY_THRESHOLD_DAYS}+ days can go to our charity partner, ${CHARITY_PARTNER_NAME}, instead of sitting in your closet.`}
        </Text>
      </View>

      {donationReceipt ? (
        <View style={styles.receiptBanner}>
          <Text
            accessibilityLiveRegion="polite"
            accessibilityRole="alert"
            style={styles.receiptBannerText}
          >
            {`Donated ${donationReceipt.itemCount} item${
              donationReceipt.itemCount === 1 ? "" : "s"
            } worth $${donationReceipt.valueTotal} to ${CHARITY_PARTNER_NAME}.`}
          </Text>
        </View>
      ) : null}

      <FlatList
        style={styles.listingList}
        contentContainerStyle={styles.listingListContent}
        data={stillUnsoldListings}
        keyExtractor={(listing) => listing.id}
        renderItem={renderListingRow}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              No stale listings left to donate — everything eligible has been
              handed off or sold.
            </Text>
          </View>
        }
      />

      {pendingDonationCount > 0 ? (
        <View style={styles.donationBar}>
          <View style={styles.donationBarSummary}>
            <Text
              accessibilityLiveRegion="polite"
              accessibilityRole={announceSelectionAsAlert ? "alert" : undefined}
              style={styles.donationBarCountText}
            >
              {`${pendingDonationCount} item${
                pendingDonationCount === 1 ? "" : "s"
              } selected`}
            </Text>
            <Text style={styles.donationBarValueText}>
              {`Original value: $${pendingDonationValue}`}
            </Text>
          </View>

          <Pressable
            onPress={handOffSelectedToCharity}
            accessibilityRole="button"
            accessibilityLabel={`Donate ${pendingDonationCount} selected item${
              pendingDonationCount === 1 ? "" : "s"
            } to ${CHARITY_PARTNER_NAME}`}
            accessibilityHint="Marks the selected items as donated and removes them from your unsold listings."
            style={({ pressed }) => [
              styles.donateActionButton,
              pressed && styles.donateActionButtonPressed,
            ]}
          >
            <Text style={styles.donateActionButtonLabel}>Donate</Text>
          </Pressable>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  header: {
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(4),
    paddingBottom: tokens.space(3),
    gap: tokens.space(1),
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  headerSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.muted,
  },
  receiptBanner: {
    marginHorizontal: tokens.space(5),
    marginBottom: tokens.space(3),
    backgroundColor: tokens.color.successBg,
    borderColor: tokens.color.successBorder,
    borderWidth: 1,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
  },
  receiptBannerText: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.success,
  },
  listingList: {
    flex: 1,
  },
  listingListContent: {
    paddingHorizontal: tokens.space(5),
    paddingBottom: tokens.space(6),
    gap: tokens.space(3),
  },
  emptyState: {
    paddingTop: tokens.space(10),
    paddingHorizontal: tokens.space(4),
    alignItems: "center",
  },
  emptyStateText: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.faint,
    textAlign: "center",
  },
  listingRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 64,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    padding: tokens.space(3),
    gap: tokens.space(3),
  },
  listingRowMarked: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accentBg,
  },
  listingRowPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  thumbnailSwatch: {
    width: 48,
    height: 48,
    borderRadius: tokens.radius.sm,
  },
  listingDetails: {
    flex: 1,
    gap: tokens.space(1),
  },
  listingTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  listingMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(1),
  },
  staleDaysText: {
    fontSize: 13,
    color: tokens.color.warning,
    fontVariant: ["tabular-nums"],
  },
  listingMetaDivider: {
    fontSize: 13,
    color: tokens.color.faint,
  },
  originalPriceText: {
    fontSize: 13,
    color: tokens.color.muted,
    fontVariant: ["tabular-nums"],
  },
  donationCheckbox: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 24,
    minHeight: 24,
  },
  donationCheckboxBox: {
    width: 24,
    height: 24,
    borderRadius: tokens.radius.sm,
    borderWidth: 2,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.color.bg,
  },
  donationCheckboxBoxChecked: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  donationCheckmarkGlyph: {
    fontSize: 14,
    lineHeight: 16,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  donationBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: tokens.space(5),
    paddingVertical: tokens.space(3),
    gap: tokens.space(3),
    backgroundColor: tokens.color.ink,
    borderTopWidth: 1,
    borderTopColor: tokens.color.ink2,
  },
  donationBarSummary: {
    flex: 1,
    gap: tokens.space(1) / 2,
  },
  donationBarCountText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onInk,
    fontVariant: ["tabular-nums"],
  },
  donationBarValueText: {
    fontSize: 13,
    color: tokens.color.onInkMuted,
    fontVariant: ["tabular-nums"],
  },
  donateActionButton: {
    minHeight: 44,
    minWidth: 96,
    paddingHorizontal: tokens.space(5),
    paddingVertical: tokens.space(3),
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  donateActionButtonPressed: {
    opacity: 0.85,
  },
  donateActionButtonLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
});
