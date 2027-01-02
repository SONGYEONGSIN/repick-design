// native/src/evolve/r78/c/TrustSafetyScoreScreen.tsx
//
// "Your Trust & Safety Score" — a read-only record screen. There is no
// precondition to clear and nothing here is blocked or in-progress: this is
// a snapshot of a number the platform has already computed from the four
// factors below. Per GENERATION.md §3, a blocked/ready state-machine band
// would be the wrong shape for a screen like this, so the bottom of the
// screen is deliberately left empty — the content simply ends after the
// explanation of how the score is calculated. There is nothing to do here,
// so there is nothing sticky to do it with.
//
// The one interactive thing on the screen is each factor row, which expands
// in place to show the arithmetic behind its number. Expansion state is
// per-row (a map, not a single "which one is open" index) so any
// combination can be open at once. Because that's the only thing on the
// screen that changes after first render, a single accessibilityLiveRegion
// announces each expand/collapse — nothing else here needs one.
import { useState } from "react";
import {
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  bandForValue,
  LAST_RECALCULATED_LABEL,
  OVERALL_SCORE,
  SCORE_FORMULA_LINE,
  tierForScore,
  TRUST_FACTORS,
  type FactorBand,
  type FactorId,
  type TrustFactor,
} from "./data";

const ROW_TOGGLE_HIT_SLOP = { top: 12, bottom: 12, left: 12, right: 12 };

const BAND_FILL_STYLE: Record<FactorBand, object> = {
  strong: { backgroundColor: tokens.color.success },
  steady: { backgroundColor: tokens.color.accent },
  watch: { backgroundColor: tokens.color.warning },
  low: { backgroundColor: tokens.color.danger },
};

const BAND_WORD: Record<FactorBand, string> = {
  strong: "Strong",
  steady: "Steady",
  watch: "Needs attention",
  low: "Low",
};

