// native/src/evolve/r64/c/AutoRelistRulesScreen.tsx
//
// Automatic Relisting Rules.
//
// A seller-side settings/rules-builder screen: a persistent list of standing
// rules ("relist at 10% off after 14 days unsold") that fire automatically on
// unsold items, each with its own on/off toggle, plus an inline "Add rule"
// builder (pick a trigger, pick a discount, preview the resulting sentence,
// then save) that expands in place. This is a settings/list-management
// screen with an inline builder — not a multi-step wizard that terminates
// into a separate tracking view, and not a one-time manual action.

import React, { useState } from "react";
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
  STARTER_RULES,
  TRIGGER_OPTIONS,
  DISCOUNT_OPTIONS,
  formatRuleText,
  RelistRule,
} from "./data";

export default function AutoRelistRulesScreen() {
  const [rules, setRules] = useState<RelistRule[]>(STARTER_RULES);
  const [nextRuleNumber, setNextRuleNumber] = useState(STARTER_RULES.length + 1);

  const [builderOpen, setBuilderOpen] = useState(false);
  const [draftTriggerDays, setDraftTriggerDays] = useState<number | null>(null);
  const [draftDiscountPercent, setDraftDiscountPercent] = useState<number | null>(
    null
  );
  const [lastAddedMessage, setLastAddedMessage] = useState<string | null>(null);

  const draftComplete = draftTriggerDays !== null && draftDiscountPercent !== null;

  function toggleRule(id: string) {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  }

  function openBuilder() {
    setBuilderOpen(true);
    setDraftTriggerDays(null);
    setDraftDiscountPercent(null);
  }

  function cancelBuilder() {
    setBuilderOpen(false);
    setDraftTriggerDays(null);
    setDraftDiscountPercent(null);
  }

  function saveRule() {
    if (!draftComplete || draftTriggerDays === null || draftDiscountPercent === null) {
      return;
    }
    const newRule: RelistRule = {
      id: `rule-${nextRuleNumber}`,
      triggerDays: draftTriggerDays,
      discountPercent: draftDiscountPercent,
      enabled: true,
    };
    setRules((prev) => [...prev, newRule]);
    setNextRuleNumber((n) => n + 1);
    setLastAddedMessage(
      `Rule added: ${formatRuleText(draftTriggerDays, draftDiscountPercent)}`
    );
    setBuilderOpen(false);
    setDraftTriggerDays(null);
    setDraftDiscountPercent(null);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.screen}>
        <View style={styles.header}>
          <Text style={styles.headerTitle} accessibilityRole="header">
            Automatic Relisting Rules
          </Text>
          <Text style={styles.headerSubtitle}>
            Unsold items relist automatically when a rule's conditions are
            met.
          </Text>
        </View>

        {lastAddedMessage !== null && (
          <View accessibilityLiveRegion="polite" style={styles.liveBanner}>
            <Text accessibilityRole="alert" style={styles.liveBannerText}>
              {lastAddedMessage}
            </Text>
          </View>
        )}

        <FlatList
          data={rules}
          keyExtractor={(r) => r.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <RuleRow rule={item} onToggle={() => toggleRule(item.id)} />
          )}
          ListFooterComponent={
            <View style={styles.footerArea}>
              <Pressable
                onPress={openBuilder}
                accessibilityRole="button"
                accessibilityLabel="Add rule"
                accessibilityState={{ disabled: builderOpen }}
                disabled={builderOpen}
                style={[styles.addButton, builderOpen && styles.addButtonDisabled]}
              >
                <Text
                  style={[
                    styles.addButtonText,
                    builderOpen && styles.addButtonTextDisabled,
                  ]}
                >
                  + Add Rule
                </Text>
              </Pressable>

              {builderOpen && (
                <RuleBuilder
                  draftTriggerDays={draftTriggerDays}
                  draftDiscountPercent={draftDiscountPercent}
                  onSelectTrigger={setDraftTriggerDays}
                  onSelectDiscount={setDraftDiscountPercent}
                  onCancel={cancelBuilder}
                  onSave={saveRule}
                  canSave={draftComplete}
                />
              )}
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
}

// ---------- Rule row ----------

function RuleRow({
  rule,
  onToggle,
}: {
  rule: RelistRule;
  onToggle: () => void;
}) {
  return (
    <View style={styles.ruleRow}>
      <View style={styles.ruleRowBody}>
        <Text style={styles.ruleRowText}>
          {formatRuleText(rule.triggerDays, rule.discountPercent)}
        </Text>
        <Text style={styles.ruleRowCaption}>
          {rule.enabled ? "Active" : "Paused"}
        </Text>
      </View>
      <Pressable
        onPress={onToggle}
        accessibilityRole="switch"
        accessibilityState={{ checked: rule.enabled }}
        accessibilityLabel={`${formatRuleText(
          rule.triggerDays,
          rule.discountPercent
        )} — ${rule.enabled ? "on" : "off"}`}
        style={styles.toggleHitArea}
      >
        <View style={[styles.toggleTrack, rule.enabled && styles.toggleTrackOn]}>
          <View style={[styles.toggleThumb, rule.enabled && styles.toggleThumbOn]} />
        </View>
      </Pressable>
    </View>
  );
}

// ---------- Inline rule builder ----------

