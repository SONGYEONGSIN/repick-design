// Transfer Listing Ownership — evolve-r75-c
//
// Concept: hand off ONE specific listing's ownership from the current
// seller account to a different, separate seller account the sender
// does not control. This is neither MergeDuplicateAccountsScreen
// (same person, two accounts, folded into one) nor
// CoSellerTeamAccessScreen (shared access to one account) — see
// candidates.md for the full comparison.
//
// State machine (screen-local `Phase`):
//   idle        — search/pick a recipient from the directory
//   initiated   — recipient picked, not yet sent; the weighty
//                 confirm-before-irreversible-action surface
//   pending     — request sent, awaiting the recipient's response,
//                 with a visible cancel-while-pending affordance
//   cancelling  — sender tapped "Cancel request"; a second, equally
//                 weighty two-button confirm before it actually cancels
//   cancelled   — terminal; persistent record readout, not a reusable
//                 pending band
// "accepted → transferred" / "declined" / "expired" are real members
// of a transfer's lifecycle (see TransferRecordStatus in ./data) but
// are not reachable by the SENDER's own taps — only the recipient's
// response or the clock could produce them. They are demonstrated as
// resolved historical records below instead of faked with a button
// that pretends to be the recipient.
//
// Exactly one accessibilityLiveRegion is ever mounted at a time (the
// panel for the current phase); accessibilityRole="alert" is reserved
// for the sentence inside that panel — never for the static listing
// card, recipient rows, or historical records, which don't represent a
// transition happening in this session.

import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  SafeAreaView,
  StyleSheet,
  TextInput,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  LISTING,
  SENDER,
  RECIPIENT_DIRECTORY,
  RecipientAccount,
  filterRecipients,
  TRANSFER_SENT_AT_LABEL,
  TRANSFER_EXPIRES_AT_LABEL,
  TRANSFER_REMAINING_LABEL,
  CANCELLED_AT_LABEL,
  PAST_TRANSFERS,
  PastTransferRecord,
  TransferRecordStatus,
  formatWon,
} from "./data";

type Phase = "idle" | "initiated" | "pending" | "cancelling" | "cancelled";

