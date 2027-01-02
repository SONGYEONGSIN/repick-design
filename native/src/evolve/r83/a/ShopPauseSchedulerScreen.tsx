// native/src/evolve/r83/a/ShopPauseSchedulerScreen.tsx
//
// Shop Pause Scheduler — a seller settings form, not a list. The seller
// decides WHEN a shop-wide pause starts (three chips: immediately / starting
// tomorrow / a custom day picked on a calendar grid) and WHEN it resumes
// (tapped on the same grid), with an always-visible preview of exactly how
// buyers will see the listings while paused.
//
// Band mechanic (two distinct, mutually exclusive outcomes — never both on
// screen at once):
//   - If the effective start date is TODAY, pausing is immediately
//     destructive (live listings instantly stop being purchasable), so the
//     primary button does not pause on first tap. It flips the action area
//     into a Cancel / Confirm row inside a single `accessibilityLiveRegion
//     ="polite"` container, whose confirmation sentence carries
//     `accessibilityRole="alert"`.
//   - If the effective start date is in the future, nothing pauses yet, so
//     there is no destructive step and no fixed band — tapping the primary
//     button commits the schedule directly and an inline (non-fixed)
//     confirmation live region announces it in place.
import React, { useCallback, useMemo, useState } from "react";
import { View, Text, Pressable, SafeAreaView, ScrollView, StyleSheet } from "react-native";
import { tokens } from "../../../tokens";
import {
  CALENDAR_DAYS,
  INITIAL_SHOP_LISTINGS,
  TODAY_INDEX,
  TOMORROW_INDEX,
  type CalendarDay,
  type ShopListing,
} from "./data";

type StartMode = "immediate" | "tomorrow" | "custom";
type Phase = "form" | "confirming" | "scheduled" | "paused";
type CellState = "start" | "resume" | "inRange" | "disabled" | "normal";

const START_MODE_OPTIONS: ReadonlyArray<{ mode: StartMode; label: string }> = [
  { mode: "immediate", label: "Pause immediately" },
  { mode: "tomorrow", label: "Starting tomorrow" },
  { mode: "custom", label: "Custom dates" },
];

function chunkIntoRows<T>(items: readonly T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size));
  }
  return rows;
}

