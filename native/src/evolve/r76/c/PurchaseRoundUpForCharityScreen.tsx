// native/src/evolve/r76/c/PurchaseRoundUpForCharityScreen.tsx
//
// Buyer-facing settings screen: opt into rounding every purchase up to the
// nearest dollar and donating the difference to a chosen charity partner,
// plus a read-only running ledger of past round-up contributions.
//
// Two independent parts on one screen:
//   1. Enrollment control — a round-up switch plus a short fixed charity
//      picker (always shows which partner is currently selected).
//   2. A read-only, deterministic history ledger of past contributions.
//
// Deliberately has NO fixed bottom band. The enrollment switch IS the
// control (nothing is gated behind a separate blocked-workflow state), and
// the ledger is purely informational — a persistent band would add chrome
// without doing any work neither of those two parts already does on its
// own. See the candidate note for the full reasoning.

import React, { useState } from "react";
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
  CHARITY_PARTNERS,
  DEFAULT_CHARITY_ID,
  ROUND_UP_HISTORY,
  TOTAL_DONATED_CENTS,
  type CharityPartner,
  type RoundUpLedgerEntry,
} from "./data";

// ---- Currency formatting -------------------------------------------------
// Hand-rolled digit grouping (no Intl / toLocaleString — Hermes support for
// Intl has historically been inconsistent across platforms/versions).

function groupThousands(digits: string): string {
  let out = "";
  for (let i = 0; i < digits.length; i++) {
    out += digits[i];
    const remaining = digits.length - i - 1;
    if (remaining > 0 && remaining % 3 === 0) {
      out += ",";
    }
  }
  return out;
}

function formatUsd(cents: number): string {
  const whole = Math.round(Math.abs(cents));
  const dollars = Math.floor(whole / 100);
  const remainderCents = whole % 100;
  const centsStr = remainderCents < 10 ? `0${remainderCents}` : `${remainderCents}`;
  const sign = cents < 0 ? "-" : "";
  return `${sign}$${groupThousands(String(dollars))}.${centsStr}`;
}

// ---- Ledger row (FlatList renderItem) ------------------------------------
// Read-only row, no nested interactive children, so labeling the whole row
// as one spoken unit is safe here.

function renderHistoryItem({ item }: { item: RoundUpLedgerEntry }) {
  return (
    <View
      style={styles.historyRow}
      accessible={true}
      accessibilityLabel={`${item.date}. ${item.orderLabel}, order ${item.orderId}. Round-up plus ${formatUsd(
        item.roundUpCents
      )}. Running total donated ${formatUsd(item.runningTotalCents)}.`}
    >
      <View style={styles.historyRowTop}>
        <Text style={styles.historyDate}>{item.date}</Text>
        <Text style={styles.historyRoundUp}>+{formatUsd(item.roundUpCents)}</Text>
      </View>
      <Text style={styles.historyOrder}>
        {item.orderLabel} · Order {item.orderId}
      </Text>
      <Text style={styles.historyRunningTotal}>
        Running total donated: {formatUsd(item.runningTotalCents)}
      </Text>
    </View>
  );
}

function historyKeyExtractor(item: RoundUpLedgerEntry): string {
  return item.id;
}

