// native/src/evolve/r79/a/ReplacementPartRequestScreen.tsx
//
// "Request a Replacement Part for a Damaged/Missing Component" — the buyer's
// item arrived mostly fine, but one or a few specific parts (a knob, a
// shelf, a wheel...) came missing or damaged. Instead of returning the
// whole item, the buyer flags just those parts from the item's known
// component checklist and sends a single combined request for new ones.
//
// Band shape: per native/GENERATION.md §3 this is the THIRD band shape —
// a selection-count-derived contextual bar, not a blocked-workflow state
// machine. Nothing here is a mandatory multi-step gate (no step is
// required before another); it is "pick zero or more things from a list",
// so the bar below the list does not exist while zero parts are flagged
// and appears the instant one is. Mutually exclusive with it is a
// post-submit confirmation strip that only exists while the selection is
// back at zero AND a request was just sent — the two conditions can never
// both be true, so only one of `requestBar` / `sentNotice` is ever on
// screen, and neither literal style-key set nor copy is borrowed from the
// blocked-workflow bands elsewhere in the archive (e.g. the fixed
// `band`/`bandText`/`submitButton` names in
// evolve/r78/a/TakedownFeeWaiverRequestScreen.tsx, or the scroll-to-blocker
// `jumpTo` control flow in evolve/r65/a/RepairServiceRequestScreen.tsx —
// this screen never scrolls the list programmatically at all).
//
// A11y: exactly one live region at a time. `requestBar` and `sentNotice`
// each carry accessibilityLiveRegion="polite" on their own container, but
// since they are rendered by the same if/else-if branch they are never
// both mounted together. Only the sentence whose *meaning* just changed
// carries accessibilityRole="alert" (the running count while selecting,
// the confirmation line once sent). No wrapper here uses
// accessible={true} — each chip, stepper button and text input exposes
// its own leaf accessibilityLabel so nested controls inside a single
// component row stay individually reachable.
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  FlatList,
  SafeAreaView,
  StyleSheet,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  COMPONENT_MANIFEST,
  ORDER_SUMMARY,
  PRIOR_REQUESTS,
  TODAY_LABEL,
  pluralizePart,
  type ComponentSpec,
  type IssueType,
  type RequestRecord,
  type RequestedPart,
} from "./data";

const STEPPER_HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 };

type FlaggedEntry = {
  issue: IssueType;
  quantity: number;
  note: string;
};

type FlaggedMap = Record<string, FlaggedEntry>;

function statusPillStyle(status: RequestRecord["status"]) {
  if (status === "Delivered") {
    return { bg: styles.statusPillDelivered, text: styles.statusTextDelivered };
  }
  if (status === "Shipped") {
    return { bg: styles.statusPillShipped, text: styles.statusTextShipped };
  }
  return { bg: styles.statusPillPending, text: styles.statusTextPending };
}

