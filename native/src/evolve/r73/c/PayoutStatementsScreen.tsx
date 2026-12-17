// native/src/evolve/r73/c/PayoutStatementsScreen.tsx
// auto-native-r73, candidate c — "Download Your Seller Payout Statements"
//
// A read-only history of past PAYOUT SETTLEMENTS: one row per period the
// marketplace has already closed out and actually transferred money for.
// Each row's four headline figures — gross sales, fees, refunds, net
// payout — plus the date the transfer landed are the whole point of the
// screen, so they sit in the card's body, visible with zero taps. Nothing
// here is blocked or pending (GENERATION §3: "이미 끝난 결과를 보여주는
// read-only 기록 화면"), so there is no bottom state-machine band. Instead
// every row carries its own always-mounted action row with two real
// actions: toggling the fee/refund breakdown open, and downloading the
// statement — neither is a dead end waiting to be explained.
//
// Live region discipline: exactly one shared announcement strip sits above
// the list and carries accessibilityLiveRegion="polite"; only it ever gets
// accessibilityRole="alert", and only when a download actually resolves.
// Opening/closing a row's breakdown is a plain re-render with no live
// region attached, per the open delta on not over-announcing selection
// churn.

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
  PAYOUT_STATEMENTS,
  LIFETIME_NET_PAYOUT_TOTAL,
  BANK_DESTINATION,
  DOWNLOAD_CONFIRM_VISIBLE_MS,
  formatKRW,
  type PayoutStatementRecord,
} from "./data";