export default function PurchaseRoundUpForCharityScreen() {
  const [enrolled, setEnrolled] = useState(false);
  const [selectedCharityId, setSelectedCharityId] = useState(DEFAULT_CHARITY_ID);
  // Empty until the first toggle press — this is what keeps the live region
  // from announcing anything on initial mount (mounting is not a user
  // action, so it must not fire the alert).
  const [announcement, setAnnouncement] = useState("");

  const selectedCharity: CharityPartner =
    CHARITY_PARTNERS.find((partner) => partner.id === selectedCharityId) ?? CHARITY_PARTNERS[0];

  // The round-up switch is the one genuine progress-possible/impossible
  // transition on this screen (whether contributions are being collected at
  // all), so it is the one thing that fires the live-region alert — in
  // both directions, since joining and leaving are equally real actions.
  function handleToggleEnrolled() {
    const next = !enrolled;
    setEnrolled(next);
    setAnnouncement(
      next
        ? `Round-up turned on. Purchases will now round up to the nearest dollar for ${selectedCharity.name}.`
        : "Round-up turned off. Your purchases will no longer be rounded up."
    );
  }

  // Picking a charity does not block or unblock anything on this screen —
  // it is an ordinary, instantly-reversible preference change (like picking
  // a radio option), not a commit/confirm transition, so it does not fire
  // the alert live region. The persistent status line below the switch
  // still reflects it immediately for everyone.
  function handleSelectCharity(id: string) {
    setSelectedCharityId(id);
  }

  function renderCharityRow(partner: CharityPartner) {
    const isSelected = partner.id === selectedCharityId;
    return (
      <Pressable
        key={partner.id}
        onPress={() => handleSelectCharity(partner.id)}
        accessibilityRole="radio"
        accessibilityState={{ checked: isSelected }}
        accessibilityLabel={`${partner.name}. ${partner.mission}`}
        accessibilityHint={`Selects ${partner.name} to receive your round-up donations.`}
        style={({ pressed }) => [
          styles.charityRow,
          isSelected && styles.charityRowSelected,
          pressed && styles.charityRowPressed,
        ]}
      >
        <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
          {isSelected ? <View style={styles.radioInner} /> : null}
        </View>
        <View style={styles.charityTextGroup}>
          <Text style={styles.charityName}>{partner.name}</Text>
          <Text style={styles.charityMission}>{partner.mission}</Text>
        </View>
        {isSelected ? <Text style={styles.selectedTag}>Selected</Text> : null}
      </Pressable>
    );
  }

  function renderListHeader() {
    return (
      <View style={styles.headerSection}>
        <Text accessibilityRole="header" style={styles.title}>
          Purchase Round-Up for Charity
        </Text>
        <Text style={styles.subtitle}>
          Round up the price of every purchase to the nearest dollar, and we
          donate the difference to your chosen charity partner.
        </Text>

        <View style={styles.enrollCard}>
          <View style={styles.enrollRow}>
            <View style={styles.enrollTextGroup}>
              <Text style={styles.enrollLabel}>Round up my purchases</Text>
              <Text style={styles.statusLine}>
                {enrolled
                  ? `Enrolled — rounding up to ${selectedCharity.name}.`
                  : "Not enrolled — your purchases are not being rounded up."}
              </Text>
            </View>
            <Pressable
              onPress={handleToggleEnrolled}
              accessibilityRole="switch"
              accessibilityState={{ checked: enrolled }}
              accessibilityLabel="Round up my purchases"
              accessibilityHint="Turns purchase round-up on or off."
              hitSlop={{ top: 8, bottom: 8, left: 0, right: 0 }}
              style={enrolled ? styles.toggleTrackOn : styles.toggleTrackOff}
            >
              <View style={styles.toggleThumb} />
            </Pressable>
          </View>
          <View accessibilityLiveRegion="polite" style={styles.liveRegion}>
            {announcement.length > 0 ? (
              <Text accessibilityRole="alert" style={styles.announcementText}>
                {announcement}
              </Text>
            ) : null}
          </View>
        </View>

        <Text accessibilityRole="header" style={styles.sectionLabel}>
          Choose your charity partner
        </Text>
        <View accessibilityRole="radiogroup" accessibilityLabel="Charity partner">
          {CHARITY_PARTNERS.map(renderCharityRow)}
        </View>

        <Text accessibilityRole="header" style={styles.sectionLabel}>
          Your round-up history
        </Text>
      </View>
    );
  }

  function renderListFooter() {
    return (
      <View style={styles.footerSection}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total donated to date</Text>
          <Text style={styles.totalValue}>{formatUsd(TOTAL_DONATED_CENTS)}</Text>
        </View>
        <Text style={styles.disclaimer}>
          Round-up amounts are collected on completed orders only and sent to
          your selected charity partner at the end of each month. You can
          change your charity or turn round-up off at any time.
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={ROUND_UP_HISTORY}
        keyExtractor={historyKeyExtractor}
        renderItem={renderHistoryItem}
        ListHeaderComponent={renderListHeader}
        ListFooterComponent={renderListFooter}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  listContent: {
    paddingBottom: tokens.space(10),
  },
  headerSection: {
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(5),
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  subtitle: {
    marginTop: tokens.space(2),
    fontSize: 15,
    lineHeight: 21,
    color: tokens.color.muted,
  },
  enrollCard: {
    marginTop: tokens.space(5),
    padding: tokens.space(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  enrollRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  enrollTextGroup: {
    flex: 1,
    marginRight: tokens.space(4),
  },
  enrollLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  statusLine: {
    marginTop: tokens.space(1),
    fontSize: 13,
    color: tokens.color.muted,
  },
  toggleTrackOff: {
    width: 48,
    height: 28,
    borderRadius: 14,
    paddingHorizontal: 2,
    justifyContent: "center",
    alignItems: "flex-start",
    backgroundColor: tokens.color.border,
  },
  toggleTrackOn: {
    width: 48,
    height: 28,
    borderRadius: 14,
    paddingHorizontal: 2,
    justifyContent: "center",
    alignItems: "flex-end",
    backgroundColor: tokens.color.accent,
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: tokens.color.bg,
  },
  liveRegion: {
    marginTop: tokens.space(2),
  },
  announcementText: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink2,
  },
  sectionLabel: {
    marginTop: tokens.space(6),
    marginBottom: tokens.space(3),
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  charityRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 44,
    paddingVertical: tokens.space(2),
    paddingHorizontal: tokens.space(3),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    marginBottom: tokens.space(2),
  },
  charityRowSelected: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accentBg,
  },
  charityRowPressed: {
    opacity: 0.85,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    marginRight: tokens.space(3),
  },
  radioOuterSelected: {
    borderColor: tokens.color.accent,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: tokens.color.accent,
  },
  charityTextGroup: {
    flex: 1,
  },
  charityName: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  charityMission: {
    marginTop: 2,
    fontSize: 13,
    color: tokens.color.muted,
  },
  selectedTag: {
    marginLeft: tokens.space(2),
    fontSize: 12,
    fontWeight: "600",
    color: tokens.color.accent,
  },
  historyRow: {
    paddingHorizontal: tokens.space(5),
    paddingVertical: tokens.space(3),
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.border,
  },
  historyRowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  historyDate: {
    fontSize: 13,
    color: tokens.color.faint,
  },
  historyRoundUp: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.success,
    fontVariant: ["tabular-nums"],
  },
  historyOrder: {
    marginTop: tokens.space(1),
    fontSize: 14,
    color: tokens.color.ink2,
  },
  historyRunningTotal: {
    marginTop: 2,
    fontSize: 12,
    color: tokens.color.muted,
    fontVariant: ["tabular-nums"],
  },
  footerSection: {
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(5),
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: tokens.space(3),
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: "700",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  disclaimer: {
    marginTop: tokens.space(2),
    fontSize: 12,
    lineHeight: 17,
    color: tokens.color.faint,
  },
});
