// native/src/evolve/r69/c/ModerateFlaggedReviewsScreen.tsx
//
// Moderate Flagged Reviews — a seller-facing moderation queue. Every row is a
// buyer review other users have reported, shown with the reporter signal
// (flag reason) instead of the seller's own opinion of it. This is a
// selection-derived contextual bar (Form 3): at zero selected the list fills
// the whole screen with no band at all; selecting rows reveals a bar with two
// real batch actions. Finishing either action clears the selection and swaps
// the bar for a brief, self-clearing confirmation banner — the two overlays
// never co-exist, because the action handler that ends the selection is the
// same handler that starts the confirmation.
import React, { useCallback, useEffect, useRef, useState } from "react";
import { View, Text, Pressable, FlatList, SafeAreaView, StyleSheet } from "react-native";
import { tokens } from "../../../tokens";
import { INITIAL_FLAGGED_REVIEWS, type FlaggedReview } from "./data";

const CONFIRMATION_LIFETIME_MS = 2600;

type ActionConfirmation = {
  message: string;
};

function StarRow({ rating }: { rating: 1 | 2 | 3 | 4 | 5 }) {
  const slots = [1, 2, 3, 4, 5] as const;
  return (
    <View style={styles.starsRow} accessibilityLabel={`Rated ${rating} out of 5 stars`}>
      {slots.map((n) => (
        <Text key={n} style={n <= rating ? styles.starFilled : styles.starEmpty}>
          {"★"}
        </Text>
      ))}
    </View>
  );
}

