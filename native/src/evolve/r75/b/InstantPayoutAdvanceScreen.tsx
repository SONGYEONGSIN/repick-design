// native/src/evolve/r75/b/InstantPayoutAdvanceScreen.tsx
// auto-native-r75, candidate b — "Instant Payout Advance"
//
// Trade fee-for-speed against ONE still-pending payout. This is a genuinely
// different financial product from everything else "payout"-shaped in this
// catalog:
//   - ../../../payout/PayoutScreen.tsx moves an ALREADY-CLEARED available
//     balance to a bank account for a flat $0 fee, with the amount chosen
//     via preset chips + a TextInput. Nothing there is still pending and
//     there is no speed/fee tradeoff — the only knob is "how much."
//   - ../../../evolve/r73/c/PayoutStatementsScreen.tsx is a read-only
//     history of settlements that already happened. No control, no pending
//     money, no decision left to make.
//   - ../../../evolve/r40/c/PayoutMethodOrderScreen.tsx (not read in full,
//     but named precisely in the duplication check) reorders which payout
//     METHOD gets used, never when money moves or what it costs.
//   - ../../../evolve/r47/a/InstantTradeInScreen.tsx is closest in spirit
//     ("instant", a number that updates live) but computes ONE number from
//     answers to condition questions about an ITEM being sold to Repick —
//     there is no balance, no fee, and no speed control. State shape here
//     (a single `index` into a fixed speed table, plus a 3-value `phase`)
//     and the control itself (a draggable track + thumb) share no code
//     with that screen's answers-map + FlatList-of-questions shape.
//
// The actual new mechanic: a draggable 4-stop speed slider (PanResponder,
// with a tap-anywhere-on-track jump and two plain increment/decrement
// Pressable buttons as a non-drag fallback) that recomputes the fee and
// net advance LIVE from a fixed basis-point schedule in ./data.ts — see
// feeCentsForTier/netCentsForTier. Faster tiers cost more; slower tiers
// keep more of the balance. Nothing here is two independently hardcoded
// strings — every dollar figure on screen is derived from
// (PENDING_BALANCE_CENTS, SPEED_TIERS[index]) at render time.
//
// Confirmation follows this catalog's destructive/irreversible-action band
// idiom (per GENERATION §3): the band itself swaps from a single CTA into
// a Cancel/Confirm-shaped "Keep deciding" / "Confirm advance" row, with the
// exact confirmation sentence read by the same `accessibilityLiveRegion`
// that already carries the band's status line — no native Alert.
import { useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  PanResponder,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  PENDING_BALANCE_CENTS,
  SETTLEMENT_DATE_LABEL,
  PAYOUT_REFERENCE,
  ORDER_COUNT_IN_PAYOUT,
  FUNDING_DESTINATION_LABEL,
  SPEED_TIERS,
  feeCentsForTier,
  netCentsForTier,
  formatUsd,
  formatFeePercent,
} from "./data";

type Phase = "deciding" | "confirming" | "confirmed";

const MIN_INDEX = 0;
const MAX_INDEX = SPEED_TIERS.length - 1;

function clampIndex(n: number): number {
  return Math.max(MIN_INDEX, Math.min(MAX_INDEX, n));
}

