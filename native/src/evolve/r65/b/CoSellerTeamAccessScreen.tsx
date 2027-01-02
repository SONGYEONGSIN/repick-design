import React, { useCallback, useState } from "react";
import { View, Text, Pressable, FlatList, SafeAreaView, StyleSheet } from "react-native";
import { tokens } from "../../../tokens";
import { INITIAL_TEAM, type CoSellerMember } from "./data";

/**
 * Manage Co-Seller Team Access.
 *
 * There is no single screen-wide destructive action here — removing a
 * co-seller's access only ever applies to that one person's row, so there is
 * no fixed bottom band on this screen at all. Instead, the destructive
 * confirmation lives on the row itself: pressing "Remove access" flips that
 * row in place into a Cancel / Confirm removal pair. Only one row can be in
 * that flipped state at a time, tracked by `confirmingMemberId` below.
 */

type ConfirmTarget = string | null;

export default function CoSellerTeamAccessScreen() {
  const [roster, setRoster] = useState<CoSellerMember[]>(INITIAL_TEAM);
  const [confirmingMemberId, setConfirmingMemberId] = useState<ConfirmTarget>(null);

  const requestRemoval = useCallback((memberId: string) => {
    // Replaces whatever row was mid-confirmation, so exactly one row is ever
    // flipped at a time.
    setConfirmingMemberId(memberId);
  }, []);

  const withdrawRemovalRequest = useCallback(() => {
    setConfirmingMemberId(null);
  }, []);

  const finalizeRemoval = useCallback((memberId: string) => {
    setRoster((current) => current.filter((member) => member.id !== memberId));
    setConfirmingMemberId(null);
  }, []);

  return (
    <SafeAreaView style={styles.screenRoot}>
      <View style={styles.headerBlock}>
        <Text style={styles.headerTitle} accessibilityRole="header">
          Manage Co-Seller Team Access
        </Text>
        <Text style={styles.headerSubtitle}>
          People who can help run this shop. Choose what each person can see and do, or remove
          their access.
        </Text>
      </View>

      <FlatList
        style={styles.rosterList}
        contentContainerStyle={styles.rosterListContent}
        data={roster}
        keyExtractor={(member) => member.id}
        ItemSeparatorComponent={() => <View style={styles.rosterSeparator} />}
        ListHeaderComponent={<InviteEntryPoint />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              No one else has access to this shop right now.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TeamMemberRow
            member={item}
            isConfirming={confirmingMemberId === item.id}
            onRequestRemoval={() => requestRemoval(item.id)}
            onWithdrawRemoval={withdrawRemovalRequest}
            onConfirmRemoval={() => finalizeRemoval(item.id)}
          />
        )}
      />
    </SafeAreaView>
  );
}

function InviteEntryPoint() {
  // Scope note: this is a non-functional placeholder for a future invite
  // flow, so it deliberately carries no accessibilityHint promising an
  // action — the visible label is the only claim it makes, for every user.
  return (
    <Pressable
      style={styles.inviteEntry}
      accessibilityRole="button"
      accessibilityLabel="Invite a team member"
    >
      <Text style={styles.inviteEntryLabel}>Invite a team member</Text>
      <Text style={styles.inviteEntryCaption}>Add someone new to help run this shop</Text>
    </Pressable>
  );
}

interface TeamMemberRowProps {
  member: CoSellerMember;
  isConfirming: boolean;
  onRequestRemoval: () => void;
  onWithdrawRemoval: () => void;
  onConfirmRemoval: () => void;
}

