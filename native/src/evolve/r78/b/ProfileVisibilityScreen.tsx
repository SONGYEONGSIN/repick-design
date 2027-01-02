// native/src/evolve/r78/b/ProfileVisibilityScreen.tsx — auto-native-r78 candidate b.
//
// "Profile Visibility & Discovery" — controls what other repick users can see about this
// account (profile fields, live chat-activity status, storefront search discoverability),
// as opposed to this archive's prior dirty-diff screens that control what gets *sent to*
// the account holder (r41/c Notification Preferences, r56/b Price Drop Alert Settings) or
// that reorder/cap something else entirely (r58/a Search Preset Priority, r67/a Teen
// Spending Limits). See data.ts for the full dedup rationale.
//
// Band-mount discipline for this file specifically: the band's live-region shell
// (`bandShell`, carrying accessibilityLiveRegion="polite") is mounted on every render,
// dirty or not — it is never conditionally added/removed from the tree. What changes with
// `isDivergent` is purely styling: `bandShellClosed` collapses it to height 0 with
// overflow hidden, `bandShellOpen` lets it lay out at its content height. The interactive
// Reset/Save row is additionally pulled out of the accessibility tree while closed via
// `accessibilityElementsHidden` + `importantForAccessibility`, so a collapsed, invisible
// band can never pick up stray screen-reader focus — but the alert Text itself stays
// reachable at all times, which is what lets the live region announce the flip.
//
// The alert Text is remounted — via a `key` that only advances inside a `useEffect` that
// fires solely on an actual isDivergent flip — exactly at the instant clean→dirty or
// dirty→clean happens. Ordinary re-renders that leave isDivergent unchanged (e.g. the
// FlatList re-rendering while the user scrolls) never touch that key, so they never
// trigger a fresh "alert" mount or a duplicate announcement.

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Switch,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  ACTIVITY_STATUS_FIELDS,
  ALL_VISIBILITY_TOGGLE_KEYS,
  DISCOVERY_TOGGLE_FIELD,
  PROFILE_DETAIL_FIELDS,
  SAVED_VISIBILITY_SETTINGS,
  STOREFRONT_SEARCH_OPTIONS,
  type StorefrontSearchVisibility,
  type VisibilitySettingsDraft,
  type VisibilityToggleFieldDef,
  type VisibilityToggleKey,
} from "./data";

const CONTROL_HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 };

/* ───────── pure diff helpers — fresh to this screen, not reused from any prior one ───────── */

function toggleKeysThatDiffer(
  draftToggles: Record<VisibilityToggleKey, boolean>,
  savedToggles: Record<VisibilityToggleKey, boolean>
): VisibilityToggleKey[] {
  return ALL_VISIBILITY_TOGGLE_KEYS.filter((key) => draftToggles[key] !== savedToggles[key]);
}

function describeVisibilityDivergence(
  draft: VisibilitySettingsDraft,
  saved: VisibilitySettingsDraft
): { changedFieldCount: number; isDivergent: boolean } {
  const differingToggles = toggleKeysThatDiffer(draft.toggles, saved.toggles);
  const searchLevelChanged = draft.storefrontSearchVisibility !== saved.storefrontSearchVisibility;
  const changedFieldCount = differingToggles.length + (searchLevelChanged ? 1 : 0);
  return { changedFieldCount, isDivergent: changedFieldCount > 0 };
}

/* ───────── row descriptors — one FlatList drives the whole scroll area ───────── */

type VisibilityRow =
  | { kind: "sectionLabel"; id: string; title: string }
  | { kind: "toggleField"; id: string; field: VisibilityToggleFieldDef; checked: boolean }
  | {
      kind: "searchOption";
      id: string;
      level: StorefrontSearchVisibility;
      label: string;
      hint: string;
      selected: boolean;
    }
  | { kind: "footerNote"; id: string };

