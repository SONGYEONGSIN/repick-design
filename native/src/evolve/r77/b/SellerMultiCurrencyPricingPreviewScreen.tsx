// native/src/evolve/r77/b/SellerMultiCurrencyPricingPreviewScreen.tsx
//
// Seller-facing preview: this listing's one real USD price, shown converted
// and rounded into several buyer-facing currencies. The seller is NOT
// changing their price — only how it gets rounded/displayed per currency.
//
// State model:
//   - savedOverrides: the seller's already-committed custom rounding per
//     currency (persists across Save; one currency, JPY, opens pre-saved
//     here so "saved override" and "pending override" are visibly two
//     different states, not the same badge).
//   - pendingOverrides: edits made in this session that have NOT been
//     saved yet. A currency only lives in here while its chosen value
//     differs from that currency's baseline (savedOverrides[code] ??
//     niceDefaultFor(code)) — picking a value back to the baseline removes
//     it again, so `pendingOverrides` size is always the true dirty count,
//     never a separate tracked boolean.
//   - editingCode: at most one row's inline rounding editor open at a time
//     (same single-open-row discipline as MinimumOfferThresholdScreen),
//     so at most one row is actively changing at once.
//
// Band form (per native/GENERATION.md §3): this is neither a read-only
// action bar, a destructive-confirm-in-place, nor a selection-count bar —
// it is a dirty-state bar. It does not exist while every currency matches
// its saved display price; it appears the moment any currency's pending
// value diverges, offers Save/Discard, and disappears again once nothing
// is pending. The bar's live region is the ONLY live region on this
// screen, and it fires only when the pending count actually changes
// value (appearing, disappearing, or going from e.g. 1 pending to 2),
// never on unrelated row re-renders.

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  SafeAreaView,
  StyleSheet,
  TextInput,
  ListRenderItemInfo,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  SELLER_LISTING,
  TARGET_CURRENCY_PROFILES,
  CURRENCY_PROFILE_BY_CODE,
  OPENING_SAVED_OVERRIDES,
  niceDefaultFor,
  charmPriceFor,
  roundToStep,
  convertRaw,
  formatCurrencyAmount,
  formatBaseUsd,
  type TargetCurrencyCode,
  type TargetCurrencyProfile,
} from "./data";

type OverrideMap = Partial<Record<TargetCurrencyCode, number>>;

// How long a transient "Saved." / "Discarded." announcement stays mounted
// (off-screen, zero-size) before it's cleared, once the bar itself is no
// longer visible. While the bar IS visible its sentence never auto-clears.
const BAND_ANNOUNCEMENT_LINGER_MS = 4000;

// Sanity ceiling on a typed custom override, expressed as a multiple of
// that currency's computed default — catches an obviously wrong typo
// without hardcoding a currency-specific dollar figure.
const MAX_OVERRIDE_MULTIPLE_OF_DEFAULT = 5;

function sentenceForPendingCount(count: number): string {
  const noun = count === 1 ? "currency" : "currencies";
  const verb = count === 1 ? "shows" : "show";
  return `${count} ${noun} now ${verb} a display price different from what buyers currently see. Save to publish it, or discard to reset.`;
}