export function ModerateFlaggedReviewsScreen() {
  const [reviews, setReviews] = useState<FlaggedReview[]>(INITIAL_FLAGGED_REVIEWS);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [confirmation, setConfirmation] = useState<ActionConfirmation | null>(null);
  const confirmationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cleanup-on-unmount: a pending self-clear timer must never fire a
  // setState on an unmounted screen.
  useEffect(() => {
    return () => {
      if (confirmationTimer.current) {
        clearTimeout(confirmationTimer.current);
        confirmationTimer.current = null;
      }
    };
  }, []);

  const selectedCount = selectedIds.size;
  const barVisible = selectedCount > 0 && confirmation === null;
  const confirmationVisible = confirmation !== null;

  const clearConfirmationTimer = useCallback(() => {
    if (confirmationTimer.current) {
      clearTimeout(confirmationTimer.current);
      confirmationTimer.current = null;
    }
  }, []);

  const showConfirmation = useCallback(
    (message: string) => {
      clearConfirmationTimer();
      setConfirmation({ message });
      confirmationTimer.current = setTimeout(() => {
        setConfirmation(null);
        confirmationTimer.current = null;
      }, CONFIRMATION_LIFETIME_MS);
    },
    [clearConfirmationTimer]
  );

  const toggleSelect = useCallback(
    (id: string) => {
      // Selecting a new row always wins over a still-visible confirmation —
      // the two overlays are never shown together.
      clearConfirmationTimer();
      setConfirmation(null);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    },
    [clearConfirmationTimer]
  );

  const clearSelection = useCallback(() => setSelectedIds(new Set()), []);

  const runModerationAction = useCallback(
    (kind: "dismiss" | "remove") => {
      if (selectedIds.size === 0) return;
      const count = selectedIds.size;
      const noun = count > 1 ? "reviews" : "review";
      // Real state mutation: the acted-on rows are removed from the list,
      // not just visually marked — the queue actually shrinks.
      setReviews((prev) => prev.filter((r) => !selectedIds.has(r.id)));
      setSelectedIds(new Set());
      showConfirmation(
        kind === "dismiss"
          ? `Flag dismissed on ${count} ${noun}`
          : `${count} ${noun} removed from the listing`
      );
    },
    [selectedIds, showConfirmation]
  );

  const dismissSelected = useCallback(() => runModerationAction("dismiss"), [runModerationAction]);
  const removeSelected = useCallback(() => runModerationAction("remove"), [runModerationAction]);

  const renderItem = useCallback(
    ({ item }: { item: FlaggedReview }) => {
      const isSelected = selectedIds.has(item.id);
      const selectionLabel = isSelected ? "selected" : "not selected";
      const reportLabel = item.flaggedByCount > 1 ? `${item.flaggedByCount} reports` : "1 report";

      return (
        <Pressable
          onPress={() => toggleSelect(item.id)}
          accessibilityRole="button"
          accessibilityLabel={`Review by ${item.reviewerInitials}, ${item.rating} stars, flagged for ${item.reason}, ${selectionLabel}`}
          style={({ pressed }) => [
            styles.flaggedReviewCard,
            isSelected && styles.flaggedReviewCardSelected,
            pressed && styles.flaggedReviewCardPressed,
          ]}
        >
          <Pressable
            onPress={() => toggleSelect(item.id)}
            hitSlop={12}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isSelected }}
            accessibilityLabel={`Select review by ${item.reviewerInitials}`}
            style={[styles.selectCircle, isSelected && styles.selectCircleOn]}
          >
            {isSelected ? <Text style={styles.selectGlyph}>{"✓"}</Text> : null}
          </Pressable>

          <View style={styles.reviewerInitialsBadge}>
            <Text style={styles.initialsText}>{item.reviewerInitials}</Text>
          </View>

          <View style={styles.reviewBody}>
            <View style={styles.reviewTopRow}>
              <StarRow rating={item.rating} />
              <Text style={styles.reportCountText}>{reportLabel}</Text>
            </View>

            <Text style={styles.excerptText} numberOfLines={3}>
              {item.excerpt}
            </Text>

            <View style={styles.flagReasonTag}>
              <Text style={styles.flagReasonTagText}>{item.reason}</Text>
            </View>
          </View>
        </Pressable>
      );
    },
    [selectedIds, toggleSelect]
  );

  const reviewCount = reviews.length;
  const subtitle =
    reviewCount === 0
      ? "No flagged reviews remaining."
      : `${reviewCount} flagged review${reviewCount === 1 ? "" : "s"} awaiting moderation`;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>
          Moderate Flagged Reviews
        </Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      <FlatList
        data={reviews}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        style={styles.list}
        contentContainerStyle={[
          styles.listContent,
          (barVisible || confirmationVisible) && styles.listContentPad,
          reviewCount === 0 && styles.listContentEmpty,
        ]}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>The moderation queue is clear.</Text>
          </View>
        }
      />

      {barVisible ? (
        <View style={styles.moderationBar}>
          <View accessibilityLiveRegion="polite" style={styles.moderationCountWrap}>
            <Text accessibilityRole="alert" style={styles.moderationCountText}>
              {selectedCount} review{selectedCount > 1 ? "s" : ""} selected
            </Text>
          </View>

          <View style={styles.moderationActions}>
            <Pressable
              onPress={dismissSelected}
              accessibilityRole="button"
              accessibilityLabel={`Dismiss flag on ${selectedCount} selected review${selectedCount > 1 ? "s" : ""}`}
              accessibilityHint="Keeps the review visible and clears the report"
              style={({ pressed }) => [
                styles.actionButton,
                styles.dismissButton,
                pressed && styles.actionButtonPressed,
              ]}
            >
              <Text style={styles.dismissButtonText}>Dismiss flag{selectedCount > 1 ? "s" : ""}</Text>
            </Pressable>

            <Pressable
              onPress={removeSelected}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${selectedCount} selected review${selectedCount > 1 ? "s" : ""}`}
              accessibilityHint="Deletes the review from the listing permanently"
              style={({ pressed }) => [
                styles.actionButton,
                styles.removeButton,
                pressed && styles.actionButtonPressed,
              ]}
            >
              <Text style={styles.removeButtonText}>Remove review{selectedCount > 1 ? "s" : ""}</Text>
            </Pressable>
          </View>

          <Pressable
            onPress={clearSelection}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Clear selection"
            style={styles.clearSelectionButton}
          >
            <Text style={styles.clearSelectionText}>{"✕"}</Text>
          </Pressable>
        </View>
      ) : null}

      {confirmationVisible && confirmation ? (
        <View style={styles.confirmationBanner}>
          <View accessibilityLiveRegion="polite" style={styles.confirmationTextWrap}>
            <Text accessibilityRole="alert" style={styles.confirmationText}>
              {confirmation.message}
            </Text>
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

export default ModerateFlaggedReviewsScreen;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  header: {
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(2),
    paddingBottom: tokens.space(3),
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.border,
    gap: tokens.space(1),
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  subtitle: {
    fontSize: 13,
    color: tokens.color.muted,
    fontVariant: ["tabular-nums"],
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: tokens.space(4),
    gap: tokens.space(3),
  },
  listContentPad: {
    paddingBottom: tokens.space(30),
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: tokens.space(10),
  },
  emptyStateText: {
    fontSize: 14,
    color: tokens.color.faint,
  },
  flaggedReviewCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: tokens.space(3),
    padding: tokens.space(3),
    borderRadius: tokens.radius.md,
    borderWidth: 1.5,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  flaggedReviewCardSelected: {
    borderColor: tokens.color.accent,
    borderWidth: 2,
    backgroundColor: tokens.color.accentBg,
  },
  flaggedReviewCardPressed: {
    opacity: 0.85,
  },
  selectCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    marginTop: tokens.space(1),
    backgroundColor: tokens.color.bg,
  },
  selectCircleOn: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  selectGlyph: {
    color: tokens.color.onAccent,
    fontSize: 13,
    fontWeight: "700",
  },
  reviewerInitialsBadge: {
    width: 36,
    height: 36,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.ink2,
    alignItems: "center",
    justifyContent: "center",
  },
  initialsText: {
    color: tokens.color.onInk,
    fontSize: 12,
    fontWeight: "700",
  },
  reviewBody: {
    flex: 1,
    gap: tokens.space(1),
  },
  reviewTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  starsRow: {
    flexDirection: "row",
    gap: 2,
  },
  starFilled: {
    fontSize: 13,
    color: tokens.color.accent,
  },
  starEmpty: {
    fontSize: 13,
    color: tokens.color.border,
  },
  reportCountText: {
    fontSize: 11,
    color: tokens.color.faint,
    fontVariant: ["tabular-nums"],
  },
  excerptText: {
    fontSize: 13,
    color: tokens.color.ink2,
    lineHeight: 18,
  },
  flagReasonTag: {
    alignSelf: "flex-start",
    marginTop: tokens.space(1),
    paddingHorizontal: tokens.space(2),
    paddingVertical: 2,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.warningBorder,
    backgroundColor: tokens.color.warningBg,
  },
  flagReasonTagText: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.warning,
  },
  moderationBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(3),
    paddingHorizontal: tokens.space(4),
    paddingVertical: tokens.space(3),
    backgroundColor: tokens.color.bg,
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
  },
  moderationCountWrap: {
    minWidth: 0,
  },
  moderationCountText: {
    color: tokens.color.ink,
    fontSize: 13,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  moderationActions: {
    flexDirection: "row",
    gap: tokens.space(2),
    marginLeft: "auto",
  },
  actionButton: {
    minHeight: 44,
    paddingHorizontal: tokens.space(3),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  actionButtonPressed: {
    opacity: 0.75,
  },
  dismissButton: {
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  dismissButtonText: {
    color: tokens.color.ink,
    fontSize: 13,
    fontWeight: "600",
  },
  removeButton: {
    borderColor: tokens.color.dangerBorder,
    backgroundColor: tokens.color.dangerBg,
  },
  removeButtonText: {
    color: tokens.color.danger,
    fontSize: 13,
    fontWeight: "700",
  },
  clearSelectionButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  clearSelectionText: {
    color: tokens.color.faint,
    fontSize: 16,
  },
  confirmationBanner: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: tokens.space(4),
    paddingVertical: tokens.space(3),
    backgroundColor: tokens.color.ink2,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmationTextWrap: {
    minWidth: 0,
  },
  confirmationText: {
    color: tokens.color.onInk,
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
});
