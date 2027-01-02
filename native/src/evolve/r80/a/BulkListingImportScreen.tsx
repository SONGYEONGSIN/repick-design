// native/src/evolve/r80/a/BulkListingImportScreen.tsx
//
// Bulk Listing Import — a seller has already handed over a spreadsheet of
// many items to list at once (mocked here as one fixed parsed file; no file
// picker). This screen walks the rest of the import pipeline on one
// scrolling page: confirm the parsed file, map its generically-named
// columns onto the four required listing fields, see a per-row pass/fail
// check against the catalog's own rules, clear any blocking row issues one
// field at a time, then submit.
//
// Band shape: per native/GENERATION.md §3 this is the state-machine form —
// a mandatory, ordered gate (map columns, then clear row errors, then
// submit), not a selection-count bar. Readiness depends on TWO independent
// conditions that must both hold at once: every required field is mapped
// to a column, AND every parsed row currently resolves with zero issues.
// Either one alone leaves the importStage at "blocked"; the band's sentence
// names whichever condition is still unmet, prioritizing the mapping gap
// (fixing rows against an incomplete mapping is premature) over the row
// list. Naming/constants here are original to this screen — not the
// `band`/`bandText`/`submitButton` keys from
// evolve/r78/a/TakedownFeeWaiverRequestScreen.tsx, not the `requestBar`/
// `sentNotice` pair from evolve/r79/a/ReplacementPartRequestScreen.tsx.
//
// A11y: one live region (`statusBand`, accessibilityLiveRegion="polite")
// for the whole screen's life. `importStage` collapses every intermediate
// render (mapping one more column, fixing one more row while others still
// fail) into exactly three values; `accessibilityRole="alert"` is applied
// to the band sentence Text only on the render where `importStage` itself
// differs from the previous committed render (tracked via
// `previousStageRef` + an effect, mirroring the ref-diff technique used
// elsewhere in the archive for this same purpose, written fresh here) —
// never on every row tap or mapping cycle that leaves the stage unchanged.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { View, Text, Pressable, SafeAreaView, ScrollView, StyleSheet } from "react-native";
import { tokens } from "../../../tokens";
import {
  CONDITION_FALLBACK_FOR,
  CONDITION_VALUES,
  DEFAULT_CONDITION_FALLBACK,
  DEFAULT_PRICE_BY_CATEGORY,
  DETECTED_COLUMNS,
  FALLBACK_PRICE_WHEN_CATEGORY_UNKNOWN,
  INITIAL_COLUMN_MAPPING,
  PARSED_ROWS,
  REQUIRED_FIELD_LABEL,
  REQUIRED_FIELD_ORDER,
  SOURCE_FILE_NAME,
  SOURCE_FILE_ROW_COUNT,
  cycleOptionalColumn,
  cycleRequiredColumn,
  formatMoney,
  type ColumnKey,
  type ColumnMapping,
  type ParsedRow,
  type RequiredField,
} from "./data";

type FlagField = "price" | "condition";

interface RowIssue {
  field: FlagField;
  message: string;
  fixLabel: string;
  fixValue: string;
}

interface RowCheck {
  row: ParsedRow;
  resolvedTitle: string;
  priceDisplay: string;
  conditionDisplay: string;
  categoryValue: string;
  issues: RowIssue[];
}

type FieldOverrides = Partial<Record<FlagField, string>>;

const VALID_CONDITIONS: readonly string[] = CONDITION_VALUES;

function readColumn(row: ParsedRow, columnKey: ColumnKey | null): string {
  return columnKey ? row[columnKey] : "";
}

