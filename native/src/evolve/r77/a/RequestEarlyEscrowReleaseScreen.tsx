// native/src/evolve/r77/a/RequestEarlyEscrowReleaseScreen.tsx
//
// Concept: "Request Early Escrow Release" — a seller looks at the escrow
// balance for ONE already-completed sale and can ask for it to be released
// before the standard hold period's automatic release time. The screen
// shows the sale context, the held amount, a live countdown to automatic
// release, and the one manual action.
//
// Band-form choice: per GENERATION.md §3 this is a destructive/consequential
// manual action (it locks in an expedite fee and can't be undone once
// filed), so it does NOT pop a native Alert. The band itself flips in place
// from a single "Request Early Release" button into a Cancel/Confirm
// two-button row, inside the one accessibilityLiveRegion="polite" container
// on this screen — the confirmation sentence IS the thing that live region
// announces. After confirming, the band settles into a third, terminal
// state (request filed) rather than returning to the button.
//
// Determinism: the countdown is never derived from Date.now()/wall-clock
// time. SIM_CLOCK_START_MS and AUTO_RELEASE_AT_MS in data.ts are fixed
// constants; the only thing that changes at runtime is a locally-incremented
// tick counter, so the displayed remaining time is a pure function of that
// counter and is fully reproducible.
//
// Code-surface note: style keys, helper names and copy below (escrowCard*,
// holdBand*, SALE_TIMELINE, EXPEDITE_FEE_RATE, formatReleaseCountdown, …)
// are written fresh for this screen's domain — none are carried over from
// payout/PayoutScreen.tsx's withdraw flow or auction/LiveAuctionScreen.tsx's
// countdown, even though both were read while dedup-checking.

import { useEffect, useRef, useState } from "react";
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
  BUYER_DISPLAY_NAME,
  EARLY_RELEASE_REQUEST_ID,
  EARLY_RELEASE_REVIEW_WINDOW_LABEL,
  ESCROW_BALANCE_CENTS,
  EXPEDITE_FEE_RATE,
  INITIAL_MS_UNTIL_AUTO_RELEASE,
  SALE_COMPLETED_LABEL,
  SALE_REFERENCE_CODE,
  SALE_TIMELINE,
  SOLD_ITEM_CONDITION,
  SOLD_ITEM_SWATCH_INITIALS,
  SOLD_ITEM_TITLE,
  STANDARD_HOLD_LABEL,
  applyExpediteFee,
  formatEscrowAmount,
  formatReleaseCountdown,
} from "./data";
import type { SaleTimelineStep } from "./data";

type BandStage = "idle" | "confirming" | "requested";

const EXPEDITE_FEE_PERCENT_LABEL = `${(EXPEDITE_FEE_RATE * 100).toFixed(1)}%`;