function TeamMemberRow({
  member,
  isConfirming,
  onRequestRemoval,
  onWithdrawRemoval,
  onConfirmRemoval,
}: TeamMemberRowProps) {
  return (
    <View style={[styles.memberCard, isConfirming && styles.memberCardConfirming]}>
      <View style={styles.memberIdentity}>
        <Text style={styles.memberName}>{member.name}</Text>
        <View style={styles.memberTierBadge}>
          <Text style={styles.memberTierBadgeText}>{member.tierLabel}</Text>
        </View>
      </View>

      <Text style={styles.memberTierDescription}>{member.tierDescription}</Text>

      <View style={styles.memberMeta}>
        <Text style={styles.memberMetaLine}>
          Added {member.addedOn} · Last active {member.lastActiveOn}
        </Text>
      </View>

      {!isConfirming ? (
        <View style={styles.memberActionRow}>
          <Pressable
            style={styles.removeAccessButton}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${member.name}'s access`}
            onPress={onRequestRemoval}
          >
            <Text style={styles.removeAccessButtonLabel}>Remove access</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.confirmBlock} accessibilityLiveRegion="polite">
          <Text style={styles.confirmWarningText} accessibilityRole="alert">
            Remove {member.name}&apos;s access? They will lose access immediately.
          </Text>
          <View style={styles.confirmButtonRow}>
            <Pressable
              style={styles.confirmCancelButton}
              accessibilityRole="button"
              accessibilityLabel="Cancel removal"
              onPress={onWithdrawRemoval}
            >
              <Text style={styles.confirmCancelLabel}>Cancel</Text>
            </Pressable>
            <Pressable
              style={styles.confirmDangerButton}
              accessibilityRole="button"
              accessibilityLabel={`Confirm removal of ${member.name}'s access`}
              onPress={onConfirmRemoval}
            >
              <Text style={styles.confirmDangerLabel}>Confirm removal</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  headerBlock: {
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(4),
    paddingBottom: tokens.space(3),
    gap: tokens.space(2),
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  headerSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.muted,
  },
  rosterList: {
    flex: 1,
  },
  rosterListContent: {
    paddingHorizontal: tokens.space(5),
    paddingBottom: tokens.space(8),
  },
  rosterSeparator: {
    height: tokens.space(3),
  },
  inviteEntry: {
    borderWidth: 1,
    borderColor: tokens.color.accent,
    borderStyle: "dashed",
    borderRadius: tokens.radius.md,
    paddingVertical: tokens.space(4),
    paddingHorizontal: tokens.space(4),
    marginBottom: tokens.space(4),
    minHeight: 44,
    justifyContent: "center",
    gap: tokens.space(1),
  },
  inviteEntryLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.accent,
  },
  inviteEntryCaption: {
    fontSize: 13,
    color: tokens.color.faint,
  },
  emptyState: {
    paddingVertical: tokens.space(8),
    alignItems: "center",
  },
  emptyStateText: {
    fontSize: 14,
    color: tokens.color.faint,
  },
  memberCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    gap: tokens.space(2),
    backgroundColor: tokens.color.bg,
  },
  memberCardConfirming: {
    borderColor: tokens.color.dangerBorder,
    backgroundColor: tokens.color.dangerBg,
  },
  memberIdentity: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.space(2),
  },
  memberName: {
    fontSize: 16,
    fontWeight: "600",
    color: tokens.color.ink,
    flexShrink: 1,
  },
  memberTierBadge: {
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    paddingHorizontal: tokens.space(2),
    paddingVertical: tokens.space(1),
  },
  memberTierBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: tokens.color.ink2,
  },
  memberTierDescription: {
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.muted,
  },
  memberMeta: {
    flexDirection: "row",
  },
  memberMetaLine: {
    fontSize: 12,
    color: tokens.color.faint,
    fontVariant: ["tabular-nums"],
  },
  memberActionRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: tokens.space(1),
  },
  removeAccessButton: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: tokens.space(4),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.dangerBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  removeAccessButtonLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.danger,
  },
  confirmBlock: {
    gap: tokens.space(2),
    marginTop: tokens.space(1),
  },
  confirmWarningText: {
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.danger,
    fontWeight: "600",
  },
  confirmButtonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: tokens.space(2),
  },
  confirmCancelButton: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: tokens.space(4),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmCancelLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink2,
  },
  confirmDangerButton: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: tokens.space(4),
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.danger,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmDangerLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
});