function buildVisibilityRows(draft: VisibilitySettingsDraft): VisibilityRow[] {
  const toggleRow = (field: VisibilityToggleFieldDef): VisibilityRow => ({
    kind: "toggleField",
    id: `toggle-${field.key}`,
    field,
    checked: draft.toggles[field.key],
  });

  return [
    { kind: "sectionLabel", id: "label-profile", title: "Who can see your profile details" },
    ...PROFILE_DETAIL_FIELDS.map(toggleRow),
    { kind: "sectionLabel", id: "label-activity", title: "Live activity status" },
    ...ACTIVITY_STATUS_FIELDS.map(toggleRow),
    { kind: "sectionLabel", id: "label-discovery", title: "Search & discovery" },
    toggleRow(DISCOVERY_TOGGLE_FIELD),
    { kind: "sectionLabel", id: "label-storefront-search", title: "Who can find your storefront in search" },
    ...STOREFRONT_SEARCH_OPTIONS.map((option) => ({
      kind: "searchOption" as const,
      id: `search-${option.level}`,
      level: option.level,
      label: option.label,
      hint: option.hint,
      selected: draft.storefrontSearchVisibility === option.level,
    })),
    { kind: "footerNote", id: "footer-note" },
  ];
}

/* ───────── leaf row components ───────── */

function SectionLabel({ title }: { title: string }) {
  return (
    <View style={styles.sectionLabelWrap}>
      <Text accessibilityRole="header" style={styles.sectionLabelText}>
        {title}
      </Text>
    </View>
  );
}

function ToggleFieldRow({
  field,
  checked,
  onToggle,
}: {
  field: VisibilityToggleFieldDef;
  checked: boolean;
  onToggle: (next: boolean) => void;
}) {
  return (
    <View style={styles.toggleRow}>
      <View style={styles.toggleTextCol}>
        <Text style={styles.toggleLabel}>{field.label}</Text>
        <Text style={styles.toggleHint}>{field.hint}</Text>
      </View>
      <Switch
        value={checked}
        onValueChange={onToggle}
        accessibilityRole="switch"
        accessibilityLabel={field.label}
        accessibilityState={{ checked }}
        trackColor={{ false: tokens.color.border, true: tokens.color.accent }}
        thumbColor={tokens.color.bg}
        ios_backgroundColor={tokens.color.border}
      />
    </View>
  );
}

function StorefrontSearchOptionRow({
  label,
  hint,
  selected,
  onSelect,
}: {
  label: string;
  hint: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <Pressable
      onPress={onSelect}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      hitSlop={CONTROL_HIT_SLOP}
      style={({ pressed }) => [
        styles.searchOptionRow,
        selected && styles.searchOptionRowSelected,
        pressed && styles.rowPressed,
      ]}
    >
      <View style={[styles.radioDot, selected && styles.radioDotSelected]} />
      <View style={styles.searchOptionTextCol}>
        <Text style={styles.searchOptionLabel}>{label}</Text>
        <Text style={styles.searchOptionHint}>{hint}</Text>
      </View>
    </Pressable>
  );
}

function FooterNote() {
  return (
    <View style={styles.footerNoteWrap}>
      <Text style={styles.footerNoteText}>
        repick staff and law-enforcement requests can still see standard account records
        regardless of these settings.
      </Text>
    </View>
  );
}

function ScreenIntro() {
  return (
    <View style={styles.introWrap}>
      <Text accessibilityRole="header" style={styles.introTitle}>
        Profile Visibility & Discovery
      </Text>
      <Text style={styles.introSubtitle}>
        Choose what other repick users can see about you, and whether your storefront turns
        up in search.
      </Text>
    </View>
  );
}

/* ───────── screen ───────── */

