// native/src/evolve/r80/b/FxRateLockCheckoutScreen.tsx
//
// Buyer-facing mid-checkout screen for a cross-border listing: it locks in
// one foreign-exchange conversion rate for a short countdown window, shows
// the original price in the seller's currency next to the locked converted
// price in the buyer's currency, and gates a single "Pay now" action behind
// that countdown. If the window runs out before payment, the screen moves
// to an expired state offering "Re-lock rate" instead.
//
// Differs from native/src/evolve/r77/b (SellerMultiCurrencyPricingPreviewScreen):
// that screen is SELLER-side, previews one listing's price across SEVERAL
// currencies at once with rounding presets, and has no buyer, no countdown,
// no lock/expiry mechanic, and no payment action at all. This screen is
// BUYER-side, holds exactly ONE currency pair, and its whole reason to
// exist is the time-bounded lock -> expire -> re-lock mechanic plus the
// "Pay now" checkout action — a different mechanism and a different role.
//
// Phase model (not a form blocked/ready workflow — a countdown-driven
// state machine):
//   active   -> the lock is live; the band ticks down and shows "Pay now".
//   expired  -> the window reached zero before payment; "Pay now" is gone
//               entirely (never just disabled-but-tappable) and the band
//               offers "Re-lock rate", which deterministically restarts an
//               identical fixed window at the same fixed rate.
//   paid     -> the buyer confirmed payment while the lock was still
//               active; terminal success state, no further action offered.
// The displayed rate, the locked buyer-currency price, and the total
// window length (LOCK_WINDOW_SECONDS) are fixed constants from data.ts.
// Only the visual countdown ticks, via a plain setInterval incrementing a
// ticks-elapsed counter by exactly 1 each second — never Date.now().
//
// Band / live-region contract (native/GENERATION.md §3): the band shows
// the countdown ("Pay now") while active, and swaps entirely to a status
// sentence + "Re-lock rate" once expired, or a status sentence with no
// action once paid. There is exactly one accessibilityLiveRegion on the
// screen: a slot that holds ONLY the transition sentence, kept structurally
// separate from the ticking countdown Text so the countdown's own
// once-a-second re-renders never get announced. The transition sentence is
// a freshly-mounted Text (conditional, not just re-labelled) only at the
// moment of active->expired, active->paid, or expired->active (re-lock),
// and only that sentence carries accessibilityRole="alert".

import React, { useCallback, useEffect, useRef, useState } from "react";
import { View, Text, Pressable, SafeAreaView, ScrollView, StyleSheet } from "react-native";
import { tokens } from "../../../tokens";
import {
  CROSS_BORDER_LISTING,
  BUYER_CURRENCY_CODE,
  LOCKED_FX_RATE_SELLER_TO_BUYER,
  LOCKED_BUYER_PRICE,
  LOCK_WINDOW_SECONDS,
  LOCK_EXPIRING_SOON_THRESHOLD_SECONDS,
  formatSellerCurrency,
  formatBuyerCurrency,
  formatLockCountdown,
  formatLockCountdownAccessible,
} from "./data";

type LockPhase = "active" | "expired" | "paid";

// How long the transient "re-locked" confirmation sentence stays mounted
// above the resumed countdown before it clears itself. The expired- and
// paid-state sentences never auto-clear this way — for those two phases the
// sentence IS the band's only status content, so it stays until the phase
// itself changes again.
const RELOCK_CONFIRMATION_LINGER_MS = 4000;

function sentenceForExpiry(): string {
  return "Your locked rate expired before payment went through. Re-lock the rate to get a fresh quote and a new countdown.";
}

function sentenceForPaid(): string {
  return `Payment submitted at your locked rate — ${formatBuyerCurrency(LOCKED_BUYER_PRICE)}. This checkout is complete.`;
}

function sentenceForRelock(): string {
  return `Rate re-locked at the same ${formatBuyerCurrency(
    LOCKED_BUYER_PRICE
  )}. Countdown restarted at ${formatLockCountdown(LOCK_WINDOW_SECONDS)}.`;
}

