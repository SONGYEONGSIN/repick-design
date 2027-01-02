// native/src/evolve/r81/b/CoSellerListingApprovalScreen.tsx
//
// Co-Seller Listing Approval Queue
// ---------------------------------
// A co-sell team shares one storefront; before a teammate's draft listing
// publishes jointly, another team member must review and approve it here.
// This is a content-review gate (not a permissions screen like
// CoSellerTeamAccessScreen, and not a payout-split screen like
// CoListingRevenueSplitScreen elsewhere in the archive).
//
// Bottom-band shape chosen deliberately: this is the third documented form in
// native/GENERATION.md §3 — a selection-count-derived contextual band. It does
// not exist at selectedCount === 0 and is mounted only once selectedCount > 0;
// that boolean is derived straight from `selectedIds.size`, never a separate
// stored toggle. The optional post-bulk-approve "Undo" band and this selection
// band are kept mutually exclusive by construction (see the state-invariant
// notes on beginRowReject / toggleListingSelection below), and only one of
// the screen's live regions is ever mounted at a time.
//
// Rejecting a single row is a different, row-level, destructive action: no
// native Alert — the row itself flips in place into a Cancel/Confirm pair,
// announced through a live region scoped to that one row.

import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  SafeAreaView,
  StyleSheet,
} from "react-native";
import { tokens } from "../../../tokens";
import { initialPendingListings, PendingListing } from "./data";

interface ApprovedBatchSnapshot {
  ids: string[];
  listings: PendingListing[];
}

const ROW_HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 };

