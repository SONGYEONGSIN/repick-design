// native/src/evolve/r73/b/MarkSoldElsewhereScreen.tsx
//
// Mark a Listing as Sold Outside repick — a one-off, per-listing action
// screen, not a settings form. Closing a listing out this way archives it
// and forfeits any pending repick offers and watcher interest on it, and
// that can't be undone from this screen. That makes it genuinely
// destructive per GENERATION.md §3, so the band is the destructive pattern:
// the primary action itself flips into a Cancel/Confirm two-button row in
// place, the same live region reads the consequence sentence, and reads the
// outcome sentence once it's done. No separate native Alert.
//
// The live region's alert text is only ever set inside the two transition
// handlers (requestSoldElsewhereConfirmation, confirmSoldElsewhere) — never
// derived inline from render-time state — so an unrelated re-render (e.g.
// changing the optional reason chip) never re-fires the announcement.
import React, { useCallback, useState } from "react";
import { View, Text, Pressable, SafeAreaView, ScrollView, StyleSheet } from "react-native";
import { tokens } from "../../../tokens";
import {
  DEFAULT_REASON_INDEX,
  PENDING_OFFERS_COUNT,
  SCREEN_TITLE,
  SOLD_ELSEWHERE_REASONS,
  TARGET_LISTING,
  WATCHERS_COUNT,
  formatUsdFromCents,
} from "./data";

type ActionState = "idle" | "awaitingConfirm" | "archived";

