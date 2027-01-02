// native/src/evolve/r83/b/TransitDamageClaimScreen.tsx — auto-native-r83 candidate b.
//
// Report Item Damaged In Transit: a buyer whose order arrived physically
// damaged files an insurance claim — capture photo evidence across a small
// non-linear checklist of slots, describe what happened and pick a damage
// category, then review and file. This is an INTAKE/submission flow: it ends
// the moment a claim reference is generated, it does not show a status
// timeline (native/src/evolve/r82/a/ClaimTimelineScreen.tsx already owns
// that) and it does not show an adjuster's ruling on a finished case
// (native/src/evolve/r28/c/ShippingProtectionClaimScreen.tsx already owns
// that, as a read-only receipt with a persistent action bar, not a blocked
// band — this screen is the opposite situation: nothing is decided yet).
//
// Step 1 is deliberately NOT a forced sequence: the three required photo
// slots (and one optional slot) can be captured in any order, each its own
// independently-completable tile, feeding one running "required photos
// captured" readout. That non-linear multi-slot checklist is the core
// manipulation device of this screen, distinct from:
//   - native/src/evolve/r70/a/WarrantyClaimSubmissionScreen.tsx, whose
//     evidence step is an unlabeled numbered shot stack (shot 1, shot 2, ...)
//     with no named slots and no required/optional split;
//   - native/src/evolve/r60/c/DisputeEvidenceChecklistScreen.tsx, whose
//     checklist rows are a flat list read from one FlatList data array with a
//     selection-count-derived bottom bar (no step wizard around it, no
//     category/description steps after it);
//   - native/src/evolve/r54/b/CounterfeitReportWizardScreen.tsx, a true
//     one-step-visible stepper with Back/Next chrome and a single radio-list
//     reason step — this screen instead keeps every step scrollable on one
//     screen and never hides a step behind Back/Next navigation.
//
// Band form (mandatory for this round): blocked-workflow state machine, with
// its own fresh vocabulary — the bottom fixture here is called the "filing
// dock" (`dock*` style keys), not a "band" or "rail". While required photos
// or the description/category are outstanding, the dock states the single
// sentence reason in one line and, pressed, scrolls to and highlights the
// next unresolved requirement: first the next uncaptured *required* slot,
// then the damage-category field, then the description field. Once every
// requirement is met the same control becomes "File claim"; after filing it
// freezes into a static confirmation showing the generated claim reference.
// Unresolved-ness is never cached — `blocker` below is a plain memo over live
// state, recomputed every render.
//
// A11y: exactly one live region on screen — the dock's outer container
// carries accessibilityLiveRegion="polite" and stays mounted across all three
// dock phases (blocked/ready/filed are branches of its content, not three
// separately-mounted containers). Only the one sentence whose meaning changes
// with the transition — the blocker sentence, or the filed headline — carries
// accessibilityRole="alert"; nothing else on screen is a second live region
// (the description character counter updates silently, same doctrine as
// CounterfeitReportWizardScreen's step-2 counter). No wrapper View/Pressable
// here sets accessible={true} while holding other interactive children —
// photo tiles expose their capture/retake controls as individual leaf
// Pressables, not one opaque subtree.
import { useMemo, useRef, useState } from "react";
import {
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  CLAIM_ORDER,
  CLAIM_REFERENCE,
  CLAIM_REVIEW_ETA_LABEL,
  countOptionalCaptured,
  countRequiredCaptured,
  DAMAGE_CATEGORIES,
  FILED_ON_LABEL,
  MAX_DESCRIPTION_CHARS,
  MIN_DESCRIPTION_CHARS,
  PHOTO_SLOTS,
  REQUIRED_SLOT_TOTAL,
  type DamageCategoryId,
  type PhotoSlotId,
} from "./data";

const GRAB_PAD = { top: 12, bottom: 12, left: 12, right: 12 };

type StepId = "photos" | "describe" | "review";
const STEP_ORDER: StepId[] = ["photos", "describe", "review"];

type DescribeField = "category" | "description";

type Blocker =
  | { step: "photos"; slotId: PhotoSlotId; sentence: string }
  | { step: "describe"; field: DescribeField; sentence: string }
  | null;

