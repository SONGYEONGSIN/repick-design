// native/src/evolve/r82/a/ClaimTimelineScreen.tsx
//
// Concept: "Claim Timeline" — a read-only record of a shipping-protection /
// item-condition claim that has already run its course: filed, reviewed,
// evidence requested, decided, and (because this one was approved) paid
// out. Every step shown already happened; there is nothing left to push
// forward and no "what do I do next" the screen owes the reader.
//
// Band-form choice: per GENERATION.md §3, a finished-record screen has no
// blocked-workflow sentence to narrate, so it gets none of the
// blocked/ready/done state-machine bottom band that shape belongs to. This
// screen instead carries a persistent, always-available action bar with a
// single real action — "Contact Support About This Claim" — that is never
// disabled and never asks the reader to guess a reason it can't be tapped.
// Pressing it is not a dead end: it flips the bar into a confirmed state
// with its own announced sentence, and that confirmation can't silently
// regress back to the button (no auto-reset timer here — unlike a
// destructive per-row confirm, there is nothing to "undo" by waiting).
//
// The timeline itself is a short, fixed-length list (5 steps, never grows,
// never scrolls on its own) rendered with a plain `.map()` inside the
// screen's single ScrollView — not a FlatList, and not a FlatList-in-
// ScrollView-with-scrollEnabled-false, which still trips RN's nested-
// VirtualizedList warning regardless of that prop. The ScrollView carries
// its own `style={{flex:1}}` (not just contentContainerStyle) so it stays
// bounded above the fixed support bar instead of growing to full content
// height and pushing the bar off-screen.
//
// Exactly one accessibilityLiveRegion is ever active: the support bar's
// outer wrapper. Everything above it (claim facts, timeline rows) is
// static, non-interactive text, so there is never a second live region
// competing for a screen reader's attention.

import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  SafeAreaView,
  StyleSheet,
} from "react-native";
import { tokens } from "../../../tokens";
import { claim } from "./data";
import type { ClaimTimelineStep } from "./data";

const HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

type SupportRequestState = "idle" | "sent";