function TimelineRow({ step }: { step: SaleTimelineStep }) {
  return (
    <View style={styles.timelineRow}>
      <View
        style={[
          styles.timelineGlyph,
          step.complete ? styles.timelineGlyphDone : styles.timelineGlyphPending,
        ]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Text
          style={
            step.complete ? styles.timelineGlyphDoneText : styles.timelineGlyphPendingText
          }
        >
          {step.complete ? "✓" : "…"}
        </Text>
      </View>
      <View style={styles.timelineTextCol}>
        <Text style={styles.timelineLabel}>{step.label}</Text>
        <Text style={styles.timelineDetail}>{step.detail}</Text>
      </View>
    </View>
  );
}

export function RequestEarlyEscrowReleaseScreen() {
  const [elapsedTicks, setElapsedTicks] = useState(0);
  const [stage, setStage] = useState<BandStage>("idle");
  const [liveMessage, setLiveMessage] = useState("");
  const tickTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const remainingMs = Math.max(
    0,
    INITIAL_MS_UNTIL_AUTO_RELEASE - elapsedTicks * 1000,
  );
  const autoReleaseReached = remainingMs <= 0;

  // Fixed simulated clock: this interval only advances a counter, it never
  // reads Date.now()/new Date(). See data.ts for the fixed reference values.
  useEffect(() => {
    if (autoReleaseReached) return;
    tickTimer.current = setInterval(() => setElapsedTicks((t) => t + 1), 1000);
    return () => {
      if (tickTimer.current) clearInterval(tickTimer.current);
    };
  }, [autoReleaseReached]);

  const netAfterFeeCents = applyExpediteFee(ESCROW_BALANCE_CENTS);

  const startConfirm = () => {
    if (stage !== "idle" || autoReleaseReached) return;
    setStage("confirming");
    setLiveMessage(
      `Request early release of ${formatEscrowAmount(
        ESCROW_BALANCE_CENTS,
      )}? A ${EXPEDITE_FEE_PERCENT_LABEL} expedite fee applies, so you'd receive ${formatEscrowAmount(
        netAfterFeeCents,
      )} instead of waiting out the hold. This can't be undone once submitted.`,
    );
  };

  const cancelConfirm = () => {
    setStage("idle");
    setLiveMessage("");
  };

  const confirmRequest = () => {
    setStage("requested");
    setLiveMessage(
      `Early release requested — ${EARLY_RELEASE_REQUEST_ID}. Review usually finishes within ${EARLY_RELEASE_REVIEW_WINDOW_LABEL}; net payout ${formatEscrowAmount(
        netAfterFeeCents,
      )} if approved.`,
    );
  };

  const listHeader = (
    <View style={styles.headerBlock}>
      <Text accessibilityRole="header" style={styles.screenTitle}>
        Request Early Escrow Release
      </Text>
      <Text style={styles.screenSubtitle}>
        Ask for this sale's held funds now, ahead of the automatic release
        time below.
      </Text>

      <View style={styles.saleCard}>
        <View style={styles.saleTopRow}>
          <View style={styles.saleSwatch}>
            <Text style={styles.saleSwatchText}>{SOLD_ITEM_SWATCH_INITIALS}</Text>
          </View>
          <View style={styles.saleTextCol}>
            <Text style={styles.saleTitle} numberOfLines={2}>
              {SOLD_ITEM_TITLE}
            </Text>
            <Text style={styles.saleMeta}>{SOLD_ITEM_CONDITION}</Text>
            <Text style={styles.saleMeta}>
              Sold to {BUYER_DISPLAY_NAME} · Completed {SALE_COMPLETED_LABEL}
            </Text>
          </View>
        </View>
        <Text style={styles.saleRefLine}>Reference {SALE_REFERENCE_CODE}</Text>
      </View>

      <View style={styles.escrowCard}>
        <Text style={styles.escrowLabel}>Held in escrow for this sale</Text>
        <Text style={styles.escrowAmount}>
          {formatEscrowAmount(ESCROW_BALANCE_CENTS)}
        </Text>
        <Text style={styles.escrowHoldNote}>{STANDARD_HOLD_LABEL}</Text>

        <View style={styles.countdownDivider} />

        <Text style={styles.countdownLabel}>
          {autoReleaseReached ? "Automatic release" : "Automatic release in"}
        </Text>
        <Text style={styles.countdownValue}>
          {autoReleaseReached
            ? "Releasing now"
            : formatReleaseCountdown(remainingMs)}
        </Text>
        <Text style={styles.countdownHint}>
          No action needed if you're fine waiting — the balance above pays
          out on its own once this reaches zero.
        </Text>
      </View>

      <Text style={styles.sectionLabel} accessibilityRole="header">
        Sale timeline
      </Text>
    </View>
  );

  const listFooter = (
    <View style={styles.footerBlock}>
      <View style={styles.feeNoticeCard}>
        <Text style={styles.feeNoticeText}>
          Early release skips the remaining wait but costs a{" "}
          {EXPEDITE_FEE_PERCENT_LABEL} expedite fee, deducted from the escrow
          balance above. Waiting for the automatic release costs nothing
          extra.
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.screenRoot}>
      <FlatList
        data={SALE_TIMELINE}
        keyExtractor={(step) => step.id}
        renderItem={({ item }) => <TimelineRow step={item} />}
        ListHeaderComponent={listHeader}
        ListFooterComponent={listFooter}
        contentContainerStyle={styles.listContent}
      />

      <View style={styles.holdBand} accessibilityLiveRegion="polite">
        {stage === "confirming" ? (
          <View style={styles.holdBandConfirmBlock}>
            <Text accessibilityRole="alert" style={styles.holdBandConfirmCopy}>
              {liveMessage}
            </Text>
            <View style={styles.holdBandButtonRow}>
              <Pressable
                onPress={cancelConfirm}
                accessibilityRole="button"
                accessibilityLabel="Cancel early release request"
                style={({ pressed }) => [
                  styles.holdBandButton,
                  styles.holdBandButtonOutline,
                  styles.holdBandButtonRowItem,
                  pressed && styles.holdBandButtonPressed,
                ]}
              >
                <Text style={styles.holdBandButtonOutlineText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={confirmRequest}
                accessibilityRole="button"
                accessibilityLabel={`Confirm early release for ${formatEscrowAmount(
                  netAfterFeeCents,
                )} net of fee`}
                style={({ pressed }) => [
                  styles.holdBandButton,
                  styles.holdBandButtonFilled,
                  styles.holdBandButtonRowItem,
                  pressed && styles.holdBandButtonPressed,
                ]}
              >
                <Text style={styles.holdBandButtonFilledText}>Confirm</Text>
              </Pressable>
            </View>
          </View>
        ) : stage === "requested" ? (
          <View style={styles.holdBandFiledRow}>
            <View style={styles.holdBandFiledGlyph}>
              <Text style={styles.holdBandFiledGlyphText}>{"✓"}</Text>
            </View>
            <Text accessibilityRole="alert" style={styles.holdBandFiledText}>
              {liveMessage}
            </Text>
          </View>
        ) : (
          <Pressable
            onPress={startConfirm}
            disabled={autoReleaseReached}
            accessibilityRole="button"
            accessibilityLabel={
              autoReleaseReached
                ? "Escrow has already reached its automatic release time"
                : `Request early release of ${formatEscrowAmount(ESCROW_BALANCE_CENTS)}`
            }
            accessibilityHint={
              autoReleaseReached
                ? undefined
                : `Opens a confirmation step before the ${EXPEDITE_FEE_PERCENT_LABEL} expedite fee is applied.`
            }
            accessibilityState={{ disabled: autoReleaseReached }}
            style={({ pressed }) => [
              styles.holdBandButton,
              styles.holdBandButtonFilled,
              styles.holdBandPrimaryWidth,
              autoReleaseReached && styles.holdBandButtonDisabled,
              pressed && !autoReleaseReached && styles.holdBandButtonPressed,
            ]}
          >
            <Text
              style={[
                styles.holdBandButtonFilledText,
                autoReleaseReached && styles.holdBandButtonFilledTextDisabled,
              ]}
            >
              {autoReleaseReached ? "Release in progress" : "Request Early Release"}
            </Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  listContent: {
    paddingHorizontal: tokens.space(4),
    paddingBottom: tokens.space(6),
  },
  headerBlock: {
    paddingTop: tokens.space(3),
  },
  screenTitle: {
    fontSize: 26,
    lineHeight: 34,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(2),
  },
  screenSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.muted,
    marginBottom: tokens.space(4),
  },
  saleCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    marginBottom: tokens.space(3),
  },
  saleTopRow: {
    flexDirection: "row",
    gap: tokens.space(3),
  },
  saleSwatch: {
    width: 52,
    height: 52,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.ink,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  saleSwatchText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onInk,
  },
  saleTextCol: {
    flex: 1,
  },
  saleTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  saleMeta: {
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.muted,
    marginTop: 2,
  },
  saleRefLine: {
    fontSize: 12,
    lineHeight: 18,
    color: tokens.color.faint,
    marginTop: tokens.space(3),
    fontVariant: ["tabular-nums"],
  },
  escrowCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    marginBottom: tokens.space(5),
    alignItems: "center",
  },
  escrowLabel: {
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.muted,
  },
  escrowAmount: {
    fontSize: 34,
    lineHeight: 42,
    fontWeight: "800",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
    marginTop: tokens.space(1),
  },
  escrowHoldNote: {
    fontSize: 12,
    lineHeight: 18,
    color: tokens.color.faint,
    marginTop: tokens.space(1),
  },
  countdownDivider: {
    width: "100%",
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    marginTop: tokens.space(4),
    marginBottom: tokens.space(4),
  },
  countdownLabel: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: "700",
    color: tokens.color.faint,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  countdownValue: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "800",
    color: tokens.color.accent,
    fontVariant: ["tabular-nums"],
    marginTop: tokens.space(1),
  },
  countdownHint: {
    fontSize: 12,
    lineHeight: 17,
    color: tokens.color.muted,
    textAlign: "center",
    marginTop: tokens.space(2),
    paddingHorizontal: tokens.space(2),
  },
  sectionLabel: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(2),
  },
  timelineRow: {
    flexDirection: "row",
    gap: tokens.space(3),
    paddingVertical: tokens.space(2),
  },
  timelineGlyph: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
    flexShrink: 0,
  },
  timelineGlyphDone: {
    backgroundColor: tokens.color.successBg,
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
  },
  timelineGlyphPending: {
    backgroundColor: tokens.color.accentBg,
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  timelineGlyphDoneText: {
    fontSize: 12,
    fontWeight: "700",
    color: tokens.color.success,
  },
  timelineGlyphPendingText: {
    fontSize: 12,
    fontWeight: "700",
    color: tokens.color.accent,
  },
  timelineTextCol: {
    flex: 1,
  },
  timelineLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  timelineDetail: {
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.muted,
    marginTop: 1,
  },
  footerBlock: {
    marginTop: tokens.space(3),
  },
  feeNoticeCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.bg,
    padding: tokens.space(3.5),
  },
  feeNoticeText: {
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.muted,
  },
  holdBand: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(4),
  },
  holdBandPrimaryWidth: {
    width: "100%",
  },
  holdBandButton: {
    minHeight: 48,
    borderRadius: tokens.radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(4),
  },
  holdBandButtonFilled: {
    backgroundColor: tokens.color.accent,
  },
  holdBandButtonOutline: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  holdBandButtonDisabled: {
    backgroundColor: tokens.color.border,
  },
  holdBandButtonPressed: {
    opacity: 0.85,
  },
  holdBandButtonFilledText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  holdBandButtonFilledTextDisabled: {
    color: tokens.color.faint,
  },
  holdBandButtonOutlineText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "700",
    color: tokens.color.ink2,
  },
  holdBandConfirmBlock: {
    width: "100%",
  },
  holdBandConfirmCopy: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink2,
    marginBottom: tokens.space(3),
  },
  holdBandButtonRow: {
    flexDirection: "row",
    gap: tokens.space(3),
  },
  holdBandButtonRowItem: {
    flex: 1,
  },
  holdBandFiledRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: tokens.space(3),
  },
  holdBandFiledGlyph: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: tokens.color.success,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
    flexShrink: 0,
  },
  holdBandFiledGlyphText: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.onInk,
  },
  holdBandFiledText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.success,
    fontWeight: "600",
  },
});

export default RequestEarlyEscrowReleaseScreen;
