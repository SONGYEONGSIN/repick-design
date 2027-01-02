// native/src/evolve/r82/b/ConnectedAppsAccessScreen.tsx
//
// Connected Apps & Access
// -----------------------
// repick is a resale/consignment marketplace; sellers and buyers can connect
// third-party apps/services (inventory sync, tax prep, cross-posting, etc.)
// to their account. This screen lists every currently-connected app — what
// it can see or do, and when it was granted and last used — and lets the
// person revoke any one of them.
//
// Band-form: there is deliberately NO persistent bottom band anywhere on
// this screen. Revoking is a per-row destructive action, scoped
// independently to each row, so the action surface IS the row: tapping
// "Revoke" flips that single row in place into a Cancel/Confirm pair,
// rather than opening a native Alert or mounting any shared bottom band.
// Only one row can be in that confirming state at a time (pendingRevokeId
// is a single id, not a set), and only one row's post-revoke notice stays
// a live region at a time (justRevokedId) — starting a new confirmation
// immediately demotes the previous notice so the screen never carries two
// live regions for one interaction.
//
// List shape: the connected-apps list is short and fixed-length (five rows
// here) and never scrolls independently of the screen, so it is rendered
// with a plain `.map()` inside a `ScrollView` rather than a `FlatList` —
// a FlatList with scrollEnabled={false} would still trip RN's nested
// VirtualizedList warning while buying nothing (no virtualization needed
// for a list this short).

import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  SafeAreaView,
  StyleSheet,
} from "react-native";
import { tokens } from "../../../tokens";
import { connectedApps, ConnectedApp } from "./data";

const TOUCH_HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 };

