// native/src/evolve/r72/c/SellerTermsUpdateScreen.tsx
//
// Domain: "Review and Accept Updated Seller Terms" — a seller must step
// through a structured list of changed clauses (commission tiers,
// prohibited items, payout schedule, return window, suspension appeals),
// acknowledging each one individually, before "Accept and Continue"
// becomes available. This is not a one-shot compliance gate (Verify Your
// Age / Customs Declaration) and not a reference doc (Help Center) — it is
// a multi-clause diff review, so each row carries its own old-vs-new line.
//
// Band mechanism: selection-count-derived contextual bar (GENERATION.md
// §3, third sanctioned band form). The bottom strip is absent in its
// *visible* sense while acknowledgedTally === 0 (collapsed to zero height,
// not unmounted — see gateStripCollapsed below), gains visible content once
// 1+ clauses are acknowledged, and "Accept and Continue" only enables once
// acknowledgedTally === clauseTotal. Enabled state is derived purely from
// per-row booleans (never a separate yes/no flag), and the strip states the
// real remaining-count reason rather than just graying out.
//
// Live region: exactly one — the outer gateStrip carries
// accessibilityLiveRegion="polite" and stays mounted for the component's
// whole lifetime (its content, not the container, is what changes size).
// Inside it, the running tally line is plain text (read via the polite
// container); accessibilityRole="alert" is reserved for the single sentence
// that fires at the actual transition into the enabled state, so the two
// never compete as simultaneous alerts.
//
// Freeze on completion: tapping "Accept and Continue" snapshots the tally
// at that moment into acceptanceRecord and locks every row's control —
// the confirmation never re-derives from live state that could later drift.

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
  initialClauseChanges,
  TERMS_VERSION_LABEL,
  TERMS_EFFECTIVE_DATE,
} from "./data";
import type { ClauseChange } from "./data";

type AcceptanceRecord = {
  acknowledgedCount: number;
  clauseCount: number;
};

