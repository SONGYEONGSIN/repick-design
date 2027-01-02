// native/src/evolve/r69/b/AnnualTransactionSummaryScreen.tsx
//
// "Your annual transaction summary" — a completed, already-issued document
// view of a seller's full-year sales totals, platform fees and net payout,
// broken down by month. This is a Form 2 screen (persistent read-only
// action bar): the document already exists and is final, there is nothing
// "blocked" to report, so the bottom band is a permanent action bar with a
// single real action (Share.share) rather than a blocked-workflow state
// machine.

import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Share,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  MONTHLY_RECORDS,
  MonthlyRecord,
  YEAR_LABEL,
  ANNUAL_SALES_TOTAL,
  ANNUAL_FEES_TOTAL,
  ANNUAL_NET_PAYOUT,
  DOCUMENT_ID,
  ISSUED_DATE_LABEL,
  ITEMS_SOLD_COUNT,
} from "./data";

function formatWon(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  const digits = Math.abs(Math.round(amount)).toString();
  let grouped = "";
  for (let i = 0; i < digits.length; i++) {
    const posFromEnd = digits.length - i;
    grouped += digits[i];
    if (posFromEnd > 1 && posFromEnd % 3 === 1) grouped += ",";
  }
  return `${sign}₩ ${grouped}`;
}

type ShareStatus = { text: string } | null;