export default function ProfileVisibilityScreen() {
  const [draftSettings, setDraftSettings] = useState<VisibilitySettingsDraft>(
    SAVED_VISIBILITY_SETTINGS
  );
  const [savedSettings, setSavedSettings] = useState<VisibilitySettingsDraft>(
    SAVED_VISIBILITY_SETTINGS
  );

  const { changedFieldCount, isDivergent } = useMemo(
    () => describeVisibilityDivergence(draftSettings, savedSettings),
    [draftSettings, savedSettings]
  );

  // Flip-tracking for the band's alert Text: `divergenceFlipTick` only advances inside the
  // effect below, and that effect only fires when `isDivergent` actually changed value from
  // the previous render. Re-renders that recompute the same isDivergent (list scrolling,
  // unrelated state elsewhere) never advance the tick, so the Text's `key` stays put and no
  // extra "alert" mount — and no extra announcement — ever fires for them.
  const previousIsDivergentRef = useRef(isDivergent);
  const [divergenceFlipTick, setDivergenceFlipTick] = useState(0);
  useEffect(() => {
    if (previousIsDivergentRef.current !== isDivergent) {
      previousIsDivergentRef.current = isDivergent;
      setDivergenceFlipTick((tick) => tick + 1);
    }
  }, [isDivergent]);

  const setToggleField = useCallback((key: VisibilityToggleKey, next: boolean) => {
    setDraftSettings((prev) => ({ ...prev, toggles: { ...prev.toggles, [key]: next } }));
  }, []);

  const setStorefrontSearchVisibility = useCallback((level: StorefrontSearchVisibility) => {
    setDraftSettings((prev) => ({ ...prev, storefrontSearchVisibility: level }));
  }, []);

  const commitDraftSettings = useCallback(() => {
    setSavedSettings(draftSettings);
  }, [draftSettings]);

  const revertDraftSettings = useCallback(() => {
    setDraftSettings(savedSettings);
  }, [savedSettings]);

  const rows = useMemo(() => buildVisibilityRows(draftSettings), [draftSettings]);

  const renderRow = useCallback(
    ({ item }: { item: VisibilityRow }) => {
      switch (item.kind) {
        case "sectionLabel":
          return <SectionLabel title={item.title} />;
        case "toggleField":
          return (
            <ToggleFieldRow
              field={item.field}
              checked={item.checked}
              onToggle={(next) => setToggleField(item.field.key, next)}
            />
          );
        case "searchOption":
          return (
            <StorefrontSearchOptionRow
              label={item.label}
              hint={item.hint}
              selected={item.selected}
              onSelect={() => setStorefrontSearchVisibility(item.level)}
            />
          );
        case "footerNote":
          return <FooterNote />;
        default:
          return null;
      }
    },
    [setToggleField, setStorefrontSearchVisibility]
  );

  const bandAlertMessage = isDivergent
    ? `${changedFieldCount} ${changedFieldCount === 1 ? "setting" : "settings"} not yet saved`
    : "Visibility settings saved";

  return (
    <SafeAreaView style={styles.root}>
      <FlatList
        data={rows}
        keyExtractor={(row) => row.id}
        renderItem={renderRow}
        ListHeaderComponent={ScreenIntro}
        ItemSeparatorComponent={() => <View style={styles.rowSeparator} />}
        contentContainerStyle={[styles.listContent, isDivergent && styles.listContentWithBand]}
        showsVerticalScrollIndicator={false}
      />

      {/* Permanently mounted — never conditionally added/removed. Only its height/overflow
          styling and its inner content change with `isDivergent`. */}
      <View
        style={[styles.bandShell, isDivergent ? styles.bandShellOpen : styles.bandShellClosed]}
        accessibilityLiveRegion="polite"
      >
        <View style={styles.bandInner}>
          <Text key={divergenceFlipTick} accessibilityRole="alert" style={styles.bandAlertText}>
            {bandAlertMessage}
          </Text>
          <View
            style={styles.bandButtonsRow}
            accessibilityElementsHidden={!isDivergent}
            importantForAccessibility={isDivergent ? "yes" : "no-hide-descendants"}
            pointerEvents={isDivergent ? "auto" : "none"}
          >
            <Pressable
              onPress={revertDraftSettings}
              accessibilityRole="button"
              accessibilityLabel="Reset to saved visibility settings"
              accessibilityHint="Discards your unsaved changes and restores your last saved settings"
              hitSlop={CONTROL_HIT_SLOP}
              style={({ pressed }) => [styles.bandButtonGhost, pressed && styles.rowPressed]}
            >
              <Text style={styles.bandButtonGhostLabel}>Reset</Text>
            </Pressable>
            <Pressable
              onPress={commitDraftSettings}
              accessibilityRole="button"
              accessibilityLabel={`Save ${changedFieldCount} visibility ${
                changedFieldCount === 1 ? "change" : "changes"
              }`}
              accessibilityHint="Saves your current visibility and discovery settings"
              hitSlop={CONTROL_HIT_SLOP}
              style={({ pressed }) => [styles.bandButtonSolid, pressed && styles.rowPressed]}
            >
              <Text style={styles.bandButtonSolidLabel}>Save</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

export { ProfileVisibilityScreen };

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.color.bg },

  listContent: { paddingHorizontal: tokens.space(5), paddingBottom: tokens.space(10) },
  listContentWithBand: { paddingBottom: tokens.space(34) },

  introWrap: { paddingTop: tokens.space(10), paddingBottom: tokens.space(4) },
  introTitle: { fontSize: 26, fontWeight: "800", color: tokens.color.ink, letterSpacing: -0.4 },
  introSubtitle: { marginTop: tokens.space(2), fontSize: 13, color: tokens.color.faint, lineHeight: 18 },

  sectionLabelWrap: { paddingTop: tokens.space(6), paddingBottom: tokens.space(2) },
  sectionLabelText: {
    fontSize: 12,
    fontWeight: "700",
    color: tokens.color.muted,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },

  rowSeparator: { height: tokens.space(2) },

  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(3),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    paddingVertical: tokens.space(3),
    paddingHorizontal: tokens.space(4),
    minHeight: 56,
  },
  toggleTextCol: { flex: 1, gap: 2 },
  toggleLabel: { fontSize: 15, fontWeight: "700", color: tokens.color.ink },
  toggleHint: { fontSize: 12, color: tokens.color.muted, lineHeight: 17 },

  searchOptionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(3),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    paddingVertical: tokens.space(3),
    paddingHorizontal: tokens.space(4),
    minHeight: 56,
  },
  searchOptionRowSelected: { borderColor: tokens.color.accent },
  searchOptionTextCol: { flex: 1, gap: 2 },
  searchOptionLabel: { fontSize: 15, fontWeight: "700", color: tokens.color.ink },
  searchOptionHint: { fontSize: 12, color: tokens.color.muted, lineHeight: 17 },

  radioDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: tokens.color.border,
  },
  radioDotSelected: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },

  footerNoteWrap: { paddingTop: tokens.space(6), paddingBottom: tokens.space(2) },
  footerNoteText: { fontSize: 11, color: tokens.color.faint, lineHeight: 16 },

  rowPressed: { opacity: 0.85 },

  /* bottom band — the live-region shell is always mounted; only its height/overflow flip. */
  bandShell: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: tokens.color.bg,
    overflow: "hidden",
    borderTopWidth: 1,
    borderColor: tokens.color.border,
  },
  bandShellOpen: {},
  bandShellClosed: { height: 0, borderTopWidth: 0 },

  bandInner: {
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(4),
    paddingBottom: tokens.space(6),
    gap: tokens.space(3),
  },
  bandAlertText: { fontSize: 14, fontWeight: "800", color: tokens.color.ink },
  bandButtonsRow: { flexDirection: "row", gap: tokens.space(3) },

  bandButtonGhost: {
    minHeight: 44,
    paddingHorizontal: tokens.space(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
  },
  bandButtonGhostLabel: { fontSize: 14, fontWeight: "700", color: tokens.color.muted },

  bandButtonSolid: {
    flex: 1,
    minHeight: 44,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  bandButtonSolidLabel: { fontSize: 14, fontWeight: "700", color: tokens.color.onAccent },
});
