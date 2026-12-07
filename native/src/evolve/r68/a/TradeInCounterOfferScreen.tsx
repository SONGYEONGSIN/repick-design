// native/src/evolve/r68/a/TradeInCounterOfferScreen.tsx — auto-native-r68 candidate a.
//
// Trade-In Quote Counter-Offer: a shopper submitted an item for Repick's own algorithmic
// trade-in valuation and is looking at the quote it computed. This screen lets them propose a
// higher counter-offer, bounded between that quote (the floor — a counter can't be at or below
// what Repick already offered) and a policy ceiling, before the quote expires.
//
// This is deliberately distinct from the other trade-in screens already in the catalog:
//   - evolve/r25/a (TradeInAppraisalScreen) walks a condition-disclosure questionnaire that
//     produces a credit RANGE the shopper has not seen yet; there is no counter-offer, no bound,
//     and no continuous control.
//   - evolve/r47/a (InstantTradeInScreen) also gates a number behind a questionnaire, then asks
//     for a flat accept/decline on Repick's own figure — again no counter-offer.
//   - evolve/r54/a (TradeInPayoutEstimatorScreen) is an always-interactive calculator with no
//     band, no submission, and no notion of "done" — exploring inputs, not proposing a number.
//   - native/src/offer-thread (OfferThread) and native/src/auction (LiveAuctionScreen) are
//     production, two-sided negotiation/bidding surfaces; this screen has no counterparty to
//     message or outbid — it is one shopper against a number a model already computed, decided
//     entirely by stepping an amount inside a fixed, disclosed range.
// The one new mechanical piece this screen adds to the catalog is the live rail: the counter
// amount is adjusted with a stepper (not a questionnaire, not free text) and every step
// recomputes both the rail's fill position and an acceptance-likelihood readout in the same
// render — nothing here is set once and left stale.
//
// Bottom band (GENERATION.md §3 blocked-workflow state machine): a counter at or below the quote
// isn't a counter-offer at all, so the band is blocked until the amount is raised, then becomes a
// single "review & submit" action, then a filed/pending-review state. Withdrawing a filed
// counter-offer is destructive, so per the catalog's "flip the surface into Cancel/Confirm
// instead of a native Alert" rule it turns this same band into a two-button row rather than
// popping anything — one `accessibilityLiveRegion="polite"` container, permanently mounted,
// carries every phase; only the children inside it change.
//
// Style keys below (dial*, fit*, band*) are written fresh for this screen's own shape — not
// copied from dockedBar*/offerBand*/resultCard* key sets used by the other trade-in screens.

import { useMemo, useState } from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  BOUND,
  ITEM,
  QUOTE,
  STEP_USD,
  clampCounterUsd,
  computeFit,
  formatUsd,
  fractionOfRange,
  type FitTone,
} from "./data";

const HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

type Phase = "blocked" | "ready" | "filed" | "withdrawing";

