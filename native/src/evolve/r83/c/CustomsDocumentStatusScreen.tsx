// native/src/evolve/r83/c/CustomsDocumentStatusScreen.tsx
//
// Customs Document Status — a SELLER-side checklist of the paperwork one
// international shipment leg needs (commercial invoice, certificate of
// origin, HS code declaration, a conditional battery-safety disclosure,
// packing list). This is a flat FlatList of document rows with per-row
// status badges, NOT a wizard and NOT a scheduler — there is no multi-step
// flow to walk through and no date range to pick. It is also structurally
// distinct from r60/a's CustomsDeclarationScreen (a single-shipment DATA
// ENTRY form that's complete/incomplete section by section) and from
// r68/b's ConsolidatedShipmentRequestScreen (merging several packages into
// one shipment): this screen's whole subject is documents that already
// exist in some state — missing, uploaded, or broker-verified — and the
// seller's job is to pick a batch of rows and either fetch their files or
// push them back to the broker's review queue.
//
// Band form (native/GENERATION.md §3, third form — selection-count-derived
// contextual bar): `selectionBar` below is unmounted outright whenever
// selectedIds is empty and mounted only once it is not — selectedCount is
// read straight off a Set every render, so there is no separate "bar open"
// boolean that could drift from the real selection, and no height:0 /
// height:undefined trick (an explicitly known-bad pattern on this target).
// The bar deliberately stays mounted through a completed batch action
// instead of auto-clearing the selection the instant the action resolves —
// if it cleared immediately, the live region's own completion sentence
// would never get a render frame with an audience. A "Done" button inside
// the bar is the one thing that clears the selection and lets the bar
// disappear, which keeps the visibility rule genuinely selectedCount > 0
// (not a second hidden boolean standing in for it).
//
// Batch eligibility, not one shared "do it to everything selected" action:
// Download only ever touches selected rows that actually have a file
// (uploaded or verified); Resend to broker only ever touches selected rows
// still awaiting review (uploaded, not yet verified). A selection that
// mixes in a missing or already-verified row doesn't error — the button's
// own count narrows to what it will really do, and the result sentence
// says so ("2 of 3 selected documents downloaded. Missing documents were
// skipped.") rather than silently claiming the whole selection succeeded
// (native/GENERATION.md open delta on UI state lying to the underlying
// data — here the underlying CustomsDocument records are the ones that
// actually gain lastDownloadedLabel / lastSentToBrokerLabel, not just a
// transient toast).

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  awaitingBrokerReview,
  hasFile,
  INITIAL_DOCUMENTS,
  pluralDocuments,
  shipmentLeg,
  statusLabel,
  type CustomsDocument,
  type DocumentStatus,
} from "./data";

type BatchPhase = "idle" | "downloading" | "resending" | "done";

// Fixed "today" label used only to stamp a just-completed batch action.
// Not Date.now() / new Date() — a single hardcoded string, one day after
// the latest statusDateLabel already in the dummy data.
const ACTION_DATE_LABEL = "Dec 31";
const BATCH_DELAY_MS = 650;

const ROW_HINT = "Adds or removes this document from your current batch selection.";

function statusPillTone(status: DocumentStatus) {
  if (status === "missing") return styles.statusPillMissing;
  if (status === "uploaded") return styles.statusPillUploaded;
  return styles.statusPillVerified;
}

function statusPillTextTone(status: DocumentStatus) {
  if (status === "missing") return styles.statusPillTextMissing;
  if (status === "uploaded") return styles.statusPillTextUploaded;
  return styles.statusPillTextVerified;
}

function statusGlyph(status: DocumentStatus): string {
  if (status === "missing") return "!";
  if (status === "uploaded") return "\u2026"; // ellipsis — awaiting review
  return "\u2713"; // check mark — broker-verified
}

function StatusBadge({ status }: { status: DocumentStatus }) {
  return (
    <View style={[styles.statusPill, statusPillTone(status)]}>
      <Text style={[styles.statusPillGlyph, statusPillTextTone(status)]}>{statusGlyph(status)}</Text>
      <Text style={[styles.statusPillText, statusPillTextTone(status)]}>{statusLabel(status)}</Text>
    </View>
  );
}

