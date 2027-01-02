// native/src/evolve/r74/b/CarbonOffsetImpactScreen.tsx
//
// "Track Your Carbon-Offset Impact" — a read-only lifetime record of the
// CO2 a seller's completed trades have avoided versus buying new. The
// trade history itself is final and cannot be edited here; the one real,
// always-available action on this screen is filtering the per-trade list
// by category — there is no blocked/ready/submitted workflow to gate.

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
import {
  ALL_TRADES_FILTER_LABEL,
  CATEGORY_FILTER_OPTIONS,
  CATEGORY_TOTALS,
  COMPLETED_TRADES,
  METHODOLOGY_NOTE,
  milesNotDrivenEquivalent,
  totalCo2AvoidedKg,
  type CompletedTrade,
} from "./data";

function TradeRow({ trade }: { trade: CompletedTrade }) {
  return (
    <View style={styles.tradeRow}>
      <View style={styles.tradeRowMain}>
        <Text style={styles.tradeItemName}>{trade.itemName}</Text>
        <Text style={styles.tradeCategoryTag}>{trade.category}</Text>
      </View>
      <Text
        style={styles.tradeCo2Value}
        accessibilityLabel={`${trade.co2AvoidedKg} kilograms of CO2 avoided`}
      >
        -{trade.co2AvoidedKg} kg
      </Text>
    </View>
  );
}

function ImpactHeader() {
  return (
    <View style={styles.headerBlock}>
      <Text accessibilityRole="header" style={styles.screenHeading}>
        Track Your Carbon-Offset Impact
      </Text>
      <Text style={styles.screenSubheading}>
        A running record of the CO2 your completed trades on repick have
        avoided compared to buying each item new.
      </Text>

      <View style={styles.totalCard}>
        <Text
          style={styles.totalFigure}
          accessibilityLabel={`${totalCo2AvoidedKg} kilograms of CO2 avoided in total`}
        >
          {totalCo2AvoidedKg} kg
        </Text>
        <Text style={styles.totalCaption}>Total CO2 avoided</Text>
        <View style={styles.equivalenceStrip}>
          <Text style={styles.equivalenceText}>
            Equivalent to not driving{" "}
            <Text style={styles.equivalenceNumber}>
              {milesNotDrivenEquivalent.toLocaleString("en-US")}
            </Text>{" "}
            miles
          </Text>
        </View>
      </View>

      <View style={styles.categoryTotalsSection}>
        <Text style={styles.categoryTotalsTitle}>By category</Text>
        {CATEGORY_TOTALS.map((total) => (
          <View key={total.category} style={styles.categoryTotalRow}>
            <Text style={styles.categoryTotalLabel}>{total.category}</Text>
            <Text style={styles.categoryTotalDetail}>
              {total.tradeCount} {total.tradeCount === 1 ? "trade" : "trades"}
              {"  ·  "}
              {total.co2AvoidedKg} kg CO2
            </Text>
          </View>
        ))}
      </View>

      <Text style={styles.methodologyNote}>{METHODOLOGY_NOTE}</Text>

      <Text style={styles.tradeListTitle}>Completed trades</Text>
    </View>
  );
}

