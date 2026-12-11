// native/src/evolve/r68/c/ArchivedListingPerformanceDigestScreen.tsx
// auto-native-r68 candidate c.
//
// Archived Listing Performance Digest — a seller's read-only post-mortem for
// ONE already-ended listing (here, sold; the same shape would carry an
// expired/delisted one). Lifetime views, saves, the offers it drew and how
// its final sale price landed against repick's estimated fair-price range
// for the category are all already-settled history — nothing on this screen
// is pending or mid-workflow.
//
// Per GENERATION.md §3, a finished-record screen like this has no "why can't
// I proceed" sentence to say, so the fixed bottom bar is NOT the
// blocked/ready/done state machine used on in-progress flows — it is a
// persistent, always-visible action bar with exactly one real action,
// "Share Report". The catalog already has two other read-only seller digests
// that use this same bar *form* (r62/c's monthly digest, r24/b's analytics
// dashboard) — both are AGGREGATES across many listings over a period. This
// screen is the deliberately distinct angle: a single ended listing's own
// history, with no period selector and no cross-listing leaderboard, so its
// code surface (names below, copy, data shape) is written independently
// rather than reusing either one's.
//
// Pressing "Share Report" is a real, one-way local state flip
// (shareState: "unshared" -> "shared"), never a decorative no-op. The
// confirmation sentence names exactly that flip and nothing a clipboard,
// file system or network call would be needed to claim. The announcing
// container is mounted on first render (before any press) with
// accessibilityLiveRegion="polite"; only the sentence inside it carries
// accessibilityRole="alert", and it is the one live region on the screen.

import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  SafeAreaView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { tokens } from "../../../tokens";
import { LineChart } from "../../../charts/LineChart";
import { BarBreakdown } from "../../../charts/BarBreakdown";
import { Sparkline } from "../../../charts/Sparkline";
import { archivedListingDigest as digest } from "./data";

type ShareState = "unshared" | "shared";

const HIT_SLOP = { top: 6, bottom: 6, left: 6, right: 6 };

// Pure, deterministic: position of `value` along [min, max] as a 0–100
// percentage, clamped. Used only to lay out the fair-range comparison track.
function trackPercent(value: number, min: number, max: number): number {
  const span = max - min || 1;
  const pct = ((value - min) / span) * 100;
  return Math.max(0, Math.min(100, Math.round(pct * 10) / 10));
}