export function ConnectedAppsAccessScreen() {
  // The row currently showing the Cancel/Confirm pair. Only ever one id (or
  // null) — never a set — so "which row is confirming" cannot drift into an
  // ambiguous multi-row state.
  const [pendingRevokeId, setPendingRevokeId] = useState<string | null>(null);

  // Apps the person has revoked this session. A row whose id is in this set
  // renders its settled "Access revoked" state instead of its scopes/Revoke
  // button.
  const [revokedAppIds, setRevokedAppIds] = useState<Set<string>>(new Set());

  // The single most-recently-revoked app id, if its settled notice should
  // still be announced as a live region. No auto-clear timer is used for
  // this at all (the deliberately simplest safe choice) — it is only ever
  // overwritten by the next revoke, or explicitly demoted the moment a new
  // row starts confirming, so there is never a shared-id stale-clear bug to
  // guard against in the first place.
  const [justRevokedId, setJustRevokedId] = useState<string | null>(null);

  function startAccessRevoke(appId: string) {
    // Opening a new row's confirm must not leave a previous row's revoked
    // notice as a second live region — demote it first.
    setJustRevokedId(null);
    setPendingRevokeId(appId);
  }

  function cancelAccessRevoke() {
    setPendingRevokeId(null);
  }

  function finishAccessRevoke(appId: string) {
    setRevokedAppIds((previous) => {
      const next = new Set(previous);
      next.add(appId);
      return next;
    });
    setPendingRevokeId(null);
    setJustRevokedId(appId);
  }

  function renderAppRow(app: ConnectedApp) {
    const isConfirming = pendingRevokeId === app.id;
    const isRevoked = revokedAppIds.has(app.id);
    const isJustRevoked = isRevoked && justRevokedId === app.id;

    return (
      <View
        key={app.id}
        style={[styles.appRow, isRevoked && styles.appRowRevoked]}
      >
        <View style={styles.appRowHeader}>
          <View style={styles.appIconBadge}>
            <Text style={styles.appIconBadgeText}>{app.iconInitial}</Text>
          </View>
          <View style={styles.appNameBlock}>
            <Text style={styles.appName}>{app.name}</Text>
            <Text style={styles.appCategory}>{app.category}</Text>
          </View>
        </View>

        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusDot,
              app.usageStatus === "active"
                ? styles.statusDotActive
                : styles.statusDotDormant,
            ]}
          />
          <Text style={styles.statusLabel}>{app.lastUsedLabel}</Text>
        </View>

        {!isRevoked ? (
          <View style={styles.scopeList}>
            {app.scopes.map((scope) => (
              <View key={scope} style={styles.scopeChip}>
                <Text style={styles.scopeChipText}>{scope}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {!isRevoked && !isConfirming ? (
          <View style={styles.rowFooter}>
            <Text style={styles.grantedLabel}>{app.grantedDateLabel}</Text>
            <Pressable
              onPress={() => startAccessRevoke(app.id)}
              hitSlop={TOUCH_HIT_SLOP}
              accessibilityRole="button"
              accessibilityLabel={`Revoke access for ${app.name}`}
              accessibilityHint="Opens a confirmation before removing this app's access"
              style={({ pressed }) => [
                styles.revokeButton,
                pressed && styles.revokeButtonPressed,
              ]}
            >
              <Text style={styles.revokeButtonLabel}>Revoke</Text>
            </Pressable>
          </View>
        ) : null}

        {!isRevoked && isConfirming ? (
          <View
            style={styles.revokeConfirmPanel}
            accessibilityLiveRegion="polite"
          >
            <Text style={styles.revokeConfirmText} accessibilityRole="alert">
              {`Revoke access for ${app.name}? This can't be undone.`}
            </Text>
            <View style={styles.revokeConfirmActions}>
              <Pressable
                onPress={cancelAccessRevoke}
                hitSlop={TOUCH_HIT_SLOP}
                accessibilityRole="button"
                accessibilityLabel="Cancel revoke"
                style={({ pressed }) => [
                  styles.revokeCancelButton,
                  pressed && styles.revokeCancelButtonPressed,
                ]}
              >
                <Text style={styles.revokeCancelLabel}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => finishAccessRevoke(app.id)}
                hitSlop={TOUCH_HIT_SLOP}
                accessibilityRole="button"
                accessibilityLabel={`Confirm revoke access for ${app.name}`}
                style={({ pressed }) => [
                  styles.revokeConfirmProceedButton,
                  pressed && styles.revokeConfirmProceedButtonPressed,
                ]}
              >
                <Text style={styles.revokeConfirmProceedLabel}>Confirm</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {isRevoked ? (
          <View
            style={styles.revokedNoticePanel}
            accessibilityLiveRegion={isJustRevoked ? "polite" : "none"}
          >
            <View style={styles.revokedNoticeBadge}>
              <Text style={styles.revokedNoticeBadgeText}>Access revoked</Text>
            </View>
            <Text
              style={styles.revokedNoticeText}
              accessibilityRole={isJustRevoked ? "alert" : undefined}
            >
              {`${app.name} can no longer access your account.`}
            </Text>
          </View>
        ) : null}
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.screenContainer}>
      <View style={styles.headerBlock}>
        <Text style={styles.headerTitle} accessibilityRole="header">
          Connected Apps & Access
        </Text>
        <Text style={styles.headerSubtitle}>
          Apps and services that can access your repick account. Revoke any
          app you no longer use or recognize.
        </Text>
      </View>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
      >
        {connectedApps.map((app) => renderAppRow(app))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  headerBlock: {
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(4),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: tokens.color.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  headerSubtitle: {
    marginTop: tokens.space(1),
    fontSize: 13,
    color: tokens.color.muted,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(6),
  },
  appRow: {
    gap: tokens.space(2),
    padding: tokens.space(4),
    marginBottom: tokens.space(3),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  appRowRevoked: {
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  appRowHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(3),
  },
  appIconBadge: {
    width: 40,
    height: 40,
    borderRadius: tokens.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.color.ink,
  },
  appIconBadgeText: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.onInk,
  },
  appNameBlock: {
    flex: 1,
  },
  appName: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  appCategory: {
    marginTop: 2,
    fontSize: 12,
    color: tokens.color.faint,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(2),
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusDotActive: {
    backgroundColor: tokens.color.success,
  },
  statusDotDormant: {
    backgroundColor: tokens.color.faint,
  },
  statusLabel: {
    fontSize: 12,
    color: tokens.color.muted,
  },
  scopeList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: tokens.space(2),
  },
  scopeChip: {
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(1),
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accentBg,
  },
  scopeChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: tokens.color.accent,
  },
  rowFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: tokens.space(1),
  },
  grantedLabel: {
    fontSize: 12,
    color: tokens.color.faint,
  },
  revokeButton: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: tokens.space(4),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.dangerBorder,
    backgroundColor: tokens.color.dangerBg,
  },
  revokeButtonPressed: {
    opacity: 0.7,
  },
  revokeButtonLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.danger,
  },
  revokeConfirmPanel: {
    marginTop: tokens.space(1),
    gap: tokens.space(2),
    padding: tokens.space(3),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.dangerBorder,
    backgroundColor: tokens.color.dangerBg,
  },
  revokeConfirmText: {
    fontSize: 13,
    color: tokens.color.danger,
  },
  revokeConfirmActions: {
    flexDirection: "row",
    gap: tokens.space(2),
  },
  revokeCancelButton: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: tokens.space(4),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  revokeCancelButtonPressed: {
    backgroundColor: tokens.color.border,
  },
  revokeCancelLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink2,
  },
  revokeConfirmProceedButton: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: tokens.space(4),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.danger,
  },
  revokeConfirmProceedButtonPressed: {
    opacity: 0.85,
  },
  revokeConfirmProceedLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.onInk,
  },
  revokedNoticePanel: {
    marginTop: tokens.space(1),
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: tokens.space(2),
  },
  revokedNoticeBadge: {
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(1),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.dangerBorder,
    backgroundColor: tokens.color.dangerBg,
  },
  revokedNoticeBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.danger,
  },
  revokedNoticeText: {
    flexShrink: 1,
    fontSize: 12,
    color: tokens.color.faint,
  },
});

export default ConnectedAppsAccessScreen;