function checkRow(
  row: ParsedRow,
  mapping: ColumnMapping,
  overridesForRow: FieldOverrides | undefined
): RowCheck {
  const resolvedTitle = readColumn(row, mapping.title);
  const categoryValue = readColumn(row, mapping.category);
  const priceRaw = overridesForRow?.price ?? readColumn(row, mapping.price);
  const conditionRaw = overridesForRow?.condition ?? readColumn(row, mapping.condition);

  const issues: RowIssue[] = [];

  const trimmedPrice = priceRaw.trim();
  const numericPrice = Number(trimmedPrice);
  const priceMissing = trimmedPrice === "";
  const priceNotPositive = !priceMissing && (!Number.isFinite(numericPrice) || numericPrice <= 0);
  let priceDisplay = "—";
  if (priceMissing || priceNotPositive) {
    const fallbackAmount = DEFAULT_PRICE_BY_CATEGORY[categoryValue] ?? FALLBACK_PRICE_WHEN_CATEGORY_UNKNOWN;
    issues.push({
      field: "price",
      message: priceMissing
        ? `"${resolvedTitle}" has no price in the mapped column.`
        : `"${resolvedTitle}" has a price of "${priceRaw}", which isn't greater than $0.00.`,
      fixLabel: `Apply ${formatMoney(fallbackAmount)} default`,
      fixValue: fallbackAmount.toFixed(2),
    });
  } else {
    priceDisplay = formatMoney(numericPrice);
  }

  let conditionDisplay = conditionRaw;
  if (!VALID_CONDITIONS.includes(conditionRaw)) {
    const fallbackCondition = CONDITION_FALLBACK_FOR[conditionRaw] ?? DEFAULT_CONDITION_FALLBACK;
    issues.push({
      field: "condition",
      message: `"${resolvedTitle}" lists condition "${conditionRaw}", which isn't a catalog value.`,
      fixLabel: `Apply "${fallbackCondition}"`,
      fixValue: fallbackCondition,
    });
    conditionDisplay = "—";
  }

  return { row, resolvedTitle, priceDisplay, conditionDisplay, categoryValue, issues };
}