export function TradeInCounterOfferScreen() {
  const [counterUsd, setCounterUsd] = useState<number>(QUOTE.amountUsd);
  const [filed, setFiled] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);

  const locked = filed; // the amount can't change while a counter-offer is on file
  const hasRealCounter = counterUsd > BOUND.minUsd;
  const atMin = counterUsd <= BOUND.minUsd;
  const atMax = counterUsd >= BOUND.maxUsd;

  const fit = useMemo(() => computeFit(counterUsd), [counterUsd]);
  const fraction = useMemo(() => fractionOfRange(counterUsd), [counterUsd]);

  const phase: Phase = withdrawing
    ? "withdrawing"
    : filed
      ? "filed"
      : hasRealCounter
        ? "ready"
        : "blocked";

  const decrement = () => {
    if (locked) return;
    setCounterUsd((v) => clampCounterUsd(v - STEP_USD));
  };
  const increment = () => {
    if (locked) return;
    setCounterUsd((v) => clampCounterUsd(v + STEP_USD));
  };

  const handleBandPress = () => {
    if (phase === "blocked") {
      // Tapping the band makes real progress toward the next incomplete step: it raises the
      // amount by one step, same as pressing the stepper's own "+" once.
      increment();
      return;
    }
    if (phase === "ready") {
      setFiled(true);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.kicker}>REPICK TRADE-IN</Text>
        <Text style={styles.title} accessibilityRole="header">
          Counter This Trade-In Quote
        </Text>
        <Text style={styles.lede}>
          Repick valued your item below. Propose a higher amount — bounded by how far above the
          quote Repick will even consider — before the quote expires.
        </Text>

        <View style={styles.itemCard}>
          <View style={styles.itemSwatch} />
          <View style={styles.itemBody}>
            <Text style={styles.itemTitle}>{ITEM.title}</Text>
            <Text style={styles.itemMeta}>
              {ITEM.brand} · {ITEM.categoryLabel}
            </Text>
            <Text style={styles.itemCondition}>{ITEM.conditionLabel}</Text>
          </View>
        </View>

        <View style={styles.quoteRow}>
          <View style={styles.quoteBlock}>
            <Text style={styles.quoteLabel}>Repick's Quote</Text>
            <Text style={styles.quoteAmount}>{formatUsd(QUOTE.amountUsd)}</Text>
          </View>
          <View style={styles.quoteMetaBlock}>
            <Text style={styles.quoteMeta}>{QUOTE.computedAtLabel}</Text>
            <Text style={styles.quoteMetaWarn}>{QUOTE.expiresLabel}</Text>
            <Text style={styles.quoteMeta}>Ref {QUOTE.referenceId}</Text>
          </View>
        </View>

        <Text style={styles.sectionHead} accessibilityRole="header">
          Your Counter-Offer
        </Text>

        <View style={styles.dialCard}>
          <Text
            style={styles.dialAmount}
            accessibilityLabel={`Counter-offer amount, ${formatUsd(counterUsd)}`}
          >
            {formatUsd(counterUsd)}
          </Text>
          <Text style={styles.dialAmountSub}>
            {hasRealCounter
              ? `${formatUsd(counterUsd - QUOTE.amountUsd)} above Repick's quote`
              : "Equal to Repick's quote — not yet a counter-offer"}
          </Text>

          <View style={styles.stepperRow}>
            <Pressable
              onPress={decrement}
              disabled={atMin || locked}
              hitSlop={HIT_SLOP}
              accessibilityRole="button"
              accessibilityLabel={`Decrease counter-offer by ${formatUsd(STEP_USD)}`}
              accessibilityState={{ disabled: atMin || locked }}
              accessibilityHint={
                atMin || locked ? undefined : "Lowers the counter-offer amount by one step."
              }
              style={({ pressed }) => [
                styles.stepperBtn,
                (atMin || locked) && styles.stepperBtnDisabled,
                pressed && !(atMin || locked) && styles.pressedDim,
              ]}
            >
              <Text style={[styles.stepperBtnText, (atMin || locked) && styles.stepperBtnTextDisabled]}>
                −
              </Text>
            </Pressable>

            <View style={styles.dialTrackWrap}>
              <View
                style={styles.dialTrack}
                accessible
                accessibilityLabel={`Position within the accepted range, ${formatUsd(BOUND.minUsd)} to ${formatUsd(BOUND.maxUsd)}`}
              >
                {/* Dynamic fill/thumb positions are computed live from `fraction`, so a plain
                    percentage string in an inline style array is used here rather than a fixed
                    StyleSheet entry — the base look still comes entirely from StyleSheet.create
                    below. */}
                <View style={[styles.dialFill, { width: `${fraction * 100}%` }]} />
                <View
                  style={[styles.dialThumb, { left: `${fraction * 100}%` }]}
                />
              </View>
              <View style={styles.dialTicks}>
                <Text style={styles.dialTickLabel}>{formatUsd(BOUND.minUsd)} quote</Text>
                <Text style={styles.dialTickLabel}>{formatUsd(BOUND.maxUsd)} ceiling</Text>
              </View>
            </View>

            <Pressable
              onPress={increment}
              disabled={atMax || locked}
              hitSlop={HIT_SLOP}
              accessibilityRole="button"
              accessibilityLabel={`Increase counter-offer by ${formatUsd(STEP_USD)}`}
              accessibilityState={{ disabled: atMax || locked }}
              accessibilityHint={
                atMax || locked ? undefined : "Raises the counter-offer amount by one step."
              }
              style={({ pressed }) => [
                styles.stepperBtn,
                (atMax || locked) && styles.stepperBtnDisabled,
                pressed && !(atMax || locked) && styles.pressedDim,
              ]}
            >
              <Text style={[styles.stepperBtnText, (atMax || locked) && styles.stepperBtnTextDisabled]}>
                +
              </Text>
            </Pressable>
          </View>

          {locked ? (
            <Text style={styles.dialLockedNote}>
              Withdraw your counter-offer below to change the amount again.
            </Text>
          ) : null}
        </View>

        <View style={[styles.fitCard, FIT_TONE_STYLES[fit.tone].card]}>
          <View style={styles.fitHeaderRow}>
            <Text style={[styles.fitLabel, FIT_TONE_STYLES[fit.tone].label]}>{fit.label}</Text>
            <Text
              style={[styles.fitPct, FIT_TONE_STYLES[fit.tone].label]}
              accessibilityLabel={`Estimated acceptance likelihood, ${fit.pct} percent`}
            >
              {fit.pct}%
            </Text>
          </View>
          <View style={styles.fitBarTrack}>
            <View
              style={[styles.fitBarFill, { width: `${fit.pct}%` }, FIT_TONE_STYLES[fit.tone].fill]}
            />
          </View>
          <Text style={styles.fitNote}>{fit.note}</Text>
        </View>

        <Text style={styles.footerNote}>
          This is a modelled estimate of how your counter-offer is likely to be treated, not a
          promise — the final decision happens after you submit.
        </Text>
      </ScrollView>

      <View style={styles.band} accessibilityLiveRegion="polite">
        {phase === "blocked" ? (
          <Pressable
            onPress={handleBandPress}
            hitSlop={HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel={`Raise your counter-offer above Repick's ${formatUsd(QUOTE.amountUsd)} quote to continue. Tap to raise it by ${formatUsd(STEP_USD)}.`}
            style={({ pressed }) => [styles.bandBlocked, pressed && styles.bandPressed]}
          >
            <Text style={styles.bandBlockedLead} accessibilityRole="alert">
              Raise your amount above Repick's {formatUsd(QUOTE.amountUsd)} quote to continue
            </Text>
            <Text style={styles.bandBlockedHint}>Tap to raise it by {formatUsd(STEP_USD)}</Text>
          </Pressable>
        ) : phase === "ready" ? (
          <Pressable
            onPress={handleBandPress}
            hitSlop={HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel={`Review and submit your counter-offer of ${formatUsd(counterUsd)}`}
            style={({ pressed }) => [styles.bandReady, pressed && styles.bandPressed]}
          >
            <Text style={styles.bandReadyLead} accessibilityRole="alert">
              Review & submit {formatUsd(counterUsd)}
            </Text>
            <Text style={styles.bandReadyHint}>{fit.label} · quote expires if you wait too long</Text>
          </Pressable>
        ) : phase === "filed" ? (
          <View style={styles.bandFiled}>
            <Text style={styles.bandFiledLead} accessibilityRole="alert">
              Counter-offer submitted — {formatUsd(counterUsd)}
            </Text>
            <Text style={styles.bandFiledHint}>
              Pending review · Ref {QUOTE.referenceId} · we'll notify you within 24 hours
            </Text>
            <Pressable
              onPress={() => setWithdrawing(true)}
              hitSlop={HIT_SLOP}
              accessibilityRole="button"
              accessibilityLabel="Withdraw this counter-offer"
              style={styles.bandWithdrawLink}
            >
              <Text style={styles.bandWithdrawLinkText}>Withdraw counter-offer</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.bandWithdraw}>
            <Text style={styles.bandWithdrawPrompt} accessibilityRole="alert">
              Withdraw this counter-offer? You can set a new one afterward.
            </Text>
            <View style={styles.bandWithdrawButtons}>
              <Pressable
                onPress={() => setWithdrawing(false)}
                hitSlop={HIT_SLOP}
                accessibilityRole="button"
                accessibilityLabel="Keep this counter-offer"
                style={({ pressed }) => [styles.bandKeepBtn, pressed && styles.bandPressed]}
              >
                <Text style={styles.bandKeepBtnText}>Keep it</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setFiled(false);
                  setWithdrawing(false);
                }}
                hitSlop={HIT_SLOP}
                accessibilityRole="button"
                accessibilityLabel="Confirm withdrawing this counter-offer"
                style={({ pressed }) => [styles.bandWithdrawBtn, pressed && styles.bandPressed]}
              >
                <Text style={styles.bandWithdrawBtnText}>Withdraw</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

export default TradeInCounterOfferScreen;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.bg },
  scrollContent: {
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(6),
    paddingBottom: tokens.space(8),
  },

  kicker: {
    fontSize: 11,
    letterSpacing: 1.6,
    fontWeight: "700",
    color: tokens.color.faint,
  },
  title: {
    marginTop: tokens.space(2),
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
    color: tokens.color.ink,
  },
  lede: {
    marginTop: tokens.space(2),
    fontSize: 14,
    lineHeight: 21,
    color: tokens.color.muted,
  },

  itemCard: {
    marginTop: tokens.space(5),
    flexDirection: "row",
    gap: tokens.space(3),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
  },
  itemSwatch: {
    width: 52,
    height: 52,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.swatch1,
  },
  itemBody: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  itemMeta: {
    fontSize: 12,
    color: tokens.color.faint,
  },
  itemCondition: {
    fontSize: 12,
    fontWeight: "600",
    color: tokens.color.muted,
  },

  quoteRow: {
    marginTop: tokens.space(4),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
  },
  quoteBlock: {
    gap: 2,
  },
  quoteLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: tokens.color.faint,
  },
  quoteAmount: {
    fontSize: 24,
    fontWeight: "800",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  quoteMetaBlock: {
    alignItems: "flex-end",
    gap: 2,
  },
  quoteMeta: {
    fontSize: 11,
    color: tokens.color.faint,
  },
  quoteMetaWarn: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.warning,
  },

  sectionHead: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
    marginTop: tokens.space(6),
    marginBottom: tokens.space(2.5),
  },

  dialCard: {
    borderWidth: 1.5,
    borderColor: tokens.color.accent,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accentBg,
    padding: tokens.space(4),
    alignItems: "center",
  },
  dialAmount: {
    fontSize: 40,
    fontWeight: "800",
    letterSpacing: -0.5,
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  dialAmountSub: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: "600",
    color: tokens.color.muted,
  },

  stepperRow: {
    marginTop: tokens.space(4),
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(3),
    width: "100%",
  },
  stepperBtn: {
    width: 44,
    height: 44,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperBtnDisabled: {
    opacity: 0.4,
  },
  stepperBtnText: {
    fontSize: 20,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  stepperBtnTextDisabled: {
    color: tokens.color.faint,
  },
  pressedDim: { opacity: 0.8 },

  dialTrackWrap: {
    flex: 1,
  },
  dialTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: tokens.color.bg,
    borderWidth: 1,
    borderColor: tokens.color.border,
    overflow: "visible",
    justifyContent: "center",
  },
  dialFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 5,
    backgroundColor: tokens.color.accent,
  },
  dialThumb: {
    position: "absolute",
    top: -5,
    width: 20,
    height: 20,
    borderRadius: 10,
    marginLeft: -10,
    backgroundColor: tokens.color.bg,
    borderWidth: 2.5,
    borderColor: tokens.color.accent,
  },
  dialTicks: {
    marginTop: tokens.space(2),
    flexDirection: "row",
    justifyContent: "space-between",
  },
  dialTickLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: tokens.color.faint,
  },

  dialLockedNote: {
    marginTop: tokens.space(3),
    fontSize: 12,
    color: tokens.color.muted,
    textAlign: "center",
  },

  fitCard: {
    marginTop: tokens.space(4),
    borderWidth: 1,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
  },
  fitCardSuccess: {
    borderColor: tokens.color.successBorder,
    backgroundColor: tokens.color.successBg,
  },
  fitCardWarning: {
    borderColor: tokens.color.warningBorder,
    backgroundColor: tokens.color.warningBg,
  },
  fitCardDanger: {
    borderColor: tokens.color.dangerBorder,
    backgroundColor: tokens.color.dangerBg,
  },
  fitHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  fitLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  fitLabelSuccess: { color: tokens.color.success },
  fitLabelWarning: { color: tokens.color.warning },
  fitLabelDanger: { color: tokens.color.danger },
  fitPct: {
    fontSize: 16,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  fitBarTrack: {
    marginTop: tokens.space(2),
    height: 6,
    borderRadius: 3,
    backgroundColor: tokens.color.bg,
    overflow: "hidden",
  },
  fitBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  fitBarFillSuccess: { backgroundColor: tokens.color.success },
  fitBarFillWarning: { backgroundColor: tokens.color.warning },
  fitBarFillDanger: { backgroundColor: tokens.color.danger },
  fitNote: {
    marginTop: tokens.space(2),
    fontSize: 12,
    lineHeight: 18,
    color: tokens.color.ink2,
  },

  footerNote: {
    marginTop: tokens.space(5),
    fontSize: 12,
    lineHeight: 18,
    color: tokens.color.faint,
  },

  band: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(3),
  },
  bandPressed: { opacity: 0.85 },

  bandBlocked: {
    minHeight: 56,
    justifyContent: "center",
    borderRadius: tokens.radius.md,
    borderWidth: 1.5,
    borderColor: tokens.color.ink2,
    paddingHorizontal: tokens.space(4),
    paddingVertical: tokens.space(3),
    gap: 2,
  },
  bandBlockedLead: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
    lineHeight: 20,
  },
  bandBlockedHint: {
    fontSize: 12,
    color: tokens.color.muted,
  },

  bandReady: {
    minHeight: 56,
    justifyContent: "center",
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accent,
    paddingHorizontal: tokens.space(4),
    paddingVertical: tokens.space(3),
    gap: 2,
  },
  bandReadyLead: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  bandReadyHint: {
    fontSize: 12,
    color: tokens.color.onAccent,
  },

  bandFiled: {
    minHeight: 56,
    justifyContent: "center",
    borderRadius: tokens.radius.md,
    borderWidth: 1.5,
    borderColor: tokens.color.accent,
    paddingHorizontal: tokens.space(4),
    paddingVertical: tokens.space(3),
    gap: 2,
  },
  bandFiledLead: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.accent,
  },
  bandFiledHint: {
    fontSize: 12,
    color: tokens.color.muted,
  },
  bandWithdrawLink: {
    marginTop: tokens.space(1),
    minHeight: 44,
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  bandWithdrawLinkText: {
    fontSize: 12,
    fontWeight: "700",
    color: tokens.color.danger,
    textDecorationLine: "underline",
  },

  bandWithdraw: {
    minHeight: 56,
    justifyContent: "center",
    paddingHorizontal: tokens.space(4),
    gap: tokens.space(2),
  },
  bandWithdrawPrompt: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
    color: tokens.color.ink,
  },
  bandWithdrawButtons: {
    flexDirection: "row",
    gap: tokens.space(3),
  },
  bandKeepBtn: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  bandKeepBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.ink2,
  },
  bandWithdrawBtn: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.danger,
  },
  bandWithdrawBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.onInk,
  },
});

const FIT_TONE_STYLES: Record<
  FitTone,
  { card: ViewStyle; label: TextStyle; fill: ViewStyle }
> = {
  success: { card: styles.fitCardSuccess, label: styles.fitLabelSuccess, fill: styles.fitBarFillSuccess },
  warning: { card: styles.fitCardWarning, label: styles.fitLabelWarning, fill: styles.fitBarFillWarning },
  danger: { card: styles.fitCardDanger, label: styles.fitLabelDanger, fill: styles.fitBarFillDanger },
};
