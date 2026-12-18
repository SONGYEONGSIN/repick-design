// native/src/evolve/r74/c/MergeSavedSearchesScreen.tsx — auto-native-r74 candidate c.
//
// Merge Saved Search Alerts: the buyer has several standing saved searches
// and two of them plainly overlap ("Vintage leather jackets" and "Leather
// jackets, any brand" both key on "leather jacket" and one's price ceiling
// sits inside the other's). This screen's whole job is picking two or more
// of a fixed list of searches and merging them into one broader one — it
// is not a general saved-search manager (no pause/resume/delete here) and
// it has nothing to do with price-drop thresholds.
//
// Band form (GENERATION.md §3, form 3 — selection-count-derived contextual
// bar), built from scratch for this domain:
//   selectedCount === 0  -> the bar is absent from the tree, full stop.
//   selectedCount === 1  -> the bar mounts with a status line saying one
//                           more pick is needed; no Merge control exists
//                           yet (not disabled — not rendered at all).
//   selectedCount >= 2   -> the status line reports readiness, an overlap
//                           readout appears (computed from the actual
//                           selected rows' shared keywords), and the Merge
//                           control is real.
// One `accessibilityLiveRegion="polite"` wraps the bar; only the single
// status Text inside it carries `accessibilityRole="alert"`, since that is
// the one node whose content changes as selection changes.
//
// A successful merge does not produce a bottom "undo" surface — that would
// compete with this bar for the same screen real estate. Instead it clears
// the selection (which unmounts the bar on its own, selectedCount === 0)
// and raises a plain top confirmation banner, a separate piece of screen
// state from the bar.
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
  SAVED_SEARCH_ALERTS,
  SUGGESTED_PAIR_IDS,
  buildMergedAlert,
  formatPrice,
  plural,
  sharedKeywordsAcross,
  widestCeiling,
  type SavedSearchAlert,
} from "./data";

// Computed, not copied from any other screen's flat constant: the pill in
// the suggestion banner has a ~24pt visual height (4+4 vertical padding
// around a 16pt line) and a visual width well over 44pt already, so only
// the vertical gap to 44 needs filling: (44 - 24) / 2 = 10 per side.
const SUGGESTION_PILL_HIT_SLOP = { top: 10, bottom: 10, left: 0, right: 0 };

function overlapReadout(items: SavedSearchAlert[]): string {
  const shared = sharedKeywordsAcross(items);
  if (shared.length === 0) {
    return "No shared keyword across this set — merging will combine their filters into one broader search.";
  }
  const quoted = shared.map((keyword) => `"${keyword}"`).join(" and ");
  return `They share ${quoted}, with a combined price ceiling of ${formatPrice(widestCeiling(items))}.`;
}

function selectionStatusText(selectedCount: number): string {
  if (selectedCount === 1) {
    return "1 selected — choose at least one more to merge.";
  }
  return `${plural(selectedCount, "search")} selected and ready to merge.`;
}

function SearchRow({
  item,
  selected,
  onToggle,
}: {
  item: SavedSearchAlert;
  selected: boolean;
  onToggle: (id: string) => void;
}) {
  const label = `${item.name}, ${item.criteriaSummary}, ${plural(item.resultsCount, "match")}, ${
    selected ? "selected" : "not selected"
  }`;

  return (
    <Pressable
      onPress={() => onToggle(item.id)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.row,
        selected && styles.rowSelected,
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.checkbox, selected && styles.checkboxOn]}>
        {selected ? <Text style={styles.checkboxMark}>✓</Text> : null}
      </View>
      <View style={styles.rowBody}>
        <Text style={styles.rowName} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={styles.rowCriteria} numberOfLines={1}>
          {item.criteriaSummary}
        </Text>
      </View>
      <Text style={styles.rowCount}>{plural(item.resultsCount, "match")}</Text>
    </Pressable>
  );
}