function buildRowLabel(doc: CustomsDocument, selected: boolean): string {
  const parts = [doc.name, statusLabel(doc.status)];
  if (doc.status === "verified" && doc.verifiedByLabel) {
    parts.push(`verified by ${doc.verifiedByLabel}`);
  }
  if (doc.status === "missing" && doc.conditionReason) {
    parts.push(doc.conditionReason);
  }
  parts.push(selected ? "selected" : "not selected");
  return parts.join(", ");
}

function buildFileMetaLine(doc: CustomsDocument): string {
  const stageLabel = doc.status === "verified" ? "Verified" : "Uploaded";
  const parts = [doc.fileName, doc.fileSizeLabel, `${stageLabel} ${doc.statusDateLabel ?? ""}`.trim()];
  if (doc.verifiedByLabel) {
    parts.push(`by ${doc.verifiedByLabel}`);
  }
  return parts.filter(Boolean).join(" \u00b7 ");
}

function buildDownloadResult(downloadedCount: number, selectedCount: number): string {
  if (downloadedCount === 0) {
    return "Nothing to download — none of the selected documents have a file yet.";
  }
  if (downloadedCount === selectedCount) {
    return `${downloadedCount} ${pluralDocuments(downloadedCount)} downloaded.`;
  }
  return `${downloadedCount} of ${selectedCount} selected ${pluralDocuments(selectedCount)} downloaded. Missing documents were skipped.`;
}

function buildResendResult(resentCount: number, selectedCount: number): string {
  if (resentCount === 0) {
    return "Nothing to resend — none of the selected documents are awaiting broker review.";
  }
  if (resentCount === selectedCount) {
    return `${resentCount} ${pluralDocuments(resentCount)} resent to broker.`;
  }
  return `${resentCount} of ${selectedCount} selected ${pluralDocuments(selectedCount)} resent to broker. Verified and missing documents don't need resending.`;
}