export function ClaimTimelineScreen() {
  const [supportRequest, setSupportRequest] = useState<SupportRequestState>("idle");

  function handleContactSupport() {
    // A second tap once already sent has nothing further to promise, so it
    // is a true no-op rather than re-queuing a duplicate request.
    if (supportRequest === "idle") {
      setSupportRequest("sent");
    }
  }

  const supportSentence =
    supportRequest === "sent"
      ? `Support has been notified about claim ${claim.claimId}. Expect a reply within 1 business day.`
      : "Questions about this decision? repick support can pull up this claim's full record.";

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.kicker}>CLAIM RECORD</Text>
        <Text style={styles.title} accessibilityRole="header">
          Claim Timeline
        </Text>
        <Text style={styles.claimIdLine}>{claim.claimId}</Text>

        <View style={styles.outcomeChip}>
          <Text style={styles.outcomeChipText}>{claim.outcomeLabel}</Text>
        </View>

        <Text style={styles.outcomeSummary}>{claim.outcomeSummary}</Text>

        <View style={styles.claimFactsCard}>
          <ClaimFactRow label="Item" value={claim.itemName} />
          <ClaimFactRow label="Claim type" value={claim.claimType} />
          <ClaimFactRow label="Order" value={claim.orderId} />
          <ClaimFactRow label="Amount claimed" value={claim.claimedAmountLabel} />
          <ClaimFactRow
            label="Amount approved"
            value={claim.approvedAmountLabel}
            emphasize
          />
          <ClaimFactRow label="Filed" value={claim.filedDateLabel} />
          <ClaimFactRow label="Resolved" value={claim.resolvedDateLabel} last />
        </View>

        <Text style={styles.sectionHeading} accessibilityRole="header">
          Claim History
        </Text>

        <View>
          {claim.timeline.map((step, index) => (
            <ClaimStepRow
              key={step.id}
              step={step}
              isLast={index === claim.timeline.length - 1}
            />
          ))}
        </View>
      </ScrollView>

      <View style={styles.supportBar} accessibilityLiveRegion="polite">
        <Text style={styles.supportSentence} accessibilityRole="alert">
          {supportSentence}
        </Text>
        {supportRequest === "idle" ? (
          <Pressable
            onPress={handleContactSupport}
            hitSlop={HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel="Contact support about this claim"
            accessibilityHint={`Notifies repick support, referencing claim ${claim.claimId}.`}
            style={({ pressed }) => [
              styles.supportButton,
              pressed && styles.supportButtonPressed,
            ]}
          >
            <Text style={styles.supportButtonLabel}>Contact Support About This Claim</Text>
          </Pressable>
        ) : (
          <View
            style={styles.supportSentRow}
            accessibilityRole="text"
            accessibilityLabel="Support request sent"
          >
            <Text style={styles.supportSentLabel}>Request sent</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

function ClaimFactRow({
  label,
  value,
  emphasize,
  last,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
  last?: boolean;
}) {
  return (
    <View style={[styles.claimFactRow, last && styles.claimFactRowLast]}>
      <Text style={styles.claimFactLabel}>{label}</Text>
      <Text style={[styles.claimFactValue, emphasize && styles.claimFactValueEmphasis]}>
        {value}
      </Text>
    </View>
  );
}

function ClaimStepRow({ step, isLast }: { step: ClaimTimelineStep; isLast: boolean }) {
  const isTerminal = step.status === "terminal";
  return (
    <View style={styles.stepRow}>
      <View style={styles.stepRail}>
        <View style={[styles.stepDot, isTerminal && styles.stepDotTerminal]} />
        {!isLast ? <View style={styles.stepRailLine} /> : null}
      </View>
      <View style={[styles.stepBody, isLast && styles.stepBodyLast]}>
        <View style={styles.stepHeadRow}>
          <Text style={styles.stepLabel}>{step.label}</Text>
          <Text style={styles.stepTimestamp}>{step.timestamp}</Text>
        </View>
        <Text style={styles.stepDescription}>{step.description}</Text>
        {isTerminal ? (
          <View style={styles.stepClosedTag}>
            <Text style={styles.stepClosedTagText}>Claim closed</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

export default ClaimTimelineScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(5),
    paddingBottom: tokens.space(8),
  },

  kicker: {
    fontSize: 11,
    letterSpacing: 1.6,
    fontWeight: "700",
    color: tokens.color.faint,
  },
  title: {
    marginTop: tokens.space(1),
    fontSize: 24,
    fontWeight: "700",
    letterSpacing: -0.4,
    color: tokens.color.ink,
  },
  claimIdLine: {
    marginTop: tokens.space(1),
    fontSize: 13,
    color: tokens.color.faint,
    fontVariant: ["tabular-nums"],
  },

  outcomeChip: {
    alignSelf: "flex-start",
    marginTop: tokens.space(3),
    backgroundColor: tokens.color.successBg,
    borderColor: tokens.color.successBorder,
    borderWidth: 1,
    borderRadius: tokens.radius.sm,
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(1),
  },
  outcomeChipText: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.success,
  },
  outcomeSummary: {
    marginTop: tokens.space(3),
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "600",
    color: tokens.color.ink,
  },

  claimFactsCard: {
    marginTop: tokens.space(4),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.space(4),
  },
  claimFactRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: tokens.space(3),
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.border,
    gap: tokens.space(3),
  },
  claimFactRowLast: {
    borderBottomWidth: 0,
  },
  claimFactLabel: {
    fontSize: 13,
    color: tokens.color.muted,
  },
  claimFactValue: {
    flexShrink: 1,
    textAlign: "right",
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  claimFactValueEmphasis: {
    color: tokens.color.success,
    fontWeight: "700",
  },

  sectionHeading: {
    marginTop: tokens.space(6),
    marginBottom: tokens.space(1),
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
  },

  stepRow: {
    flexDirection: "row",
  },
  stepRail: {
    width: tokens.space(5),
    alignItems: "center",
  },
  stepDot: {
    marginTop: tokens.space(1) + 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: tokens.color.accent,
  },
  stepDotTerminal: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginTop: tokens.space(1),
    backgroundColor: tokens.color.ink,
  },
  stepRailLine: {
    flex: 1,
    width: 2,
    marginTop: tokens.space(1),
    backgroundColor: tokens.color.border,
  },
  stepBody: {
    flex: 1,
    paddingLeft: tokens.space(3),
    paddingBottom: tokens.space(5),
  },
  stepBodyLast: {
    paddingBottom: tokens.space(2),
  },
  stepHeadRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: tokens.space(2),
  },
  stepLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  stepTimestamp: {
    fontSize: 12,
    color: tokens.color.faint,
    fontVariant: ["tabular-nums"],
  },
  stepDescription: {
    marginTop: tokens.space(1),
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.muted,
  },
  stepClosedTag: {
    alignSelf: "flex-start",
    marginTop: tokens.space(2),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    paddingHorizontal: tokens.space(2),
    paddingVertical: 2,
  },
  stepClosedTagText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: tokens.color.ink2,
  },

  supportBar: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(5),
  },
  supportSentence: {
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.muted,
    marginBottom: tokens.space(3),
  },
  supportButton: {
    minHeight: 48,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  supportButtonPressed: {
    opacity: 0.85,
  },
  supportButtonLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  supportSentRow: {
    minHeight: 48,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
    backgroundColor: tokens.color.successBg,
    alignItems: "center",
    justifyContent: "center",
  },
  supportSentLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.success,
  },
});
