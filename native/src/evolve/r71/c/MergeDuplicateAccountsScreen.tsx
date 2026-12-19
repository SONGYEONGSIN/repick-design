// Merge Duplicate Accounts — evolve-r71-c
//
// Band form: a single persistent bottom band drives the whole destructive
// flow through three states — (1) idle, nothing picked yet; (2) an older
// account is picked, band becomes a Cancel / Confirm merge row; (3) after
// Confirm, band freezes into a "Merged" summary built from a snapshot taken
// at confirm time, so it keeps describing the merge even once selection is
// cleared, instead of recomputing from state that no longer exists.
//
// A11y: the band's outer View carries accessibilityLiveRegion="polite" from
// first render, permanently — only the Text/buttons inside it ever change.
// The one sentence that actually narrates the band's current state carries
// accessibilityRole="alert", so updates to it are what gets announced. It
// is the only live region on the screen.

import React, { useMemo, useState } from "react";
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
  CURRENT_ACCOUNT,
  DUPLICATE_ACCOUNTS,
  DuplicateAccount,
  formatWon,
} from "./data";

type MergeReceipt = {
  accountId: string;
  email: string;
  listingCount: number;
  reviewCount: number;
  balanceLabel: string;
};

export default function MergeDuplicateAccountsScreen() {
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [closedIds, setClosedIds] = useState<string[]>([]);
  const [lastReceipt, setLastReceipt] = useState<MergeReceipt | null>(null);

  const pickedAccount = useMemo(
    () => DUPLICATE_ACCOUNTS.find((a) => a.id === pickedId) ?? null,
    [pickedId]
  );

  function handlePickRow(account: DuplicateAccount) {
    if (closedIds.includes(account.id)) return;
    setPickedId(account.id);
  }

  function handleCancel() {
    setPickedId(null);
  }

  function handleConfirmMerge() {
    if (!pickedAccount) return;
    // Snapshot the data we need to describe the merge BEFORE clearing the
    // selection, so the frozen band text never depends on re-reading state
    // that is about to disappear.
    const receipt: MergeReceipt = {
      accountId: pickedAccount.id,
      email: pickedAccount.email,
      listingCount: pickedAccount.listingCount,
      reviewCount: pickedAccount.reviewCount,
      balanceLabel: formatWon(pickedAccount.balanceWon),
    };
    setClosedIds((prev) => [...prev, pickedAccount.id]);
    setLastReceipt(receipt);
    setPickedId(null);
  }

  function renderRow({ item }: { item: DuplicateAccount }) {
    const isClosed = closedIds.includes(item.id);
    const isPicked = item.id === pickedId;

    return (
      <Pressable
        onPress={() => handlePickRow(item)}
        disabled={isClosed}
        accessibilityRole="button"
        accessibilityState={{ disabled: isClosed, selected: isPicked }}
        accessibilityLabel={
          isClosed
            ? `${item.displayName}, ${item.email}, already merged and closed`
            : `${item.displayName}, ${item.email}`
        }
        accessibilityHint={
          isClosed
            ? undefined
            : "Picks this account to merge into your current account."
        }
        hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
        style={({ pressed }) => [
          styles.row,
          isPicked && styles.rowPicked,
          isClosed && styles.rowClosed,
          pressed && !isClosed && styles.rowPressed,
        ]}
      >
        <View style={styles.rowTopLine}>
          <Text
            style={[styles.rowEmail, isClosed && styles.mutedText]}
            numberOfLines={1}
          >
            {item.email}
          </Text>
          {isClosed ? (
            <View style={styles.closedTag}>
              <Text style={styles.closedTagText}>Merged</Text>
            </View>
          ) : null}
        </View>
        <Text style={[styles.rowMeta, isClosed && styles.mutedText]}>
          {item.createdLabel} · {item.lastActiveLabel}
        </Text>
        <View style={styles.rowStatsLine}>
          <Text style={[styles.rowStat, isClosed && styles.mutedText]}>
            {item.listingCount} listings
          </Text>
          <Text style={[styles.rowStat, isClosed && styles.mutedText]}>
            {item.reviewCount} reviews
          </Text>
          <Text
            style={[
              styles.rowStat,
              styles.rowStatBalance,
              isClosed && styles.mutedText,
            ]}
          >
            {formatWon(item.balanceWon)}
          </Text>
        </View>
      </Pressable>
    );
  }

  // --- Band content: exactly one of the three states is active ---
  let bandSentence: string;
  let showButtons = false;
  let bandTone: "idle" | "confirming" | "done" = "idle";

  if (pickedAccount) {
    bandTone = "confirming";
    showButtons = true;
    bandSentence = `Merge ${pickedAccount.email} into your current account? Its listings, reviews and ${formatWon(
      pickedAccount.balanceWon
    )} balance will move to this account, and it will close permanently.`;
  } else if (lastReceipt) {
    bandTone = "done";
    bandSentence = `Merged. ${lastReceipt.email} is now permanently closed. ${lastReceipt.listingCount} listings, ${lastReceipt.reviewCount} reviews and ${lastReceipt.balanceLabel} moved into this account.`;
  } else {
    bandTone = "idle";
    bandSentence = "Pick an account above to merge it into this one.";
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>
          Merge duplicate accounts
        </Text>
        <Text style={styles.subtitle}>
          These accounts share your verified identity. Merging moves an older
          account's listings, reviews and balance into the one you're using
          now, then closes it for good.
        </Text>
      </View>

      <View style={styles.currentCard}>
        <Text style={styles.currentLabel}>Merging into</Text>
        <Text style={styles.currentName}>{CURRENT_ACCOUNT.displayName}</Text>
        <Text style={styles.currentEmail}>{CURRENT_ACCOUNT.email}</Text>
        <Text style={styles.currentVerified}>
          {CURRENT_ACCOUNT.verifiedLabel}
        </Text>
      </View>

      <Text style={styles.listLabel}>Other accounts found</Text>

      <FlatList
        data={DUPLICATE_ACCOUNTS}
        keyExtractor={(item) => item.id}
        renderItem={renderRow}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />

      <View
        accessibilityLiveRegion="polite"
        style={[
          styles.band,
          bandTone === "confirming" && styles.bandConfirming,
          bandTone === "done" && styles.bandDoneStyle,
        ]}
      >
        <Text accessibilityRole="alert" style={styles.bandSentence}>
          {bandSentence}
        </Text>

        {showButtons ? (
          <View style={styles.bandButtonRow}>
            <Pressable
              onPress={handleCancel}
              accessibilityRole="button"
              accessibilityLabel="Cancel"
              accessibilityHint="Cancels the merge and keeps both accounts separate."
              style={({ pressed }) => [
                styles.bandButton,
                styles.bandButtonGhost,
                pressed && styles.bandButtonGhostPressed,
              ]}
            >
              <Text style={styles.bandButtonGhostText}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={handleConfirmMerge}
              accessibilityRole="button"
              accessibilityLabel="Confirm merge"
              accessibilityHint="Permanently merges the selected account into your current account and closes it. This cannot be undone."
              style={({ pressed }) => [
                styles.bandButton,
                styles.bandButtonDanger,
                pressed && styles.bandButtonDangerPressed,
              ]}
            >
              <Text style={styles.bandButtonDangerText}>Confirm merge</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const SP = tokens.space;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: tokens.color.bg,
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
  currentCard: {
    marginHorizontal: SP(5),
    marginTop: SP(2),
    padding: SP(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.accentBg,
  },
  currentLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: tokens.color.accent,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  currentName: {
    marginTop: SP(1),
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  currentEmail: {
    marginTop: SP(0.5),
    fontSize: 13,
    color: tokens.color.muted,
  },
  currentVerified: {
    marginTop: SP(1),
    fontSize: 12,
    color: tokens.color.faint,
  },
  listLabel: {
    marginTop: SP(5),
    marginBottom: SP(1),
    marginHorizontal: SP(5),
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink2,
  },
  listContent: {
    paddingHorizontal: SP(5),
    paddingBottom: SP(4),
  },
  separator: {
    height: SP(3),
  },
  row: {
    minHeight: 44,
    padding: SP(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  rowPicked: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accentBg,
  },
  rowPressed: {
    opacity: 0.7,
  },
  rowClosed: {
    backgroundColor: tokens.color.bg,
    borderColor: tokens.color.border,
    opacity: 0.5,
  },
  rowTopLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowEmail: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  rowMeta: {
    marginTop: SP(1),
    fontSize: 12,
    color: tokens.color.faint,
  },
  rowStatsLine: {
    flexDirection: "row",
    marginTop: SP(2),
    gap: SP(3),
  },
  rowStat: {
    fontSize: 13,
    color: tokens.color.muted,
  },
  rowStatBalance: {
    fontVariant: ["tabular-nums"],
    fontWeight: "600",
    color: tokens.color.ink2,
  },
  mutedText: {
    color: tokens.color.faint,
  },
  closedTag: {
    paddingHorizontal: SP(2),
    paddingVertical: SP(1),
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.border,
  },
  closedTagText: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.muted,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  band: {
    borderTopWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    padding: SP(4),
  },
  bandConfirming: {
    backgroundColor: tokens.color.dangerBg,
    borderColor: tokens.color.dangerBorder,
    borderTopWidth: 1,
  },
  bandDoneStyle: {
    backgroundColor: tokens.color.successBg,
    borderColor: tokens.color.successBorder,
    borderTopWidth: 1,
  },
  bandSentence: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink2,
  },
  bandButtonRow: {
    flexDirection: "row",
    marginTop: SP(3),
    gap: SP(3),
  },
  bandButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: tokens.radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SP(3),
  },
  bandButtonGhost: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  bandButtonGhostPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  bandButtonGhostText: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink2,
  },
  bandButtonDanger: {
    backgroundColor: tokens.color.danger,
  },
  bandButtonDangerPressed: {
    opacity: 0.85,
  },
  bandButtonDangerText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
});