export function CustomsDocumentStatusScreen() {
  const [documents, setDocuments] = useState<readonly CustomsDocument[]>(INITIAL_DOCUMENTS);
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());
  const [batchPhase, setBatchPhase] = useState<BatchPhase>("idle");
  const [resultMessage, setResultMessage] = useState("");

  const selectedCount = selectedIds.size;
  const barMounted = selectedCount > 0;

  const eligibleDownloadCount = useMemo(
    () => documents.filter((d) => selectedIds.has(d.id) && hasFile(d)).length,
    [documents, selectedIds]
  );
  const eligibleResendCount = useMemo(
    () => documents.filter((d) => selectedIds.has(d.id) && awaitingBrokerReview(d)).length,
    [documents, selectedIds]
  );

  const missingCount = useMemo(() => documents.filter((d) => d.status === "missing").length, [documents]);
  const reviewCount = useMemo(() => documents.filter((d) => d.status === "uploaded").length, [documents]);
  const verifiedCount = useMemo(() => documents.filter((d) => d.status === "verified").length, [documents]);

  const toggleSelect = useCallback(
    (id: string) => {
      if (batchPhase === "downloading" || batchPhase === "resending") {
        // A batch action is already in flight — the selection it is
        // working against can't change out from under it.
        return;
      }
      if (batchPhase === "done") {
        // Touching a row after a completed batch starts a fresh selection
        // episode rather than leaving a stale result sentence hanging
        // around behind whatever the user picks next.
        setBatchPhase("idle");
        setResultMessage("");
      }
      setSelectedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    },
    [batchPhase]
  );

  const finishBatch = useCallback(() => {
    setSelectedIds(new Set());
    setBatchPhase("idle");
    setResultMessage("");
  }, []);

  const startDownload = useCallback(() => {
    if (batchPhase !== "idle" || eligibleDownloadCount === 0) return;
    setBatchPhase("downloading");
  }, [batchPhase, eligibleDownloadCount]);

  const startResend = useCallback(() => {
    if (batchPhase !== "idle" || eligibleResendCount === 0) return;
    setBatchPhase("resending");
  }, [batchPhase, eligibleResendCount]);

  // Runs the in-flight phase to completion on a fixed delay, then actually
  // mutates the underlying document records (never just a transient
  // announcement) and hands the bar to its "done" sub-phase.
  useEffect(() => {
    if (batchPhase !== "downloading" && batchPhase !== "resending") return;
    const currentSelection = selectedIds;
    const timer = setTimeout(() => {
      if (batchPhase === "downloading") {
        let downloadedCount = 0;
        setDocuments((prev) =>
          prev.map((d) => {
            if (currentSelection.has(d.id) && hasFile(d)) {
              downloadedCount += 1;
              return { ...d, lastDownloadedLabel: ACTION_DATE_LABEL };
            }
            return d;
          })
        );
        setResultMessage(buildDownloadResult(downloadedCount, currentSelection.size));
      } else {
        let resentCount = 0;
        setDocuments((prev) =>
          prev.map((d) => {
            if (currentSelection.has(d.id) && awaitingBrokerReview(d)) {
              resentCount += 1;
              return { ...d, lastSentToBrokerLabel: ACTION_DATE_LABEL };
            }
            return d;
          })
        );
        setResultMessage(buildResendResult(resentCount, currentSelection.size));
      }
      setBatchPhase("done");
    }, BATCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [batchPhase, selectedIds]);

  const announceText = useMemo(() => {
    if (batchPhase === "downloading") {
      return `Downloading ${eligibleDownloadCount} ${pluralDocuments(eligibleDownloadCount)}\u2026`;
    }
    if (batchPhase === "resending") {
      return `Resending ${eligibleResendCount} ${pluralDocuments(eligibleResendCount)} to broker\u2026`;
    }
    if (batchPhase === "done") {
      return resultMessage;
    }
    return `${selectedCount} ${pluralDocuments(selectedCount)} selected.`;
  }, [batchPhase, eligibleDownloadCount, eligibleResendCount, resultMessage, selectedCount]);

  const renderItem = useCallback(
    ({ item }: { item: CustomsDocument }) => {
      const selected = selectedIds.has(item.id);
      const traceLines = [
        item.lastDownloadedLabel ? `Downloaded \u00b7 ${item.lastDownloadedLabel}` : null,
        item.lastSentToBrokerLabel ? `Resent to broker \u00b7 ${item.lastSentToBrokerLabel}` : null,
      ].filter((line): line is string => line !== null);

      return (
        <Pressable
          onPress={() => toggleSelect(item.id)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: selected }}
          accessibilityLabel={buildRowLabel(item, selected)}
          accessibilityHint={ROW_HINT}
          style={({ pressed }) => [styles.docCard, selected && styles.docCardSelected, pressed && styles.docCardPressed]}
        >
          <View style={[styles.checkboxBox, selected && styles.checkboxBoxOn]}>
            {selected ? <Text style={styles.checkboxGlyph}>{"\u2713"}</Text> : null}
          </View>

          <View style={styles.docInfo}>
            <View style={styles.docTitleRow}>
              <Text style={styles.docNameText} numberOfLines={1}>
                {item.name}
              </Text>
              <StatusBadge status={item.status} />
            </View>

            <Text style={styles.docPurposeText}>{item.purpose}</Text>

            {item.status === "missing" && item.conditionReason ? (
              <View style={styles.conditionNote}>
                <Text style={styles.conditionNoteText}>{item.conditionReason}</Text>
              </View>
            ) : null}

            {item.fileName ? (
              <Text style={styles.fileMetaText} numberOfLines={1}>
                {buildFileMetaLine(item)}
              </Text>
            ) : null}

            {traceLines.length > 0 ? <Text style={styles.traceText}>{traceLines.join(" \u00b7 ")}</Text> : null}
          </View>
        </Pressable>
      );
    },
    [selectedIds, toggleSelect]
  );

  const listHeader = (
    <View style={styles.listHeaderWrap}>
      <Text accessibilityRole="header" style={styles.legHeading}>
        Customs Paperwork
      </Text>
      <Text style={styles.legMeta}>
        {`${shipmentLeg.legLabel} \u00b7 ${shipmentLeg.destinationCity}, ${shipmentLeg.destinationCountry} \u00b7 ${shipmentLeg.carrier}`}
      </Text>
      <Text style={styles.legItemTitle} numberOfLines={2}>
        {shipmentLeg.itemTitle}
      </Text>
      <Text style={styles.legSummary}>
        {`${missingCount} missing \u00b7 ${reviewCount} awaiting review \u00b7 ${verifiedCount} verified`}
      </Text>
    </View>
  );

  const emptyState = (
    <View style={styles.emptyWrap}>
      <Text style={styles.emptyTitle}>No documents required</Text>
      <Text style={styles.emptyBody}>This shipment leg doesn't need any customs paperwork right now.</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={documents}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={emptyState}
        style={styles.list}
        contentContainerStyle={[styles.listContent, documents.length === 0 && styles.listContentEmpty]}
      />

      {barMounted ? (
        <View style={styles.selectionBar} accessibilityLiveRegion="polite">
          <Text accessibilityRole="alert" style={styles.selectionAnnounce}>
            {announceText}
          </Text>

          {batchPhase === "downloading" || batchPhase === "resending" ? (
            <View style={styles.progressRow}>
              <ActivityIndicator color={tokens.color.accent} />
              <Text style={styles.progressText}>
                {batchPhase === "downloading" ? "Downloading\u2026" : "Resending to broker\u2026"}
              </Text>
            </View>
          ) : batchPhase === "done" ? (
            <Pressable
              onPress={finishBatch}
              accessibilityRole="button"
              accessibilityLabel="Done"
              accessibilityHint="Clears the current selection."
              style={({ pressed }) => [styles.doneButton, pressed && styles.doneButtonPressed]}
            >
              <Text style={styles.doneButtonLabel}>Done</Text>
            </Pressable>
          ) : (
            <View style={styles.selectionActionsRow}>
              <Pressable
                onPress={startDownload}
                disabled={eligibleDownloadCount === 0}
                accessibilityRole="button"
                accessibilityLabel={`Download ${eligibleDownloadCount} ${pluralDocuments(eligibleDownloadCount)}`}
                accessibilityState={{ disabled: eligibleDownloadCount === 0 }}
                accessibilityHint={
                  eligibleDownloadCount > 0
                    ? "Downloads the selected documents that already have a file attached. Missing documents are skipped."
                    : "Select a document that has been uploaded or verified to enable download."
                }
                style={({ pressed }) => [
                  styles.actionButtonPrimary,
                  eligibleDownloadCount === 0 && styles.actionButtonPrimaryDisabled,
                  pressed && eligibleDownloadCount > 0 && styles.actionButtonPrimaryPressed,
                ]}
              >
                <Text
                  style={[
                    styles.actionButtonPrimaryLabel,
                    eligibleDownloadCount === 0 && styles.actionButtonLabelDisabled,
                  ]}
                >
                  {eligibleDownloadCount > 0 ? `Download (${eligibleDownloadCount})` : "Download"}
                </Text>
              </Pressable>

              <Pressable
                onPress={startResend}
                disabled={eligibleResendCount === 0}
                accessibilityRole="button"
                accessibilityLabel={`Resend ${eligibleResendCount} ${pluralDocuments(eligibleResendCount)} to broker`}
                accessibilityState={{ disabled: eligibleResendCount === 0 }}
                accessibilityHint={
                  eligibleResendCount > 0
                    ? "Sends the selected documents awaiting review back to the customs broker's queue."
                    : "Select a document awaiting broker review to enable resending."
                }
                style={({ pressed }) => [
                  styles.actionButtonSecondary,
                  eligibleResendCount === 0 && styles.actionButtonSecondaryDisabled,
                  pressed && eligibleResendCount > 0 && styles.actionButtonSecondaryPressed,
                ]}
              >
                <Text
                  style={[
                    styles.actionButtonSecondaryLabel,
                    eligibleResendCount === 0 && styles.actionButtonLabelDisabled,
                  ]}
                >
                  {eligibleResendCount > 0 ? `Resend to broker (${eligibleResendCount})` : "Resend to broker"}
                </Text>
              </Pressable>

              <Pressable
                onPress={finishBatch}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Clear selection"
                style={styles.clearButton}
              >
                <Text style={styles.clearButtonLabel}>{"\u2715"}</Text>
              </Pressable>
            </View>
          )}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const SP = tokens.space;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: SP(4),
    paddingBottom: SP(8),
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  listHeaderWrap: {
    paddingTop: SP(4),
    paddingBottom: SP(4),
    gap: SP(1),
  },
  legHeading: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  legMeta: {
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.muted,
  },
  legItemTitle: {
    fontSize: 14,
    lineHeight: 19,
    color: tokens.color.ink2,
    marginTop: SP(1),
  },
  legSummary: {
    fontSize: 12,
    lineHeight: 17,
    color: tokens.color.faint,
    marginTop: SP(2),
    fontVariant: ["tabular-nums"],
  },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SP(6),
    gap: SP(2),
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  emptyBody: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.faint,
    textAlign: "center",
  },
  docCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: SP(3),
    padding: SP(3),
    marginBottom: SP(3),
    borderRadius: tokens.radius.md,
    borderWidth: 1.5,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    minHeight: 44,
  },
  docCardSelected: {
    borderColor: tokens.color.accent,
    borderWidth: 2,
    backgroundColor: tokens.color.accentBg,
  },
  // A background tint rather than opacity — opacity on a row that carries
  // body text would composite every descendant color toward the page
  // background and can silently drop an already-borderline faint text
  // color below the AA contrast floor (native/GENERATION.md open delta).
  docCardPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  checkboxBox: {
    width: 22,
    height: 22,
    marginTop: SP(1),
    borderRadius: tokens.radius.sm,
    borderWidth: 1.5,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.color.bg,
  },
  checkboxBoxOn: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  checkboxGlyph: {
    color: tokens.color.onAccent,
    fontSize: 13,
    fontWeight: "700",
  },
  docInfo: {
    flex: 1,
    gap: SP(1),
  },
  docTitleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: SP(2),
  },
  docNameText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  docPurposeText: {
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.muted,
  },
  conditionNote: {
    marginTop: SP(1),
    paddingHorizontal: SP(2),
    paddingVertical: SP(1),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.warningBorder,
    backgroundColor: tokens.color.warningBg,
    alignSelf: "flex-start",
  },
  conditionNoteText: {
    fontSize: 12,
    lineHeight: 16,
    color: tokens.color.warning,
  },
  fileMetaText: {
    fontSize: 12,
    lineHeight: 16,
    color: tokens.color.faint,
    marginTop: SP(1),
    fontVariant: ["tabular-nums"],
  },
  traceText: {
    fontSize: 12,
    lineHeight: 16,
    color: tokens.color.accent,
    marginTop: SP(1),
    fontWeight: "500",
    fontVariant: ["tabular-nums"],
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: SP(1),
    paddingHorizontal: SP(2),
    paddingVertical: 3,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
  },
  statusPillMissing: {
    backgroundColor: tokens.color.dangerBg,
    borderColor: tokens.color.dangerBorder,
  },
  statusPillUploaded: {
    backgroundColor: tokens.color.warningBg,
    borderColor: tokens.color.warningBorder,
  },
  statusPillVerified: {
    backgroundColor: tokens.color.successBg,
    borderColor: tokens.color.successBorder,
  },
  statusPillGlyph: {
    fontSize: 11,
    fontWeight: "700",
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  statusPillTextMissing: {
    color: tokens.color.danger,
  },
  statusPillTextUploaded: {
    color: tokens.color.warning,
  },
  statusPillTextVerified: {
    color: tokens.color.success,
  },
  selectionBar: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: SP(4),
    paddingTop: SP(3),
    paddingBottom: SP(4),
  },
  selectionAnnounce: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink,
    marginBottom: SP(3),
    fontVariant: ["tabular-nums"],
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SP(3),
    minHeight: 48,
  },
  progressText: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.muted,
  },
  selectionActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SP(2),
  },
  actionButtonPrimary: {
    minHeight: 48,
    flex: 1,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SP(2),
  },
  actionButtonPrimaryPressed: {
    backgroundColor: tokens.color.ink2,
  },
  actionButtonPrimaryLabel: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  actionButtonSecondary: {
    minHeight: 48,
    flex: 1,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SP(2),
  },
  actionButtonSecondaryPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  actionButtonSecondaryLabel: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "700",
    color: tokens.color.accent,
  },
  actionButtonPrimaryDisabled: {
    backgroundColor: tokens.color.border,
  },
  actionButtonSecondaryDisabled: {
    borderColor: tokens.color.border,
  },
  actionButtonLabelDisabled: {
    color: tokens.color.muted,
  },
  clearButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  clearButtonLabel: {
    fontSize: 16,
    color: tokens.color.faint,
  },
  doneButton: {
    minHeight: 48,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  doneButtonPressed: {
    backgroundColor: tokens.color.ink2,
  },
  doneButtonLabel: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
});

export default CustomsDocumentStatusScreen;