export default function SellerMultiCurrencyPricingPreviewScreen() {
  const [savedOverrides, setSavedOverrides] = useState<OverrideMap>(OPENING_SAVED_OVERRIDES);
  const [pendingOverrides, setPendingOverrides] = useState<OverrideMap>({});
  const [editingCode, setEditingCode] = useState<TargetCurrencyCode | null>(null);
  const [customDraftText, setCustomDraftText] = useState<Partial<Record<TargetCurrencyCode, string>>>({});
  const [customDraftError, setCustomDraftError] = useState<Partial<Record<TargetCurrencyCode, string>>>({});
  const [bandAnnouncement, setBandAnnouncement] = useState("");

  const prevPendingCountRef = useRef(0);

  const baselineFor = useCallback(
    (code: TargetCurrencyCode) => savedOverrides[code] ?? niceDefaultFor(CURRENCY_PROFILE_BY_CODE[code]),
    [savedOverrides]
  );

  const displayValueFor = useCallback(
    (code: TargetCurrencyCode) => pendingOverrides[code] ?? baselineFor(code),
    [pendingOverrides, baselineFor]
  );

  const isRowPending = useCallback(
    (code: TargetCurrencyCode) =>
      pendingOverrides[code] !== undefined && pendingOverrides[code] !== baselineFor(code),
    [pendingOverrides, baselineFor]
  );

  const pendingCount = useMemo(
    () => TARGET_CURRENCY_PROFILES.filter((profile) => isRowPending(profile.code)).length,
    [isRowPending]
  );
  const isDirty = pendingCount > 0;

  // Announce only when the pending count itself changes value — never on a
  // render caused by something unrelated (opening/closing an editor, a
  // keystroke in a field that hasn't been applied yet, etc).
  useEffect(() => {
    const previousCount = prevPendingCountRef.current;
    if (pendingCount !== previousCount) {
      setBandAnnouncement(
        pendingCount > 0
          ? sentenceForPendingCount(pendingCount)
          : "No pending display changes — every currency matches its saved price."
      );
    }
    prevPendingCountRef.current = pendingCount;
  }, [pendingCount]);

  // Once the bar is gone, let its last announcement linger briefly for
  // screen readers and then clear it — while the bar IS showing (isDirty),
  // its sentence is part of the visible bar and must not auto-clear.
  useEffect(() => {
    if (isDirty || !bandAnnouncement) return;
    const timer = setTimeout(() => setBandAnnouncement(""), BAND_ANNOUNCEMENT_LINGER_MS);
    return () => clearTimeout(timer);
  }, [isDirty, bandAnnouncement]);

  const applyOverrideValue = useCallback(
    (code: TargetCurrencyCode, value: number) => {
      setPendingOverrides((prev) => {
        const baseline = baselineFor(code);
        const next = { ...prev };
        if (value === baseline) {
          delete next[code];
        } else {
          next[code] = value;
        }
        return next;
      });
      setCustomDraftError((prev) => ({ ...prev, [code]: undefined }));
    },
    [baselineFor]
  );

  const openEditor = useCallback(
    (code: TargetCurrencyCode) => {
      setEditingCode(code);
      setCustomDraftText((prev) => ({ ...prev, [code]: String(displayValueFor(code)) }));
      setCustomDraftError((prev) => ({ ...prev, [code]: undefined }));
    },
    [displayValueFor]
  );

  const closeEditor = useCallback(() => setEditingCode(null), []);

  const changeCustomDraft = useCallback((code: TargetCurrencyCode, text: string, minorDigits: 0 | 2) => {
    const sanitized = minorDigits === 0 ? text.replace(/[^0-9]/g, "") : text.replace(/[^0-9.]/g, "");
    setCustomDraftText((prev) => ({ ...prev, [code]: sanitized }));
    setCustomDraftError((prev) => ({ ...prev, [code]: undefined }));
  }, []);

  const submitCustomDraft = useCallback(
    (profile: TargetCurrencyProfile) => {
      const text = customDraftText[profile.code] ?? "";
      const value = Number(text);
      const computedDefault = niceDefaultFor(profile);
      let error: string | null = null;
      if (text.trim().length === 0) error = "Enter a display price.";
      else if (!Number.isFinite(value) || value <= 0) error = "Enter a price greater than 0.";
      else if (value > computedDefault * MAX_OVERRIDE_MULTIPLE_OF_DEFAULT) {
        error = `Enter a price no more than ${MAX_OVERRIDE_MULTIPLE_OF_DEFAULT}\u00D7 the computed default (${formatCurrencyAmount(
          computedDefault,
          profile
        )}).`;
      }
      if (error) {
        setCustomDraftError((prev) => ({ ...prev, [profile.code]: error }));
        return;
      }
      applyOverrideValue(profile.code, value);
    },
    [customDraftText, applyOverrideValue]
  );

  const handleSave = useCallback(() => {
    const count = pendingCount;
    setSavedOverrides((prev) => ({ ...prev, ...pendingOverrides }));
    setPendingOverrides({});
    setEditingCode(null);
    prevPendingCountRef.current = 0;
    setBandAnnouncement(
      `Saved. ${count} ${count === 1 ? "currency now shows" : "currencies now show"} your custom display price to buyers.`
    );
  }, [pendingCount, pendingOverrides]);

  const handleDiscard = useCallback(() => {
    const count = pendingCount;
    setPendingOverrides({});
    setEditingCode(null);
    prevPendingCountRef.current = 0;
    setBandAnnouncement(
      `Discarded. ${count} ${count === 1 ? "currency reverted" : "currencies reverted"} to its last saved display price.`
    );
  }, [pendingCount]);

  const renderRow = useCallback(
    ({ item: profile }: ListRenderItemInfo<TargetCurrencyProfile>) => {
      const computedDefault = niceDefaultFor(profile);
      const savedValue = savedOverrides[profile.code];
      const currentValue = displayValueFor(profile.code);
      const pending = isRowPending(profile.code);
      const isEditing = editingCode === profile.code;

      const rawConverted = convertRaw(SELLER_LISTING.basePriceUsd, profile.rateFromUsd);
      const charmValue = charmPriceFor(profile);
      const altA = roundToStep(rawConverted, profile.altRoundSteps[0]);
      const altB = roundToStep(rawConverted, profile.altRoundSteps[1]);

      let statusLabel: string;
      if (pending) statusLabel = "Pending — not yet saved";
      else if (savedValue !== undefined) statusLabel = "Saved custom override";
      else statusLabel = "Computed default";

      return (
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardHeaderText}>
              <Text style={styles.currencyTitle}>
                {profile.label} ({profile.code})
              </Text>
              <Text style={styles.statusText}>{statusLabel}</Text>
            </View>
            <Text style={styles.currentAmount}>
              {formatCurrencyAmount(currentValue, profile)}
            </Text>
          </View>

          {!isEditing ? (
            <View style={styles.cardFooterRow}>
              <Text style={styles.defaultHintText}>
                Computed default: {formatCurrencyAmount(computedDefault, profile)}
              </Text>
              <Pressable
                onPress={() => openEditor(profile.code)}
                style={({ pressed }) => [styles.adjustButton, pressed && styles.adjustButtonPressed]}
                accessibilityRole="button"
                accessibilityLabel={`Adjust displayed rounding for ${profile.label}`}
                accessibilityHint="Opens rounding presets and a custom price field for this currency."
              >
                <Text style={styles.adjustButtonText}>Adjust</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.editor}>
              <Text style={styles.editorLabel}>Rounding presets</Text>
              <View style={styles.presetRow}>
                <Pressable
                  onPress={() => applyOverrideValue(profile.code, charmValue)}
                  style={({ pressed }) => [styles.presetChip, pressed && styles.presetChipPressed]}
                  accessibilityRole="button"
                  accessibilityLabel={`Use charm pricing for ${profile.label}: ${formatCurrencyAmount(charmValue, profile)}`}
                  accessibilityHint="Sets this currency's displayed price to the charm-rounded value immediately."
                >
                  <Text style={styles.presetChipText}>Charm{"\n"}{formatCurrencyAmount(charmValue, profile)}</Text>
                </Pressable>
                <Pressable
                  onPress={() => applyOverrideValue(profile.code, altA)}
                  style={({ pressed }) => [styles.presetChip, pressed && styles.presetChipPressed]}
                  accessibilityRole="button"
                  accessibilityLabel={`Round ${profile.label} to the nearest ${profile.altRoundSteps[0]}: ${formatCurrencyAmount(altA, profile)}`}
                  accessibilityHint="Sets this currency's displayed price to that rounding immediately."
                >
                  <Text style={styles.presetChipText}>{`Nearest ${profile.altRoundSteps[0]}\n${formatCurrencyAmount(altA, profile)}`}</Text>
                </Pressable>
                <Pressable
                  onPress={() => applyOverrideValue(profile.code, altB)}
                  style={({ pressed }) => [styles.presetChip, pressed && styles.presetChipPressed]}
                  accessibilityRole="button"
                  accessibilityLabel={`Round ${profile.label} to the nearest ${profile.altRoundSteps[1]}: ${formatCurrencyAmount(altB, profile)}`}
                  accessibilityHint="Sets this currency's displayed price to that rounding immediately."
                >
                  <Text style={styles.presetChipText}>{`Nearest ${profile.altRoundSteps[1]}\n${formatCurrencyAmount(altB, profile)}`}</Text>
                </Pressable>
              </View>

              <Text style={styles.editorLabel}>Custom display price ({profile.code})</Text>
              <View style={styles.customRow}>
                <TextInput
                  style={styles.customInput}
                  value={customDraftText[profile.code] ?? ""}
                  onChangeText={(text) => changeCustomDraft(profile.code, text, profile.minorDigits)}
                  keyboardType={profile.minorDigits === 0 ? "number-pad" : "decimal-pad"}
                  returnKeyType="done"
                  onSubmitEditing={() => submitCustomDraft(profile)}
                  accessibilityLabel={`Custom display price for ${profile.label} in ${profile.code}`}
                />
                <Pressable
                  onPress={() => submitCustomDraft(profile)}
                  style={({ pressed }) => [styles.applyButton, pressed && styles.applyButtonPressed]}
                  accessibilityRole="button"
                  accessibilityLabel={`Apply custom display price for ${profile.label}`}
                  accessibilityHint="Applies the typed amount as this currency's custom display price."
                >
                  <Text style={styles.applyButtonText}>Apply</Text>
                </Pressable>
              </View>
              {customDraftError[profile.code] ? (
                <Text style={styles.fieldErrorText}>{customDraftError[profile.code]}</Text>
              ) : null}

              {savedValue !== undefined ? (
                <Pressable
                  onPress={() => applyOverrideValue(profile.code, computedDefault)}
                  style={({ pressed }) => [styles.resetLink, pressed && styles.resetLinkPressed]}
                  accessibilityRole="button"
                  accessibilityLabel={`Reset ${profile.label} to the computed default`}
                  accessibilityHint="Clears the saved or pending override and shows the computed default again for this currency."
                >
                  <Text style={styles.resetLinkText}>Reset to computed default</Text>
                </Pressable>
              ) : null}

              <Pressable
                onPress={closeEditor}
                style={({ pressed }) => [styles.doneButton, pressed && styles.doneButtonPressed]}
                accessibilityRole="button"
                accessibilityLabel={`Close rounding editor for ${profile.label}`}
                accessibilityHint="Collapses this currency's editor. Any value already applied stays pending."
              >
                <Text style={styles.doneButtonText}>Done</Text>
              </Pressable>
            </View>
          )}
        </View>
      );
    },
    [
      savedOverrides,
      displayValueFor,
      isRowPending,
      editingCode,
      customDraftText,
      customDraftError,
      openEditor,
      applyOverrideValue,
      changeCustomDraft,
      submitCustomDraft,
      closeEditor,
    ]
  );

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data={TARGET_CURRENCY_PROFILES}
        keyExtractor={(item) => item.code}
        renderItem={renderRow}
        contentContainerStyle={[styles.listContent, isDirty ? styles.listContentWithBar : null]}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <Text style={styles.screenTitle} accessibilityRole="header">
              Multi-Currency Pricing Preview
            </Text>
            <Text style={styles.screenSubtitle}>
              See how {SELLER_LISTING.title} would convert for buyers browsing in another
              currency, and fine-tune the rounding shown in each one. Your listed price in
              USD never changes — this only changes how it's displayed.
            </Text>
            <View style={styles.baseCard}>
              <Text style={styles.baseCardLabel}>Your listed price (unaffected)</Text>
              <Text style={styles.baseCardAmount}>
                {formatBaseUsd(SELLER_LISTING.basePriceUsd)}
              </Text>
            </View>
          </View>
        }
        ListFooterComponent={<View style={styles.footerSpace} />}
      />

      <View style={styles.bandLiveRegion} accessibilityLiveRegion="polite">
        {isDirty ? (
          <View style={styles.saveBar}>
            <Text style={styles.saveBarSentence} accessibilityRole="alert">
              {bandAnnouncement || sentenceForPendingCount(pendingCount)}
            </Text>
            <View style={styles.saveBarActions}>
              <Pressable
                onPress={handleDiscard}
                style={({ pressed }) => [styles.discardButton, pressed && styles.discardButtonPressed]}
                accessibilityRole="button"
                accessibilityLabel="Discard pending currency display changes"
                accessibilityHint="Clears every pending display price and falls back to the last saved value for each currency."
              >
                <Text style={styles.discardButtonText}>Discard</Text>
              </Pressable>
              <Pressable
                onPress={handleSave}
                style={({ pressed }) => [styles.saveButton, pressed && styles.saveButtonPressed]}
                accessibilityRole="button"
                accessibilityLabel={`Save ${pendingCount} pending currency display ${pendingCount === 1 ? "change" : "changes"}`}
                accessibilityHint="Moves every pending display price into this listing's saved multi-currency settings."
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </Pressable>
            </View>
          </View>
        ) : bandAnnouncement ? (
          <Text style={styles.offscreenAnnouncement} accessibilityRole="alert">
            {bandAnnouncement}
          </Text>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const S = tokens.space;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  listContent: {
    paddingHorizontal: S(4),
    paddingBottom: S(6),
  },
  listContentWithBar: {
    paddingBottom: S(34),
  },
  headerBlock: {
    paddingTop: S(4),
    paddingBottom: S(3),
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
    lineHeight: 30,
  },
  screenSubtitle: {
    marginTop: S(2),
    fontSize: 15,
    lineHeight: 23,
    color: tokens.color.muted,
  },
  baseCard: {
    marginTop: S(4),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    paddingVertical: S(3),
    paddingHorizontal: S(4),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  baseCardLabel: {
    fontSize: 13,
    color: tokens.color.muted,
    flexShrink: 1,
    paddingRight: S(2),
  },
  baseCardAmount: {
    fontSize: 18,
    fontWeight: "700",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  card: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: S(4),
    marginBottom: S(3),
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  cardHeaderText: {
    flexShrink: 1,
    paddingRight: S(2),
  },
  currencyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: tokens.color.ink,
    lineHeight: 22,
  },
  statusText: {
    marginTop: 2,
    fontSize: 13,
    color: tokens.color.faint,
  },
  currentAmount: {
    fontSize: 18,
    fontWeight: "700",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  cardFooterRow: {
    marginTop: S(3),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  defaultHintText: {
    fontSize: 13,
    color: tokens.color.faint,
    flexShrink: 1,
    paddingRight: S(2),
  },
  adjustButton: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: S(4),
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accentBg,
    alignItems: "center",
    justifyContent: "center",
  },
  adjustButtonPressed: {
    backgroundColor: tokens.color.border,
  },
  adjustButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.accent,
  },
  editor: {
    marginTop: S(3),
  },
  editorLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.muted,
    marginBottom: S(2),
  },
  presetRow: {
    flexDirection: "row",
    gap: S(2),
    marginBottom: S(3),
  },
  presetChip: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: S(2),
    paddingHorizontal: S(1),
  },
  presetChipPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  presetChipText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
    color: tokens.color.ink2,
    textAlign: "center",
  },
  customRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  customInput: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.sm,
    paddingHorizontal: S(3),
    fontSize: 16,
    color: tokens.color.ink,
    marginRight: S(2),
  },
  applyButton: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: S(4),
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  applyButtonPressed: {
    backgroundColor: tokens.color.ink2,
  },
  applyButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  fieldErrorText: {
    marginTop: S(2),
    fontSize: 13,
    lineHeight: 20,
    color: tokens.color.danger,
    backgroundColor: tokens.color.dangerBg,
    borderColor: tokens.color.dangerBorder,
    borderWidth: 1,
    borderRadius: tokens.radius.sm,
    paddingVertical: S(2),
    paddingHorizontal: S(3),
  },
  resetLink: {
    marginTop: S(3),
    minHeight: 44,
    minWidth: 44,
    alignSelf: "flex-start",
    justifyContent: "center",
  },
  resetLinkPressed: {
    opacity: 0.6,
  },
  resetLinkText: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.accent,
    textDecorationLine: "underline",
  },
  doneButton: {
    marginTop: S(2),
    minHeight: 44,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
  },
  doneButtonPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  doneButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.muted,
  },
  footerSpace: {
    height: S(6),
  },
  bandLiveRegion: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  offscreenAnnouncement: {
    position: "absolute",
    width: 1,
    height: 1,
    overflow: "hidden",
    opacity: 0,
  },
  saveBar: {
    backgroundColor: tokens.color.ink,
    borderTopLeftRadius: tokens.radius.md,
    borderTopRightRadius: tokens.radius.md,
    paddingHorizontal: S(4),
    paddingTop: S(3),
    paddingBottom: S(5),
  },
  saveBarSentence: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.onInk,
  },
  saveBarActions: {
    marginTop: S(3),
    flexDirection: "row",
    gap: S(3),
  },
  discardButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.onInkMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  discardButtonPressed: {
    backgroundColor: tokens.color.ink2,
  },
  discardButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.onInk,
  },
  saveButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  saveButtonPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
});