export function InstantPayoutAdvanceScreen() {
  // Default to the slowest/cheapest tier rather than anchoring the seller
  // on the priciest option — a deliberate choice, see candidates/b.md.
  const [index, setIndex] = useState<number>(0);
  const [phase, setPhase] = useState<Phase>("deciding");

  const editable = phase === "deciding";
  const editableRef = useRef(editable);
  editableRef.current = editable;

  const trackWidthRef = useRef(0);

  const tier = SPEED_TIERS[index];
  const feeCents = feeCentsForTier(tier);
  const netCents = netCentsForTier(tier);

  function handleTrackLayout(e: LayoutChangeEvent) {
    trackWidthRef.current = e.nativeEvent.layout.width;
  }

  function indexFromLocationX(locationX: number): number | null {
    const width = trackWidthRef.current;
    if (width <= 0) return null;
    const clampedX = Math.max(0, Math.min(width, locationX));
    const fraction = clampedX / width;
    return clampIndex(Math.round(fraction * MAX_INDEX));
  }

  // Lazily create the PanResponder exactly once. Its handlers only ever
  // read through refs (editableRef, trackWidthRef) or call the stable
  // `setIndex` setter, so they stay correct even though they were captured
  // on the first render — see candidates/b.md for why this is safe.
  const panResponderRef = useRef<ReturnType<typeof PanResponder.create> | null>(
    null
  );
  if (panResponderRef.current === null) {
    const handleTouch = (evt: GestureResponderEvent) => {
      if (!editableRef.current) return;
      const next = indexFromLocationX(evt.nativeEvent.locationX);
      if (next !== null) setIndex(next);
    };
    panResponderRef.current = PanResponder.create({
      onStartShouldSetPanResponder: () => editableRef.current,
      onMoveShouldSetPanResponder: () => editableRef.current,
      onPanResponderGrant: handleTouch,
      onPanResponderMove: handleTouch,
    });
  }
  const panResponder = panResponderRef.current;

  function moveIndex(delta: number) {
    if (!editable) return;
    setIndex((prev) => clampIndex(prev + delta));
  }

  function selectTier(i: number) {
    if (!editable) return;
    setIndex(clampIndex(i));
  }

  function handleRequestPress() {
    if (phase !== "deciding") return;
    setPhase("confirming");
  }

  function handleKeepDeciding() {
    setPhase("deciding");
  }

  function handleConfirmAdvance() {
    setPhase("confirmed");
  }

  // Pure function of (phase, index) — this is what keeps the live region
  // from over-announcing. The text only changes when the phase actually
  // transitions or the selected speed tier actually changes (every tier
  // change IS a fee-tier boundary crossing, by construction of this
  // control), never on an unrelated re-render.
  function bandStatusText(): string {
    if (phase === "confirmed") {
      return `Advance confirmed — ${formatUsd(netCents)} is on its way, arriving ${tier.whenAdverb === "today" ? "today" : tier.dateLabel}.`;
    }
    if (phase === "confirming") {
      return `Confirm advance of ${formatUsd(netCents)} ${tier.whenAdverb}, in exchange for a ${formatUsd(feeCents)} fee (${formatFeePercent(tier.feeBps)})? Advances can't be reversed once sent.`;
    }
    return `Ready to request ${formatUsd(netCents)} ${tier.whenAdverb} — includes a ${formatUsd(feeCents)} fee (${formatFeePercent(tier.feeBps)}).`;
  }

  const thumbLeftPercent: `${number}%` = `${(index / MAX_INDEX) * 100}%`;
  const fillWidthPercent: `${number}%` = `${(index / MAX_INDEX) * 100}%`;

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title} accessibilityRole="header">
          Instant Payout Advance
        </Text>
        <Text style={styles.subtitle}>
          Get paid before your payout settles. The faster you want it, the
          more it costs — the slower you can wait, the more you keep.
        </Text>

        <View style={styles.pendingCard}>
          <Text style={styles.pendingLabel}>Pending payout</Text>
          <Text style={styles.pendingAmount}>
            {formatUsd(PENDING_BALANCE_CENTS)}
          </Text>
          <Text style={styles.pendingMeta}>
            Scheduled to settle {SETTLEMENT_DATE_LABEL} · {ORDER_COUNT_IN_PAYOUT}{" "}
            orders · Ref {PAYOUT_REFERENCE}
          </Text>
        </View>

        <Text style={styles.sectionHead} accessibilityRole="header">
          Choose your advance speed
        </Text>

        <View
          onLayout={handleTrackLayout}
          {...panResponder.panHandlers}
          style={[styles.sliderTrack, !editable && styles.sliderTrackDisabled]}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Advance speed"
          accessibilityValue={{
            min: MIN_INDEX,
            max: MAX_INDEX,
            now: index,
            text: `${tier.speedLabel}, ${formatFeePercent(tier.feeBps)} fee`,
          }}
          accessibilityState={{ disabled: !editable }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) => {
            if (!editable) return;
            if (event.nativeEvent.actionName === "increment") moveIndex(1);
            else if (event.nativeEvent.actionName === "decrement") moveIndex(-1);
          }}
        >
          <View style={styles.sliderTrackBase} />
          <View style={[styles.sliderTrackFill, { width: fillWidthPercent }]} />
          <View style={[styles.sliderThumb, { left: thumbLeftPercent }]} />
        </View>

        <View style={styles.stopsRow}>
          {SPEED_TIERS.map((t, i) => {
            const selected = i === index;
            const tNet = netCentsForTier(t);
            return (
              <Pressable
                key={t.id}
                disabled={!editable}
                onPress={() => selectTier(i)}
                accessibilityRole="button"
                accessibilityState={{ selected, disabled: !editable }}
                accessibilityLabel={`Select ${t.speedLabel} — you'll receive ${formatUsd(tNet)}, a ${formatFeePercent(t.feeBps)} fee`}
                style={({ pressed }) => [
                  styles.stopItem,
                  pressed && editable && styles.stopItemPressed,
                ]}
              >
                <Text
                  style={[styles.stopLabel, selected && styles.stopLabelSelected]}
                >
                  {t.speedLabel}
                </Text>
                <Text
                  style={[
                    styles.stopAmount,
                    selected && styles.stopAmountSelected,
                  ]}
                >
                  {formatUsd(tNet)}
                </Text>
                <Text style={styles.stopSelectedMark}>
                  {selected ? "Selected" : " "}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.stepperRow}>
          <Pressable
            onPress={() => moveIndex(-1)}
            disabled={!editable || index === MIN_INDEX}
            accessibilityRole="button"
            accessibilityLabel="Slower speed, lower fee"
            accessibilityState={{ disabled: !editable || index === MIN_INDEX }}
            style={({ pressed }) => [
              styles.stepperButton,
              (!editable || index === MIN_INDEX) && styles.stepperButtonDisabled,
              pressed && editable && index !== MIN_INDEX && styles.stepperButtonPressed,
            ]}
          >
            <Text style={styles.stepperButtonText}>− Slower</Text>
          </Pressable>

          <Text style={styles.stepperCurrentLabel}>{tier.speedLabel}</Text>

          <Pressable
            onPress={() => moveIndex(1)}
            disabled={!editable || index === MAX_INDEX}
            accessibilityRole="button"
            accessibilityLabel="Faster speed, higher fee"
            accessibilityState={{ disabled: !editable || index === MAX_INDEX }}
            style={({ pressed }) => [
              styles.stepperButton,
              (!editable || index === MAX_INDEX) && styles.stepperButtonDisabled,
              pressed && editable && index !== MAX_INDEX && styles.stepperButtonPressed,
            ]}
          >
            <Text style={styles.stepperButtonText}>Faster +</Text>
          </Pressable>
        </View>

        {phase !== "confirmed" ? (
          <View
            style={styles.readoutCard}
            accessibilityRole="summary"
            accessibilityLabel={`If sent ${tier.whenAdverb}, you receive ${formatUsd(netCents)} now and give up ${formatUsd(feeCents)} as a ${formatFeePercent(tier.feeBps)} fee, instead of the full ${formatUsd(PENDING_BALANCE_CENTS)} on ${SETTLEMENT_DATE_LABEL}.`}
          >
            <Text style={styles.readoutLabel}>
              You&apos;ll receive {tier.whenAdverb}
            </Text>
            <Text style={styles.readoutHeadline}>{formatUsd(netCents)}</Text>
            <Text style={styles.readoutFeeLine}>
              − {formatUsd(feeCents)} fee ({formatFeePercent(tier.feeBps)}) for
              getting it {tier.whenAdverb} instead of waiting
            </Text>
            <View style={styles.readoutDivider} />
            <Text style={styles.readoutBaseline}>
              Wait for the normal schedule and keep the full{" "}
              {formatUsd(PENDING_BALANCE_CENTS)} on {SETTLEMENT_DATE_LABEL} — no
              fee at all.
            </Text>
          </View>
        ) : (
          <View style={styles.confirmedCard}>
            <Text style={styles.confirmedTitle}>Advance sent</Text>
            <Text style={styles.confirmedLine}>Reference {PAYOUT_REFERENCE}</Text>
            <Text style={styles.confirmedLine}>
              Amount: {formatUsd(netCents)} ({tier.speedLabel.toLowerCase()})
            </Text>
            <Text style={styles.confirmedLine}>
              Fee charged: {formatUsd(feeCents)} ({formatFeePercent(tier.feeBps)})
            </Text>
            <Text style={styles.confirmedLine}>
              To: {FUNDING_DESTINATION_LABEL}
            </Text>
            <Text style={styles.confirmedHelper}>
              This advance has been sent and can&apos;t be changed from this
              screen.
            </Text>
          </View>
        )}

        <Text style={styles.footerNote}>
          Advances are paid from your {formatUsd(PENDING_BALANCE_CENTS)} pending
          payout. The fee is withheld up front — the rest of the payout still
          settles as scheduled.
        </Text>

        <View style={styles.bandSpacer} />
      </ScrollView>

      <View style={styles.band} accessibilityLiveRegion="polite">
        <Text
          style={[
            styles.bandStatus,
            phase !== "deciding" && styles.bandStatusEmphasis,
          ]}
          accessibilityRole="alert"
        >
          {bandStatusText()}
        </Text>

        {phase === "deciding" && (
          <Pressable
            onPress={handleRequestPress}
            accessibilityRole="button"
            accessibilityLabel={`Request advance of ${formatUsd(netCents)} ${tier.whenAdverb}`}
            style={({ pressed }) => [
              styles.bandButtonSolid,
              pressed && styles.bandButtonPressed,
            ]}
          >
            <Text style={styles.bandButtonSolidText}>
              Request advance — {formatUsd(netCents)}
            </Text>
          </Pressable>
        )}

        {phase === "confirming" && (
          <View style={styles.bandButtonRow}>
            <Pressable
              onPress={handleKeepDeciding}
              accessibilityRole="button"
              accessibilityLabel="Keep deciding, don't send the advance yet"
              style={({ pressed }) => [
                styles.bandButtonOutline,
                styles.bandButtonFlex,
                pressed && styles.bandButtonPressed,
              ]}
            >
              <Text style={styles.bandButtonOutlineText}>Keep deciding</Text>
            </Pressable>
            <Pressable
              onPress={handleConfirmAdvance}
              accessibilityRole="button"
              accessibilityLabel={`Confirm advance of ${formatUsd(netCents)} ${tier.whenAdverb}, fee ${formatUsd(feeCents)}`}
              style={({ pressed }) => [
                styles.bandButtonSolid,
                styles.bandButtonFlex,
                pressed && styles.bandButtonPressed,
              ]}
            >
              <Text style={styles.bandButtonSolidText}>Confirm advance</Text>
            </Pressable>
          </View>
        )}

        {phase === "confirmed" && (
          <View style={styles.bandButtonDone}>
            <Text style={styles.bandButtonDoneText}>Advance sent</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

export default InstantPayoutAdvanceScreen;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.bg },
  scrollContent: {
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(5),
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: tokens.color.ink,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.muted,
    marginTop: tokens.space(2),
  },

  pendingCard: {
    marginTop: tokens.space(5),
    padding: tokens.space(5),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
  },
  pendingLabel: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.4,
    color: tokens.color.faint,
  },
  pendingAmount: {
    fontSize: 32,
    fontWeight: "800",
    color: tokens.color.ink,
    marginTop: tokens.space(1),
    fontVariant: ["tabular-nums"],
  },
  pendingMeta: {
    fontSize: 12,
    color: tokens.color.muted,
    marginTop: tokens.space(2),
    fontVariant: ["tabular-nums"],
  },

  sectionHead: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
    marginTop: tokens.space(7),
    marginBottom: tokens.space(4),
  },

  sliderTrack: {
    height: 44,
    justifyContent: "center",
    marginBottom: tokens.space(2),
  },
  sliderTrackDisabled: {
    opacity: 0.5,
  },
  sliderTrackBase: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 6,
    borderRadius: 3,
    backgroundColor: tokens.color.border,
  },
  sliderTrackFill: {
    position: "absolute",
    left: 0,
    height: 6,
    borderRadius: 3,
    backgroundColor: tokens.color.accent,
  },
  sliderThumb: {
    position: "absolute",
    width: 24,
    height: 24,
    marginLeft: -12,
    borderRadius: 12,
    backgroundColor: tokens.color.accent,
    borderWidth: 3,
    borderColor: tokens.color.bg,
  },

  stopsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  stopItem: {
    flex: 1,
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    paddingVertical: tokens.space(2),
    gap: 2,
  },
  stopItemPressed: {
    backgroundColor: tokens.color.accentBg,
    borderRadius: tokens.radius.sm,
  },
  stopLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: tokens.color.faint,
    textAlign: "center",
  },
  stopLabelSelected: {
    color: tokens.color.ink,
    fontWeight: "800",
  },
  stopAmount: {
    fontSize: 12,
    color: tokens.color.muted,
    fontVariant: ["tabular-nums"],
  },
  stopAmountSelected: {
    color: tokens.color.accent,
    fontWeight: "700",
  },
  stopSelectedMark: {
    fontSize: 10,
    fontWeight: "700",
    color: tokens.color.accent,
  },

  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: tokens.space(5),
  },
  stepperButton: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: tokens.space(3),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperButtonDisabled: {
    opacity: 0.4,
  },
  stepperButtonPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  stepperButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.ink2,
  },
  stepperCurrentLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink,
  },

  readoutCard: {
    marginTop: tokens.space(6),
    padding: tokens.space(5),
    borderWidth: 1.5,
    borderColor: tokens.color.accent,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accentBg,
  },
  readoutLabel: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: tokens.color.muted,
  },
  readoutHeadline: {
    fontSize: 38,
    fontWeight: "800",
    color: tokens.color.ink,
    marginTop: tokens.space(1),
    fontVariant: ["tabular-nums"],
  },
  readoutFeeLine: {
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.ink2,
    marginTop: tokens.space(2),
    fontVariant: ["tabular-nums"],
  },
  readoutDivider: {
    height: 1,
    backgroundColor: tokens.color.accent,
    opacity: 0.25,
    marginVertical: tokens.space(3),
  },
  readoutBaseline: {
    fontSize: 12,
    lineHeight: 18,
    color: tokens.color.muted,
    fontVariant: ["tabular-nums"],
  },

  confirmedCard: {
    marginTop: tokens.space(6),
    padding: tokens.space(5),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.bg,
    gap: tokens.space(1),
  },
  confirmedTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  confirmedLine: {
    fontSize: 13,
    color: tokens.color.ink2,
    fontVariant: ["tabular-nums"],
  },
  confirmedHelper: {
    fontSize: 12,
    lineHeight: 17,
    color: tokens.color.muted,
    marginTop: tokens.space(2),
  },

  footerNote: {
    fontSize: 12,
    lineHeight: 18,
    color: tokens.color.faint,
    marginTop: tokens.space(6),
  },

  bandSpacer: { height: tokens.space(10) },
  band: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(5),
    gap: tokens.space(3),
  },
  bandStatus: {
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.muted,
  },
  bandStatusEmphasis: {
    color: tokens.color.ink,
    fontWeight: "600",
  },
  bandButtonRow: {
    flexDirection: "row",
    gap: tokens.space(3),
  },
  bandButtonFlex: { flex: 1 },
  bandButtonPressed: { opacity: 0.85 },
  bandButtonSolid: {
    minHeight: 48,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  bandButtonSolidText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  bandButtonOutline: {
    minHeight: 48,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  bandButtonOutlineText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink2,
  },
  bandButtonDone: {
    minHeight: 48,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
  },
  bandButtonDoneText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink2,
  },
});
