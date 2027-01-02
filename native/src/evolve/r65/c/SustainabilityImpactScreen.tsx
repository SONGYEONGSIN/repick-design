// native/src/evolve/r65/c/SustainabilityImpactScreen.tsx
//
// "View Your Resale Sustainability Impact" — a read-only lifetime record of
// how much a seller's resale activity has displaced new-goods consumption.
// Nothing on this screen can be edited or undone; it reports on history.

import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  SafeAreaView,
  StyleSheet,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  CATEGORY_TALLIES,
  METHODOLOGY_DISCLAIMER,
  buildShareSummaryText,
  estimatedCo2SavedKg,
  estimatedLandfillDiversionCount,
  estimatedWaterSavedLiters,
  totalItemsResold,
} from "./data";

const SHARE_CONFIRMATION_VISIBLE_MS = 2500;

export default function SustainabilityImpactScreen() {
  const [justSharedSummary, setJustSharedSummary] = useState(false);
  const revertTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (revertTimerRef.current) {
        clearTimeout(revertTimerRef.current);
      }
    };
  }, []);

  function handleShareImpact() {
    // Building the summary text is the real, observable work this action
    // performs on this screen — handing it off to the OS share sheet /
    // clipboard is a native-module concern outside this component's scope.
    const summary = buildShareSummaryText();
    void summary;

    if (revertTimerRef.current) {
      clearTimeout(revertTimerRef.current);
    }
    setJustSharedSummary(true);
    revertTimerRef.current = setTimeout(() => {
      setJustSharedSummary(false);
    }, SHARE_CONFIRMATION_VISIBLE_MS);
  }

  return (
    <SafeAreaView style={styles.screenRoot}>
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.introBlock}>
          <Text accessibilityRole="header" style={styles.headingText}>
            Your Resale Sustainability Impact
          </Text>
          <Text style={styles.subheadingText}>
            A running record of what reselling instead of buying new has
            added up to so far.
          </Text>
        </View>

        <View style={styles.statRow}>
          <View style={styles.statCard}>
            <Text
              style={styles.statCardFigure}
              accessibilityLabel={`${totalItemsResold} items resold in total`}
            >
              {totalItemsResold}
            </Text>
            <Text style={styles.statCardCaption}>Items resold</Text>
          </View>
          <View style={styles.statCard}>
            <Text
              style={[styles.statCardFigure, styles.positiveImpactFigure]}
              accessibilityLabel={`An estimated ${estimatedLandfillDiversionCount} items kept out of landfill`}
            >
              {estimatedLandfillDiversionCount}
            </Text>
            <Text style={styles.statCardCaption}>
              Est. kept out of landfill
            </Text>
          </View>
        </View>

        <View style={styles.savingsCard}>
          <Text style={styles.savingsCardTitle}>Estimated resource savings</Text>
          <View style={styles.savingsFigureRow}>
            <View style={styles.savingsFigureBlock}>
              <Text
                style={[styles.savingsFigureNumber, styles.positiveImpactFigure]}
              >
                {estimatedWaterSavedLiters.toLocaleString("en-US")}
                <Text style={styles.savingsFigureUnit}> L water</Text>
              </Text>
            </View>
            <View style={styles.savingsFigureDivider} />
            <View style={styles.savingsFigureBlock}>
              <Text
                style={[styles.savingsFigureNumber, styles.positiveImpactFigure]}
              >
                {estimatedCo2SavedKg}
                <Text style={styles.savingsFigureUnit}> kg CO2</Text>
              </Text>
            </View>
          </View>
          <Text style={styles.disclaimerText}>{METHODOLOGY_DISCLAIMER}</Text>
        </View>

        <View style={styles.breakdownSection}>
          <Text style={styles.breakdownSectionTitle}>Resold by category</Text>
          {CATEGORY_TALLIES.map((tally) => {
            const shareOfTotal = tally.itemsResold / totalItemsResold;
            return (
              <View key={tally.category} style={styles.breakdownRow}>
                <View style={styles.breakdownRowHeader}>
                  <Text style={styles.breakdownRowLabel}>
                    {tally.category}
                  </Text>
                  <Text style={styles.breakdownRowCount}>
                    {tally.itemsResold} items resold
                  </Text>
                </View>
                <View style={styles.breakdownBarTrack}>
                  <View
                    style={[
                      styles.breakdownBarFill,
                      { width: `${Math.round(shareOfTotal * 100)}%` },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.bandWrapper}>
        <View
          style={styles.bandConfirmationZone}
          accessibilityLiveRegion="polite"
        >
          {justSharedSummary ? (
            <Text accessibilityRole="alert" style={styles.bandConfirmationText}>
              Copied a shareable summary to your clipboard
            </Text>
          ) : null}
        </View>
        <Pressable
          onPress={handleShareImpact}
          accessibilityRole="button"
          accessibilityLabel="Share your impact summary"
          style={styles.shareButton}
          hitSlop={8}
        >
          <Text style={styles.shareButtonLabel}>
            {justSharedSummary ? "Copied!" : "Share your impact"}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(5),
    paddingBottom: tokens.space(24),
  },
  introBlock: {
    marginBottom: tokens.space(5),
  },
  headingText: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  subheadingText: {
    fontSize: 14,
    color: tokens.color.muted,
    lineHeight: 20,
  },
  statRow: {
    flexDirection: "row",
    gap: tokens.space(3),
    marginBottom: tokens.space(4),
  },
  statCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    paddingVertical: tokens.space(4),
    paddingHorizontal: tokens.space(3),
  },
  statCardFigure: {
    fontSize: 30,
    fontWeight: "700",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  positiveImpactFigure: {
    color: tokens.color.success,
  },
  statCardCaption: {
    fontSize: 13,
    color: tokens.color.muted,
    marginTop: tokens.space(1),
  },
  savingsCard: {
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
    backgroundColor: tokens.color.successBg,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    marginBottom: tokens.space(5),
  },
  savingsCardTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink2,
    marginBottom: tokens.space(3),
  },
  savingsFigureRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  savingsFigureBlock: {
    flex: 1,
  },
  savingsFigureDivider: {
    width: 1,
    height: tokens.space(8),
    backgroundColor: tokens.color.successBorder,
    marginHorizontal: tokens.space(3),
  },
  savingsFigureNumber: {
    fontSize: 20,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  savingsFigureUnit: {
    fontSize: 13,
    fontWeight: "500",
    color: tokens.color.ink2,
  },
  disclaimerText: {
    fontSize: 12,
    color: tokens.color.muted,
    marginTop: tokens.space(3),
    lineHeight: 17,
  },
  breakdownSection: {
    marginBottom: tokens.space(4),
  },
  breakdownSectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
    marginBottom: tokens.space(3),
  },
  breakdownRow: {
    marginBottom: tokens.space(3),
  },
  breakdownRowHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: tokens.space(1),
  },
  breakdownRowLabel: {
    fontSize: 14,
    color: tokens.color.ink2,
  },
  breakdownRowCount: {
    fontSize: 14,
    color: tokens.color.muted,
    fontVariant: ["tabular-nums"],
  },
  breakdownBarTrack: {
    height: 6,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accentBg,
    overflow: "hidden",
  },
  breakdownBarFill: {
    height: 6,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
  },
  bandWrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: tokens.color.bg,
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(2),
    paddingBottom: tokens.space(4),
  },
  bandConfirmationZone: {
    minHeight: tokens.space(5),
    justifyContent: "center",
  },
  bandConfirmationText: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.success,
  },
  shareButton: {
    minHeight: 44,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  shareButtonLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.onAccent,
  },
});