export function SellerTermsUpdateScreen() {
  const [clauses, setClauses] = useState<ClauseChange[]>(initialClauseChanges);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [acceptanceRecord, setAcceptanceRecord] =
    useState<AcceptanceRecord | null>(null);

  const acknowledgedTally = useMemo(
    () => clauses.filter((c) => c.acknowledged).length,
    [clauses]
  );
  const clauseTotal = clauses.length;
  const hasAnyAcknowledged = acknowledgedTally > 0;
  const allClausesAcknowledged = acknowledgedTally === clauseTotal;
  const remainingCount = clauseTotal - acknowledgedTally;

  function handleAcknowledgeClause(id: string) {
    if (termsAccepted) return;
    setClauses((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, acknowledged: !c.acknowledged } : c
      )
    );
  }

  function handleAcceptUpdatedTerms() {
    if (!allClausesAcknowledged || termsAccepted) return;
    setAcceptanceRecord({
      acknowledgedCount: acknowledgedTally,
      clauseCount: clauseTotal,
    });
    setTermsAccepted(true);
  }

  const listHeader = (
    <View style={styles.introBlock}>
      <Text accessibilityRole="header" style={styles.screenHeading}>
        Review Updated Seller Terms
      </Text>
      <Text style={styles.screenSubheading}>
        {TERMS_VERSION_LABEL} changes {clauseTotal} clauses, effective{" "}
        {TERMS_EFFECTIVE_DATE}. Acknowledge each one below to keep selling.
      </Text>
      <Text accessibilityRole="header" style={styles.sectionLabel}>
        What changed
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeAreaRoot}>
      <FlatList
        data={clauses}
        keyExtractor={(c) => c.id}
        ListHeaderComponent={listHeader}
        contentContainerStyle={styles.scrollContent}
        ItemSeparatorComponent={() => <View style={styles.listDivider} />}
        renderItem={({ item }) => (
          <ClauseChangeRow
            clause={item}
            locked={termsAccepted}
            onAcknowledge={() => handleAcknowledgeClause(item.id)}
          />
        )}
      />

      <View
        style={[
          styles.gateStrip,
          !hasAnyAcknowledged && !termsAccepted && styles.gateStripCollapsed,
        ]}
        accessibilityLiveRegion="polite"
      >
        {termsAccepted && acceptanceRecord ? (
          <View style={styles.acceptedBanner}>
            <Text style={styles.acceptedBannerText} accessibilityRole="alert">
              Accepted — {acceptanceRecord.acknowledgedCount} of{" "}
              {acceptanceRecord.clauseCount} clauses acknowledged. These terms
              take effect {TERMS_EFFECTIVE_DATE}.
            </Text>
          </View>
        ) : hasAnyAcknowledged ? (
          <View style={styles.gateContent}>
            <Text style={styles.gateTallyLine}>
              {acknowledgedTally} of {clauseTotal} clauses acknowledged
            </Text>
            {allClausesAcknowledged ? (
              <Text style={styles.gateReadyLine} accessibilityRole="alert">
                All clauses acknowledged — Accept and Continue is now enabled.
              </Text>
            ) : null}
            <Pressable
              onPress={handleAcceptUpdatedTerms}
              disabled={!allClausesAcknowledged}
              accessibilityRole="button"
              accessibilityLabel="Accept and Continue"
              accessibilityState={{ disabled: !allClausesAcknowledged }}
              accessibilityHint={
                allClausesAcknowledged
                  ? "Locks in your acknowledgement of all clauses and returns you to selling"
                  : `${remainingCount} clause${
                      remainingCount === 1 ? "" : "s"
                    } still need${
                      remainingCount === 1 ? "s" : ""
                    } to be acknowledged before this is available`
              }
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={({ pressed }) => [
                styles.acceptTermsControl,
                !allClausesAcknowledged && styles.acceptTermsControlDisabled,
                pressed &&
                  allClausesAcknowledged &&
                  styles.acceptTermsControlPressed,
              ]}
            >
              <Text
                style={[
                  styles.acceptTermsLabel,
                  !allClausesAcknowledged && styles.acceptTermsLabelDisabled,
                ]}
              >
                {allClausesAcknowledged
                  ? "Accept and Continue"
                  : `Accept and Continue (${remainingCount} left)`}
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

function ClauseChangeRow({
  clause,
  locked,
  onAcknowledge,
}: {
  clause: ClauseChange;
  locked: boolean;
  onAcknowledge: () => void;
}) {
  const { acknowledged } = clause;
  return (
    <View style={styles.clauseEntry}>
      <Pressable
        onPress={onAcknowledge}
        disabled={locked}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: acknowledged, disabled: locked }}
        accessibilityLabel={`${clause.section}, ${
          acknowledged ? "acknowledged" : "not yet acknowledged"
        }`}
        accessibilityHint={
          locked
            ? undefined
            : acknowledged
            ? "Double tap to clear your acknowledgement of this clause"
            : "Double tap to acknowledge this clause"
        }
        // 24x24 visual box + 10pt hitSlop on every side = 44x44 effective
        // target (24 + 10 + 10 = 44), meeting the native minimum exactly.
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        style={({ pressed }) => [
          styles.ackControl,
          acknowledged && styles.ackControlChecked,
          pressed && !locked && styles.ackControlPressed,
        ]}
      >
        {acknowledged ? <Text style={styles.ackGlyph}>✓</Text> : null}
      </Pressable>
      <View style={styles.clauseTextCol}>
        <Text style={styles.clauseHeading}>{clause.section}</Text>
        <Text style={styles.clauseWasLine}>
          <Text style={styles.clauseWasPrefix}>Was: </Text>
          {clause.wasText}
        </Text>
        <Text style={styles.clauseNowLine}>
          <Text style={styles.clauseNowPrefix}>Now: </Text>
          {clause.nowText}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeAreaRoot: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  scrollContent: {
    paddingBottom: tokens.space(8),
  },
  introBlock: {
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(4),
  },
  screenHeading: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  screenSubheading: {
    fontSize: 14,
    fontWeight: "400",
    color: tokens.color.muted,
    marginBottom: tokens.space(5),
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.faint,
    textTransform: "uppercase",
    marginBottom: tokens.space(2),
  },
  listDivider: {
    height: 1,
    backgroundColor: tokens.color.border,
    marginHorizontal: tokens.space(5),
  },
  clauseEntry: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: tokens.space(5),
    paddingVertical: tokens.space(4),
  },
  ackControl: {
    width: 24,
    height: 24,
    borderRadius: tokens.radius.sm,
    borderWidth: 2,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    marginRight: tokens.space(3),
    marginTop: tokens.space(1),
  },
  ackControlChecked: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  ackControlPressed: {
    opacity: 0.7,
  },
  ackGlyph: {
    color: tokens.color.onAccent,
    fontSize: 14,
    fontWeight: "700",
  },
  clauseTextCol: {
    flex: 1,
  },
  clauseHeading: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(2),
  },
  clauseWasLine: {
    fontSize: 13,
    color: tokens.color.faint,
    marginBottom: tokens.space(1),
  },
  clauseWasPrefix: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.faint,
  },
  clauseNowLine: {
    fontSize: 14,
    color: tokens.color.ink2,
  },
  clauseNowPrefix: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.accent,
  },
  gateStrip: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: tokens.space(5),
    paddingVertical: tokens.space(4),
    overflow: "hidden",
  },
  gateStripCollapsed: {
    height: 0,
    paddingVertical: 0,
    borderTopWidth: 0,
  },
  gateContent: {
    gap: tokens.space(2),
  },
  gateTallyLine: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.muted,
    fontVariant: ["tabular-nums"],
  },
  gateReadyLine: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.success,
  },
  acceptTermsControl: {
    marginTop: tokens.space(2),
    minHeight: 44,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: tokens.space(3),
  },
  acceptTermsControlDisabled: {
    backgroundColor: tokens.color.border,
  },
  acceptTermsControlPressed: {
    opacity: 0.85,
  },
  acceptTermsLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  acceptTermsLabelDisabled: {
    color: tokens.color.faint,
  },
  acceptedBanner: {
    paddingVertical: tokens.space(1),
  },
  acceptedBannerText: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.success,
  },
});

export default SellerTermsUpdateScreen;
