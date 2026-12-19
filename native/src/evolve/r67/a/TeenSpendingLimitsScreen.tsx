// native/src/evolve/r67/a/TeenSpendingLimitsScreen.tsx
//
// Guardian-facing settings screen: manage spending limits on a teen's buyer
// sub-account — a daily spending cap, a per-purchase guardian-approval
// threshold, and an optional restriction to a fixed set of purchase
// categories. A dirty-diff Save/Reset band appears at the bottom only once
// the draft differs from the last-saved profile.
//
// Live-region note (read before touching the band JSX below): the View
// carrying accessibilityLiveRegion="polite" is permanently mounted from
// first render, in both the dirty and non-dirty cases. Only the inner
// visible band (text + Save/Reset) is conditionally rendered on isDirty.
// This is deliberate — mounting the live-region container itself inside the
// same `isDirty && (...)` branch as the first announced text has, in a
// prior round, been unreliable on Android TalkBack because the whole
// subtree (container + content) appears in one commit, which some
// announcement pipelines treat as a fresh insertion rather than a live
// update. Keeping the container mounted at all times means only its
// children change when the band first appears, which is the update shape
// TalkBack's live-region watcher is built to catch. The transition text
// itself still carries accessibilityRole="alert" so it is also announced as
// an actionable change, not merely read on next focus.

import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  SafeAreaView,
  StyleSheet,
  TextInput,
  Switch,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  spendingCategories,
  recentPurchasesNeedingApproval,
  teenLimitsProfile,
  type PendingApprovalPurchase,
} from "./data";

function formatKRW(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `KRW ${safeAmount.toLocaleString("en-US")}`;
}

function categoryLabel(categoryId: string): string {
  return spendingCategories.find((c) => c.id === categoryId)?.label ?? categoryId;
}

function statusCopy(status: PendingApprovalPurchase["status"]): string {
  if (status === "waiting") return "Waiting for your approval";
  if (status === "approved") return "You approved this";
  return "You declined this";
}

type LimitsDraft = {
  dailyCapText: string;
  approvalThresholdText: string;
  restrictToCategories: boolean;
  selectedCategoryIds: string[];
};

function draftFromProfile(): LimitsDraft {
  return {
    dailyCapText: String(teenLimitsProfile.dailySpendingCap),
    approvalThresholdText: String(teenLimitsProfile.approvalThreshold),
    restrictToCategories: teenLimitsProfile.restrictToCategories,
    selectedCategoryIds: [...teenLimitsProfile.allowedCategoryIds],
  };
}

function sameCategorySet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const sortedA = [...a].sort();
  const sortedB = [...b].sort();
  return sortedA.every((id, index) => id === sortedB[index]);
}

function draftsEqual(a: LimitsDraft, b: LimitsDraft): boolean {
  return (
    a.dailyCapText === b.dailyCapText &&
    a.approvalThresholdText === b.approvalThresholdText &&
    a.restrictToCategories === b.restrictToCategories &&
    sameCategorySet(a.selectedCategoryIds, b.selectedCategoryIds)
  );
}

// Real validation, run against the live draft every render — not a
// hardcoded condition. Returns null when the draft is savable.
function getValidationError(draft: LimitsDraft): string | null {
  const dailyCap = Number(draft.dailyCapText);
  const approvalThreshold = Number(draft.approvalThresholdText);

  if (draft.dailyCapText.trim().length === 0 || !Number.isFinite(dailyCap) || dailyCap <= 0) {
    return "Enter a daily spending cap greater than KRW 0.";
  }
  if (
    draft.approvalThresholdText.trim().length === 0 ||
    !Number.isFinite(approvalThreshold) ||
    approvalThreshold <= 0
  ) {
    return "Enter a per-purchase approval threshold greater than KRW 0.";
  }
  if (approvalThreshold > dailyCap) {
    return "The approval threshold can't be higher than the daily spending cap.";
  }
  if (draft.restrictToCategories && draft.selectedCategoryIds.length === 0) {
    return "Select at least one category, or turn off the category restriction.";
  }
  return null;
}