type SectionItem = { id: StepId; kind: StepId };
const SECTIONS: SectionItem[] = [
  { id: "photos", kind: "photos" },
  { id: "describe", kind: "describe" },
  { id: "review", kind: "review" },
];

function isPhotoSlotFocused(
  blocker: Blocker,
  filed: boolean,
  slotId: PhotoSlotId,
): boolean {
  if (filed || !blocker || blocker.step !== "photos") return false;
  return blocker.slotId === slotId;
}

function isDescribeFieldFocused(
  blocker: Blocker,
  filed: boolean,
  field: DescribeField,
): boolean {
  if (filed || !blocker || blocker.step !== "describe") return false;
  return blocker.field === field;
}

function SlotPlusGlyph() {
  return (
    <View style={styles.glyphBox}>
      <View style={styles.glyphPlusH} />
      <View style={styles.glyphPlusV} />
    </View>
  );
}

function SlotCheckGlyph() {
  return (
    <View style={styles.glyphBox}>
      <View style={styles.glyphCheckStem} />
      <View style={styles.glyphCheckKick} />
    </View>
  );
}

function CategoryChevronGlyph({ open }: { open: boolean }) {
  return (
    <View
      style={[styles.glyphChevron, open && styles.glyphChevronOpen]}
    />
  );
}