export function ShopPauseSchedulerScreen() {
  const [startMode, setStartMode] = useState<StartMode>("immediate");
  const [startIndex, setStartIndex] = useState<number | null>(TODAY_INDEX);
  const [resumeIndex, setResumeIndex] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>("form");
  const [listings, setListings] = useState<ShopListing[]>([...INITIAL_SHOP_LISTINGS]);

  const calendarRows = useMemo(() => chunkIntoRows(CALENDAR_DAYS, 7), []);

  const canSubmit = startIndex !== null && resumeIndex !== null;
  const isImmediateEffective = startIndex === TODAY_INDEX;
  const startLabel = startIndex !== null ? CALENDAR_DAYS[startIndex].full : null;
  const resumeLabel = resumeIndex !== null ? CALENDAR_DAYS[resumeIndex].full : null;

  const handleSelectStartMode = useCallback((mode: StartMode) => {
    setStartMode(mode);
    setResumeIndex(null);
    if (mode === "immediate") setStartIndex(TODAY_INDEX);
    else if (mode === "tomorrow") setStartIndex(TOMORROW_INDEX);
    else setStartIndex(null);
  }, []);

  const handleGridPress = useCallback(
    (index: number) => {
      if (startMode === "custom") {
        if (startIndex === null) {
          setStartIndex(index);
          setResumeIndex(null);
          return;
        }
        if (index === startIndex) {
          setStartIndex(null);
          setResumeIndex(null);
          return;
        }
        if (index < startIndex) {
          setStartIndex(index);
          setResumeIndex(null);
          return;
        }
        setResumeIndex(index);
        return;
      }
      if (startIndex === null || index <= startIndex) return;
      setResumeIndex(index);
    },
    [startMode, startIndex]
  );

  const handlePrimaryPress = useCallback(() => {
    if (!canSubmit) return;
    setPhase(isImmediateEffective ? "confirming" : "scheduled");
  }, [canSubmit, isImmediateEffective]);

  const handleCancelPause = useCallback(() => {
    setPhase("form");
  }, []);

  const handleConfirmPause = useCallback(() => {
    setListings((current) => current.map((item) => ({ ...item, status: "paused" })));
    setPhase("paused");
  }, []);

  const handleCancelScheduled = useCallback(() => {
    setStartMode("immediate");
    setStartIndex(TODAY_INDEX);
    setResumeIndex(null);
    setPhase("form");
  }, []);

  const handleResumeNow = useCallback(() => {
    setListings((current) => current.map((item) => ({ ...item, status: "active" })));
    setStartMode("immediate");
    setStartIndex(TODAY_INDEX);
    setResumeIndex(null);
    setPhase("form");
  }, []);

  function getCellState(index: number): CellState {
    if (startIndex === index) return "start";
    if (resumeIndex === index) return "resume";
    if (startIndex !== null && resumeIndex !== null && index > startIndex && index < resumeIndex) {
      return "inRange";
    }
    if (startMode !== "custom" && startIndex !== null && index <= startIndex) return "disabled";
    return "normal";
  }

  function getCellAccessibilityLabel(day: CalendarDay, state: CellState): string {
    switch (state) {
      case "start":
        return `${day.full}, pause start date, selected`;
      case "resume":
        return `${day.full}, resume date, selected`;
      case "inRange":
        return `${day.full}, shop will be paused this day`;
      case "disabled":
        return `${day.full}, unavailable, on or before the pause start date`;
      default:
        return day.full;
    }
  }

  function cellContainerStyle(state: CellState) {
    switch (state) {
      case "start":
        return styles.gridCellStart;
      case "resume":
        return styles.gridCellResume;
      case "inRange":
        return styles.gridCellInRange;
      case "disabled":
        return styles.gridCellDisabled;
      default:
        return styles.gridCellNormal;
    }
  }

  function cellTextStyle(state: CellState) {
    switch (state) {
      case "start":
        return styles.gridCellTextStart;
      case "resume":
        return styles.gridCellTextResume;
      case "disabled":
        return styles.gridCellTextDisabled;
      default:
        return styles.gridCellTextNormal;
    }
  }

  const disabledHintText =
    startMode === "custom" && startIndex === null
      ? "Tap a day on the calendar to set when the pause starts."
      : resumeIndex === null
      ? "Tap a day on the calendar to set when listings come back on sale."
      : null;

  const primaryLabel = isImmediateEffective ? "Pause shop now" : "Schedule pause";

  const confirmSentence = `Pausing now will immediately hide all ${listings.length} active listings from buyers — this can't be undone once confirmed. Listings stay paused until ${
    resumeLabel ?? "the date you pick"
  }.`;

  const scheduledSentence = `Pause scheduled for ${startLabel ?? ""}. Listings resume ${resumeLabel ?? ""}.`;

  const pausedSentence = `Shop paused now. All ${listings.length} listings are hidden from checkout until ${
    resumeLabel ?? "your resume date"
  }.`;

  const previewNoteText =
    phase === "paused"
      ? `Paused now — buyers can't check out until ${resumeLabel}.`
      : phase === "scheduled"
      ? `Pausing starts ${startLabel}. Back on sale ${resumeLabel}.`
      : canSubmit
      ? `Preview: these will show as paused from ${startLabel} to ${resumeLabel} once you confirm below.`
      : "Pick your pause dates below to preview exactly what buyers will see.";

  const showForm = phase === "form" || phase === "confirming";

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Text accessibilityRole="header" style={styles.title}>
          Pause Your Shop
        </Text>
        <Text style={styles.subtitle}>
          Stop buyers from checking out on any of your active listings, then pick exactly when
          they come back on sale.
        </Text>

        <View style={styles.previewCard}>
          <Text style={styles.previewHeading}>Buyer preview</Text>
          <Text style={styles.previewNote}>{previewNoteText}</Text>
          <View style={styles.previewList}>
            {listings.map((listing) => (
              <View key={listing.id} style={styles.previewRow}>
                <View style={styles.previewRowText}>
                  <Text style={styles.previewTitle}>{listing.title}</Text>
                  <Text style={styles.previewPrice}>{listing.priceLabel}</Text>
                </View>
                <View style={styles.statusPill}>
                  <View style={[styles.statusDot, listing.status === "paused" && styles.statusDotPaused]} />
                  <Text
                    style={[
                      styles.statusPillText,
                      listing.status === "paused" && styles.statusPillTextPaused,
                    ]}
                  >
                    {listing.status === "paused" ? "Paused" : "For sale"}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {showForm && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>When should the pause start?</Text>
              <View accessibilityRole="radiogroup" style={styles.chipRow}>
                {START_MODE_OPTIONS.map((option) => {
                  const selected = startMode === option.mode;
                  return (
                    <Pressable
                      key={option.mode}
                      onPress={() => handleSelectStartMode(option.mode)}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selected }}
                      accessibilityLabel={option.label}
                      style={({ pressed }) => [
                        styles.chip,
                        selected && styles.chipSelected,
                        pressed && styles.chipPressed,
                      ]}
                    >
                      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.sectionLabel}>Pick exact dates</Text>
              <Text style={styles.gridHint}>
                {startMode === "custom"
                  ? "Tap a day to set the start, then tap a later day to set when you resume."
                  : "Tap a day to set when your shop resumes."}
              </Text>
              <View style={styles.grid}>
                {calendarRows.map((row, rowIndex) => (
                  <View key={rowIndex} style={styles.gridRow}>
                    {row.map((day) => {
                      const state = getCellState(day.offset);
                      return (
                        <Pressable
                          key={day.offset}
                          onPress={() => handleGridPress(day.offset)}
                          disabled={state === "disabled"}
                          accessibilityRole="button"
                          accessibilityState={{
                            disabled: state === "disabled",
                            selected: state === "start" || state === "resume",
                          }}
                          accessibilityLabel={getCellAccessibilityLabel(day, state)}
                          style={({ pressed }) => [
                            styles.gridCell,
                            cellContainerStyle(state),
                            pressed && state !== "disabled" && styles.gridCellPressed,
                          ]}
                        >
                          <Text style={[styles.gridCellWeekday, cellTextStyle(state)]}>{day.weekday}</Text>
                          <Text style={[styles.gridCellDay, cellTextStyle(state)]}>
                            {day.dateLabel.split(" ")[1]}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ))}
              </View>
            </View>

            <View style={[styles.section, styles.sectionLast]}>
              <Pressable
                onPress={handlePrimaryPress}
                disabled={!canSubmit}
                accessibilityRole="button"
                accessibilityLabel={primaryLabel}
                accessibilityState={{ disabled: !canSubmit }}
                style={({ pressed }) => [
                  styles.primaryButton,
                  !canSubmit && styles.primaryButtonDisabled,
                  pressed && canSubmit && styles.primaryButtonPressed,
                ]}
              >
                <Text style={[styles.primaryButtonText, !canSubmit && styles.primaryButtonTextDisabled]}>
                  {primaryLabel}
                </Text>
              </Pressable>
              {disabledHintText && !canSubmit && (
                <Text style={styles.primaryHint}>{disabledHintText}</Text>
              )}

              {phase === "confirming" && (
                <View accessibilityLiveRegion="polite" style={styles.confirmPanel}>
                  <Text accessibilityRole="alert" style={styles.confirmPanelText}>
                    {confirmSentence}
                  </Text>
                  <View style={styles.confirmButtonRow}>
                    <Pressable
                      onPress={handleCancelPause}
                      accessibilityRole="button"
                      accessibilityLabel="Cancel"
                      accessibilityHint="Closes this confirmation without pausing anything"
                      style={({ pressed }) => [
                        styles.confirmCancelButton,
                        pressed && styles.confirmButtonPressed,
                      ]}
                    >
                      <Text style={styles.confirmCancelButtonText}>Cancel</Text>
                    </Pressable>
                    <Pressable
                      onPress={handleConfirmPause}
                      accessibilityRole="button"
                      accessibilityLabel="Confirm pause now"
                      accessibilityHint="Immediately hides all active listings from buyers"
                      style={({ pressed }) => [
                        styles.confirmDangerButton,
                        pressed && styles.confirmButtonPressed,
                      ]}
                    >
                      <Text style={styles.confirmDangerButtonText}>Confirm</Text>
                    </Pressable>
                  </View>
                </View>
              )}
            </View>
          </>
        )}

        {phase === "scheduled" && (
          <View accessibilityLiveRegion="polite" style={[styles.resultPanel, styles.resultPanelScheduled]}>
            <Text accessibilityRole="alert" style={styles.resultPanelHeading}>
              {scheduledSentence}
            </Text>
            <Text style={styles.resultPanelDetail}>
              Listings stay active and purchasable until {startLabel}.
            </Text>
            <Pressable
              onPress={handleCancelScheduled}
              accessibilityRole="button"
              accessibilityLabel="Cancel scheduled pause"
              accessibilityHint="Clears the scheduled pause and returns to the date picker"
              style={({ pressed }) => [styles.resultSecondaryButton, pressed && styles.confirmButtonPressed]}
            >
              <Text style={styles.resultSecondaryButtonText}>Cancel scheduled pause</Text>
            </Pressable>
          </View>
        )}

        {phase === "paused" && (
          <View accessibilityLiveRegion="polite" style={[styles.resultPanel, styles.resultPanelPaused]}>
            <Text accessibilityRole="alert" style={styles.resultPanelHeading}>
              {pausedSentence}
            </Text>
            <Pressable
              onPress={handleResumeNow}
              accessibilityRole="button"
              accessibilityLabel="Resume shop now"
              accessibilityHint="Makes all listings purchasable again immediately"
              style={({ pressed }) => [styles.resultSecondaryButton, pressed && styles.confirmButtonPressed]}
            >
              <Text style={styles.resultSecondaryButtonText}>Resume shop now</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default ShopPauseSchedulerScreen;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: tokens.space(4),
    gap: tokens.space(1),
    paddingBottom: tokens.space(10),
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  subtitle: {
    fontSize: 13,
    color: tokens.color.muted,
    marginTop: tokens.space(1),
    marginBottom: tokens.space(3),
    lineHeight: 18,
  },
  previewCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    gap: tokens.space(2),
  },
  previewHeading: {
    fontSize: 12,
    fontWeight: "700",
    color: tokens.color.faint,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  previewNote: {
    fontSize: 13,
    color: tokens.color.muted,
    lineHeight: 18,
  },
  previewList: {
    gap: tokens.space(2),
    marginTop: tokens.space(1),
  },
  previewRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.space(2),
    paddingVertical: tokens.space(2),
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
  },
  previewRowText: {
    flex: 1,
    gap: tokens.space(0.5),
  },
  previewTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  previewPrice: {
    fontSize: 13,
    color: tokens.color.muted,
    fontVariant: ["tabular-nums"],
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(1),
    paddingHorizontal: tokens.space(2),
    paddingVertical: tokens.space(1),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  statusDot: {
    width: tokens.space(2),
    height: tokens.space(2),
    borderRadius: tokens.space(1),
    backgroundColor: tokens.color.ink2,
  },
  statusDotPaused: {
    backgroundColor: tokens.color.faint,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: "600",
    color: tokens.color.ink2,
  },
  statusPillTextPaused: {
    color: tokens.color.faint,
  },
  section: {
    paddingTop: tokens.space(5),
    gap: tokens.space(2),
  },
  sectionLast: {
    paddingBottom: tokens.space(2),
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: tokens.color.faint,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginTop: tokens.space(2),
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: tokens.space(2),
  },
  chip: {
    minHeight: 44,
    paddingHorizontal: tokens.space(3),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
  },
  chipSelected: {
    backgroundColor: tokens.color.ink,
    borderColor: tokens.color.ink,
  },
  chipPressed: {
    borderColor: tokens.color.ink2,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink2,
  },
  chipTextSelected: {
    color: tokens.color.onInk,
  },
  gridHint: {
    fontSize: 12,
    color: tokens.color.faint,
    marginTop: -tokens.space(1),
  },
  grid: {
    gap: tokens.space(1),
    marginTop: tokens.space(1),
  },
  gridRow: {
    flexDirection: "row",
    gap: tokens.space(1),
  },
  gridCell: {
    flex: 1,
    minWidth: 44,
    minHeight: 44,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  gridCellPressed: {
    borderColor: tokens.color.ink2,
  },
  gridCellNormal: {
    backgroundColor: tokens.color.bg,
    borderColor: tokens.color.border,
  },
  gridCellDisabled: {
    backgroundColor: tokens.color.bg,
    borderColor: tokens.color.border,
  },
  gridCellInRange: {
    backgroundColor: tokens.color.accentBg,
    borderColor: tokens.color.accentBg,
  },
  gridCellStart: {
    backgroundColor: tokens.color.ink,
    borderColor: tokens.color.ink,
  },
  gridCellResume: {
    backgroundColor: tokens.color.accent,
    borderColor: tokens.color.accent,
  },
  gridCellWeekday: {
    fontSize: 10,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  gridCellDay: {
    fontSize: 14,
    fontWeight: "700",
    marginTop: tokens.space(0.5),
  },
  gridCellTextNormal: {
    color: tokens.color.ink,
  },
  gridCellTextDisabled: {
    color: tokens.color.faint,
  },
  gridCellTextStart: {
    color: tokens.color.onInk,
  },
  gridCellTextResume: {
    color: tokens.color.onAccent,
  },
  primaryButton: {
    minHeight: 48,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonDisabled: {
    backgroundColor: tokens.color.border,
  },
  primaryButtonPressed: {
    backgroundColor: tokens.color.ink,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  primaryButtonTextDisabled: {
    color: tokens.color.faint,
  },
  primaryHint: {
    fontSize: 12,
    color: tokens.color.faint,
    textAlign: "center",
    marginTop: tokens.space(1),
  },
  confirmPanel: {
    marginTop: tokens.space(4),
    padding: tokens.space(4),
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.dangerBg,
    borderWidth: 1,
    borderColor: tokens.color.dangerBorder,
    gap: tokens.space(3),
  },
  confirmPanelText: {
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.danger,
    fontWeight: "600",
  },
  confirmButtonRow: {
    flexDirection: "row",
    gap: tokens.space(2),
  },
  confirmCancelButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.dangerBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmCancelButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.danger,
  },
  confirmDangerButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.danger,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmDangerButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  confirmButtonPressed: {
    opacity: 0.85,
  },
  resultPanel: {
    marginTop: tokens.space(5),
    padding: tokens.space(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    gap: tokens.space(3),
  },
  resultPanelScheduled: {
    backgroundColor: tokens.color.bg,
    borderColor: tokens.color.accent,
  },
  resultPanelPaused: {
    backgroundColor: tokens.color.warningBg,
    borderColor: tokens.color.warningBorder,
  },
  resultPanelHeading: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink,
    lineHeight: 19,
  },
  resultPanelDetail: {
    fontSize: 12,
    color: tokens.color.muted,
  },
  resultSecondaryButton: {
    minHeight: 44,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  resultSecondaryButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.ink,
  },
});