function RuleBuilder({
  draftTriggerDays,
  draftDiscountPercent,
  onSelectTrigger,
  onSelectDiscount,
  onCancel,
  onSave,
  canSave,
}: {
  draftTriggerDays: number | null;
  draftDiscountPercent: number | null;
  onSelectTrigger: (days: number) => void;
  onSelectDiscount: (percent: number) => void;
  onCancel: () => void;
  onSave: () => void;
  canSave: boolean;
}) {
  const previewText =
    draftTriggerDays !== null && draftDiscountPercent !== null
      ? formatRuleText(draftTriggerDays, draftDiscountPercent)
      : "Select a trigger and a discount to preview the rule.";

  return (
    <View style={styles.builderCard}>
      <Text style={styles.builderTitle} accessibilityRole="header">
        New Rule
      </Text>

      <Text style={styles.builderLabel}>If unsold for</Text>
      <FlatList
        data={TRIGGER_OPTIONS}
        horizontal
        keyExtractor={(o) => `trigger-${o.days}`}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
        renderItem={({ item }) => (
          <Chip
            label={item.label}
            selected={item.days === draftTriggerDays}
            onPress={() => onSelectTrigger(item.days)}
          />
        )}
      />

      <Text style={styles.builderLabel}>Relist at</Text>
      <FlatList
        data={DISCOUNT_OPTIONS}
        horizontal
        keyExtractor={(o) => `discount-${o.percent}`}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
        renderItem={({ item }) => (
          <Chip
            label={item.label}
            selected={item.percent === draftDiscountPercent}
            onPress={() => onSelectDiscount(item.percent)}
          />
        )}
      />

      <View style={styles.previewBox}>
        <Text style={styles.previewLabel}>Preview</Text>
        <Text style={styles.previewText}>{previewText}</Text>
      </View>

      <View style={styles.builderActions}>
        <Pressable
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel="Cancel new rule"
          style={styles.cancelButton}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </Pressable>
        <Pressable
          onPress={onSave}
          disabled={!canSave}
          accessibilityRole="button"
          accessibilityLabel="Save rule"
          accessibilityState={{ disabled: !canSave }}
          style={[styles.saveButton, !canSave && styles.saveButtonDisabled]}
        >
          <Text
            style={[styles.saveButtonText, !canSave && styles.saveButtonTextDisabled]}
          >
            Save Rule
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

// ---------- Styles ----------

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  screen: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  header: {
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(4),
    paddingBottom: tokens.space(3),
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  headerSubtitle: {
    marginTop: tokens.space(1),
    fontSize: 14,
    color: tokens.color.muted,
  },

  liveBanner: {
    paddingHorizontal: tokens.space(5),
    paddingBottom: tokens.space(2),
  },
  liveBannerText: {
    fontSize: 13,
    color: tokens.color.accent,
    fontWeight: "600",
  },

  listContent: {
    paddingHorizontal: tokens.space(5),
    paddingBottom: tokens.space(8),
  },

  ruleRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: tokens.space(3),
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.border,
  },
  ruleRowBody: {
    flex: 1,
    marginRight: tokens.space(3),
  },
  ruleRowText: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  ruleRowCaption: {
    marginTop: tokens.space(1),
    fontSize: 12,
    color: tokens.color.faint,
  },

  toggleHitArea: {
    minWidth: tokens.space(11),
    minHeight: tokens.space(11),
    alignItems: "center",
    justifyContent: "center",
  },
  toggleTrack: {
    width: tokens.space(11),
    height: tokens.space(6),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    justifyContent: "center",
    alignItems: "flex-start",
    paddingHorizontal: 2,
  },
  toggleTrackOn: {
    backgroundColor: tokens.color.accent,
    borderColor: tokens.color.accent,
    alignItems: "flex-end",
  },
  toggleThumb: {
    width: tokens.space(5),
    height: tokens.space(5),
    borderRadius: tokens.space(2.5),
    backgroundColor: tokens.color.faint,
  },
  toggleThumbOn: {
    backgroundColor: tokens.color.onAccent,
  },

  footerArea: {
    marginTop: tokens.space(4),
  },
  addButton: {
    minHeight: tokens.space(11),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.accent,
    paddingVertical: tokens.space(3),
  },
  addButtonDisabled: {
    borderColor: tokens.color.border,
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.accent,
  },
  addButtonTextDisabled: {
    color: tokens.color.faint,
  },

  builderCard: {
    marginTop: tokens.space(4),
    padding: tokens.space(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.bg,
  },
  builderTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(2),
  },
  builderLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.muted,
    marginTop: tokens.space(3),
    marginBottom: tokens.space(2),
  },
  chipRow: {
    paddingRight: tokens.space(2),
  },
  chip: {
    minHeight: tokens.space(11),
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: tokens.space(4),
    marginRight: tokens.space(2),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  chipSelected: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  chipTextSelected: {
    color: tokens.color.onAccent,
  },

  previewBox: {
    marginTop: tokens.space(3),
    padding: tokens.space(3),
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.bg,
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  previewLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.faint,
    textTransform: "uppercase",
  },
  previewText: {
    marginTop: tokens.space(1),
    fontSize: 14,
    color: tokens.color.ink,
  },

  builderActions: {
    flexDirection: "row",
    marginTop: tokens.space(4),
  },
  cancelButton: {
    flex: 1,
    minHeight: tokens.space(11),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    marginRight: tokens.space(2),
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  saveButton: {
    flex: 1,
    minHeight: tokens.space(11),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accent,
  },
  saveButtonDisabled: {
    backgroundColor: tokens.color.border,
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