export function CoSellerListingApprovalScreen() {
  const [queue, setQueue] = useState<PendingListing[]>(initialPendingListings);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [rejectConfirmId, setRejectConfirmId] = useState<string | null>(null);
  const [rejectingMessage, setRejectingMessage] = useState<string>("");
  const [approvedBatch, setApprovedBatch] = useState<ApprovedBatchSnapshot | null>(
    null
  );

  const removalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousSelectedCountRef = useRef(0);
  const [selectionAnnouncement, setSelectionAnnouncement] = useState("");

  // selectedCount is read straight off live state, never cached in a flag —
  // this is what both the selection band and its mutual exclusion with the
  // undo band are derived from.
  const selectedCount = selectedIds.size;

  useEffect(() => {
    return () => {
      if (removalTimerRef.current) {
        clearTimeout(removalTimerRef.current);
      }
    };
  }, []);

  // Fire the live announcement only on a real transition of selectedCount,
  // never on an incidental re-render (tracked via a ref comparison).
  useEffect(() => {
    if (selectedCount !== previousSelectedCountRef.current) {
      previousSelectedCountRef.current = selectedCount;
      if (selectedCount > 0) {
        setSelectionAnnouncement(
          selectedCount === 1
            ? "1 listing selected"
            : `${selectedCount} listings selected`
        );
      } else {
        setSelectionAnnouncement("");
      }
    }
  }, [selectedCount]);

  function toggleListingSelection(id: string) {
    // Making a bulk selection and having a row-level reject confirmation open
    // at once would mean two live regions on screen — close the row confirm.
    setRejectConfirmId(null);
    setSelectedIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function beginRowReject(id: string) {
    // Opening a row's destructive confirm must not coexist with the
    // selection band or the undo band (same single-live-region invariant).
    setSelectedIds(new Set());
    setApprovedBatch(null);
    setRejectingMessage("");
    setRejectConfirmId(id);
  }

  function cancelRowReject() {
    setRejectConfirmId(null);
    setRejectingMessage("");
  }

  function confirmRowReject(id: string) {
    const target = queue.find((item) => item.id === id);
    if (!target) {
      return;
    }
    // Announce the outcome first, then actually remove the row shortly after
    // so the scoped live region has something stable to read before the row
    // (and its own live region) unmount.
    setRejectingMessage(`${target.title} rejected and removed from the queue.`);
    if (removalTimerRef.current) {
      clearTimeout(removalTimerRef.current);
    }
    removalTimerRef.current = setTimeout(() => {
      setQueue((previous) => previous.filter((item) => item.id !== id));
      setRejectConfirmId(null);
      setRejectingMessage("");
    }, 900);
  }

  function approveSelectedDrafts() {
    const idsToApprove = Array.from(selectedIds);
    if (idsToApprove.length === 0) {
      return;
    }
    const approvedSnapshot = queue.filter((item) => idsToApprove.includes(item.id));
    // These listings actually leave the pending queue here — the confirmation
    // copy below ("approved and removed from the queue") stays true to this.
    setQueue((previous) => previous.filter((item) => !idsToApprove.includes(item.id)));
    setSelectedIds(new Set());
    setApprovedBatch({ ids: idsToApprove, listings: approvedSnapshot });
  }

  function undoApprovedBatch() {
    if (!approvedBatch) {
      return;
    }
    setQueue((previous) => [...approvedBatch.listings, ...previous]);
    setApprovedBatch(null);
  }

  function dismissApprovedBatchNotice() {
    setApprovedBatch(null);
  }

  const showSelectionBand = selectedCount > 0;
  const showUndoBand = selectedCount === 0 && approvedBatch !== null;

  function renderListingRow({ item }: { item: PendingListing }) {
    const isSelected = selectedIds.has(item.id);
    const isConfirmingReject = rejectConfirmId === item.id;
    const isRemovingAfterReject = isConfirmingReject && rejectingMessage.length > 0;

    return (
      <View
        style={[styles.draftRow, isSelected && styles.draftRowSelected]}
        accessibilityLiveRegion={isConfirmingReject ? "polite" : "none"}
      >
        <Pressable
          onPress={() => toggleListingSelection(item.id)}
          hitSlop={ROW_HIT_SLOP}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: isSelected }}
          accessibilityLabel={`Select ${item.title} for bulk approval`}
          style={({ pressed }) => [
            styles.draftCheckbox,
            isSelected && styles.draftCheckboxChecked,
            pressed && styles.draftCheckboxPressed,
          ]}
        >
          {isSelected ? <View style={styles.draftCheckboxMark} /> : null}
        </Pressable>

        <View style={[styles.draftThumb, { backgroundColor: item.swatchColor }]} />

        <View style={styles.draftInfo}>
          <Text style={styles.draftTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.draftMeta} numberOfLines={1}>
            {item.teammateName} · {item.submittedAtLabel}
          </Text>
          <Text style={styles.draftPrice}>{item.priceLabel}</Text>
        </View>

        {!isConfirmingReject ? (
          <Pressable
            onPress={() => beginRowReject(item.id)}
            hitSlop={ROW_HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel={`Reject ${item.title}`}
            style={({ pressed }) => [
              styles.rejectTrigger,
              pressed && styles.rejectTriggerPressed,
            ]}
          >
            <Text style={styles.rejectTriggerLabel}>Reject</Text>
          </Pressable>
        ) : (
          <View style={styles.rejectConfirmGroup}>
            <Text style={styles.rejectConfirmText} accessibilityRole="alert">
              {rejectingMessage ||
                `Reject the draft from ${item.teammateName}? This cannot be undone.`}
            </Text>
            {!isRemovingAfterReject ? (
              <View style={styles.rejectConfirmButtons}>
                <Pressable
                  onPress={cancelRowReject}
                  hitSlop={ROW_HIT_SLOP}
                  accessibilityRole="button"
                  accessibilityLabel="Cancel reject"
                  style={({ pressed }) => [
                    styles.rejectCancelButton,
                    pressed && styles.rejectCancelButtonPressed,
                  ]}
                >
                  <Text style={styles.rejectCancelLabel}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={() => confirmRowReject(item.id)}
                  hitSlop={ROW_HIT_SLOP}
                  accessibilityRole="button"
                  accessibilityLabel={`Confirm reject ${item.title}`}
                  style={({ pressed }) => [
                    styles.rejectConfirmButton,
                    pressed && styles.rejectConfirmButtonPressed,
                  ]}
                >
                  <Text style={styles.rejectConfirmLabel}>Confirm</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        )}
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.screenRoot}>
      <View style={styles.approvalHeader}>
        <Text style={styles.approvalHeaderTitle} accessibilityRole="header">
          Listing Approval Queue
        </Text>
        <Text style={styles.approvalHeaderSubtitle}>
          {queue.length === 0
            ? "No drafts waiting for your review."
            : `${queue.length} draft${
                queue.length === 1 ? "" : "s"
              } from your co-sell team awaiting your approval.`}
        </Text>
      </View>

      <FlatList
        style={styles.queueList}
        contentContainerStyle={[
          styles.queueListContent,
          (showSelectionBand || showUndoBand) && styles.queueListContentWithBand,
        ]}
        data={queue}
        keyExtractor={(item) => item.id}
        renderItem={renderListingRow}
        ListEmptyComponent={
          <View style={styles.emptyQueue}>
            <Text style={styles.emptyQueueText}>
              All caught up — nothing left to review.
            </Text>
          </View>
        }
      />

      {showSelectionBand ? (
        <View style={styles.selectionBand} accessibilityLiveRegion="polite">
          <Text style={styles.selectionBandCount} accessibilityRole="alert">
            {selectionAnnouncement}
          </Text>
          <Pressable
            onPress={approveSelectedDrafts}
            hitSlop={ROW_HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel="Approve selected listings"
            accessibilityHint="Marks the selected drafts as approved and removes them from this review queue"
            style={({ pressed }) => [
              styles.approveSelectedButton,
              pressed && styles.approveSelectedButtonPressed,
            ]}
          >
            <Text style={styles.approveSelectedButtonLabel}>Approve selected</Text>
          </Pressable>
        </View>
      ) : null}

      {showUndoBand && approvedBatch ? (
        <View style={styles.undoBand} accessibilityLiveRegion="polite">
          <Text style={styles.undoBandText} accessibilityRole="alert">
            {approvedBatch.ids.length === 1
              ? "1 listing approved and removed from the queue."
              : `${approvedBatch.ids.length} listings approved and removed from the queue.`}
          </Text>
          <View style={styles.undoBandActions}>
            <Pressable
              onPress={undoApprovedBatch}
              hitSlop={ROW_HIT_SLOP}
              accessibilityRole="button"
              accessibilityLabel="Undo bulk approval"
              accessibilityHint="Returns the approved drafts to this pending queue"
              style={({ pressed }) => [
                styles.undoBandButton,
                pressed && styles.undoBandButtonPressed,
              ]}
            >
              <Text style={styles.undoBandButtonLabel}>Undo</Text>
            </Pressable>
            <Pressable
              onPress={dismissApprovedBatchNotice}
              hitSlop={ROW_HIT_SLOP}
              accessibilityRole="button"
              accessibilityLabel="Dismiss undo option"
              style={({ pressed }) => [
                styles.undoBandDismiss,
                pressed && styles.undoBandDismissPressed,
              ]}
            >
              <Text style={styles.undoBandDismissLabel}>Dismiss</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  approvalHeader: {
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(4),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: tokens.color.border,
  },
  approvalHeaderTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  approvalHeaderSubtitle: {
    marginTop: tokens.space(1),
    fontSize: 13,
    color: tokens.color.muted,
  },
  queueList: {
    flex: 1,
  },
  queueListContent: {
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(6),
  },
  queueListContentWithBand: {
    // Extra bottom padding so the final row is never left hidden behind the
    // selection or undo band — the FlatList area itself stays bounded (flex:1
    // above) while its scrollable content reserves room for the band.
    paddingBottom: tokens.space(26),
  },
  draftRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: tokens.space(3),
    paddingVertical: tokens.space(3),
    paddingHorizontal: tokens.space(3),
    marginBottom: tokens.space(3),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  draftRowSelected: {
    // Small selection tint only — accentBg stays confined to this one row,
    // never a full-section or full-card flood color.
    backgroundColor: tokens.color.accentBg,
    borderColor: tokens.color.accent,
  },
  draftCheckbox: {
    width: 24,
    height: 24,
    borderRadius: tokens.radius.sm,
    borderWidth: 2,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    marginTop: tokens.space(1),
  },
  draftCheckboxChecked: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  draftCheckboxPressed: {
    opacity: 0.7,
  },
  draftCheckboxMark: {
    width: 10,
    height: 10,
    borderRadius: 2,
    backgroundColor: tokens.color.onAccent,
  },
  draftThumb: {
    width: 56,
    height: 56,
    borderRadius: tokens.radius.sm,
  },
  draftInfo: {
    flex: 1,
    gap: tokens.space(1),
  },
  draftTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  draftMeta: {
    fontSize: 12,
    color: tokens.color.faint,
  },
  draftPrice: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.ink2,
    fontVariant: ["tabular-nums"],
  },
  rejectTrigger: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: tokens.space(3),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.dangerBorder,
    backgroundColor: tokens.color.dangerBg,
  },
  rejectTriggerPressed: {
    opacity: 0.7,
  },
  rejectTriggerLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: tokens.color.danger,
  },
  rejectConfirmGroup: {
    flexBasis: "100%",
    marginTop: tokens.space(2),
    gap: tokens.space(2),
  },
  rejectConfirmText: {
    fontSize: 12,
    color: tokens.color.danger,
  },
  rejectConfirmButtons: {
    flexDirection: "row",
    gap: tokens.space(2),
  },
  rejectCancelButton: {
    minHeight: 44,
    paddingHorizontal: tokens.space(4),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  rejectCancelButtonPressed: {
    backgroundColor: tokens.color.border,
  },
  rejectCancelLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink2,
  },
  rejectConfirmButton: {
    minHeight: 44,
    paddingHorizontal: tokens.space(4),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.danger,
  },
  rejectConfirmButtonPressed: {
    opacity: 0.85,
  },
  rejectConfirmLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.onInk,
  },
  emptyQueue: {
    paddingTop: tokens.space(10),
    alignItems: "center",
  },
  emptyQueueText: {
    fontSize: 13,
    color: tokens.color.faint,
  },
  selectionBand: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: tokens.space(5),
    paddingVertical: tokens.space(4),
    backgroundColor: tokens.color.ink,
  },
  selectionBandCount: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.onInk,
  },
  approveSelectedButton: {
    minHeight: 44,
    paddingHorizontal: tokens.space(5),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
  },
  approveSelectedButtonPressed: {
    opacity: 0.85,
  },
  approveSelectedButtonLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  undoBand: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: tokens.space(5),
    paddingVertical: tokens.space(4),
    backgroundColor: tokens.color.ink,
  },
  undoBandText: {
    flex: 1,
    marginRight: tokens.space(3),
    fontSize: 13,
    color: tokens.color.onInk,
  },
  undoBandActions: {
    flexDirection: "row",
    gap: tokens.space(2),
  },
  undoBandButton: {
    minHeight: 44,
    paddingHorizontal: tokens.space(4),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
  },
  undoBandButtonPressed: {
    opacity: 0.85,
  },
  undoBandButtonLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  undoBandDismiss: {
    minHeight: 44,
    paddingHorizontal: tokens.space(3),
    alignItems: "center",
    justifyContent: "center",
  },
  undoBandDismissPressed: {
    opacity: 0.6,
  },
  undoBandDismissLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.onInkMuted,
  },
});

export default CoSellerListingApprovalScreen;