export default function ReplacementPartRequestScreen() {
  const [flagged, setFlagged] = useState<FlaggedMap>({});
  const [requestHistory, setRequestHistory] = useState<RequestRecord[]>(PRIOR_REQUESTS);
  const [nextRequestNumber, setNextRequestNumber] = useState(1002);
  const [lastSent, setLastSent] = useState<{ count: number; labelList: string } | null>(null);

  const flaggedIds = Object.keys(flagged);
  const selectedCount = flaggedIds.length;

  const setIssue = useCallback((component: ComponentSpec, issue: IssueType) => {
    setLastSent(null);
    setFlagged((current) => {
      const existing = current[component.id];
      if (existing && existing.issue === issue) {
        // Tapping the same chip again clears the flag entirely.
        const next = { ...current };
        delete next[component.id];
        return next;
      }
      return {
        ...current,
        [component.id]: {
          issue,
          quantity: existing?.quantity ?? component.includedQty,
          note: existing?.note ?? "",
        },
      };
    });
  }, []);

  const changeQuantity = useCallback((component: ComponentSpec, delta: number) => {
    setFlagged((current) => {
      const existing = current[component.id];
      if (!existing) return current;
      const nextQty = Math.min(component.includedQty, Math.max(1, existing.quantity + delta));
      if (nextQty === existing.quantity) return current;
      return { ...current, [component.id]: { ...existing, quantity: nextQty } };
    });
  }, []);

  const changeNote = useCallback((componentId: string, note: string) => {
    setFlagged((current) => {
      const existing = current[componentId];
      if (!existing) return current;
      return { ...current, [componentId]: { ...existing, note } };
    });
  }, []);

  const handleSend = useCallback(() => {
    if (selectedCount === 0) return;
    const parts: RequestedPart[] = COMPONENT_MANIFEST.filter((c) => flagged[c.id]).map((c) => {
      const entry = flagged[c.id];
      return {
        componentId: c.id,
        label: c.label,
        issue: entry.issue,
        quantity: entry.quantity,
        note: entry.note.trim(),
      };
    });
    const record: RequestRecord = {
      id: `req-${nextRequestNumber}`,
      parts,
      status: "Pending review",
      submittedOnLabel: TODAY_LABEL,
      statusDetailLabel: "A seller representative will confirm shipment of the replacement part(s) within 2 business days.",
    };
    setRequestHistory((prev) => [record, ...prev]);
    setNextRequestNumber((n) => n + 1);
    setLastSent({
      count: parts.length,
      labelList: parts.map((p) => p.label).join(", "),
    });
    setFlagged({});
  }, [flagged, selectedCount, nextRequestNumber]);

  const renderComponentRow = useCallback(
    (item: ComponentSpec) => {
      const entry = flagged[item.id];
      const isFlagged = Boolean(entry);
      const showStepper = item.includedQty > 1;

      return (
        <View style={styles.row}>
          <View style={styles.rowTop}>
            <View style={styles.rowTextBlock}>
              <Text style={styles.rowLabel}>{item.label}</Text>
              <Text style={styles.rowHelper}>{item.helperNote}</Text>
              <Text style={styles.rowIncluded}>Included with order: {item.includedQty}</Text>
            </View>
          </View>

          <View style={styles.chipRow}>
            <Pressable
              onPress={() => setIssue(item, "missing")}
              accessibilityRole="button"
              accessibilityLabel={`Mark ${item.label} as missing`}
              accessibilityState={{ selected: entry?.issue === "missing" }}
              style={[styles.chip, entry?.issue === "missing" && styles.chipSelected]}
            >
              <Text
                style={[styles.chipLabel, entry?.issue === "missing" && styles.chipLabelSelected]}
              >
                Missing
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setIssue(item, "damaged")}
              accessibilityRole="button"
              accessibilityLabel={`Mark ${item.label} as damaged`}
              accessibilityState={{ selected: entry?.issue === "damaged" }}
              style={[styles.chip, entry?.issue === "damaged" && styles.chipSelected]}
            >
              <Text
                style={[styles.chipLabel, entry?.issue === "damaged" && styles.chipLabelSelected]}
              >
                Damaged
              </Text>
            </Pressable>
          </View>

          {isFlagged ? (
            <View style={styles.detailBlock}>
              {showStepper ? (
                <View style={styles.stepperRow}>
                  <Text style={styles.stepperLabel}>
                    Replace {entry.quantity} of {item.includedQty}
                  </Text>
                  <View style={styles.stepperButtons}>
                    <Pressable
                      onPress={() => changeQuantity(item, -1)}
                      disabled={entry.quantity <= 1}
                      accessibilityRole="button"
                      accessibilityLabel={`Decrease replacement quantity for ${item.label}`}
                      accessibilityState={{ disabled: entry.quantity <= 1 }}
                      hitSlop={STEPPER_HIT_SLOP}
                      style={[styles.stepperButton, entry.quantity <= 1 && styles.stepperButtonDisabled]}
                    >
                      <Text style={styles.stepperButtonGlyph}>–</Text>
                    </Pressable>
                    <Text style={styles.stepperValue}>{entry.quantity}</Text>
                    <Pressable
                      onPress={() => changeQuantity(item, 1)}
                      disabled={entry.quantity >= item.includedQty}
                      accessibilityRole="button"
                      accessibilityLabel={`Increase replacement quantity for ${item.label}`}
                      accessibilityState={{ disabled: entry.quantity >= item.includedQty }}
                      hitSlop={STEPPER_HIT_SLOP}
                      style={[
                        styles.stepperButton,
                        entry.quantity >= item.includedQty && styles.stepperButtonDisabled,
                      ]}
                    >
                      <Text style={styles.stepperButtonGlyph}>+</Text>
                    </Pressable>
                  </View>
                </View>
              ) : null}
              <TextInput
                value={entry.note}
                onChangeText={(text) => changeNote(item.id, text)}
                placeholder="Add an optional note for the seller"
                placeholderTextColor={tokens.color.faint}
                maxLength={140}
                accessibilityLabel={`Optional note describing the ${entry.issue} ${item.label}`}
                style={styles.noteInput}
              />
            </View>
          ) : null}
        </View>
      );
    },
    [flagged, setIssue, changeQuantity, changeNote]
  );

  const renderHistoryRow = useCallback(({ item }: { item: RequestRecord }) => {
    const pill = statusPillStyle(item.status);
    return (
      <View style={styles.historyCard}>
        <View style={styles.historyTopRow}>
          <Text style={styles.historyParts}>
            {item.parts.map((p) => p.label).join(", ")}
          </Text>
          <View style={[styles.statusPill, pill.bg]}>
            <Text style={[styles.statusPillText, pill.text]}>{item.status}</Text>
          </View>
        </View>
        <Text style={styles.historyMeta}>Submitted {item.submittedOnLabel}</Text>
        <Text style={styles.historyDetail}>{item.statusDetailLabel}</Text>
      </View>
    );
  }, []);

  const headerContent = (
    <View>
      <Text accessibilityRole="header" style={styles.title}>
        Request a Replacement Part
      </Text>
      <Text style={styles.subtitle}>
        If one or more parts of your order arrived missing or damaged, flag
        just those parts below — no need to return the whole item.
      </Text>

      <View style={styles.orderCard}>
        <Text style={styles.orderItemName}>{ORDER_SUMMARY.itemName}</Text>
        <Text style={styles.orderMeta}>
          Order {ORDER_SUMMARY.orderNumber} · Delivered {ORDER_SUMMARY.deliveredOnLabel}
        </Text>
        <Text style={styles.orderWindow}>
          Part requests for this order close {ORDER_SUMMARY.requestWindowClosesLabel} ({ORDER_SUMMARY.daysRemaining} days left)
        </Text>
      </View>

      <Text style={styles.sectionLabel}>Which part(s) are missing or damaged?</Text>
    </View>
  );

  const fullHeaderContent = (
    <View>
      {headerContent}
      {COMPONENT_MANIFEST.map((item) => (
        <React.Fragment key={item.id}>{renderComponentRow(item)}</React.Fragment>
      ))}
      <Text style={styles.historyHeading}>Your replacement requests</Text>
      {requestHistory.length === 0 ? (
        <Text style={styles.historyEmpty}>No replacement requests filed yet.</Text>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={requestHistory}
        keyExtractor={(item) => item.id}
        renderItem={renderHistoryRow}
        ListHeaderComponent={fullHeaderContent}
        contentContainerStyle={styles.listContent}
      />

      {selectedCount > 0 ? (
        <View style={styles.requestBar} accessibilityLiveRegion="polite">
          <Text accessibilityRole="alert" style={styles.requestBarText}>
            {selectedCount} {pluralizePart(selectedCount)} selected for replacement.
          </Text>
          <Pressable
            onPress={handleSend}
            accessibilityRole="button"
            accessibilityLabel={`Send replacement request for ${selectedCount} ${pluralizePart(selectedCount)}`}
            accessibilityHint="Submits one combined replacement request covering the parts flagged above."
            style={({ pressed }) => [styles.sendButton, pressed && styles.sendButtonPressed]}
          >
            <Text style={styles.sendButtonLabel}>
              Send request · {selectedCount} {pluralizePart(selectedCount)}
            </Text>
          </Pressable>
        </View>
      ) : lastSent ? (
        <View style={styles.sentNotice} accessibilityLiveRegion="polite">
          <Text accessibilityRole="alert" style={styles.sentNoticeText}>
            Sent a request for {lastSent.count} {pluralizePart(lastSent.count)} ({lastSent.labelList}) — now listed under Your replacement requests below.
          </Text>
          <Pressable
            onPress={() => setLastSent(null)}
            accessibilityRole="button"
            accessibilityLabel="Dismiss"
            accessibilityHint="Hides this confirmation. Your request stays listed below."
            style={({ pressed }) => [styles.dismissButton, pressed && styles.dismissButtonPressed]}
          >
            <Text style={styles.dismissButtonLabel}>Dismiss</Text>
          </Pressable>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  listContent: {
    paddingHorizontal: tokens.space(4),
    paddingBottom: tokens.space(10),
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
    marginTop: tokens.space(4),
  },
  subtitle: {
    fontSize: 14,
    color: tokens.color.muted,
    marginTop: tokens.space(2),
    lineHeight: 20,
  },
  orderCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    marginTop: tokens.space(4),
  },
  orderItemName: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  orderMeta: {
    fontSize: 13,
    color: tokens.color.muted,
    marginTop: tokens.space(1),
  },
  orderWindow: {
    fontSize: 12,
    color: tokens.color.faint,
    marginTop: tokens.space(2),
    fontVariant: ["tabular-nums"],
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink2,
    marginTop: tokens.space(6),
    marginBottom: tokens.space(1),
  },
  row: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    marginTop: tokens.space(2),
  },
  rowTop: {
    flexDirection: "row",
  },
  rowTextBlock: {
    flex: 1,
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  rowHelper: {
    fontSize: 12,
    color: tokens.color.muted,
    marginTop: tokens.space(1),
    lineHeight: 16,
  },
  rowIncluded: {
    fontSize: 11,
    color: tokens.color.faint,
    marginTop: tokens.space(1),
    fontVariant: ["tabular-nums"],
  },
  chipRow: {
    flexDirection: "row",
    marginTop: tokens.space(3),
    gap: tokens.space(2),
  },
  chip: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.sm,
    paddingHorizontal: tokens.space(4),
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  chipSelected: {
    backgroundColor: tokens.color.accentBg,
    borderColor: tokens.color.accent,
  },
  chipLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink2,
  },
  chipLabelSelected: {
    color: tokens.color.accent,
  },
  detailBlock: {
    marginTop: tokens.space(3),
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: tokens.space(3),
  },
  stepperLabel: {
    fontSize: 13,
    color: tokens.color.ink2,
    fontVariant: ["tabular-nums"],
  },
  stepperButtons: {
    flexDirection: "row",
    alignItems: "center",
  },
  stepperButton: {
    width: 32,
    height: 32,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperButtonDisabled: {
    opacity: 0.4,
  },
  stepperButtonGlyph: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink2,
  },
  stepperValue: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink,
    marginHorizontal: tokens.space(3),
    fontVariant: ["tabular-nums"],
    minWidth: 18,
    textAlign: "center",
  },
  noteInput: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(2),
    fontSize: 13,
    color: tokens.color.ink,
    minHeight: 44,
  },
  historyHeading: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
    marginTop: tokens.space(8),
    marginBottom: tokens.space(2),
  },
  historyEmpty: {
    fontSize: 13,
    color: tokens.color.faint,
  },
  historyCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    marginBottom: tokens.space(2),
  },
  historyTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  historyParts: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
    flex: 1,
    marginRight: tokens.space(2),
  },
  historyMeta: {
    fontSize: 12,
    color: tokens.color.faint,
    marginTop: tokens.space(1),
  },
  historyDetail: {
    fontSize: 12,
    color: tokens.color.muted,
    marginTop: tokens.space(2),
    lineHeight: 17,
  },
  statusPill: {
    borderRadius: tokens.radius.sm,
    paddingVertical: tokens.space(1),
    paddingHorizontal: tokens.space(2),
    borderWidth: 1,
  },
  statusPillPending: {
    backgroundColor: tokens.color.warningBg,
    borderColor: tokens.color.warningBorder,
  },
  statusPillShipped: {
    backgroundColor: tokens.color.bg,
    borderColor: tokens.color.border,
  },
  statusPillDelivered: {
    backgroundColor: tokens.color.successBg,
    borderColor: tokens.color.successBorder,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: "700",
  },
  statusTextPending: {
    color: tokens.color.warning,
  },
  statusTextShipped: {
    color: tokens.color.ink2,
  },
  statusTextDelivered: {
    color: tokens.color.success,
  },
  requestBar: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(4),
  },
  requestBarText: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink,
    marginBottom: tokens.space(3),
    fontVariant: ["tabular-nums"],
  },
  sendButton: {
    minHeight: 48,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(4),
  },
  sendButtonPressed: {
    backgroundColor: tokens.color.ink2,
  },
  sendButtonLabel: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "700",
    color: tokens.color.onAccent,
    fontVariant: ["tabular-nums"],
  },
  sentNotice: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.successBorder,
    backgroundColor: tokens.color.successBg,
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(4),
  },
  sentNoticeText: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink,
    marginBottom: tokens.space(3),
  },
  dismissButton: {
    minHeight: 44,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.success,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(4),
    alignSelf: "flex-start",
  },
  dismissButtonPressed: {
    backgroundColor: tokens.color.successBorder,
  },
  dismissButtonLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    color: tokens.color.success,
  },
});