export function FxRateLockCheckoutScreen() {
  const [ticksElapsed, setTicksElapsed] = useState(0);
  const [lockEpoch, setLockEpoch] = useState(0);
  const [phase, setPhase] = useState<LockPhase>("active");
  const [transitionAnnouncement, setTransitionAnnouncement] = useState("");

  const previousPhaseRef = useRef<LockPhase>("active");
  const lingerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const remainingSeconds = Math.max(0, LOCK_WINDOW_SECONDS - ticksElapsed);
  const isExpiringSoon = phase === "active" && remainingSeconds <= LOCK_EXPIRING_SOON_THRESHOLD_SECONDS;

  // Visual countdown mechanism only: increments a ticks-elapsed counter by
  // exactly 1 every second while the lock is active. Stops entirely once
  // the phase leaves "active" (expired or paid), and restarts cleanly each
  // time lockEpoch changes (a fresh re-lock).
  useEffect(() => {
    if (phase !== "active") return;
    const interval = setInterval(() => {
      setTicksElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, lockEpoch]);

  // The one place the countdown's meaningful state changes: when the fixed
  // window actually runs out while still active.
  useEffect(() => {
    if (phase === "active" && remainingSeconds <= 0) {
      setPhase("expired");
    }
  }, [phase, remainingSeconds]);

  // Fires only on an actual phase change, so the alert sentence is set
  // exactly once per transition, never on an unrelated re-render (e.g. the
  // countdown ticking).
  useEffect(() => {
    const previousPhase = previousPhaseRef.current;
    if (phase !== previousPhase) {
      if (phase === "expired") {
        setTransitionAnnouncement(sentenceForExpiry());
      } else if (phase === "paid") {
        setTransitionAnnouncement(sentenceForPaid());
      } else if (phase === "active" && previousPhase === "expired") {
        setTransitionAnnouncement(sentenceForRelock());
      }
      previousPhaseRef.current = phase;
    }
  }, [phase]);

  // Only the "resumed active" sentence (the re-lock confirmation) auto-
  // clears — while active, the ticking countdown is the band's real status
  // display and the confirmation sentence is just a transient addition on
  // top of it.
  useEffect(() => {
    if (phase !== "active" || !transitionAnnouncement) return;
    lingerTimerRef.current = setTimeout(() => {
      setTransitionAnnouncement("");
    }, RELOCK_CONFIRMATION_LINGER_MS);
    return () => {
      if (lingerTimerRef.current) clearTimeout(lingerTimerRef.current);
    };
  }, [phase, transitionAnnouncement]);

  const handlePayNow = useCallback(() => {
    setPhase("paid");
  }, []);

  const handleRelock = useCallback(() => {
    setTicksElapsed(0);
    setLockEpoch((epoch) => epoch + 1);
    setPhase("active");
  }, []);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heroTitle} accessibilityRole="header">
          Lock your exchange rate
        </Text>
        <Text style={styles.heroSubtitle}>
          {CROSS_BORDER_LISTING.title} ships from {CROSS_BORDER_LISTING.sellerCountry}. We've
          converted the seller's price into your currency and held that conversion steady for a
          short window so what you pay won't drift while you check out.
        </Text>

        <View style={styles.priceCompareCard}>
          <View style={styles.priceRow}>
            <Text style={styles.priceRowLabel}>Listing price ({CROSS_BORDER_LISTING.sellerCurrencyCode})</Text>
            <Text style={styles.priceRowValue}>
              {formatSellerCurrency(CROSS_BORDER_LISTING.originalPriceSellerCurrency)}
            </Text>
          </View>
          <View style={styles.priceDivider} />
          <View style={styles.priceRow}>
            <Text style={styles.priceRowLabel}>Your locked price ({BUYER_CURRENCY_CODE})</Text>
            <Text style={styles.priceRowValueEmphasis}>{formatBuyerCurrency(LOCKED_BUYER_PRICE)}</Text>
          </View>
          <Text style={styles.rateFootnote}>
            Locked rate: 1 {CROSS_BORDER_LISTING.sellerCurrencyCode} = {LOCKED_FX_RATE_SELLER_TO_BUYER}{" "}
            {BUYER_CURRENCY_CODE}. This rate only applies to this checkout, while the lock is
            active.
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardText}>
            Cross-border rates move constantly. Locking one in for a short window protects you
            from a worse rate appearing mid-checkout — but it also means the quote isn't held
            forever. Pay before the countdown ends, or re-lock for a fresh window at the current
            rate.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.band}>
        {phase === "active" ? (
          <View style={[styles.countdownBlock, isExpiringSoon && styles.countdownBlockUrgent]}>
            <Text style={[styles.countdownLabel, isExpiringSoon && styles.countdownLabelUrgent]}>
              {isExpiringSoon ? "Lock expiring soon" : "Rate locked for"}
            </Text>
            <Text
              style={[styles.countdownValue, isExpiringSoon && styles.countdownValueUrgent]}
              accessibilityLabel={formatLockCountdownAccessible(remainingSeconds)}
            >
              {formatLockCountdown(remainingSeconds)}
            </Text>
          </View>
        ) : null}

        {phase === "expired" || phase === "paid" ? (
          <View
            style={[styles.statusBlock, phase === "expired" ? styles.statusBlockExpired : styles.statusBlockPaid]}
          >
            <Text
              style={[
                styles.statusBlockLabel,
                phase === "expired" ? styles.statusBlockLabelExpired : styles.statusBlockLabelPaid,
              ]}
            >
              {phase === "expired" ? "Rate lock expired" : "Payment complete"}
            </Text>
          </View>
        ) : null}

        {/* Exactly one live region on the screen. It only ever holds the
            transition sentence, never the ticking countdown above, so a
            once-a-second re-render never triggers an announcement. */}
        <View style={styles.announcementSlot} accessibilityLiveRegion="polite">
          {transitionAnnouncement ? (
            <Text style={styles.announcementText} accessibilityRole="alert">
              {transitionAnnouncement}
            </Text>
          ) : null}
        </View>

        {phase === "active" ? (
          <Pressable
            onPress={handlePayNow}
            style={({ pressed }) => [styles.payButton, pressed && styles.payButtonPressed]}
            accessibilityRole="button"
            accessibilityLabel={`Pay now, ${formatBuyerCurrency(LOCKED_BUYER_PRICE)}`}
            accessibilityHint="Submits payment at your currently locked exchange rate."
          >
            <Text style={styles.payButtonText}>Pay now · {formatBuyerCurrency(LOCKED_BUYER_PRICE)}</Text>
          </Pressable>
        ) : null}

        {phase === "expired" ? (
          <Pressable
            onPress={handleRelock}
            style={({ pressed }) => [styles.relockButton, pressed && styles.relockButtonPressed]}
            accessibilityRole="button"
            accessibilityLabel="Re-lock rate"
            accessibilityHint="Starts a new countdown at this checkout's fixed exchange rate."
          >
            <Text style={styles.relockButtonText}>Re-lock rate</Text>
          </Pressable>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const S = tokens.space;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: S(4),
    paddingTop: S(4),
    paddingBottom: S(6),
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: tokens.color.ink,
    lineHeight: 32,
  },
  heroSubtitle: {
    marginTop: S(2),
    fontSize: 15,
    lineHeight: 23,
    color: tokens.color.muted,
  },
  priceCompareCard: {
    marginTop: S(5),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: S(4),
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  priceRowLabel: {
    fontSize: 14,
    color: tokens.color.muted,
    flexShrink: 1,
    paddingRight: S(2),
  },
  priceRowValue: {
    fontSize: 17,
    fontWeight: "600",
    color: tokens.color.ink2,
    fontVariant: ["tabular-nums"],
  },
  priceRowValueEmphasis: {
    fontSize: 20,
    fontWeight: "700",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  priceDivider: {
    height: 1,
    backgroundColor: tokens.color.border,
    marginVertical: S(3),
  },
  rateFootnote: {
    marginTop: S(3),
    fontSize: 13,
    lineHeight: 20,
    color: tokens.color.faint,
  },
  infoCard: {
    marginTop: S(4),
    backgroundColor: tokens.color.bg,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: S(4),
  },
  infoCardText: {
    fontSize: 14,
    lineHeight: 22,
    color: tokens.color.ink2,
  },
  band: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: S(4),
    paddingTop: S(3),
    paddingBottom: S(5),
  },
  countdownBlock: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.sm,
    paddingVertical: S(2),
    paddingHorizontal: S(3),
  },
  countdownBlockUrgent: {
    backgroundColor: tokens.color.warningBg,
    borderColor: tokens.color.warningBorder,
  },
  countdownLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.muted,
  },
  countdownLabelUrgent: {
    color: tokens.color.warning,
  },
  countdownValue: {
    fontSize: 20,
    fontWeight: "700",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  countdownValueUrgent: {
    color: tokens.color.warning,
  },
  statusBlock: {
    borderWidth: 1,
    borderRadius: tokens.radius.sm,
    paddingVertical: S(2),
    paddingHorizontal: S(3),
  },
  statusBlockExpired: {
    backgroundColor: tokens.color.dangerBg,
    borderColor: tokens.color.dangerBorder,
  },
  statusBlockPaid: {
    backgroundColor: tokens.color.successBg,
    borderColor: tokens.color.successBorder,
  },
  statusBlockLabel: {
    fontSize: 14,
    fontWeight: "700",
  },
  statusBlockLabelExpired: {
    color: tokens.color.danger,
  },
  statusBlockLabelPaid: {
    color: tokens.color.success,
  },
  announcementSlot: {
    marginTop: S(2),
  },
  announcementText: {
    fontSize: 14,
    lineHeight: 21,
    color: tokens.color.ink2,
  },
  payButton: {
    marginTop: S(3),
    minHeight: 48,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  payButtonPressed: {
    backgroundColor: tokens.color.ink2,
  },
  payButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.onAccent,
    fontVariant: ["tabular-nums"],
  },
  relockButton: {
    marginTop: S(3),
    minHeight: 48,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  relockButtonPressed: {
    backgroundColor: tokens.color.ink2,
  },
  relockButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
});

export default FxRateLockCheckoutScreen;