export default function AnnualTransactionSummaryScreen() {
  const [shareStatus, setShareStatus] = useState<ShareStatus>(null);

  const handleShare = useCallback(async () => {
    const message =
      `Repick ${YEAR_LABEL} annual transaction summary\n` +
      `Document ${DOCUMENT_ID}\n` +
      `Sales total: ${formatWon(ANNUAL_SALES_TOTAL)}\n` +
      `Platform fees: ${formatWon(ANNUAL_FEES_TOTAL)}\n` +
      `Net payout: ${formatWon(ANNUAL_NET_PAYOUT)}`;
    try {
      const result = await Share.share({
        message,
        title: `Repick ${YEAR_LABEL} annual summary`,
      });
      if (result.action === Share.dismissedAction) {
        setShareStatus({ text: "Share sheet dismissed." });
      } else {
        setShareStatus({ text: "Summary shared." });
      }
    } catch {
      setShareStatus({ text: "Could not open the share sheet." });
    }
  }, []);

  const renderMonthRow = useCallback(
    ({ item }: { item: MonthlyRecord }) => (
      <View style={styles.monthRow}>
        <Text style={styles.monthLabel}>{item.label}</Text>
        <View style={styles.totalsRow}>
          <View style={styles.monthFigure}>
            <Text style={styles.monthFigureLabel}>Sales</Text>
            <Text style={styles.monthFigureValue}>{formatWon(item.sales)}</Text>
          </View>
          <View style={styles.monthFigure}>
            <Text style={styles.monthFigureLabel}>Fee</Text>
            <Text style={styles.monthFigureValueMuted}>-{formatWon(item.fee)}</Text>
          </View>
          <View style={styles.monthFigure}>
            <Text style={styles.monthFigureLabel}>Net</Text>
            <Text style={styles.monthFigureValueAccent}>{formatWon(item.net)}</Text>
          </View>
        </View>
      </View>
    ),
    []
  );

  const listHeader = (
    <View>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Annual transaction summary
        </Text>
        <Text style={styles.docMeta}>
          Document {DOCUMENT_ID} · Issued {ISSUED_DATE_LABEL}
        </Text>
      </View>

      <View style={styles.annualCard}>
        <Text style={styles.netHeroLabel}>Net payout, {YEAR_LABEL}</Text>
        <Text style={styles.netHeroValue}>
          {formatWon(ANNUAL_NET_PAYOUT)}
        </Text>

        <View style={styles.divider} />

        <View style={styles.totalsRow}>
          <View style={styles.monthFigure}>
            <Text style={styles.monthFigureLabel}>Sales total</Text>
            <Text style={styles.annualSubValue}>
              {formatWon(ANNUAL_SALES_TOTAL)}
            </Text>
          </View>
          <View style={styles.monthFigure}>
            <Text style={styles.monthFigureLabel}>Platform fees</Text>
            <Text style={styles.annualSubValue}>
              -{formatWon(ANNUAL_FEES_TOTAL)}
            </Text>
          </View>
          <View style={styles.monthFigure}>
            <Text style={styles.monthFigureLabel}>Items sold</Text>
            <Text style={styles.annualSubValue}>
              {ITEMS_SOLD_COUNT}
            </Text>
          </View>
        </View>
      </View>

      <Text style={styles.sectionHeading} accessibilityRole="header">
        Monthly breakdown
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        style={styles.screen}
        data={MONTHLY_RECORDS}
        keyExtractor={(item) => item.key}
        renderItem={renderMonthRow}
        ListHeaderComponent={listHeader}
        ItemSeparatorComponent={() => <View style={styles.rowSeparator} />}
        contentContainerStyle={styles.listContent}
      />

      <View style={styles.shareBar}>
        <View
          style={shareStatus ? styles.shareStatusWrap : styles.shareStatusHidden}
          accessibilityLiveRegion="polite"
        >
          {shareStatus ? (
            <Text style={styles.shareStatusText}>{shareStatus.text}</Text>
          ) : null}
        </View>
        <Pressable
          onPress={handleShare}
          accessibilityRole="button"
          accessibilityLabel="Share summary"
          accessibilityHint="Opens the share sheet with your annual sales, fees and net payout totals"
          style={({ pressed }) => [styles.shareButton, pressed && styles.shareButtonPressed]}
        >
          <Text style={styles.shareButtonText}>Share summary</Text>
        </Pressable>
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
    backgroundColor: tokens.color.bg,
  },
  listContent: {
    paddingBottom: tokens.space(8),
  },
  header: {
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(6),
    paddingBottom: tokens.space(4),
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  docMeta: {
    marginTop: tokens.space(1),
    fontSize: 13,
    color: tokens.color.faint,
  },
  annualCard: {
    marginHorizontal: tokens.space(5),
    padding: tokens.space(5),
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.ink,
  },
  netHeroLabel: {
    fontSize: 13,
    color: tokens.color.onInkMuted,
  },
  netHeroValue: {
    marginTop: tokens.space(1),
    fontSize: 32,
    fontWeight: "700",
    color: tokens.color.onInk,
    fontVariant: ["tabular-nums"],
  },
  divider: {
    marginTop: tokens.space(4),
    marginBottom: tokens.space(4),
    height: 1,
    backgroundColor: "rgba(255,255,255,0.14)",
  },
  totalsRow: {
    flexDirection: "row",
  },
  monthFigure: {
    flex: 1,
  },
  monthFigureLabel: {
    fontSize: 12,
    color: tokens.color.onInkMuted,
  },
  annualSubValue: {
    marginTop: tokens.space(1),
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.onInk,
    fontVariant: ["tabular-nums"],
  },
  sectionHeading: {
    marginTop: tokens.space(6),
    marginBottom: tokens.space(2),
    marginHorizontal: tokens.space(5),
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  monthRow: {
    paddingHorizontal: tokens.space(5),
    paddingVertical: tokens.space(3),
  },
  monthLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink2,
    marginBottom: tokens.space(2),
  },
  monthFigureValue: {
    marginTop: tokens.space(1),
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  monthFigureValueMuted: {
    marginTop: tokens.space(1),
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.muted,
  },
  monthFigureValueAccent: {
    marginTop: tokens.space(1),
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.accent,
  },
  rowSeparator: {
    height: 1,
    marginHorizontal: tokens.space(5),
    backgroundColor: tokens.color.border,
  },
  shareBar: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(5),
  },
  shareStatusWrap: {
    marginBottom: tokens.space(2),
  },
  shareStatusHidden: {
    height: 0,
  },
  shareStatusText: {
    fontSize: 13,
    color: tokens.color.muted,
  },
  shareButton: {
    backgroundColor: tokens.color.accent,
    borderRadius: tokens.radius.md,
    paddingVertical: tokens.space(3),
    alignItems: "center",
  },
  shareButtonPressed: {
    opacity: 0.85,
  },
  shareButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
});