export function TransitDamageClaimScreen() {
  const [capturedSlots, setCapturedSlots] = useState<
    Partial<Record<PhotoSlotId, boolean>>
  >({});
  const [categoryId, setCategoryId] = useState<DamageCategoryId | null>(null);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [filed, setFiled] = useState(false);
  const [filedSnapshot, setFiledSnapshot] = useState<{
    requiredCount: number;
    optionalCount: number;
    categoryLabel: string;
    descriptionText: string;
  } | null>(null);

  const sectionListRef = useRef<FlatList<SectionItem>>(null);
  const descriptionTrimmed = description.trim();
  const requiredCaptured = countRequiredCaptured(capturedSlots);
  const optionalCaptured = countOptionalCaptured(capturedSlots);

  const blocker: Blocker = useMemo(() => {
    const nextRequiredSlot = PHOTO_SLOTS.find(
      (slot) => slot.required && !capturedSlots[slot.id],
    );
    if (nextRequiredSlot) {
      const remaining = REQUIRED_SLOT_TOTAL - requiredCaptured;
      return {
        step: "photos",
        slotId: nextRequiredSlot.id,
        sentence: `${remaining} more required photo${remaining === 1 ? "" : "s"} needed — start with "${nextRequiredSlot.label}".`,
      };
    }
    if (!categoryId) {
      return {
        step: "describe",
        field: "category",
        sentence: "Pick a damage category before you can file.",
      };
    }
    if (descriptionTrimmed.length < MIN_DESCRIPTION_CHARS) {
      const remaining = MIN_DESCRIPTION_CHARS - descriptionTrimmed.length;
      return {
        step: "describe",
        field: "description",
        sentence: `Describe what happened in ${remaining} more character${remaining === 1 ? "" : "s"}.`,
      };
    }
    return null;
  }, [capturedSlots, requiredCaptured, categoryId, descriptionTrimmed]);

  const focusNextUnresolved = () => {
    if (!blocker) return;
    const index = STEP_ORDER.indexOf(blocker.step);
    sectionListRef.current?.scrollToIndex({
      index,
      viewPosition: 0.1,
      animated: true,
    });
  };

  const toggleSlot = (id: PhotoSlotId) => {
    if (filed) return;
    setCapturedSlots((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDockPress = () => {
    if (blocker) {
      focusNextUnresolved();
      return;
    }
    const categoryLabel =
      DAMAGE_CATEGORIES.find((c) => c.id === categoryId)?.label ?? "";
    setFiledSnapshot({
      requiredCount: requiredCaptured,
      optionalCount: optionalCaptured,
      categoryLabel,
      descriptionText: descriptionTrimmed,
    });
    setFiled(true);
  };

  const renderPhotos = () => (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>1 · Photo evidence</Text>
      <Text style={styles.sectionHint}>
        Capture each photo below — any order works, they don't need to be in
        sequence.
      </Text>
      <View style={styles.slotGrid}>
        {PHOTO_SLOTS.map((slot) => {
          const captured = !!capturedSlots[slot.id];
          const isFocused = isPhotoSlotFocused(blocker, filed, slot.id);
          return (
            <View
              key={slot.id}
              style={[styles.slotTile, isFocused && styles.slotTileFocused]}
            >
              {captured ? (
                <>
                  <View style={styles.slotTileFilled}>
                    <SlotCheckGlyph />
                  </View>
                  <Text style={styles.slotLabel} numberOfLines={1}>
                    {slot.label}
                  </Text>
                  <Text style={styles.slotStatusCaptured}>Captured</Text>
                  <Pressable
                    onPress={() => toggleSlot(slot.id)}
                    disabled={filed}
                    accessibilityRole="button"
                    accessibilityLabel={`Retake photo: ${slot.label}`}
                    hitSlop={GRAB_PAD}
                    style={({ pressed }) => [
                      styles.slotRetakeBadge,
                      pressed && styles.pressedDim,
                    ]}
                  >
                    <Text style={styles.slotRetakeBadgeText}>Retake</Text>
                  </Pressable>
                </>
              ) : (
                <Pressable
                  onPress={() => toggleSlot(slot.id)}
                  disabled={filed}
                  accessibilityRole="button"
                  accessibilityLabel={`Capture photo: ${slot.label}${slot.required ? ", required" : ", optional"}`}
                  accessibilityHint={slot.hint}
                  style={({ pressed }) => [
                    styles.slotTileEmpty,
                    pressed && styles.pressedDim,
                  ]}
                >
                  <SlotPlusGlyph />
                  <Text style={styles.slotLabel} numberOfLines={1}>
                    {slot.label}
                  </Text>
                  <Text style={styles.slotStatusNeeded}>
                    {slot.required ? "Required" : "Optional"}
                  </Text>
                </Pressable>
              )}
            </View>
          );
        })}
      </View>
      <Text style={styles.sectionFootnote}>
        {requiredCaptured} of {REQUIRED_SLOT_TOTAL} required photos captured
        {optionalCaptured > 0
          ? ` · ${optionalCaptured} optional added`
          : ""}
      </Text>
    </View>
  );

  const renderDescribe = () => {
    const categoryFocused = isDescribeFieldFocused(blocker, filed, "category");
    const descriptionFocused = isDescribeFieldFocused(
      blocker,
      filed,
      "description",
    );
    const selectedCategory = DAMAGE_CATEGORIES.find((c) => c.id === categoryId);
    return (
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>2 · Describe the damage</Text>

        <Text style={styles.fieldLabel}>Damage category</Text>
        <View
          style={[
            styles.categoryField,
            categoryFocused && styles.categoryFieldFocused,
          ]}
        >
          <Pressable
            onPress={() => !filed && setCategoryMenuOpen((v) => !v)}
            disabled={filed}
            accessibilityRole="combobox"
            accessibilityState={{ expanded: categoryMenuOpen, disabled: filed }}
            accessibilityLabel="Damage category"
            accessibilityHint="Opens the list of damage categories"
            style={({ pressed }) => [
              styles.categoryTrigger,
              pressed && styles.pressedDim,
            ]}
          >
            <Text
              style={
                selectedCategory
                  ? styles.categoryTriggerValue
                  : styles.categoryTriggerPlaceholder
              }
            >
              {selectedCategory ? selectedCategory.label : "Select a category"}
            </Text>
            <CategoryChevronGlyph open={categoryMenuOpen} />
          </Pressable>
          {categoryMenuOpen ? (
            <View style={styles.categoryMenu} accessibilityRole="menu">
              {DAMAGE_CATEGORIES.map((option) => {
                const selected = option.id === categoryId;
                return (
                  <Pressable
                    key={option.id}
                    onPress={() => {
                      setCategoryId(option.id);
                      setCategoryMenuOpen(false);
                    }}
                    accessibilityRole="menuitem"
                    accessibilityState={{ selected }}
                    accessibilityLabel={option.label}
                    style={({ pressed }) => [
                      styles.categoryOption,
                      selected && styles.categoryOptionOn,
                      pressed && styles.pressedDim,
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryOptionText,
                        selected && styles.categoryOptionTextOn,
                      ]}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}
        </View>

        <Text style={styles.fieldLabel}>What happened</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          editable={!filed}
          placeholder="Describe the damage, how you noticed it, and anything else useful for review."
          placeholderTextColor={tokens.color.faint}
          multiline
          numberOfLines={4}
          maxLength={MAX_DESCRIPTION_CHARS}
          accessibilityLabel="What happened"
          style={[
            styles.descriptionInput,
            descriptionFocused && styles.descriptionInputFocused,
          ]}
        />
        <Text style={styles.sectionFootnote}>
          {descriptionTrimmed.length} / {MIN_DESCRIPTION_CHARS} minimum
          characters
        </Text>
      </View>
    );
  };

  const renderReview = () => {
    const selectedCategory = DAMAGE_CATEGORIES.find((c) => c.id === categoryId);
    const displayCategoryLabel = filed
      ? filedSnapshot?.categoryLabel ?? ""
      : selectedCategory?.label ?? "Not selected yet";
    const displayDescription = filed
      ? filedSnapshot?.descriptionText ?? ""
      : descriptionTrimmed || "Not written yet";
    const displayRequired = filed
      ? filedSnapshot?.requiredCount ?? 0
      : requiredCaptured;
    const displayOptional = filed
      ? filedSnapshot?.optionalCount ?? 0
      : optionalCaptured;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>3 · Review & file</Text>

        <View style={styles.reviewRow}>
          <Text style={styles.reviewRowLabel}>Photos</Text>
          <Text style={styles.reviewRowValue}>
            {displayRequired} of {REQUIRED_SLOT_TOTAL} required
            {displayOptional > 0 ? ` + ${displayOptional} optional` : ""}
          </Text>
        </View>
        <View style={styles.reviewRow}>
          <Text style={styles.reviewRowLabel}>Category</Text>
          <Text style={styles.reviewRowValue}>{displayCategoryLabel}</Text>
        </View>
        <View style={styles.reviewNoteBlock}>
          <Text style={styles.reviewRowLabel}>Description</Text>
          <Text style={styles.reviewNoteText}>{displayDescription}</Text>
        </View>

        {filed && filedSnapshot ? (
          <View style={styles.referenceCard}>
            <Text style={styles.referenceCardKicker}>Claim reference</Text>
            <Text style={styles.referenceCardValue}>{CLAIM_REFERENCE}</Text>
            <Text style={styles.referenceCardFoot}>
              Filed {FILED_ON_LABEL}. {CLAIM_REVIEW_ETA_LABEL}.
            </Text>
          </View>
        ) : (
          <Text style={styles.sectionFootnote}>
            Your claim reference number appears here once filed.
          </Text>
        )}
      </View>
    );
  };

  const renderItem = ({ item }: { item: SectionItem }) => {
    switch (item.kind) {
      case "photos":
        return renderPhotos();
      case "describe":
        return renderDescribe();
      case "review":
        return renderReview();
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        ref={sectionListRef}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={SECTIONS}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        onScrollToIndexFailed={(info) => {
          sectionListRef.current?.scrollToOffset({
            offset: info.averageItemLength * info.index,
            animated: true,
          });
        }}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.kicker}>BUYER PROTECTION</Text>
            <Text style={styles.title} accessibilityRole="header">
              Report transit damage
            </Text>
            <Text style={styles.lede}>
              File a claim for an order that arrived damaged. It takes three
              short steps.
            </Text>
            <View style={styles.orderCard}>
              <Text style={styles.orderItemName}>{CLAIM_ORDER.itemName}</Text>
              <Text style={styles.orderMeta}>
                {CLAIM_ORDER.orderId} · {CLAIM_ORDER.deliveredLabel}
              </Text>
              <Text style={[styles.orderMeta, styles.tabularNum]}>
                {CLAIM_ORDER.priceLabel}
              </Text>
            </View>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      <View style={styles.dock} accessibilityLiveRegion="polite">
        {filed && filedSnapshot ? (
          <View style={styles.dockFiled}>
            <Text style={styles.dockFiledTitle} accessibilityRole="alert">
              Claim {CLAIM_REFERENCE} filed
            </Text>
            <Text style={styles.dockFiledHint}>
              {displayFiledHint(filedSnapshot)}
            </Text>
          </View>
        ) : blocker ? (
          <Pressable
            onPress={handleDockPress}
            accessibilityRole="button"
            accessibilityLabel={`${blocker.sentence} Go to this requirement.`}
            hitSlop={GRAB_PAD}
            style={({ pressed }) => [
              styles.dockBlocked,
              pressed && styles.dockPressed,
            ]}
          >
            <Text style={styles.dockBlockedTitle} accessibilityRole="alert">
              {blocker.sentence}
            </Text>
            <Text style={styles.dockBlockedHint}>Go to this requirement</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={handleDockPress}
            accessibilityRole="button"
            accessibilityLabel={`File claim for ${CLAIM_ORDER.itemName}`}
            hitSlop={GRAB_PAD}
            style={({ pressed }) => [styles.dockReady, pressed && styles.dockPressed]}
          >
            <Text style={styles.dockReadyTitle}>File claim</Text>
            <Text style={styles.dockReadyHint}>
              All requirements met — ready to file
            </Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

function displayFiledHint(snapshot: {
  requiredCount: number;
  optionalCount: number;
  categoryLabel: string;
}) {
  return `${snapshot.categoryLabel} · ${snapshot.requiredCount} required photo${snapshot.requiredCount === 1 ? "" : "s"}${snapshot.optionalCount > 0 ? ` + ${snapshot.optionalCount} optional` : ""}. ${CLAIM_REVIEW_ETA_LABEL}.`;
}

export default TransitDamageClaimScreen;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.bg },
  list: { flex: 1 },
  listContent: {
    paddingHorizontal: tokens.space(5),
    paddingBottom: tokens.space(6),
  },

  header: {
    paddingTop: tokens.space(4),
    paddingBottom: tokens.space(2),
  },
  kicker: {
    fontSize: 11,
    letterSpacing: 1.6,
    fontWeight: "700",
    color: tokens.color.faint,
  },
  title: {
    marginTop: tokens.space(2),
    fontSize: 27,
    fontWeight: "700",
    letterSpacing: -0.4,
    color: tokens.color.ink,
  },
  lede: {
    marginTop: tokens.space(2),
    fontSize: 14,
    lineHeight: 21,
    color: tokens.color.muted,
  },
  orderCard: {
    marginTop: tokens.space(4),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    gap: 3,
  },
  orderItemName: { fontSize: 16, fontWeight: "700", color: tokens.color.ink },
  orderMeta: { fontSize: 12, lineHeight: 17, color: tokens.color.muted },
  tabularNum: { fontVariant: ["tabular-nums"] },

  section: {
    marginTop: tokens.space(5),
    gap: tokens.space(3),
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: tokens.color.faint,
  },
  sectionHint: { fontSize: 13, lineHeight: 18, color: tokens.color.muted },
  sectionFootnote: { fontSize: 11, color: tokens.color.faint },

  slotGrid: { flexDirection: "row", flexWrap: "wrap", gap: tokens.space(3) },
  slotTile: {
    width: 104,
    borderRadius: tokens.radius.md,
    padding: 2,
  },
  slotTileFocused: {
    borderWidth: 1.5,
    borderColor: tokens.color.accent,
    padding: 0.5,
  },
  slotTileEmpty: {
    width: "100%",
    minHeight: 104,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: tokens.color.faint,
    borderRadius: tokens.radius.md,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingHorizontal: tokens.space(2),
    paddingVertical: tokens.space(2),
  },
  slotTileFilled: {
    width: "100%",
    height: 56,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.swatch1,
    alignItems: "center",
    justifyContent: "center",
  },
  slotLabel: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.ink2,
    textAlign: "center",
  },
  slotStatusNeeded: { fontSize: 10, color: tokens.color.muted },
  slotStatusCaptured: { fontSize: 10, fontWeight: "700", color: tokens.color.success },
  slotRetakeBadge: {
    marginTop: 4,
    minHeight: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    paddingHorizontal: tokens.space(2),
  },
  slotRetakeBadgeText: { fontSize: 10, fontWeight: "700", color: tokens.color.muted },

  glyphBox: { width: 18, height: 18, alignItems: "center", justifyContent: "center" },
  glyphPlusH: {
    position: "absolute",
    width: 16,
    height: 2,
    borderRadius: 1,
    backgroundColor: tokens.color.faint,
  },
  glyphPlusV: {
    position: "absolute",
    width: 2,
    height: 16,
    borderRadius: 1,
    backgroundColor: tokens.color.faint,
  },
  glyphCheckStem: {
    position: "absolute",
    width: 2,
    height: 8,
    backgroundColor: tokens.color.success,
    left: 4,
    top: 5,
    borderRadius: 1,
    transform: [{ rotate: "45deg" }],
  },
  glyphCheckKick: {
    position: "absolute",
    width: 2,
    height: 13,
    backgroundColor: tokens.color.success,
    left: 10,
    top: 1,
    borderRadius: 1,
    transform: [{ rotate: "-45deg" }],
  },
  glyphChevron: {
    width: 9,
    height: 9,
    borderRightWidth: 1.5,
    borderBottomWidth: 1.5,
    borderColor: tokens.color.muted,
    transform: [{ rotate: "45deg" }],
  },
  glyphChevronOpen: { transform: [{ rotate: "225deg" }] },

  fieldLabel: { fontSize: 13, fontWeight: "700", color: tokens.color.ink2 },

  categoryField: { borderRadius: tokens.radius.md },
  categoryFieldFocused: {
    borderWidth: 1.5,
    borderColor: tokens.color.accent,
    padding: 1,
  },
  categoryTrigger: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.space(4),
  },
  categoryTriggerValue: { fontSize: 14, fontWeight: "600", color: tokens.color.ink },
  categoryTriggerPlaceholder: { fontSize: 14, color: tokens.color.faint },
  categoryMenu: {
    marginTop: tokens.space(2),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    overflow: "hidden",
  },
  categoryOption: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: tokens.space(4),
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
  },
  categoryOptionOn: { backgroundColor: tokens.color.accentBg },
  categoryOptionText: { fontSize: 14, color: tokens.color.ink },
  categoryOptionTextOn: { color: tokens.color.accent, fontWeight: "700" },

  descriptionInput: {
    minHeight: 96,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink,
    textAlignVertical: "top",
  },
  descriptionInputFocused: {
    borderWidth: 1.5,
    borderColor: tokens.color.accent,
  },

  reviewRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 32,
  },
  reviewRowLabel: { fontSize: 13, color: tokens.color.muted },
  reviewRowValue: { fontSize: 13, fontWeight: "700", color: tokens.color.ink },
  reviewNoteBlock: { gap: 4 },
  reviewNoteText: { fontSize: 13, lineHeight: 19, color: tokens.color.ink2 },

  referenceCard: {
    marginTop: tokens.space(2),
    borderWidth: 1.5,
    borderColor: tokens.color.accent,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    gap: 2,
  },
  referenceCardKicker: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: tokens.color.faint,
  },
  referenceCardValue: {
    fontSize: 20,
    fontWeight: "700",
    color: tokens.color.accent,
    fontVariant: ["tabular-nums"],
  },
  referenceCardFoot: { fontSize: 12, lineHeight: 17, color: tokens.color.muted },

  pressedDim: { opacity: 0.8 },

  dock: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(3),
  },
  dockPressed: { opacity: 0.85 },
  dockBlocked: {
    minHeight: 56,
    justifyContent: "center",
    borderRadius: tokens.radius.md,
    borderWidth: 1.5,
    borderColor: tokens.color.ink2,
    paddingHorizontal: tokens.space(4),
    paddingVertical: tokens.space(3),
    gap: 2,
  },
  dockBlockedTitle: { fontSize: 15, fontWeight: "700", color: tokens.color.ink },
  dockBlockedHint: { fontSize: 12, color: tokens.color.muted },
  dockReady: {
    minHeight: 56,
    justifyContent: "center",
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accent,
    paddingHorizontal: tokens.space(4),
    paddingVertical: tokens.space(3),
    gap: 2,
  },
  dockReadyTitle: { fontSize: 16, fontWeight: "700", color: tokens.color.onAccent },
  dockReadyHint: { fontSize: 12, color: tokens.color.onAccent },
  dockFiled: {
    minHeight: 56,
    justifyContent: "center",
    borderRadius: tokens.radius.md,
    borderWidth: 1.5,
    borderColor: tokens.color.accent,
    paddingHorizontal: tokens.space(4),
    paddingVertical: tokens.space(3),
    gap: 2,
  },
  dockFiledTitle: { fontSize: 16, fontWeight: "700", color: tokens.color.accent },
  dockFiledHint: { fontSize: 12, lineHeight: 17, color: tokens.color.muted },
});