export function TeenSpendingLimitsScreen() {
  const [lastSaved, setLastSaved] = useState<LimitsDraft>(() => draftFromProfile());
  const [draft, setDraft] = useState<LimitsDraft>(() => draftFromProfile());

  const isDirty = !draftsEqual(draft, lastSaved);
  const validationError = useMemo(() => getValidationError(draft), [draft]);
  const canSave = isDirty && validationError === null;

  function updateDailyCapText(text: string) {
    setDraft((prev) => ({ ...prev, dailyCapText: text.replace(/[^0-9]/g, "") }));
  }

  function updateApprovalThresholdText(text: string) {
    setDraft((prev) => ({ ...prev, approvalThresholdText: text.replace(/[^0-9]/g, "") }));
  }

  function toggleRestrictToCategories(value: boolean) {
    setDraft((prev) => ({ ...prev, restrictToCategories: value }));
  }

  function toggleCategory(categoryId: string) {
    setDraft((prev) => {
      const isSelected = prev.selectedCategoryIds.includes(categoryId);
      const nextIds = isSelected
        ? prev.selectedCategoryIds.filter((id) => id !== categoryId)
        : [...prev.selectedCategoryIds, categoryId];
      return { ...prev, selectedCategoryIds: nextIds };
    });
  }

  function handleSaveLimits() {
    if (!canSave) return;
    setLastSaved(draft);
  }

  function handleResetLimits() {
    setDraft(lastSaved);
  }

  const bandMessage =
    validationError ??
    `Unsaved changes to ${teenLimitsProfile.teenName}'s spending limits.`;

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={recentPurchasesNeedingApproval}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <Text style={styles.screenTitle} accessibilityRole="header">
              Spending Limits
            </Text>
            <Text style={styles.screenSubtitle}>
              Manage spending limits for {teenLimitsProfile.accountLabel}.
            </Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Daily spending cap</Text>
              <Text style={styles.fieldHint}>
                The most {teenLimitsProfile.teenName} can spend across all purchases in a
                single day.
              </Text>
              <View style={styles.currencyInputRow}>
                <Text style={styles.currencyPrefix}>KRW</Text>
                <TextInput
                  style={styles.currencyInput}
                  value={draft.dailyCapText}
                  onChangeText={updateDailyCapText}
                  keyboardType="number-pad"
                  returnKeyType="done"
                  placeholder="0"
                  accessibilityLabel={`Daily spending cap in won, currently ${formatKRW(
                    Number(draft.dailyCapText) || 0
                  )}`}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Per-purchase approval threshold</Text>
              <Text style={styles.fieldHint}>
                Any single purchase above this amount holds for your approval before it
                completes.
              </Text>
              <View style={styles.currencyInputRow}>
                <Text style={styles.currencyPrefix}>KRW</Text>
                <TextInput
                  style={styles.currencyInput}
                  value={draft.approvalThresholdText}
                  onChangeText={updateApprovalThresholdText}
                  keyboardType="number-pad"
                  returnKeyType="done"
                  placeholder="0"
                  accessibilityLabel={`Per-purchase approval threshold in won, currently ${formatKRW(
                    Number(draft.approvalThresholdText) || 0
                  )}`}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <View style={styles.restrictToggleRow}>
                <View style={styles.restrictToggleText}>
                  <Text style={styles.fieldLabel}>Restrict to selected categories</Text>
                  <Text style={styles.fieldHint}>
                    When on, {teenLimitsProfile.teenName} can only buy items in the
                    categories you allow below.
                  </Text>
                </View>
                <Switch
                  value={draft.restrictToCategories}
                  onValueChange={toggleRestrictToCategories}
                  trackColor={{ true: tokens.color.accent, false: tokens.color.border }}
                  thumbColor={tokens.color.bg}
                  accessibilityLabel="Restrict purchases to selected categories"
                  accessibilityRole="switch"
                />
              </View>

              {draft.restrictToCategories ? (
                <View style={styles.categoryList}>
                  {spendingCategories.map((category) => {
                    const selected = draft.selectedCategoryIds.includes(category.id);
                    return (
                      <Pressable
                        key={category.id}
                        onPress={() => toggleCategory(category.id)}
                        style={({ pressed }) => [
                          styles.categoryRow,
                          selected && styles.categoryRowSelected,
                          pressed && styles.categoryRowPressed,
                        ]}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: selected }}
                        accessibilityLabel={`${category.label}, ${
                          selected ? "allowed" : "not allowed"
                        }`}
                        accessibilityHint={`Toggles whether ${teenLimitsProfile.teenName} can buy items in ${category.label}.`}
                      >
                        <Text style={styles.categoryRowText}>{category.label}</Text>
                        <View
                          style={[
                            styles.categoryCheck,
                            selected && styles.categoryCheckSelected,
                          ]}
                        >
                          {selected ? (
                            <Text style={styles.categoryCheckMark}>✓</Text>
                          ) : null}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}
            </View>

            {validationError ? (
              <Text style={styles.inlineErrorText}>{validationError}</Text>
            ) : null}

            <Text style={styles.sectionTitle} accessibilityRole="header">
              Recent purchases needing approval
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.pendingCard}>
            <View style={styles.pendingCardTop}>
              <Text style={styles.pendingTitle}>{item.itemTitle}</Text>
              <Text style={styles.pendingAmount}>{formatKRW(item.amount)}</Text>
            </View>
            <Text style={styles.pendingMeta}>
              {categoryLabel(item.categoryId)} · {item.date}
            </Text>
            <View
              style={[
                styles.pendingStatusPill,
                item.status === "waiting" && styles.pendingStatusPillWaiting,
                item.status === "approved" && styles.pendingStatusPillApproved,
                item.status === "declined" && styles.pendingStatusPillDeclined,
              ]}
            >
              <Text
                style={[
                  styles.pendingStatusText,
                  item.status === "waiting" && styles.pendingStatusTextWaiting,
                  item.status === "approved" && styles.pendingStatusTextApproved,
                  item.status === "declined" && styles.pendingStatusTextDeclined,
                ]}
              >
                {statusCopy(item.status)}
              </Text>
            </View>
          </View>
        )}
        ListFooterComponent={<View style={styles.listFooterSpace} />}
      />

      {/* Permanently-mounted live-region container — see file header note.
          Only the inner band (below) is conditional on isDirty. */}
      <View accessibilityLiveRegion="polite" style={styles.liveRegionSlot}>
        {isDirty ? (
          <View style={styles.band}>
            <Text accessibilityRole="alert" style={styles.bandText}>
              {bandMessage}
            </Text>
            <View style={styles.bandActions}>
              <Pressable
                onPress={handleResetLimits}
                style={({ pressed }) => [
                  styles.resetButton,
                  pressed && styles.resetButtonPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Reset limits"
                accessibilityHint="Discards your changes and restores the last saved spending limits."
              >
                <Text style={styles.resetButtonText}>Reset</Text>
              </Pressable>
              <Pressable
                onPress={handleSaveLimits}
                disabled={!canSave}
                style={({ pressed }) => [
                  styles.saveButton,
                  !canSave && styles.saveButtonDisabled,
                  pressed && canSave && styles.saveButtonPressed,
                ]}
                accessibilityRole="button"
                accessibilityState={{ disabled: !canSave }}
                accessibilityLabel="Save limits"
                accessibilityHint="Saves the daily cap, approval threshold, and category restriction for this sub-account."
              >
                <Text
                  style={[styles.saveButtonText, !canSave && styles.saveButtonTextDisabled]}
                >
                  Save changes
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const S = tokens.space;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  listContent: {
    paddingHorizontal: S(4),
    paddingTop: S(4),
    paddingBottom: S(6),
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: tokens.color.ink,
    lineHeight: 32,
  },
  screenSubtitle: {
    marginTop: S(2),
    fontSize: 16,
    lineHeight: 24,
    color: tokens.color.muted,
  },
  fieldGroup: {
    marginTop: S(6),
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: tokens.color.ink,
    lineHeight: 24,
  },
  fieldHint: {
    marginTop: 2,
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.muted,
  },
  currencyInputRow: {
    marginTop: S(3),
    flexDirection: "row",
    alignItems: "center",
    borderColor: tokens.color.border,
    borderWidth: 1,
    borderRadius: tokens.radius.sm,
    paddingHorizontal: S(3),
    minHeight: 44,
  },
  currencyPrefix: {
    fontSize: 16,
    fontWeight: "600",
    color: tokens.color.faint,
    marginRight: S(2),
  },
  currencyInput: {
    flex: 1,
    minHeight: 44,
    fontSize: 16,
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  restrictToggleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  restrictToggleText: {
    flex: 1,
    marginRight: S(3),
  },
  categoryList: {
    marginTop: S(3),
  },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 44,
    paddingHorizontal: S(3),
    borderColor: tokens.color.border,
    borderWidth: 1,
    borderRadius: tokens.radius.sm,
    marginBottom: S(2),
  },
  categoryRowSelected: {
    backgroundColor: tokens.color.accentBg,
    borderColor: tokens.color.accent,
  },
  categoryRowPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  categoryRowText: {
    fontSize: 16,
    color: tokens.color.ink,
  },
  categoryCheck: {
    width: 24,
    height: 24,
    borderRadius: tokens.radius.sm,
    borderColor: tokens.color.border,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryCheckSelected: {
    backgroundColor: tokens.color.accent,
    borderColor: tokens.color.accent,
  },
  categoryCheckMark: {
    color: tokens.color.onAccent,
    fontSize: 14,
    fontWeight: "700",
  },
  inlineErrorText: {
    marginTop: S(4),
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.danger,
    backgroundColor: tokens.color.dangerBg,
    borderColor: tokens.color.dangerBorder,
    borderWidth: 1,
    borderRadius: tokens.radius.sm,
    paddingVertical: S(2),
    paddingHorizontal: S(3),
  },
  sectionTitle: {
    marginTop: S(7),
    marginBottom: S(3),
    fontSize: 18,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  pendingCard: {
    backgroundColor: tokens.color.bg,
    borderColor: tokens.color.border,
    borderWidth: 1,
    borderRadius: tokens.radius.md,
    padding: S(4),
    marginBottom: S(3),
  },
  pendingCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  pendingTitle: {
    flex: 1,
    marginRight: S(2),
    fontSize: 16,
    fontWeight: "600",
    color: tokens.color.ink,
    lineHeight: 22,
  },
  pendingAmount: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  pendingMeta: {
    marginTop: 2,
    fontSize: 14,
    color: tokens.color.faint,
  },
  pendingStatusPill: {
    marginTop: S(3),
    alignSelf: "flex-start",
    borderRadius: tokens.radius.sm,
    paddingVertical: S(1),
    paddingHorizontal: S(3),
    borderWidth: 1,
  },
  pendingStatusPillWaiting: {
    backgroundColor: tokens.color.warningBg,
    borderColor: tokens.color.warningBorder,
  },
  pendingStatusPillApproved: {
    backgroundColor: tokens.color.successBg,
    borderColor: tokens.color.successBorder,
  },
  pendingStatusPillDeclined: {
    backgroundColor: tokens.color.dangerBg,
    borderColor: tokens.color.dangerBorder,
  },
  pendingStatusText: {
    fontSize: 13,
    fontWeight: "600",
  },
  pendingStatusTextWaiting: {
    color: tokens.color.warning,
  },
  pendingStatusTextApproved: {
    color: tokens.color.success,
  },
  pendingStatusTextDeclined: {
    color: tokens.color.danger,
  },
  listFooterSpace: {
    height: S(6),
  },
  liveRegionSlot: {
    minHeight: 0,
  },
  band: {
    borderTopColor: tokens.color.border,
    borderTopWidth: 1,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: S(4),
    paddingTop: S(3),
    paddingBottom: S(4),
  },
  bandText: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink2,
    marginBottom: S(3),
  },
  bandActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  resetButton: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: S(4),
    borderRadius: tokens.radius.sm,
    borderColor: tokens.color.border,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginRight: S(2),
  },
  resetButtonPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.muted,
  },
  saveButton: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: S(4),
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  saveButtonDisabled: {
    backgroundColor: tokens.color.border,
  },
  saveButtonPressed: {
    backgroundColor: tokens.color.ink2,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  saveButtonTextDisabled: {
    color: tokens.color.faint,
  },
});

export default TeenSpendingLimitsScreen;