export function MergeSavedSearchesScreen() {
  const [searches, setSearches] = useState<SavedSearchAlert[]>(SAVED_SEARCH_ALERTS);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmationText, setConfirmationText] = useState<string | null>(null);

  const selectedCount = selectedIds.length;
  const selectedItems = useMemo(
    () => searches.filter((item) => selectedIds.includes(item.id)),
    [searches, selectedIds],
  );

  const [suggestedIdA, suggestedIdB] = SUGGESTED_PAIR_IDS;
  const suggestedA = searches.find((item) => item.id === suggestedIdA);
  const suggestedB = searches.find((item) => item.id === suggestedIdB);
  const suggestionStillAvailable = Boolean(suggestedA && suggestedB);

  const toggleSelect = (id: string) => {
    setConfirmationText(null);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const selectSuggestedPair = () => {
    if (!suggestionStillAvailable) return;
    setConfirmationText(null);
    setSelectedIds([suggestedIdA, suggestedIdB]);
  };

  const clearSelection = () => {
    setSelectedIds([]);
  };

  const mergeSelected = () => {
    if (selectedCount < 2) return;
    const merged = buildMergedAlert(selectedItems);
    setSearches((prev) => [merged, ...prev.filter((item) => !selectedIds.includes(item.id))]);
    setConfirmationText(
      `Merged ${plural(selectedCount, "saved search")} into "${merged.name}".`,
    );
    setSelectedIds([]);
  };

  const header = (
    <View style={styles.header}>
      <Text style={styles.heading} accessibilityRole="header">
        Merge Saved Search Alerts
      </Text>
      <Text style={styles.subheading}>
        Pick two or more of your saved searches below to combine them into a single alert that
        keeps every match from each one.
      </Text>

      {confirmationText ? (
        <View style={styles.confirmationBanner}>
          <Text accessibilityRole="alert" style={styles.confirmationText}>
            {confirmationText}
          </Text>
        </View>
      ) : null}

      {suggestionStillAvailable && suggestedA && suggestedB ? (
        <View style={styles.suggestionBanner}>
          <Text style={styles.suggestionText}>
            <Text style={styles.suggestionStrong}>{suggestedA.name}</Text> and{" "}
            <Text style={styles.suggestionStrong}>{suggestedB.name}</Text> both match "leather
            jacket", and {formatPrice(suggestedA.maxPrice)} sits inside{" "}
            {formatPrice(suggestedB.maxPrice)} — merging them keeps every result from both.
          </Text>
          <Pressable
            onPress={selectSuggestedPair}
            hitSlop={SUGGESTION_PILL_HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel="Select both overlapping searches"
            accessibilityHint="Selects these two saved searches so you can merge them"
            style={({ pressed }) => [styles.suggestionPill, pressed && styles.pressed]}
          >
            <Text style={styles.suggestionPillText}>Select both</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={searches}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SearchRow
            item={item}
            selected={selectedIds.includes(item.id)}
            onToggle={toggleSelect}
          />
        )}
        ListHeaderComponent={header}
        contentContainerStyle={[
          styles.listContent,
          selectedCount > 0 && styles.listContentWithBar,
        ]}
        showsVerticalScrollIndicator={false}
      />

      {selectedCount > 0 ? (
        <View accessibilityLiveRegion="polite" style={styles.bar}>
          <View style={styles.barTopRow}>
            <Pressable
              onPress={clearSelection}
              accessibilityRole="button"
              accessibilityLabel="Clear selection"
              style={({ pressed }) => [styles.barClear, pressed && styles.pressed]}
            >
              <Text style={styles.barClearText}>Clear</Text>
            </Pressable>
            <Text accessibilityRole="alert" style={styles.barStatus}>
              {selectionStatusText(selectedCount)}
            </Text>
          </View>

          {selectedCount >= 2 ? (
            <>
              <Text style={styles.barOverlap}>{overlapReadout(selectedItems)}</Text>
              <Pressable
                onPress={mergeSelected}
                accessibilityRole="button"
                accessibilityLabel={`Merge ${plural(selectedCount, "saved search")}`}
                accessibilityHint="Combines the selected saved searches into one"
                style={({ pressed }) => [styles.mergeButton, pressed && styles.pressed]}
              >
                <Text style={styles.mergeButtonText}>
                  {`Merge ${plural(selectedCount, "Search")}`}
                </Text>
              </Pressable>
            </>
          ) : null}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

export default MergeSavedSearchesScreen;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  listContent: {
    paddingHorizontal: tokens.space(5),
    paddingBottom: tokens.space(8),
  },
  listContentWithBar: {
    paddingBottom: tokens.space(36),
  },

  header: {
    paddingTop: tokens.space(6),
    paddingBottom: tokens.space(2),
  },
  heading: {
    fontSize: 26,
    fontWeight: "800",
    color: tokens.color.ink,
    letterSpacing: -0.5,
  },
  subheading: {
    marginTop: tokens.space(2),
    fontSize: 13,
    color: tokens.color.muted,
    lineHeight: 18,
  },

  confirmationBanner: {
    marginTop: tokens.space(4),
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(3),
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.successBg,
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
  },
  confirmationText: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.success,
  },

  suggestionBanner: {
    marginTop: tokens.space(4),
    padding: tokens.space(4),
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accentBg,
    gap: tokens.space(3),
  },
  suggestionText: {
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.ink2,
  },
  suggestionStrong: {
    fontWeight: "700",
    color: tokens.color.ink,
  },
  suggestionPill: {
    alignSelf: "flex-start",
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(1),
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
  },
  suggestionPillText: {
    fontSize: 12,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(3),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(3),
    marginTop: tokens.space(3),
    minHeight: 44,
  },
  rowSelected: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accentBg,
  },
  pressed: { opacity: 0.8 },

  checkbox: {
    width: 22,
    height: 22,
    borderRadius: tokens.radius.sm,
    borderWidth: 1.5,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxOn: {
    backgroundColor: tokens.color.accent,
    borderColor: tokens.color.accent,
  },
  checkboxMark: {
    color: tokens.color.onAccent,
    fontSize: 13,
    fontWeight: "700",
  },

  rowBody: { flex: 1, gap: 3 },
  rowName: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
    lineHeight: 20,
  },
  rowCriteria: {
    fontSize: 12,
    color: tokens.color.muted,
  },
  rowCount: {
    fontSize: 12,
    fontWeight: "600",
    color: tokens.color.faint,
    fontVariant: ["tabular-nums"],
  },

  // Selection-count-derived bar — mounted only while selectedCount > 0.
  bar: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(5),
    gap: tokens.space(2),
  },
  barTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  barClear: {
    minHeight: 44,
    justifyContent: "center",
  },
  barClearText: {
    fontSize: 14,
    fontWeight: "500",
    color: tokens.color.muted,
  },
  barStatus: {
    flexShrink: 1,
    textAlign: "right",
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  barOverlap: {
    fontSize: 12,
    color: tokens.color.faint,
    lineHeight: 17,
  },
  mergeButton: {
    minHeight: 44,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  mergeButtonText: {
    color: tokens.color.onAccent,
    fontSize: 14,
    fontWeight: "700",
  },
});