export function PayoutStatementsScreen() {
  const [openBreakdownIds, setOpenBreakdownIds] = useState<ReadonlySet<string>>(
    () => new Set()
  );
  // Exactly one save confirmation is live at a time, mirrored into the
  // shared notice's text below so two outcomes can never announce at once.
  const [savedId, setSavedId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState<string>("");
  const revertTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (revertTimerRef.current) clearTimeout(revertTimerRef.current);
    };
  }, []);

  const toggleBreakdown = useCallback((id: string) => {
    setOpenBreakdownIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleDownload = useCallback((statement: PayoutStatementRecord) => {
    if (revertTimerRef.current) clearTimeout(revertTimerRef.current);
    setSavedId(statement.id);
    setAnnouncement(
      `Payout statement for ${statement.periodLabel} saved — ${statement.fileFormatLabel}, ${statement.fileSizeLabel}.`
    );
    revertTimerRef.current = setTimeout(() => {
      setSavedId(null);
      setAnnouncement("");
      revertTimerRef.current = null;
    }, DOWNLOAD_CONFIRM_VISIBLE_MS);
  }, []);

  const statementCount = PAYOUT_STATEMENTS.length;

  const listHeader = useMemo(
    () => (
      <View style={styles.headerBlock}>
        <Text accessibilityRole="header" style={styles.screenTitle}>
          Payout Statements
        </Text>
        <Text style={styles.screenSubtitle}>
          Monthly settlement records of your gross sales, fees, refunds and
          net payout, matched to the bank transfer that paid each one out.
        </Text>

        <View
          style={styles.lifetimeCard}
          accessibilityRole="summary"
          accessibilityLabel={`Lifetime net payout ${formatKRW(
            LIFETIME_NET_PAYOUT_TOTAL
          )} across ${statementCount} statements, paid to ${BANK_DESTINATION.bankName} ending ${BANK_DESTINATION.accountLast4}`}
        >
          <Text style={styles.lifetimeLabel}>LIFETIME NET PAYOUT</Text>
          <Text style={styles.lifetimeValue}>
            {formatKRW(LIFETIME_NET_PAYOUT_TOTAL)}
          </Text>
          <Text style={styles.lifetimeCaption}>
            Across {statementCount} statements · paid to{" "}
            {BANK_DESTINATION.bankName} ····{BANK_DESTINATION.accountLast4}
          </Text>
        </View>

        <View
          style={[
            styles.ledgerNoticeSlot,
            announcement.length > 0 && styles.ledgerNoticeSlotOpen,
          ]}
          accessibilityLiveRegion="polite"
        >
          {announcement.length > 0 ? (
            <Text accessibilityRole="alert" style={styles.ledgerNoticeText}>
              {announcement}
            </Text>
          ) : null}
        </View>

        <Text style={styles.listSectionLabel} accessibilityRole="header">
          Statement history
        </Text>
      </View>
    ),
    [announcement, statementCount]
  );

  const renderItem = useCallback(
    ({ item }: { item: PayoutStatementRecord }) => {
      const isOpen = openBreakdownIds.has(item.id);
      const isJustSaved = savedId === item.id;
      const totalFees = item.sellingFeeAmount + item.processingFeeAmount;

      return (
        <View style={styles.statementCard}>
          <View style={styles.statementTopRow}>
            <Text style={styles.periodLabel}>{item.periodLabel}</Text>
            <Text style={styles.statementIdLabel}>{item.statementId}</Text>
          </View>
          <Text style={styles.paidOutLine}>
            Paid out {item.paidOutDateLabel} to {BANK_DESTINATION.bankName}{" "}
            ····{BANK_DESTINATION.accountLast4}
          </Text>
          <Text style={styles.orderCountLine}>
            {item.settledOrderCount} orders settled
            {item.refundedOrderCount > 0
              ? ` · ${item.refundedOrderCount} refunded`
              : ""}
          </Text>

          <View style={styles.metricsGrid}>
            <MetricCell label="Gross sales" value={formatKRW(item.grossSalesAmount)} />
            <MetricCell label="Fees" value={`-${formatKRW(totalFees)}`} tone="negative" />
            <MetricCell
              label="Refunds"
              value={item.refundsAmount > 0 ? `-${formatKRW(item.refundsAmount)}` : formatKRW(0)}
              tone={item.refundsAmount > 0 ? "negative" : "neutral"}
            />
            <MetricCell
              label="Net payout"
              value={formatKRW(item.netPayoutAmount)}
              tone="emphasis"
            />
          </View>

          {isOpen ? (
            <View style={styles.breakdownPanel}>
              <BreakdownLine
                label={`Selling fee (${item.sellingFeeRatePercent}%)`}
                value={`-${formatKRW(item.sellingFeeAmount)}`}
              />
              <BreakdownLine
                label={`Payment processing fee (${item.processingFeeRatePercent}%)`}
                value={`-${formatKRW(item.processingFeeAmount)}`}
              />
              {item.refundsAmount > 0 ? (
                <BreakdownLine
                  label={`Refunds issued (${item.refundedOrderCount})`}
                  value={`-${formatKRW(item.refundsAmount)}`}
                />
              ) : (
                <Text style={styles.noRefundsNote}>No refunds this period.</Text>
              )}
              <View style={styles.breakdownDivider} />
              <BreakdownLine
                label="Net payout"
                value={formatKRW(item.netPayoutAmount)}
                emphasis
              />
            </View>
          ) : null}

          <View style={styles.actionRow}>
            <Pressable
              onPress={() => toggleBreakdown(item.id)}
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              accessibilityLabel={`${isOpen ? "Hide" : "View"} fee breakdown for ${item.periodLabel}`}
              accessibilityHint={
                isOpen
                  ? "Collapses the selling fee, processing fee and refund breakdown for this statement."
                  : "Shows the selling fee, processing fee and refund breakdown for this statement."
              }
              style={({ pressed }) => [
                styles.breakdownToggle,
                pressed && styles.breakdownTogglePressed,
              ]}
            >
              <Text style={styles.breakdownToggleLabel}>
                {isOpen ? "Hide breakdown" : "View breakdown"}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => handleDownload(item)}
              accessibilityRole="button"
              accessibilityLabel={`Download ${item.periodLabel} payout statement, ${item.fileFormatLabel}, ${item.fileSizeLabel}`}
              accessibilityHint="Prepares a PDF of this statement and confirms above once it's ready for your records."
              style={({ pressed }) => [
                styles.downloadCta,
                pressed && !isJustSaved && styles.downloadCtaPressed,
                isJustSaved && styles.downloadCtaSaved,
              ]}
            >
              <Text
                style={[
                  styles.downloadCtaLabel,
                  isJustSaved && styles.downloadCtaLabelSaved,
                ]}
              >
                {isJustSaved ? "Saved" : `Download ${item.fileFormatLabel}`}
              </Text>
            </Pressable>
          </View>
        </View>
      );
    },
    [openBreakdownIds, savedId, toggleBreakdown, handleDownload]
  );

  return (
    <SafeAreaView style={styles.screenRoot}>
      <FlatList
        data={PAYOUT_STATEMENTS}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        extraData={{ openBreakdownIds, savedId }}
        ListHeaderComponent={listHeader}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

function MetricCell({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string;
  tone?: "neutral" | "negative" | "emphasis";
}) {
  return (
    <View style={styles.metricCell}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text
        style={[
          styles.metricValue,
          tone === "negative" && styles.metricValueNegative,
          tone === "emphasis" && styles.metricValueEmphasis,
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

function BreakdownLine({
  label,
  value,
  emphasis = false,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
}) {
  return (
    <View style={styles.breakdownLine}>
      <Text style={[styles.breakdownLabel, emphasis && styles.breakdownLabelEmphasis]}>
        {label}
      </Text>
      <Text style={[styles.breakdownValue, emphasis && styles.breakdownValueEmphasis]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  listContent: {
    paddingHorizontal: tokens.space(4),
    paddingBottom: tokens.space(8),
  },
  headerBlock: {
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(1),
  },
  screenTitle: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(2),
  },
  screenSubtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: tokens.color.muted,
    marginBottom: tokens.space(4),
  },
  lifetimeCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    marginBottom: tokens.space(3),
    backgroundColor: tokens.color.accentBg,
  },
  lifetimeLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: tokens.color.accent,
    marginBottom: tokens.space(1),
  },
  lifetimeValue: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: "800",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
    marginBottom: tokens.space(1),
  },
  lifetimeCaption: {
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.muted,
    fontVariant: ["tabular-nums"],
  },
  ledgerNoticeSlot: {
    paddingHorizontal: tokens.space(1),
    height: 0,
    overflow: "hidden",
  },
  ledgerNoticeSlotOpen: {
    height: undefined,
    paddingVertical: tokens.space(2),
    paddingHorizontal: tokens.space(3),
    marginBottom: tokens.space(3),
    backgroundColor: tokens.color.successBg,
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
    borderRadius: tokens.radius.sm,
  },
  ledgerNoticeText: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "600",
    color: tokens.color.success,
  },
  listSectionLabel: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "600",
    color: tokens.color.ink,
    marginBottom: tokens.space(2),
  },
  statementCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    marginBottom: tokens.space(3),
    backgroundColor: tokens.color.bg,
  },
  statementTopRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginBottom: tokens.space(1),
  },
  periodLabel: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  statementIdLabel: {
    fontSize: 11,
    lineHeight: 15,
    color: tokens.color.faint,
    fontVariant: ["tabular-nums"],
  },
  paidOutLine: {
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.muted,
    marginBottom: tokens.space(1),
  },
  orderCountLine: {
    fontSize: 12,
    lineHeight: 17,
    color: tokens.color.faint,
    marginBottom: tokens.space(3),
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    paddingTop: tokens.space(3),
    marginBottom: tokens.space(1),
  },
  metricCell: {
    width: "50%",
    marginBottom: tokens.space(3),
  },
  metricLabel: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: "600",
    letterSpacing: 0.3,
    color: tokens.color.faint,
    marginBottom: tokens.space(1),
  },
  metricValue: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "700",
    color: tokens.color.ink2,
    fontVariant: ["tabular-nums"],
  },
  metricValueNegative: {
    color: tokens.color.danger,
  },
  metricValueEmphasis: {
    fontSize: 18,
    color: tokens.color.ink,
  },
  breakdownPanel: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    paddingTop: tokens.space(3),
    marginBottom: tokens.space(3),
  },
  breakdownLine: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: tokens.space(2),
  },
  breakdownLabel: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.muted,
    marginRight: tokens.space(2),
  },
  breakdownLabelEmphasis: {
    fontWeight: "700",
    color: tokens.color.ink,
  },
  breakdownValue: {
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.danger,
    fontVariant: ["tabular-nums"],
  },
  breakdownValueEmphasis: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  breakdownDivider: {
    height: 1,
    backgroundColor: tokens.color.border,
    marginBottom: tokens.space(2),
  },
  noRefundsNote: {
    fontSize: 12,
    lineHeight: 17,
    color: tokens.color.faint,
    marginBottom: tokens.space(2),
  },
  actionRow: {
    flexDirection: "row",
    gap: tokens.space(3),
  },
  breakdownToggle: {
    flex: 1,
    minHeight: 44,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(3),
  },
  breakdownTogglePressed: {
    backgroundColor: tokens.color.accentBg,
  },
  breakdownToggleLabel: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
    color: tokens.color.ink2,
  },
  downloadCta: {
    flex: 1,
    minHeight: 44,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(3),
  },
  downloadCtaPressed: {
    opacity: 0.85,
  },
  downloadCtaSaved: {
    backgroundColor: tokens.color.successBg,
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
  },
  downloadCtaLabel: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  downloadCtaLabelSaved: {
    color: tokens.color.success,
  },
});

export default PayoutStatementsScreen;