export default function TransferListingOwnershipScreen() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const selectedRecipient = useMemo(
    () => RECIPIENT_DIRECTORY.find((r) => r.id === selectedId) ?? null,
    [selectedId]
  );

  const visibleDirectory = useMemo(() => filterRecipients(query), [query]);

  function handleSelectRecipient(account: RecipientAccount) {
    setSelectedId(account.id);
    setPhase("initiated");
  }
  function handleBackOut() {
    setPhase("idle");
    setSelectedId(null);
  }
  function handleSendRequest() {
    setPhase("pending");
  }
  function handleRequestCancel() {
    setPhase("cancelling");
  }
  function handleKeepRequest() {
    setPhase("pending");
  }
  function handleConfirmCancel() {
    setPhase("cancelled");
  }
  function handleStartNewRequest() {
    setPhase("idle");
    setSelectedId(null);
    setQuery("");
  }

  function renderRecipientRow({ item }: { item: RecipientAccount }) {
    return (
      <Pressable
        onPress={() => handleSelectRecipient(item)}
        accessibilityRole="button"
        accessibilityLabel={`${item.displayName}, ${item.handle}, ${item.tierLabel}`}
        accessibilityHint="Picks this account as the recipient of the ownership transfer."
        style={({ pressed }) => [
          styles.recipientRow,
          pressed && styles.recipientRowPressed,
        ]}
      >
        <View style={styles.recipientTopLine}>
          <Text style={styles.recipientDisplayName} numberOfLines={1}>
            {item.displayName}
          </Text>
          <View style={styles.tierTag}>
            <Text style={styles.tierTagText}>{item.tierLabel}</Text>
          </View>
        </View>
        <Text style={styles.recipientHandle}>{item.handle}</Text>
        <Text style={styles.recipientMeta}>
          {item.memberSinceLabel} · {item.completedTransferCount} completed
          transfer{item.completedTransferCount === 1 ? "" : "s"}
        </Text>
      </Pressable>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={phase === "idle" ? visibleDirectory : []}
        keyExtractor={(item) => item.id}
        renderItem={renderRecipientRow}
        ItemSeparatorComponent={() => <View style={styles.rowSeparator} />}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Text accessibilityRole="header" style={styles.title}>
                Transfer listing ownership
              </Text>
              <Text style={styles.subtitle}>
                Move this one listing to a different seller account. The
                recipient must accept before anything changes, and once they
                do, the transfer cannot be undone.
              </Text>
            </View>

            <View style={styles.listingCard}>
              <Text style={styles.listingLabel}>Listing to transfer</Text>
              <Text style={styles.listingTitle}>{LISTING.title}</Text>
              <Text style={styles.listingMeta}>{LISTING.conditionLabel}</Text>
              <View style={styles.listingBottomLine}>
                <Text style={styles.listingPrice}>
                  {formatWon(LISTING.priceWon)}
                </Text>
                <Text style={styles.listingFromLabel}>
                  from {SENDER.displayName} ({SENDER.handle})
                </Text>
              </View>
            </View>

            {phase === "initiated" && selectedRecipient ? (
              <View
                accessibilityLiveRegion="polite"
                style={styles.reviewPanel}
              >
                <Text accessibilityRole="alert" style={styles.reviewSentence}>
                  Transfer &quot;{LISTING.title}&quot; to{" "}
                  {selectedRecipient.displayName} ({selectedRecipient.handle}
                  )? Once {selectedRecipient.displayName} accepts, the
                  listing leaves your account immediately and this cannot be
                  undone.
                </Text>
                <View style={styles.reviewButtonRow}>
                  <Pressable
                    onPress={handleBackOut}
                    accessibilityRole="button"
                    accessibilityLabel="Cancel"
                    accessibilityHint="Clears the selected recipient without sending anything."
                    style={({ pressed }) => [
                      styles.secondaryActionButton,
                      pressed && styles.secondaryActionButtonPressed,
                    ]}
                  >
                    <Text style={styles.secondaryActionButtonText}>
                      Cancel
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={handleSendRequest}
                    accessibilityRole="button"
                    accessibilityLabel="Send transfer request"
                    accessibilityHint={`Sends an ownership transfer request to ${selectedRecipient.displayName}. This cannot be undone once they accept.`}
                    style={({ pressed }) => [
                      styles.primaryActionButton,
                      pressed && styles.primaryActionButtonPressed,
                    ]}
                  >
                    <Text style={styles.primaryActionButtonText}>
                      Send transfer request
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : null}

            {phase === "pending" && selectedRecipient ? (
              <View
                accessibilityLiveRegion="polite"
                style={styles.pendingPanel}
              >
                <View style={[styles.statusPill, styles.statusPillWarning]}>
                  <Text style={styles.statusPillTextWarning}>Pending</Text>
                </View>
                <Text
                  accessibilityRole="alert"
                  style={styles.pendingSentence}
                >
                  Request sent to {selectedRecipient.displayName} (
                  {selectedRecipient.handle}) on {TRANSFER_SENT_AT_LABEL}.
                  Waiting for their response — {TRANSFER_REMAINING_LABEL}{" "}
                  remaining before it expires at {TRANSFER_EXPIRES_AT_LABEL}.
                  If they accept, the listing transfers immediately and this
                  cannot be undone.
                </Text>
                <Pressable
                  onPress={handleRequestCancel}
                  accessibilityRole="button"
                  accessibilityLabel="Cancel request"
                  accessibilityHint="Opens a confirmation to cancel this pending transfer request."
                  style={({ pressed }) => [
                    styles.cancelWhilePendingButton,
                    pressed && styles.cancelWhilePendingButtonPressed,
                  ]}
                >
                  <Text style={styles.cancelWhilePendingButtonText}>
                    Cancel request
                  </Text>
                </Pressable>
              </View>
            ) : null}

            {phase === "cancelling" && selectedRecipient ? (
              <View
                accessibilityLiveRegion="polite"
                style={styles.cancelSubPanel}
              >
                <Text accessibilityRole="alert" style={styles.cancelSentence}>
                  Cancel this request to {selectedRecipient.displayName}?
                  They will no longer be able to accept it, and &quot;
                  {LISTING.title}&quot; stays on your account.
                </Text>
                <View style={styles.reviewButtonRow}>
                  <Pressable
                    onPress={handleKeepRequest}
                    accessibilityRole="button"
                    accessibilityLabel="Keep request"
                    accessibilityHint="Leaves the pending transfer request in place."
                    style={({ pressed }) => [
                      styles.secondaryActionButton,
                      pressed && styles.secondaryActionButtonPressed,
                    ]}
                  >
                    <Text style={styles.secondaryActionButtonText}>
                      Keep request
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={handleConfirmCancel}
                    accessibilityRole="button"
                    accessibilityLabel="Cancel request"
                    accessibilityHint="Withdraws the pending transfer request. The recipient can no longer accept it."
                    style={({ pressed }) => [
                      styles.primaryActionButton,
                      styles.primaryActionButtonNeutral,
                      pressed && styles.primaryActionButtonPressed,
                    ]}
                  >
                    <Text style={styles.primaryActionButtonText}>
                      Cancel request
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : null}

            {phase === "cancelled" && selectedRecipient ? (
              <View style={styles.recordPanel}>
                <View style={[styles.statusPill, styles.statusPillMuted]}>
                  <Text style={styles.statusPillTextMuted}>Cancelled</Text>
                </View>
                <Text style={styles.recordSentence}>
                  You withdrew the request to {selectedRecipient.displayName}{" "}
                  on {CANCELLED_AT_LABEL}, before they responded. &quot;
                  {LISTING.title}&quot; stayed on your account.
                </Text>
                <Pressable
                  onPress={handleStartNewRequest}
                  accessibilityRole="button"
                  accessibilityLabel="Start a new transfer request"
                  accessibilityHint="Clears this record and lets you pick a recipient again."
                  style={({ pressed }) => [
                    styles.secondaryActionButton,
                    styles.startOverButton,
                    pressed && styles.secondaryActionButtonPressed,
                  ]}
                >
                  <Text style={styles.secondaryActionButtonText}>
                    Start a new transfer request
                  </Text>
                </Pressable>
              </View>
            ) : null}

            {phase === "idle" ? (
              <View style={styles.searchBlock}>
                <Text style={styles.searchLabel}>Choose a recipient</Text>
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search by username or account ID"
                  placeholderTextColor={tokens.color.faint}
                  autoCapitalize="none"
                  autoCorrect={false}
                  accessibilityLabel="Search recipients by username or account ID"
                  style={styles.searchInput}
                />
              </View>
            ) : null}
          </View>
        }
        ListFooterComponent={
          <View style={styles.historySection}>
            <Text style={styles.historyLabel}>Past transfer requests</Text>
            {PAST_TRANSFERS.map((record) => (
              <HistoryRow key={record.id} record={record} />
            ))}
          </View>
        }
        ListEmptyComponent={
          phase === "idle" ? (
            <Text style={styles.emptyResultsText}>
              No accounts match &quot;{query}&quot;.
            </Text>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

function statusPillStyleFor(status: TransferRecordStatus) {
  switch (status) {
    case "transferred":
      return { pill: styles.statusPillSuccess, text: styles.statusPillTextSuccess, label: "Transferred" };
    case "declined":
      return { pill: styles.statusPillDanger, text: styles.statusPillTextDanger, label: "Declined" };
    case "expired":
      return { pill: styles.statusPillWarning, text: styles.statusPillTextWarning, label: "Expired" };
    case "cancelled":
      return { pill: styles.statusPillMuted, text: styles.statusPillTextMuted, label: "Cancelled" };
    case "pending":
    default:
      return { pill: styles.statusPillWarning, text: styles.statusPillTextWarning, label: "Pending" };
  }
}

function HistoryRow({ record }: { record: PastTransferRecord }) {
  const tone = statusPillStyleFor(record.status);
  return (
    <View style={styles.historyRow}>
      <View style={styles.historyTopLine}>
        <Text style={styles.historyListingTitle} numberOfLines={1}>
          {record.listingTitle}
        </Text>
        <View style={[styles.statusPill, tone.pill]}>
          <Text style={tone.text}>{tone.label}</Text>
        </View>
      </View>
      <Text style={styles.historyTarget}>
        To {record.toDisplayName} ({record.toHandle})
      </Text>
      <Text style={styles.historyNote}>{record.note}</Text>
    </View>
  );
}

const SP = tokens.space;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  listContent: {
    paddingBottom: SP(8),
  },
  header: {
    paddingHorizontal: SP(5),
    paddingTop: SP(4),
    paddingBottom: SP(2),
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  subtitle: {
    marginTop: SP(2),
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.muted,
  },
  listingCard: {
    marginHorizontal: SP(5),
    marginTop: SP(2),
    padding: SP(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.accentBg,
  },
  listingLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: tokens.color.accent,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  listingTitle: {
    marginTop: SP(1),
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
    lineHeight: 21,
  },
  listingMeta: {
    marginTop: SP(1),
    fontSize: 12,
    color: tokens.color.faint,
  },
  listingBottomLine: {
    marginTop: SP(2),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  listingPrice: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink2,
    fontVariant: ["tabular-nums"],
  },
  listingFromLabel: {
    fontSize: 12,
    color: tokens.color.muted,
  },

  // --- review / initiated panel ---
  reviewPanel: {
    marginHorizontal: SP(5),
    marginTop: SP(4),
    padding: SP(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.dangerBorder,
    backgroundColor: tokens.color.dangerBg,
  },
  reviewSentence: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink2,
  },
  reviewButtonRow: {
    flexDirection: "row",
    marginTop: SP(3),
    gap: SP(3),
  },
  secondaryActionButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SP(3),
  },
  secondaryActionButtonPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  secondaryActionButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink2,
  },
  primaryActionButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.danger,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SP(3),
  },
  primaryActionButtonNeutral: {
    backgroundColor: tokens.color.ink2,
  },
  primaryActionButtonPressed: {
    opacity: 0.85,
  },
  primaryActionButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },

  // --- pending panel ---
  pendingPanel: {
    marginHorizontal: SP(5),
    marginTop: SP(4),
    padding: SP(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.warningBorder,
    backgroundColor: tokens.color.warningBg,
  },
  pendingSentence: {
    marginTop: SP(2),
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink2,
  },
  cancelWhilePendingButton: {
    marginTop: SP(3),
    minHeight: 44,
    minWidth: 44,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SP(4),
    alignSelf: "flex-start",
  },
  cancelWhilePendingButtonPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  cancelWhilePendingButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink2,
  },

  // --- cancel sub-confirm panel ---
  cancelSubPanel: {
    marginHorizontal: SP(5),
    marginTop: SP(4),
    padding: SP(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  cancelSentence: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink2,
  },

  // --- terminal record panel (cancelled, for the active flow) ---
  recordPanel: {
    marginHorizontal: SP(5),
    marginTop: SP(4),
    padding: SP(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  recordSentence: {
    marginTop: SP(2),
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.muted,
  },
  startOverButton: {
    marginTop: SP(3),
    flex: 0,
    alignSelf: "flex-start",
    paddingHorizontal: SP(4),
  },

  // --- search / directory ---
  searchBlock: {
    marginTop: SP(5),
    marginHorizontal: SP(5),
    marginBottom: SP(1),
  },
  searchLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink2,
    marginBottom: SP(2),
  },
  searchInput: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    paddingHorizontal: SP(3),
    fontSize: 15,
    color: tokens.color.ink,
    backgroundColor: tokens.color.bg,
  },
  rowSeparator: {
    height: SP(3),
  },
  recipientRow: {
    marginHorizontal: SP(5),
    minHeight: 44,
    padding: SP(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  recipientRowPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  recipientTopLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SP(2),
  },
  recipientDisplayName: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  tierTag: {
    paddingHorizontal: SP(2),
    paddingVertical: SP(1),
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.border,
  },
  tierTagText: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.muted,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  recipientHandle: {
    marginTop: SP(1),
    fontSize: 13,
    color: tokens.color.muted,
  },
  recipientMeta: {
    marginTop: SP(1),
    fontSize: 12,
    color: tokens.color.faint,
    fontVariant: ["tabular-nums"],
  },
  emptyResultsText: {
    marginHorizontal: SP(5),
    marginTop: SP(2),
    fontSize: 13,
    color: tokens.color.faint,
  },

  // --- status pills (shared shape, used by both pending panel and history) ---
  statusPill: {
    alignSelf: "flex-start",
    paddingHorizontal: SP(2),
    paddingVertical: SP(1),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
  },
  statusPillWarning: {
    backgroundColor: tokens.color.warningBg,
    borderColor: tokens.color.warningBorder,
  },
  statusPillSuccess: {
    backgroundColor: tokens.color.successBg,
    borderColor: tokens.color.successBorder,
  },
  statusPillDanger: {
    backgroundColor: tokens.color.dangerBg,
    borderColor: tokens.color.dangerBorder,
  },
  statusPillMuted: {
    backgroundColor: tokens.color.border,
    borderColor: tokens.color.border,
  },
  statusPillTextWarning: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.warning,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  statusPillTextSuccess: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.success,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  statusPillTextDanger: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.danger,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  statusPillTextMuted: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.muted,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },

  // --- history (read-only, persistent record rows) ---
  historySection: {
    marginTop: SP(6),
    paddingHorizontal: SP(5),
  },
  historyLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink2,
    marginBottom: SP(3),
  },
  historyRow: {
    padding: SP(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    marginBottom: SP(3),
  },
  historyTopLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SP(2),
  },
  historyListingTitle: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  historyTarget: {
    marginTop: SP(1),
    fontSize: 12,
    color: tokens.color.muted,
  },
  historyNote: {
    marginTop: SP(1),
    fontSize: 12,
    lineHeight: 17,
    color: tokens.color.faint,
  },
});