export default function CarbonOffsetImpactScreen() {
  const [activeCategory, setActiveCategory] = useState<string>(
    ALL_TRADES_FILTER_LABEL,
  );

  const filteredTrades = useMemo(() => {
    if (activeCategory === ALL_TRADES_FILTER_LABEL) {
      return COMPLETED_TRADES;
    }
    return COMPLETED_TRADES.filter((trade) => trade.category === activeCategory);
  }, [activeCategory]);

  return (
    <SafeAreaView style={styles.root}>
      <FlatList
        style={styles.listArea}
        contentContainerStyle={styles.listContent}
        data={filteredTrades}
        keyExtractor={(trade) => trade.id}
        renderItem={({ item }) => <TradeRow trade={item} />}
        ListHeaderComponent={ImpactHeader}
        ItemSeparatorComponent={() => <View style={styles.tradeRowSeparator} />}
      />

      <View style={styles.actionBar}>
        <View style={styles.filterStatusZone} accessibilityLiveRegion="polite">
          <Text accessibilityRole="alert" style={styles.filterStatusText}>
            Showing {filteredTrades.length} of {COMPLETED_TRADES.length} trades
            {activeCategory === ALL_TRADES_FILTER_LABEL ? "" : ` — ${activeCategory}`}
          </Text>
        </View>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={CATEGORY_FILTER_OPTIONS}
          keyExtractor={(label) => label}
          contentContainerStyle={styles.filterChipsRow}
          renderItem={({ item: label }) => {
            const isActive = label === activeCategory;
            return (
              <Pressable
                onPress={() => setActiveCategory(label)}
                accessibilityRole="button"
                accessibilityLabel={`Filter trades by ${label}`}
                accessibilityState={{ selected: isActive }}
                // Chip visual height ≈ 8px top/bottom padding (tokens.space(2))
                // + ~17px of 13px text ≈ 33pt, short of the 44pt target by
                // ~11pt, so 6pt is added top and bottom. Chips sit in a row
                // with an 8px (tokens.space(2)) gap between them, so only
                // half that gap (4pt) is added left/right to avoid two
                // adjacent chips' hit areas overlapping.
                hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
                style={[styles.filterChip, isActive && styles.filterChipActive]}
              >
                <Text
                  style={[
                    styles.filterChipLabel,
                    isActive && styles.filterChipLabelActive,
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  listArea: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(5),
    paddingBottom: tokens.space(28),
  },
  headerBlock: {
    marginBottom: tokens.space(2),
  },
  screenHeading: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  screenSubheading: {
    fontSize: 14,
    color: tokens.color.muted,
    lineHeight: 20,
    marginBottom: tokens.space(5),
  },
  totalCard: {
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
    backgroundColor: tokens.color.successBg,
    borderRadius: tokens.radius.md,
    paddingVertical: tokens.space(5),
    paddingHorizontal: tokens.space(4),
    alignItems: "center",
    marginBottom: tokens.space(5),
  },
  totalFigure: {
    fontSize: 34,
    fontWeight: "700",
    color: tokens.color.success,
    fontVariant: ["tabular-nums"],
  },
  totalCaption: {
    fontSize: 13,
    color: tokens.color.ink2,
    marginTop: tokens.space(1),
  },
  equivalenceStrip: {
    marginTop: tokens.space(4),
    paddingTop: tokens.space(3),
    borderTopWidth: 1,
    borderTopColor: tokens.color.successBorder,
    width: "100%",
    alignItems: "center",
  },
  equivalenceText: {
    fontSize: 13,
    color: tokens.color.ink2,
  },
  equivalenceNumber: {
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
    color: tokens.color.ink,
  },
  categoryTotalsSection: {
    marginBottom: tokens.space(5),
  },
  categoryTotalsTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
    marginBottom: tokens.space(2),
  },
  categoryTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: tokens.space(2),
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.border,
  },
  categoryTotalLabel: {
    fontSize: 14,
    color: tokens.color.ink2,
  },
  categoryTotalDetail: {
    fontSize: 13,
    color: tokens.color.muted,
    fontVariant: ["tabular-nums"],
  },
  methodologyNote: {
    fontSize: 12,
    color: tokens.color.faint,
    lineHeight: 17,
    marginBottom: tokens.space(5),
  },
  tradeListTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  tradeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: tokens.space(3),
  },
  tradeRowSeparator: {
    height: 1,
    backgroundColor: tokens.color.border,
  },
  tradeRowMain: {
    flexShrink: 1,
    paddingRight: tokens.space(3),
  },
  tradeItemName: {
    fontSize: 15,
    color: tokens.color.ink,
    marginBottom: tokens.space(1) / 2,
  },
  tradeCategoryTag: {
    fontSize: 12,
    color: tokens.color.faint,
  },
  tradeCo2Value: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.success,
    fontVariant: ["tabular-nums"],
  },
  actionBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: tokens.color.bg,
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    paddingTop: tokens.space(2),
    paddingBottom: tokens.space(4),
  },
  filterStatusZone: {
    minHeight: tokens.space(5),
    justifyContent: "center",
    paddingHorizontal: tokens.space(4),
  },
  filterStatusText: {
    fontSize: 12,
    color: tokens.color.muted,
  },
  filterChipsRow: {
    paddingHorizontal: tokens.space(4),
    gap: tokens.space(2),
  },
  filterChip: {
    minHeight: 32,
    paddingVertical: tokens.space(2),
    paddingHorizontal: tokens.space(3),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    justifyContent: "center",
  },
  filterChipActive: {
    backgroundColor: tokens.color.accentBg,
    borderColor: tokens.color.accent,
  },
  filterChipLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: tokens.color.muted,
  },
  filterChipLabelActive: {
    color: tokens.color.accent,
    fontWeight: "600",
  },
});