function ScoreHero() {
  const tier = tierForScore(OVERALL_SCORE);
  return (
    <View style={styles.heroCard}>
      <View style={styles.heroScoreRow}>
        <Text style={styles.heroScoreNumber}>{OVERALL_SCORE}</Text>
        <Text style={styles.heroScoreOutOf}>/100</Text>
      </View>
      <View style={styles.tierPill}>
        <Text style={styles.tierPillText}>{tier.label}</Text>
      </View>
      <Text style={styles.heroDescription}>{tier.description}</Text>
      <View style={styles.weightOverviewRow} accessibilityElementsHidden>
        {TRUST_FACTORS.map((factor) => (
          <View
            key={factor.id}
            style={[styles.weightSegmentTrack, { flexGrow: factor.weightPoints }]}
          >
            <View
              style={[
                styles.weightSegmentFill,
                BAND_FILL_STYLE[bandForValue(factor.value)],
                { width: `${factor.value}%` },
              ]}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

function FactorRow({
  factor,
  isOpen,
  onToggle,
}: {
  factor: TrustFactor;
  isOpen: boolean;
  onToggle: (id: FactorId) => void;
}) {
  const band = bandForValue(factor.value);
  return (
    <View style={styles.factorCard}>
      <Pressable
        onPress={() => onToggle(factor.id)}
        hitSlop={ROW_TOGGLE_HIT_SLOP}
        style={styles.factorHeaderRow}
        accessibilityRole="button"
        accessibilityLabel={`${factor.label}. Score ${factor.value} out of 100. Counts for up to ${factor.weightPoints} points.`}
        accessibilityState={{ expanded: isOpen }}
        accessibilityHint="Shows how this number was calculated."
      >
        <View style={styles.factorHeaderText}>
          <Text style={styles.factorLabel}>{factor.label}</Text>
          <Text style={styles.factorSummary}>{factor.summary}</Text>
        </View>
        <View style={styles.factorValueBlock}>
          <Text style={styles.factorValueNumber}>{factor.value}</Text>
          <Text style={styles.factorChevron}>{isOpen ? "\u25B4" : "\u25BE"}</Text>
        </View>
      </Pressable>
      <View style={styles.factorBarTrack}>
        <View
          style={[styles.factorBarFill, BAND_FILL_STYLE[band], { width: `${factor.value}%` }]}
        />
      </View>
      <View style={styles.factorMetaRow}>
        <Text style={styles.factorMetaText}>Up to {factor.weightPoints} pts</Text>
        <Text style={styles.factorMetaText}>{BAND_WORD[band]}</Text>
      </View>
      {isOpen ? (
        <Text style={styles.factorDetailText}>{factor.detail}</Text>
      ) : null}
    </View>
  );
}

function ScoreFooter({ announcement }: { announcement: string }) {
  return (
    <View style={styles.footer}>
      <Text style={styles.footerHeading} accessibilityRole="header">
        How this number is calculated
      </Text>
      <Text style={styles.footerBody}>
        Each factor contributes points in proportion to its weight. Adding every
        factor's contribution gives the total score shown above.
      </Text>
      <Text style={[styles.footerFormula, { fontVariant: ["tabular-nums"] as const }]}>
        {SCORE_FORMULA_LINE}
      </Text>
      <Text style={styles.footerMeta}>{LAST_RECALCULATED_LABEL}</Text>
      <Text style={styles.footerMeta}>This record is private to your account.</Text>
      <View accessibilityLiveRegion="polite" style={styles.liveRegion}>
        <Text style={styles.liveRegionText}>{announcement}</Text>
      </View>
    </View>
  );
}

export default function TrustSafetyScoreScreen() {
  const [openFactorIds, setOpenFactorIds] = useState<Record<string, boolean>>({});
  const [announcement, setAnnouncement] = useState("");

  function toggleFactor(id: FactorId) {
    setOpenFactorIds((prev) => {
      const willOpen = !prev[id];
      const factor = TRUST_FACTORS.find((f) => f.id === id);
      if (factor) {
        setAnnouncement(
          willOpen
            ? `${factor.label} details expanded.`
            : `${factor.label} details collapsed.`,
        );
      }
      return { ...prev, [id]: willOpen };
    });
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={TRUST_FACTORS}
        keyExtractor={(factor) => factor.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <Text style={styles.pageTitle} accessibilityRole="header">
              Your Trust & Safety Score
            </Text>
            <Text style={styles.pageSubtitle}>
              A snapshot of your standing on repick, built from your account
              activity below.
            </Text>
            <ScoreHero />
            <Text style={styles.sectionLabel}>What makes up this score</Text>
          </View>
        }
        renderItem={({ item }) => (
          <FactorRow factor={item} isOpen={!!openFactorIds[item.id]} onToggle={toggleFactor} />
        )}
        ListFooterComponent={<ScoreFooter announcement={announcement} />}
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
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(4),
    paddingBottom: tokens.space(10),
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  pageSubtitle: {
    marginTop: tokens.space(1),
    fontSize: 14,
    color: tokens.color.muted,
  },
  heroCard: {
    marginTop: tokens.space(5),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(5),
    backgroundColor: tokens.color.bg,
  },
  heroScoreRow: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  heroScoreNumber: {
    fontSize: 56,
    lineHeight: 58,
    fontWeight: "800",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  heroScoreOutOf: {
    fontSize: 20,
    fontWeight: "600",
    color: tokens.color.faint,
    marginLeft: tokens.space(1),
    marginBottom: tokens.space(1),
    fontVariant: ["tabular-nums"],
  },
  tierPill: {
    alignSelf: "flex-start",
    marginTop: tokens.space(2),
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(1),
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accentBg,
  },
  tierPillText: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.accent,
  },
  heroDescription: {
    marginTop: tokens.space(3),
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.muted,
  },
  weightOverviewRow: {
    flexDirection: "row",
    marginTop: tokens.space(4),
    gap: tokens.space(1),
  },
  weightSegmentTrack: {
    height: 6,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.border,
    overflow: "hidden",
  },
  weightSegmentFill: {
    height: "100%",
    borderRadius: tokens.radius.sm,
  },
  sectionLabel: {
    marginTop: tokens.space(6),
    marginBottom: tokens.space(2),
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.faint,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  factorCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    marginBottom: tokens.space(3),
  },
  factorHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 44,
  },
  factorHeaderText: {
    flex: 1,
    paddingRight: tokens.space(3),
  },
  factorLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  factorSummary: {
    marginTop: tokens.space(1),
    fontSize: 13,
    color: tokens.color.muted,
  },
  factorValueBlock: {
    alignItems: "flex-end",
  },
  factorValueNumber: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  factorChevron: {
    marginTop: tokens.space(1),
    fontSize: 12,
    color: tokens.color.faint,
  },
  factorBarTrack: {
    marginTop: tokens.space(3),
    height: 6,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.border,
    overflow: "hidden",
  },
  factorBarFill: {
    height: "100%",
    borderRadius: tokens.radius.sm,
  },
  factorMetaRow: {
    marginTop: tokens.space(2),
    flexDirection: "row",
    justifyContent: "space-between",
  },
  factorMetaText: {
    fontSize: 12,
    color: tokens.color.faint,
  },
  factorDetailText: {
    marginTop: tokens.space(3),
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.ink2,
  },
  footer: {
    marginTop: tokens.space(2),
    paddingTop: tokens.space(4),
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
  },
  footerHeading: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  footerBody: {
    marginTop: tokens.space(2),
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.muted,
  },
  footerFormula: {
    marginTop: tokens.space(3),
    fontSize: 13,
    color: tokens.color.ink2,
    fontWeight: "600",
  },
  footerMeta: {
    marginTop: tokens.space(2),
    fontSize: 12,
    color: tokens.color.faint,
  },
  liveRegion: {
    marginTop: tokens.space(3),
    minHeight: 16,
  },
  liveRegionText: {
    fontSize: 12,
    color: tokens.color.faint,
  },
});