function joinWithAnd(items: string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

type ImportStage = "blocked" | "ready" | "submitted";

function bandSentenceFor(
  stage: ImportStage,
  categoryMapped: boolean,
  flaggedRows: RowCheck[],
  totalRows: number
): string {
  if (stage === "submitted") {
    return `Import complete — ${totalRows} listing${totalRows === 1 ? "" : "s"} created from ${SOURCE_FILE_NAME}.`;
  }
  if (stage === "ready") {
    return `All ${totalRows} rows check out. Tap to create ${totalRows} listings.`;
  }
  if (!categoryMapped) {
    return "Map the Category column to a detected column before rows can be checked.";
  }
  const names = flaggedRows.map((check) => `"${check.resolvedTitle}"`);
  const rowWord = flaggedRows.length === 1 ? "row" : "rows";
  const verb = flaggedRows.length === 1 ? "has" : "have";
  return `${flaggedRows.length} of ${totalRows} ${rowWord} still ${verb} a blocking issue: ${joinWithAnd(names)}.`;
}

export default function BulkListingImportScreen() {
  const [mapping, setMapping] = useState<ColumnMapping>(INITIAL_COLUMN_MAPPING);
  const [fieldOverrides, setFieldOverrides] = useState<Record<string, FieldOverrides>>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const categoryMapped = mapping.category !== null;
  const allFieldsMapped = REQUIRED_FIELD_ORDER.every((field) => mapping[field] !== null);

  const rowChecks = useMemo(
    () => PARSED_ROWS.map((row) => checkRow(row, mapping, fieldOverrides[row.id])),
    [mapping, fieldOverrides]
  );
  const flaggedRows = useMemo(() => rowChecks.filter((check) => check.issues.length > 0), [rowChecks]);
  const allRowsClean = flaggedRows.length === 0;

  const importStage: ImportStage = hasSubmitted
    ? "submitted"
    : allFieldsMapped && allRowsClean
    ? "ready"
    : "blocked";

  const previousStageRef = useRef<ImportStage>(importStage);
  const stageJustCrossed = previousStageRef.current !== importStage;
  useEffect(() => {
    previousStageRef.current = importStage;
  }, [importStage]);

  const bandSentence = bandSentenceFor(importStage, categoryMapped, flaggedRows, SOURCE_FILE_ROW_COUNT);

  const handleCycleRequiredField = useCallback(
    (field: Exclude<RequiredField, "category">) => {
      if (hasSubmitted) return;
      setMapping((prev) => ({ ...prev, [field]: cycleRequiredColumn(prev[field] as ColumnKey) }));
    },
    [hasSubmitted]
  );

  const handleCycleCategory = useCallback(() => {
    if (hasSubmitted) return;
    setMapping((prev) => ({ ...prev, category: cycleOptionalColumn(prev.category) }));
  }, [hasSubmitted]);

  const handleApplyFix = useCallback((rowId: string, issue: RowIssue) => {
    setFieldOverrides((prev) => ({
      ...prev,
      [rowId]: { ...prev[rowId], [issue.field]: issue.fixValue },
    }));
  }, []);

  const handleSubmit = useCallback(() => {
    if (importStage !== "ready") return;
    setHasSubmitted(true);
  }, [importStage]);

  const handleStartOver = useCallback(() => {
    setMapping(INITIAL_COLUMN_MAPPING);
    setFieldOverrides({});
    setHasSubmitted(false);
  }, []);

  const validRowCount = rowChecks.length - flaggedRows.length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} style={styles.scrollArea}>
        <Text style={styles.screenTitle} accessibilityRole="header">
          Import Listings
        </Text>
        <Text style={styles.screenSubtitle}>
          Review the parsed file, map its columns, clear any flagged rows, then create every listing at once.
        </Text>

        <View style={styles.fileCard}>
          <Text style={styles.fileCardEyebrow}>Selected file</Text>
          <Text style={styles.fileCardName}>{SOURCE_FILE_NAME}</Text>
          <Text style={styles.fileCardMeta}>
            {SOURCE_FILE_ROW_COUNT} rows detected · {DETECTED_COLUMNS.length} columns
          </Text>
        </View>

        <Text style={styles.sectionHeading}>Map columns to listing fields</Text>
        {REQUIRED_FIELD_ORDER.map((field) => {
          const assignedKey = mapping[field];
          const assignedColumn = DETECTED_COLUMNS.find((column) => column.key === assignedKey) ?? null;
          const isOptionalField = field === "category";
          return (
            <View key={field} style={styles.mappingRow}>
              <View style={styles.mappingLabelGroup}>
                <Text style={styles.mappingFieldLabel}>{REQUIRED_FIELD_LABEL[field]}</Text>
                <Text style={styles.mappingFieldRequired}>Required</Text>
              </View>
              <Pressable
                onPress={isOptionalField ? handleCycleCategory : () => handleCycleRequiredField(field as Exclude<RequiredField, "category">)}
                disabled={hasSubmitted}
                accessibilityRole="button"
                accessibilityLabel={
                  assignedColumn
                    ? `${REQUIRED_FIELD_LABEL[field]} is mapped to ${assignedColumn.label}, sample value ${assignedColumn.sample}`
                    : `${REQUIRED_FIELD_LABEL[field]} is not mapped to any column`
                }
                accessibilityHint="Cycles to the next detected column"
                style={[styles.mappingChip, !assignedColumn && styles.mappingChipUnassigned]}
              >
                <Text style={[styles.mappingChipText, !assignedColumn && styles.mappingChipTextUnassigned]}>
                  {assignedColumn ? `${assignedColumn.label} \u2014 \u201C${assignedColumn.sample}\u201D` : "Not mapped — tap to assign"}
                </Text>
              </Pressable>
            </View>
          );
        })}

        <Text style={styles.sectionHeading}>
          Row-by-row check ({validRowCount}/{rowChecks.length} clean)
        </Text>
        {rowChecks.map((check) => {
          const hasIssues = check.issues.length > 0;
          return (
            <View key={check.row.id} style={[styles.rowCard, hasIssues ? styles.rowCardFlagged : styles.rowCardClean]}>
              <View style={styles.rowHeaderLine}>
                <Text style={[styles.rowStatusGlyph, hasIssues ? styles.rowStatusGlyphFlagged : styles.rowStatusGlyphClean]}>
                  {hasIssues ? "!" : "\u2713"}
                </Text>
                <Text style={styles.rowTitleText} numberOfLines={1}>
                  {check.resolvedTitle || "(untitled row)"}
                </Text>
              </View>
              <Text style={styles.rowDetailLine}>
                {check.priceDisplay} · {check.conditionDisplay} · {check.categoryValue || "no category"}
              </Text>
              {check.issues.map((issue) => (
                <View key={issue.field} style={styles.issueBlock}>
                  <Text style={styles.issueMessage}>{issue.message}</Text>
                  <Pressable
                    onPress={() => handleApplyFix(check.row.id, issue)}
                    disabled={hasSubmitted}
                    accessibilityRole="button"
                    accessibilityLabel={issue.fixLabel}
                    accessibilityHint={`Fills this row's ${issue.field} with the suggested value`}
                    style={styles.fixButton}
                  >
                    <Text style={styles.fixButtonText}>{issue.fixLabel}</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.statusBand} accessibilityLiveRegion="polite">
        <Text
          style={[
            styles.statusBandText,
            importStage === "ready" && styles.statusBandTextReady,
            importStage === "submitted" && styles.statusBandTextDone,
          ]}
          accessibilityRole={stageJustCrossed ? "alert" : undefined}
        >
          {bandSentence}
        </Text>
        {importStage === "submitted" ? (
          <Pressable
            onPress={handleStartOver}
            accessibilityRole="button"
            accessibilityLabel="Start another import"
            style={styles.secondaryActionButton}
          >
            <Text style={styles.secondaryActionButtonText}>Start another import</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={handleSubmit}
            disabled={importStage !== "ready"}
            accessibilityRole="button"
            accessibilityLabel={`Create ${SOURCE_FILE_ROW_COUNT} listings`}
            accessibilityState={{ disabled: importStage !== "ready" }}
            style={[styles.primaryActionButton, importStage !== "ready" && styles.primaryActionButtonDisabled]}
          >
            <Text
              style={[
                styles.primaryActionButtonText,
                importStage !== "ready" && styles.primaryActionButtonTextDisabled,
              ]}
            >
              Create listings
            </Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    padding: tokens.space(4),
    paddingBottom: tokens.space(6),
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  screenSubtitle: {
    marginTop: tokens.space(1),
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.muted,
  },
  fileCard: {
    marginTop: tokens.space(5),
    padding: tokens.space(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  fileCardEyebrow: {
    fontSize: 12,
    fontWeight: "600",
    color: tokens.color.faint,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  fileCardName: {
    marginTop: tokens.space(1),
    fontSize: 16,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  fileCardMeta: {
    marginTop: tokens.space(1),
    fontSize: 13,
    color: tokens.color.muted,
    fontVariant: ["tabular-nums"],
  },
  sectionHeading: {
    marginTop: tokens.space(6),
    marginBottom: tokens.space(2),
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  mappingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: tokens.space(2),
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.border,
  },
  mappingLabelGroup: {
    flexShrink: 0,
  },
  mappingFieldLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  mappingFieldRequired: {
    marginTop: 2,
    fontSize: 11,
    color: tokens.color.faint,
  },
  mappingChip: {
    minHeight: 44,
    flexShrink: 1,
    marginLeft: tokens.space(3),
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(2),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    justifyContent: "center",
    alignItems: "flex-end",
  },
  mappingChipUnassigned: {
    borderColor: tokens.color.warningBorder,
    backgroundColor: tokens.color.warningBg,
  },
  mappingChipText: {
    fontSize: 13,
    color: tokens.color.ink2,
    textAlign: "right",
  },
  mappingChipTextUnassigned: {
    color: tokens.color.warning,
    fontWeight: "600",
  },
  rowCard: {
    marginTop: tokens.space(3),
    padding: tokens.space(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
  },
  rowCardClean: {
    borderColor: tokens.color.successBorder,
  },
  rowCardFlagged: {
    borderColor: tokens.color.dangerBorder,
  },
  rowHeaderLine: {
    flexDirection: "row",
    alignItems: "center",
  },
  rowStatusGlyph: {
    width: tokens.space(5),
    fontSize: 15,
    fontWeight: "700",
  },
  rowStatusGlyphClean: {
    color: tokens.color.success,
  },
  rowStatusGlyphFlagged: {
    color: tokens.color.danger,
  },
  rowTitleText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  rowDetailLine: {
    marginTop: tokens.space(1),
    marginLeft: tokens.space(5),
    fontSize: 13,
    color: tokens.color.muted,
    fontVariant: ["tabular-nums"],
  },
  issueBlock: {
    marginTop: tokens.space(2),
    marginLeft: tokens.space(5),
  },
  issueMessage: {
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.danger,
  },
  fixButton: {
    marginTop: tokens.space(2),
    alignSelf: "flex-start",
    minHeight: 44,
    paddingHorizontal: tokens.space(3),
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accentBg,
    justifyContent: "center",
  },
  fixButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.accent,
  },
  statusBand: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    padding: tokens.space(4),
  },
  statusBandText: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink2,
  },
  statusBandTextReady: {
    color: tokens.color.success,
    fontWeight: "600",
  },
  statusBandTextDone: {
    color: tokens.color.accent,
    fontWeight: "600",
  },
  primaryActionButton: {
    marginTop: tokens.space(3),
    minHeight: 44,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryActionButtonDisabled: {
    backgroundColor: tokens.color.border,
  },
  primaryActionButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  primaryActionButtonTextDisabled: {
    color: tokens.color.faint,
  },
  secondaryActionButton: {
    marginTop: tokens.space(3),
    minHeight: 44,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryActionButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.accent,
  },
});