export function ArchivedListingPerformanceDigestScreen() {
  const { width } = useWindowDimensions();
  const chartWidth = Math.min(Math.max(width - tokens.space(5) * 2, 260), 520);

  const [shareState, setShareState] = useState<ShareState>("unshared");
  const isShared = shareState === "shared";

  function handleShare() {
    // Real one-way flip reachable only through this press. A second press
    // while already shared is a guarded no-op, not a re-announcement.
    if (shareState === "unshared") {
      setShareState("shared");
    }
  }

  const announcement = isShared
    ? "This performance report has been marked as shared for this listing."
    : "This listing is closed — share a copy of its performance report any time.";

  const estimateIsGood = digest.estimateDirection === "above";

  const lowPct = trackPercent(digest.fairRangeLow, digest.rangeTrackMin, digest.rangeTrackMax);
  const highPct = trackPercent(digest.fairRangeHigh, digest.rangeTrackMin, digest.rangeTrackMax);
  const salePct = trackPercent(digest.finalSalePrice, digest.rangeTrackMin, digest.rangeTrackMax);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.digestHeader}>
          <Text style={styles.digestKicker}>ARCHIVED LISTING</Text>
          <View style={styles.titleRow}>
            <View style={styles.photoSwatch} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
            <View style={styles.titleTextWrap}>
              <Text accessibilityRole="header" style={styles.digestTitle}>
                {digest.listingTitle}
              </Text>
              <Text style={styles.digestCategory}>{digest.category}</Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <View style={styles.outcomeBadge}>
              <Text style={styles.outcomeBadgeText}>{digest.outcomeLabel.toUpperCase()}</Text>
            </View>
            <Text style={styles.metaLine}>
              {digest.listedDateLabel} – {digest.endedDateLabel} · {digest.daysLiveLabel}
            </Text>
          </View>
        </View>

        <View style={styles.figureGrid}>
          <View style={styles.figureRow}>
            <View style={styles.figureCard}>
              <Text style={styles.figureLabel}>Total views</Text>
              <Text style={styles.figureValue}>{digest.totalViewsLabel}</Text>
              <Text style={styles.figureFootnote}>over the listing's lifetime</Text>
            </View>
            <View style={styles.figureCard}>
              <Text style={styles.figureLabel}>Saves</Text>
              <Text style={styles.figureValue}>{digest.totalSaves}</Text>
              <Sparkline
                data={digest.savesTrend}
                width={64}
                height={20}
                accessibilityLabel={`Saves added over time, totaling ${digest.totalSaves}`}
              />
            </View>
          </View>
          <View style={styles.figureRow}>
            <View style={styles.figureCard}>
              <Text style={styles.figureLabel}>Offers received</Text>
              <Text style={styles.figureValue}>{digest.totalOffers}</Text>
              <Text style={styles.figureFootnote}>across the listing's lifetime</Text>
            </View>
            <View style={styles.figureCard}>
              <Text style={styles.figureLabel}>Final sale price</Text>
              <Text style={[styles.figureValue, estimateIsGood && styles.figureValueGood]}>
                {digest.finalSalePriceLabel}
              </Text>
              <Text style={[styles.figureFootnote, estimateIsGood && styles.figureFootnoteGood]}>
                {estimateIsGood ? "▲ " : "▼ "}
                {digest.estimatePct}% vs. estimate
              </Text>
            </View>
          </View>
        </View>

        <Text accessibilityRole="header" style={styles.sectionTitle}>
          Views over this listing's lifetime
        </Text>
        <Text style={styles.sectionCaption}>
          Cumulative views, {digest.listedDateLabel} through {digest.endedDateLabel}.
        </Text>
        <View style={styles.chartFrame}>
          <LineChart
            points={digest.viewsOverTime}
            width={chartWidth}
            height={160}
            formatY={(n) => String(Math.round(n))}
            accessibilityLabel={`Cumulative views across this listing's lifetime, reaching ${digest.totalViewsLabel} total`}
          />
        </View>

        <Text accessibilityRole="header" style={styles.sectionTitle}>
          Offers received by amount
        </Text>
        <Text style={styles.sectionCaption}>
          {digest.totalOffers} offers total, grouped by the amount offered.
        </Text>
        <BarBreakdown
          data={digest.offerPriceBands}
          max={digest.totalOffers}
          barWidth={130}
          accessibilityLabel={`Offers received grouped by amount, out of ${digest.totalOffers} total offers`}
        />

        <Text accessibilityRole="header" style={styles.sectionTitle}>
          Final sale vs. repick's fair-price estimate
        </Text>
        <Text style={styles.sectionCaption}>{digest.estimateNote}</Text>
        <View
          style={styles.rangeCard}
          accessible
          accessibilityRole="image"
          accessibilityLabel={`Estimated fair range ${digest.fairRangeLabel}, final sale price ${digest.finalSalePriceLabel}, ${digest.estimateNote}`}
        >
          <View style={styles.rangeTrack}>
            <View
              style={[styles.rangeSegment, { left: `${lowPct}%`, width: `${Math.max(highPct - lowPct, 1)}%` }]}
            />
            <View style={[styles.rangeMarker, { left: `${salePct}%` }, estimateIsGood && styles.rangeMarkerGood]} />
          </View>
          <View style={styles.rangeLabelsRow}>
            <Text style={styles.rangeBoundLabel}>Fair range: {digest.fairRangeLabel}</Text>
            <Text style={[styles.rangeSaleLabel, estimateIsGood && styles.rangeSaleLabelGood]}>
              Sold: {digest.finalSalePriceLabel}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.digestFooter} accessibilityLiveRegion="polite">
        <Text accessibilityRole="alert" style={styles.digestFooterText}>
          {announcement}
        </Text>
        <Pressable
          onPress={handleShare}
          disabled={isShared}
          hitSlop={HIT_SLOP}
          accessibilityRole="button"
          accessibilityState={{ disabled: isShared }}
          accessibilityLabel={isShared ? "Report marked as shared" : "Share report"}
          style={({ pressed }) => [
            styles.footerButton,
            isShared && styles.footerButtonDone,
            pressed && !isShared && styles.footerButtonPressed,
          ]}
        >
          <Text style={[styles.footerButtonText, isShared && styles.footerButtonTextDone]}>
            {isShared ? "Shared" : "Share Report"}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  scrollContent: {
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(5),
    paddingBottom: tokens.space(6),
  },

  digestHeader: {
    marginBottom: tokens.space(5),
  },
  digestKicker: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.4,
    color: tokens.color.faint,
    marginBottom: tokens.space(2),
  },
  titleRow: {
    flexDirection: "row",
    gap: tokens.space(3),
  },
  photoSwatch: {
    width: 48,
    height: 48,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.swatch2,
  },
  titleTextWrap: {
    flex: 1,
    justifyContent: "center",
  },
  digestTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: tokens.color.ink,
    lineHeight: 23,
  },
  digestCategory: {
    fontSize: 12,
    color: tokens.color.muted,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(2),
    marginTop: tokens.space(3),
  },
  outcomeBadge: {
    backgroundColor: tokens.color.successBg,
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
    borderRadius: tokens.radius.sm,
    paddingHorizontal: tokens.space(2),
    paddingVertical: 2,
  },
  outcomeBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.success,
    letterSpacing: 0.4,
  },
  metaLine: {
    fontSize: 12,
    color: tokens.color.faint,
    flexShrink: 1,
  },

  figureGrid: {
    gap: tokens.space(3),
    marginBottom: tokens.space(6),
  },
  figureRow: {
    flexDirection: "row",
    gap: tokens.space(3),
  },
  figureCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(3),
    minHeight: 86,
  },
  figureLabel: {
    fontSize: 12,
    color: tokens.color.muted,
    marginBottom: tokens.space(1),
  },
  figureValue: {
    fontSize: 20,
    fontWeight: "700",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  figureValueGood: {
    color: tokens.color.success,
  },
  figureFootnote: {
    fontSize: 11,
    color: tokens.color.faint,
    marginTop: tokens.space(1),
  },
  figureFootnoteGood: {
    color: tokens.color.success,
    fontWeight: "600",
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
    marginTop: tokens.space(2),
    marginBottom: 2,
  },
  sectionCaption: {
    fontSize: 12,
    color: tokens.color.muted,
    marginBottom: tokens.space(3),
  },
  chartFrame: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    alignItems: "center",
    marginBottom: tokens.space(6),
  },

  rangeCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    marginBottom: tokens.space(4),
  },
  rangeTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: tokens.color.border,
    position: "relative",
    marginBottom: tokens.space(3),
  },
  rangeSegment: {
    position: "absolute",
    top: 0,
    height: 10,
    borderRadius: 5,
    backgroundColor: tokens.color.accentBg,
    borderWidth: 1,
    borderColor: tokens.color.accent,
  },
  rangeMarker: {
    position: "absolute",
    top: -3,
    width: 4,
    height: 16,
    borderRadius: 2,
    backgroundColor: tokens.color.ink,
    marginLeft: -2,
  },
  rangeMarkerGood: {
    backgroundColor: tokens.color.success,
  },
  rangeLabelsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  rangeBoundLabel: {
    fontSize: 12,
    color: tokens.color.muted,
  },
  rangeSaleLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  rangeSaleLabelGood: {
    color: tokens.color.success,
  },

  digestFooter: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(5),
    gap: tokens.space(3),
  },
  digestFooterText: {
    fontSize: 13,
    color: tokens.color.muted,
  },
  footerButton: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accent,
  },
  footerButtonPressed: {
    opacity: 0.85,
  },
  footerButtonDone: {
    backgroundColor: tokens.color.successBg,
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
  },
  footerButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  footerButtonTextDone: {
    color: tokens.color.success,
  },
});

export default ArchivedListingPerformanceDigestScreen;