export function MarkSoldElsewhereScreen() {
  const [actionState, setActionState] = useState<ActionState>("idle");
  // Optional context only — never gates the primary action, see b.md.
  const [reasonIndex, setReasonIndex] = useState(DEFAULT_REASON_INDEX);
  const [liveMessage, setLiveMessage] = useState<string | null>(null);

  const priceLabel = formatUsdFromCents(TARGET_LISTING.priceCents);
  const selectedReason = SOLD_ELSEWHERE_REASONS[reasonIndex];

  const requestSoldElsewhereConfirmation = useCallback(() => {
    setActionState("awaitingConfirm");
    setLiveMessage(
      `Mark "${TARGET_LISTING.title}" sold outside repick? ${PENDING_OFFERS_COUNT} pending offer${
        PENDING_OFFERS_COUNT === 1 ? "" : "s"
      } will be cancelled and ${WATCHERS_COUNT} watcher${
        WATCHERS_COUNT === 1 ? "" : "s"
      } will be told it's no longer available. This can't be undone here.`
    );
  }, []);

  const cancelSoldElsewhere = useCallback(() => {
    setActionState("idle");
    setLiveMessage(null);
  }, []);

  const confirmSoldElsewhere = useCallback(() => {
    setActionState("archived");
    setLiveMessage(
      `Marked sold outside repick. The listing is archived, ${PENDING_OFFERS_COUNT} offer${
        PENDING_OFFERS_COUNT === 1 ? "" : "s"
      } cancelled, ${WATCHERS_COUNT} watcher${WATCHERS_COUNT === 1 ? "" : "s"} notified.`
    );
  }, []);

  const selectReason = useCallback((index: number) => {
    setReasonIndex(index);
  }, []);

  const isArchived = actionState === "archived";
  const isAwaitingConfirm = actionState === "awaitingConfirm";

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, (isAwaitingConfirm || liveMessage) && styles.scrollContentWithBand]}
      >
        <Text accessibilityRole="header" style={styles.title}>
          {SCREEN_TITLE}
        </Text>
        <Text style={styles.subtitle}>
          Sold this item in person, on another marketplace, or to someone you know? Close it out
          here instead of waiting for a repick sale to complete.
        </Text>

        <View style={styles.listingCard}>
          <View style={[styles.swatch, { backgroundColor: tokens.color[TARGET_LISTING.swatchToken] }]} />
          <View style={styles.listingTextWrap}>
            <Text style={styles.listingTitle} numberOfLines={2}>
              {TARGET_LISTING.title}
            </Text>
            <Text style={styles.listingMeta}>{TARGET_LISTING.conditionLabel}</Text>
            <Text style={styles.listingPrice}>{priceLabel}</Text>
          </View>
        </View>

        {isArchived ? (
          <View style={styles.archivedCard} accessibilityLabel="Listing archived as sold outside repick">
            <Text style={styles.archivedLabel}>Status</Text>
            <Text style={styles.archivedHeadline}>Archived — sold outside repick</Text>
            <Text style={styles.archivedDetail}>
              {PENDING_OFFERS_COUNT} offer{PENDING_OFFERS_COUNT === 1 ? "" : "s"} cancelled ·{" "}
              {WATCHERS_COUNT} watcher{WATCHERS_COUNT === 1 ? "" : "s"} notified
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.impactCard}>
              <Text style={styles.impactLabel}>What closing it out this way affects</Text>
              <Text style={styles.impactLine}>
                {PENDING_OFFERS_COUNT} pending offer{PENDING_OFFERS_COUNT === 1 ? "" : "s"} will be
                cancelled.
              </Text>
              <Text style={styles.impactLine}>
                {WATCHERS_COUNT} watcher{WATCHERS_COUNT === 1 ? "" : "s"} will be told it's no
                longer available.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>How did it sell? (optional)</Text>
              <View style={styles.reasonList}>
                {SOLD_ELSEWHERE_REASONS.map((reason, index) => {
                  const selected = index === reasonIndex;
                  return (
                    <Pressable
                      key={reason.id}
                      onPress={() => selectReason(index)}
                      disabled={isAwaitingConfirm}
                      accessibilityRole="radio"
                      accessibilityLabel={reason.label}
                      accessibilityState={{ selected, disabled: isAwaitingConfirm }}
                      style={({ pressed }) => [
                        styles.reasonChip,
                        selected && styles.reasonChipSelected,
                        isAwaitingConfirm && styles.reasonChipDisabled,
                        pressed && !isAwaitingConfirm && styles.rowPressed,
                      ]}
                    >
                      <Text style={[styles.reasonChipText, selected && styles.reasonChipTextSelected]}>
                        {reason.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={styles.rowHint}>Selected: {selectedReason.label}. This is only a note for your own records.</Text>
            </View>

            <View style={[styles.section, styles.sectionLast]}>
              <Pressable
                onPress={requestSoldElsewhereConfirmation}
                disabled={isAwaitingConfirm}
                accessibilityRole="button"
                accessibilityLabel="Mark as sold outside repick"
                style={({ pressed }) => [
                  styles.primaryButton,
                  isAwaitingConfirm && styles.primaryButtonDisabled,
                  pressed && !isAwaitingConfirm && styles.primaryButtonPressed,
                ]}
              >
                <Text style={styles.primaryButtonText}>Mark as sold outside repick</Text>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>

      {/* Single live region for the whole screen. Only one band is ever
          mounted at a time: the destructive confirm row, or a terminal
          outcome notice — never both, never neither while there's something
          to say. */}
      <View accessibilityLiveRegion="polite" style={styles.liveRegion}>
        {isAwaitingConfirm ? (
          <View style={styles.confirmRow}>
            <Text accessibilityRole="alert" style={styles.confirmRowText}>
              {liveMessage}
            </Text>
            <View style={styles.confirmRowActions}>
              <Pressable
                onPress={cancelSoldElsewhere}
                accessibilityRole="button"
                accessibilityLabel="Cancel"
                style={({ pressed }) => [
                  styles.confirmButton,
                  styles.confirmButtonCancel,
                  pressed && styles.confirmButtonPressed,
                ]}
              >
                <Text style={styles.confirmButtonCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={confirmSoldElsewhere}
                accessibilityRole="button"
                accessibilityLabel="Confirm, mark sold outside repick"
                style={({ pressed }) => [
                  styles.confirmButton,
                  styles.confirmButtonDanger,
                  pressed && styles.confirmButtonPressed,
                ]}
              >
                <Text style={styles.confirmButtonDangerText}>Confirm</Text>
              </Pressable>
            </View>
          </View>
        ) : isArchived && liveMessage ? (
          <View style={styles.outcomeNotice}>
            <Text accessibilityRole="alert" style={styles.outcomeNoticeText}>
              {liveMessage}
            </Text>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

export default MarkSoldElsewhereScreen;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: tokens.space(4),
    gap: tokens.space(1),
  },
  scrollContentWithBand: {
    paddingBottom: tokens.space(32),
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  subtitle: {
    fontSize: 13,
    color: tokens.color.muted,
    marginTop: tokens.space(1),
    marginBottom: tokens.space(3),
    lineHeight: 18,
  },
  listingCard: {
    flexDirection: "row",
    gap: tokens.space(3),
    padding: tokens.space(3),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    marginBottom: tokens.space(3),
  },
  swatch: {
    width: 56,
    height: 56,
    borderRadius: tokens.radius.sm,
  },
  listingTextWrap: {
    flex: 1,
    gap: tokens.space(1),
    justifyContent: "center",
  },
  listingTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  listingMeta: {
    fontSize: 12,
    color: tokens.color.faint,
  },
  listingPrice: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  impactCard: {
    borderWidth: 1,
    borderColor: tokens.color.warningBorder,
    backgroundColor: tokens.color.warningBg,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    gap: tokens.space(1),
    marginBottom: tokens.space(1),
  },
  impactLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.warning,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginBottom: tokens.space(1),
  },
  impactLine: {
    fontSize: 13,
    color: tokens.color.warning,
    lineHeight: 18,
  },
  section: {
    paddingVertical: tokens.space(4),
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    gap: tokens.space(2),
  },
  sectionLast: {
    paddingBottom: tokens.space(2),
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: tokens.color.faint,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  reasonList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: tokens.space(2),
  },
  reasonChip: {
    minHeight: 44,
    paddingHorizontal: tokens.space(3),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
  },
  reasonChipSelected: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accentBg,
  },
  reasonChipDisabled: {
    opacity: 0.45,
  },
  rowPressed: {
    opacity: 0.7,
  },
  reasonChipText: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.muted,
  },
  reasonChipTextSelected: {
    color: tokens.color.accent,
  },
  rowHint: {
    fontSize: 12,
    color: tokens.color.faint,
  },
  primaryButton: {
    minHeight: 44,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.danger,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(4),
  },
  primaryButtonDisabled: {
    opacity: 0.6,
  },
  primaryButtonPressed: {
    opacity: 0.85,
  },
  primaryButtonText: {
    color: tokens.color.onInk,
    fontSize: 14,
    fontWeight: "700",
  },
  archivedCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    gap: tokens.space(1),
    backgroundColor: tokens.color.bg,
  },
  archivedLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.faint,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  archivedHeadline: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  archivedDetail: {
    fontSize: 13,
    color: tokens.color.muted,
  },
  liveRegion: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  confirmRow: {
    paddingHorizontal: tokens.space(4),
    paddingVertical: tokens.space(4),
    backgroundColor: tokens.color.ink,
    borderTopLeftRadius: tokens.radius.md,
    borderTopRightRadius: tokens.radius.md,
    gap: tokens.space(3),
  },
  confirmRowText: {
    color: tokens.color.onInk,
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
  },
  confirmRowActions: {
    flexDirection: "row",
    gap: tokens.space(2),
  },
  confirmButton: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: tokens.space(3),
    borderRadius: tokens.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmButtonCancel: {
    borderWidth: 1,
    borderColor: tokens.color.onInkMuted,
  },
  confirmButtonDanger: {
    backgroundColor: tokens.color.danger,
  },
  confirmButtonPressed: {
    opacity: 0.75,
  },
  confirmButtonCancelText: {
    color: tokens.color.onInk,
    fontSize: 13,
    fontWeight: "600",
  },
  confirmButtonDangerText: {
    color: tokens.color.onInk,
    fontSize: 13,
    fontWeight: "700",
  },
  outcomeNotice: {
    paddingHorizontal: tokens.space(4),
    paddingVertical: tokens.space(3),
    backgroundColor: tokens.color.successBg,
    borderTopWidth: 1,
    borderTopColor: tokens.color.successBorder,
  },
  outcomeNoticeText: {
    color: tokens.color.success,
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
  },
});
