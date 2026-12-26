// native/src/evolve/r77/c/CoListingRevenueSplitScreen.tsx — auto-native-r77 candidate c.
//
// Two independent sellers want to jointly list one item and split the eventual sale revenue by
// an agreed percentage. The initiating seller sets each side's percentage with two independent
// steppers (they are NOT linked/complementary — each moves on its own, so the pair can genuinely
// fail to total 100%, which is the real-world mistake this screen exists to catch) and picks a
// partner seller from a fixed roster. This is revenue split BETWEEN TWO SELLERS on one listing —
// mechanically distinct from the existing buyer-facing installment-timing picker elsewhere in
// this catalog (that screen is single-party, about WHEN one buyer's money leaves their account;
// there is no second party, no acceptance step, and nothing to total to 100%).
//
// Bottom band mechanic — a 3-point blocked-workflow state machine, fully derived every render
// from plain state (no hand-flipped "currentStage" flag anywhere):
//
//   dealStage = !hasRequiredTotal(...) || !selectedPartnerId  → "terms_incomplete"
//             : !partnerSignedOff                             → "pending_partner_signoff"
//             : !listingPublished                              → "cleared_to_publish"
//             : "listing_live"
//
// Tapping the band always resolves the single most pressing incomplete point for the CURRENT
// stage, never a no-op:
//   terms_incomplete      → fills in the missing partner, OR (if a partner is already chosen but
//                            the shares don't total 100) rebalances the partner's share to the
//                            exact complement of the seller's share
//   pending_partner_signoff → records that the partner has signed off (deterministic, user-
//                            triggered — see data.ts/SUGGESTED_PARTNER_ID note; no timer anywhere)
//   cleared_to_publish     → publishes the co-listing
//   listing_live           → terminal; nothing incomplete remains, so no Pressable is offered here
//
// Editing the split or swapping the partner after sign-off clears that sign-off (and any
// publish), since an accepted split is an agreement about specific numbers/person — changing
// either one invalidates what was agreed to.
import { useCallback, useMemo, useState } from "react";
import { View, Text, Pressable, FlatList, SafeAreaView, StyleSheet } from "react-native";
import {
  PARTNER_CANDIDATES,
  SUGGESTED_PARTNER_ID,
  CO_LISTING_ITEM,
  SHARE_STEP,
  SHARE_FLOOR,
  SHARE_CEILING,
  STARTING_YOUR_SHARE,
  STARTING_PARTNER_SHARE,
  REQUIRED_SPLIT_TOTAL,
  formatCents,
  type PartnerCandidate,
} from "./data";
import { tokens } from "../../../tokens";

type DealStage = "terms_incomplete" | "pending_partner_signoff" | "cleared_to_publish" | "listing_live";

// Visual stepper buttons render at 32x32; +9pt on every side brings the touch target to
// 32 + 9*2 = 50pt, clearing the 44pt floor with margin.
const STEPPER_HIT_SLOP = { top: 9, bottom: 9, left: 9, right: 9 };

function clampShare(value: number): number {
  return Math.min(SHARE_CEILING, Math.max(SHARE_FLOOR, value));
}

/* ───────── split steppers ───────── */

function ShareStepperRow({
  label,
  value,
  onDecrease,
  onIncrease,
}: {
  label: string;
  value: number;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  return (
    <View style={styles.shareRow}>
      <Text style={styles.shareLabel}>{label}</Text>
      <View style={styles.shareControls}>
        <Pressable
          onPress={onDecrease}
          accessibilityRole="button"
          accessibilityLabel={`Decrease ${label} by ${SHARE_STEP} percentage points`}
          hitSlop={STEPPER_HIT_SLOP}
          style={({ pressed }) => [styles.stepperButton, pressed && styles.pressedFeedback]}
        >
          <Text style={styles.stepperButtonGlyph}>−</Text>
        </Pressable>
        <Text style={styles.shareValue} accessibilityLabel={`${label}: ${value} percent`}>
          {value}%
        </Text>
        <Pressable
          onPress={onIncrease}
          accessibilityRole="button"
          accessibilityLabel={`Increase ${label} by ${SHARE_STEP} percentage points`}
          hitSlop={STEPPER_HIT_SLOP}
          style={({ pressed }) => [styles.stepperButton, pressed && styles.pressedFeedback]}
        >
          <Text style={styles.stepperButtonGlyph}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

/* ───────── partner candidate card ───────── */

function PartnerCard({
  candidate,
  selected,
  onSelect,
}: {
  candidate: PartnerCandidate;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <Pressable
      onPress={() => onSelect(candidate.id)}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${candidate.name}, ${candidate.shopName}. Rating ${candidate.rating} of 5. ${candidate.completedCoListings} prior co-listings.`}
      style={({ pressed }) => [
        styles.partnerCard,
        selected && styles.partnerCardSelected,
        pressed && styles.pressedFeedback,
      ]}
    >
      <View style={styles.partnerTopRow}>
        <Text style={styles.partnerName}>{candidate.name}</Text>
        {selected && (
          <View style={styles.selectedTag}>
            <Text style={styles.selectedTagText}>SELECTED</Text>
          </View>
        )}
      </View>
      <Text style={styles.partnerShop}>{candidate.shopName}</Text>
      <Text style={styles.partnerStats}>
        {candidate.rating.toFixed(1)} rating · {candidate.completedCoListings} prior co-listings
      </Text>
    </Pressable>
  );
}

/* ───────── screen ───────── */

export default function CoListingRevenueSplitScreen() {
  const [yourShare, setYourShare] = useState(STARTING_YOUR_SHARE);
  const [partnerShare, setPartnerShare] = useState(STARTING_PARTNER_SHARE);
  const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(null);
  const [partnerSignedOff, setPartnerSignedOff] = useState(false);
  const [listingPublished, setListingPublished] = useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);

  const splitTotal = yourShare + partnerShare;
  const splitIsComplete = splitTotal === REQUIRED_SPLIT_TOTAL;
  const hasPartner = selectedPartnerId !== null;

  const selectedPartner = useMemo(
    () => PARTNER_CANDIDATES.find((c) => c.id === selectedPartnerId) ?? null,
    [selectedPartnerId]
  );

  // Fully derived — never a flag anyone sets directly.
  const dealStage: DealStage = !splitIsComplete || !hasPartner
    ? "terms_incomplete"
    : !partnerSignedOff
    ? "pending_partner_signoff"
    : !listingPublished
    ? "cleared_to_publish"
    : "listing_live";

  // Any change to the agreed terms (the numbers or the counterparty) voids a prior sign-off —
  // the partner agreed to specific terms, not to "whatever this screen says later."
  const voidPriorAgreement = useCallback(() => {
    setPartnerSignedOff(false);
    setListingPublished(false);
    setCancelConfirmOpen(false);
  }, []);

  const setYourShareChecked = useCallback(
    (next: number) => {
      setYourShare((prev) => {
        const clamped = clampShare(next);
        if (clamped !== prev) voidPriorAgreement();
        return clamped;
      });
    },
    [voidPriorAgreement]
  );

  const setPartnerShareChecked = useCallback(
    (next: number) => {
      setPartnerShare((prev) => {
        const clamped = clampShare(next);
        if (clamped !== prev) voidPriorAgreement();
        return clamped;
      });
    },
    [voidPriorAgreement]
  );

  const choosePartner = useCallback(
    (id: string) => {
      setSelectedPartnerId((prev) => {
        if (prev !== id) voidPriorAgreement();
        return id;
      });
    },
    [voidPriorAgreement]
  );

  const clearPartner = useCallback(() => {
    setSelectedPartnerId((prev) => {
      if (prev !== null) voidPriorAgreement();
      return null;
    });
  }, [voidPriorAgreement]);

  const handleBandPress = useCallback(() => {
    if (dealStage === "terms_incomplete") {
      if (!hasPartner) {
        choosePartner(SUGGESTED_PARTNER_ID);
        return;
      }
      // Partner is chosen but the numbers don't total 100 — rebalance the partner's side to the
      // exact complement of the seller's side, the smallest change that clears the block.
      setPartnerShareChecked(REQUIRED_SPLIT_TOTAL - yourShare);
      return;
    }
    if (dealStage === "pending_partner_signoff") {
      setPartnerSignedOff(true);
      return;
    }
    if (dealStage === "cleared_to_publish") {
      setListingPublished(true);
      return;
    }
    // "listing_live": nothing incomplete remains — the band renders no Pressable in this stage.
  }, [dealStage, hasPartner, yourShare, choosePartner, setPartnerShareChecked]);

  const suggestedPartnerName =
    PARTNER_CANDIDATES.find((c) => c.id === SUGGESTED_PARTNER_ID)?.name ?? "a suggested partner";

  const bandCopy = useMemo(() => {
    if (dealStage === "terms_incomplete") {
      let sentence: string;
      if (!hasPartner && !splitIsComplete) {
        sentence = "Blocked: pick a partner seller and adjust the split so the two shares total 100% before this can move forward.";
      } else if (!hasPartner) {
        sentence = "Blocked: pick a partner seller before this co-listing can move forward.";
      } else {
        sentence = "Blocked: the two shares must total 100% before this co-listing can move forward.";
      }
      const actionLabel = !hasPartner ? "Use suggested partner" : "Balance split to 100%";
      const hint = !hasPartner
        ? `Selects ${suggestedPartnerName} as the co-listing partner.`
        : `Sets the partner's share to ${REQUIRED_SPLIT_TOTAL - yourShare}% so the two shares total 100%.`;
      return { tag: "NEEDS INPUT", sentence, actionLabel, hint };
    }
    if (dealStage === "pending_partner_signoff") {
      return {
        tag: "WAITING",
        sentence: `Blocked: waiting on ${selectedPartner?.name ?? "your partner"} to sign off on this ${yourShare}/${partnerShare} split before it can be published.`,
        actionLabel: "Mark partner signed off",
        hint: `Records that ${selectedPartner?.name ?? "the partner"} has agreed to this split and clears it to publish.`,
      };
    }
    if (dealStage === "cleared_to_publish") {
      return {
        tag: "READY",
        sentence: `${selectedPartner?.name ?? "Your partner"} signed off — this co-listing is cleared to publish.`,
        actionLabel: "Publish co-listing",
        hint: `Publishes this listing jointly with ${selectedPartner?.name ?? "your partner"} at the agreed split.`,
      };
    }
    return {
      tag: "LIVE",
      sentence: `This co-listing is live, split ${yourShare}/${partnerShare} with ${selectedPartner?.name ?? "your partner"}.`,
      actionLabel: null as string | null,
      hint: null as string | null,
    };
  }, [dealStage, hasPartner, splitIsComplete, yourShare, partnerShare, selectedPartner, suggestedPartnerName]);

  const yourAmountCents = Math.round((CO_LISTING_ITEM.estimatedValueCents * yourShare) / 100);
  const partnerAmountCents = Math.round((CO_LISTING_ITEM.estimatedValueCents * partnerShare) / 100);

  return (
    <SafeAreaView style={styles.root}>
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={PARTNER_CANDIDATES}
        keyExtractor={(c) => c.id}
        ItemSeparatorComponent={() => <View style={styles.cardGap} />}
        renderItem={({ item }) => (
          <PartnerCard candidate={item} selected={item.id === selectedPartnerId} onSelect={choosePartner} />
        )}
        ListHeaderComponent={
          <View>
            <View style={styles.headerWrap}>
              <Text style={styles.headerTitle} accessibilityRole="header">
                Co-List & Split Revenue
              </Text>
              <Text style={styles.headerSubtitle}>
                Invite another seller to jointly list this item and agree on how the sale revenue
                is split between you.
              </Text>
            </View>

            <View style={styles.itemCard}>
              <View style={styles.itemSwatch} />
              <View style={styles.itemTextCol}>
                <Text style={styles.itemTitle}>{CO_LISTING_ITEM.title}</Text>
                <Text style={styles.itemMeta}>
                  {CO_LISTING_ITEM.category} · {CO_LISTING_ITEM.conditionLabel}
                </Text>
              </View>
              <Text style={styles.itemValue}>{formatCents(CO_LISTING_ITEM.estimatedValueCents)}</Text>
            </View>

            <View style={styles.splitSection}>
              <Text style={styles.sectionLabel}>Revenue split</Text>
              <ShareStepperRow
                label="Your share"
                value={yourShare}
                onDecrease={() => setYourShareChecked(yourShare - SHARE_STEP)}
                onIncrease={() => setYourShareChecked(yourShare + SHARE_STEP)}
              />
              <ShareStepperRow
                label="Partner's share"
                value={partnerShare}
                onDecrease={() => setPartnerShareChecked(partnerShare - SHARE_STEP)}
                onIncrease={() => setPartnerShareChecked(partnerShare + SHARE_STEP)}
              />

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Combined total</Text>
                <Text
                  style={[styles.totalValue, !splitIsComplete && styles.totalValueInvalid]}
                  accessibilityLabel={`Combined total ${splitTotal} percent`}
                >
                  {splitTotal}%
                </Text>
              </View>
              {!splitIsComplete && (
                <Text style={styles.fieldError}>
                  Split must total {REQUIRED_SPLIT_TOTAL}% — currently {splitTotal}%.
                </Text>
              )}

              <Text style={styles.payoutPreview}>
                At {formatCents(CO_LISTING_ITEM.estimatedValueCents)}, your estimated payout is{" "}
                {formatCents(yourAmountCents)} and the partner's is {formatCents(partnerAmountCents)}.
              </Text>
            </View>

            <View style={styles.partnerSectionHeader}>
              <Text style={styles.sectionLabel}>Partner seller</Text>
              {!hasPartner && <Text style={styles.fieldHelper}>Choose who you're co-listing with.</Text>}
            </View>
          </View>
        }
        ListFooterComponent={<View style={styles.listFooterSpacer} />}
      />

      <View style={styles.band} accessibilityLiveRegion="polite">
        <View
          style={[
            styles.bandTag,
            dealStage === "terms_incomplete" && styles.bandTagWarning,
            dealStage === "pending_partner_signoff" && styles.bandTagNeutral,
            dealStage === "cleared_to_publish" && styles.bandTagAccent,
            dealStage === "listing_live" && styles.bandTagSuccess,
          ]}
        >
          <Text
            style={[
              styles.bandTagText,
              dealStage === "terms_incomplete" && styles.bandTagTextWarning,
              dealStage === "pending_partner_signoff" && styles.bandTagTextNeutral,
              dealStage === "cleared_to_publish" && styles.bandTagTextAccent,
              dealStage === "listing_live" && styles.bandTagTextSuccess,
            ]}
          >
            {bandCopy.tag}
          </Text>
        </View>

        <Text style={styles.bandSentence} accessibilityRole="alert">
          {bandCopy.sentence}
        </Text>

        {bandCopy.actionLabel && (
          <Pressable
            onPress={handleBandPress}
            accessibilityRole="button"
            accessibilityLabel={bandCopy.actionLabel}
            accessibilityHint={bandCopy.hint ?? undefined}
            style={({ pressed }) => [styles.bandPrimaryButton, pressed && styles.pressedFeedback]}
          >
            <Text style={styles.bandPrimaryButtonLabel}>{bandCopy.actionLabel}</Text>
          </Pressable>
        )}

        {dealStage === "pending_partner_signoff" && !cancelConfirmOpen && (
          <Pressable
            onPress={() => setCancelConfirmOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Cancel request"
            accessibilityHint={`Opens a confirmation to withdraw this request from ${selectedPartner?.name ?? "the partner"}.`}
            hitSlop={STEPPER_HIT_SLOP}
            style={({ pressed }) => [styles.bandSecondaryButton, pressed && styles.pressedFeedback]}
          >
            <Text style={styles.bandSecondaryButtonLabel}>Cancel request</Text>
          </Pressable>
        )}

        {cancelConfirmOpen && (
          <View style={styles.cancelConfirmRow}>
            <Text style={styles.cancelConfirmText}>
              Withdraw this request from {selectedPartner?.name ?? "the partner"}? They will no
              longer see it.
            </Text>
            <View style={styles.cancelConfirmButtons}>
              <Pressable
                onPress={() => setCancelConfirmOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="Keep waiting"
                style={({ pressed }) => [styles.cancelKeepButton, pressed && styles.pressedFeedback]}
              >
                <Text style={styles.cancelKeepButtonLabel}>Keep waiting</Text>
              </Pressable>
              <Pressable
                onPress={clearPartner}
                accessibilityRole="button"
                accessibilityLabel="Withdraw request"
                accessibilityHint="Withdraws the request and clears the selected partner."
                style={({ pressed }) => [styles.cancelWithdrawButton, pressed && styles.pressedFeedback]}
              >
                <Text style={styles.cancelWithdrawButtonLabel}>Withdraw request</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.color.bg },
  list: { flex: 1 },
  listContent: { paddingHorizontal: tokens.space(5) },
  listFooterSpacer: { height: tokens.space(4) },
  cardGap: { height: tokens.space(3) },

  headerWrap: { paddingTop: tokens.space(8), paddingBottom: tokens.space(4) },
  headerTitle: { fontSize: 24, fontWeight: "800", color: tokens.color.ink, letterSpacing: -0.4 },
  headerSubtitle: { marginTop: tokens.space(1), fontSize: 13, color: tokens.color.faint, lineHeight: 18 },

  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(3),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    marginBottom: tokens.space(5),
  },
  itemSwatch: { width: 44, height: 44, borderRadius: tokens.radius.sm, backgroundColor: tokens.color.swatch2 },
  itemTextCol: { flex: 1, gap: 2 },
  itemTitle: { fontSize: 14, fontWeight: "700", color: tokens.color.ink },
  itemMeta: { fontSize: 12, color: tokens.color.faint },
  itemValue: { fontSize: 15, fontWeight: "800", color: tokens.color.ink, fontVariant: ["tabular-nums"] },

  sectionLabel: { fontSize: 12, fontWeight: "700", color: tokens.color.muted, textTransform: "uppercase", letterSpacing: 0.5 },

  splitSection: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    gap: tokens.space(3),
    marginBottom: tokens.space(5),
  },

  shareRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  shareLabel: { fontSize: 14, fontWeight: "600", color: tokens.color.ink2, flexShrink: 1 },
  shareControls: { flexDirection: "row", alignItems: "center", gap: tokens.space(3) },
  stepperButton: {
    width: 32,
    height: 32,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperButtonGlyph: { fontSize: 18, fontWeight: "700", color: tokens.color.ink },
  shareValue: {
    minWidth: 48,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "800",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    paddingTop: tokens.space(2),
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
  },
  totalLabel: { fontSize: 13, color: tokens.color.muted, fontWeight: "600" },
  totalValue: { fontSize: 16, fontWeight: "800", color: tokens.color.success, fontVariant: ["tabular-nums"] },
  totalValueInvalid: { color: tokens.color.danger },

  fieldError: { fontSize: 12, color: tokens.color.danger, lineHeight: 16 },
  fieldHelper: { fontSize: 12, color: tokens.color.warning, marginTop: 2 },

  payoutPreview: { fontSize: 12, color: tokens.color.faint, lineHeight: 17 },

  partnerSectionHeader: { marginBottom: tokens.space(3), gap: 2 },

  partnerCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    gap: 4,
    backgroundColor: tokens.color.bg,
  },
  partnerCardSelected: { borderColor: tokens.color.accent, backgroundColor: tokens.color.accentBg },
  pressedFeedback: { opacity: 0.85 },

  partnerTopRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: tokens.space(2) },
  partnerName: { fontSize: 15, fontWeight: "700", color: tokens.color.ink, flexShrink: 1 },
  selectedTag: {
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
    paddingHorizontal: tokens.space(2),
    paddingVertical: 3,
  },
  selectedTagText: { fontSize: 10, fontWeight: "800", color: tokens.color.onAccent, letterSpacing: 0.4 },
  partnerShop: { fontSize: 13, color: tokens.color.muted },
  partnerStats: { fontSize: 12, color: tokens.color.faint, fontVariant: ["tabular-nums"] },

  /* ── fixed bottom blocked-workflow band ── */
  band: {
    backgroundColor: tokens.color.bg,
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(4),
    paddingBottom: tokens.space(6),
    gap: tokens.space(2),
  },
  bandTag: {
    alignSelf: "flex-start",
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    paddingHorizontal: tokens.space(2),
    paddingVertical: 3,
  },
  bandTagText: { fontSize: 10, fontWeight: "800", letterSpacing: 0.6 },
  bandTagWarning: { backgroundColor: tokens.color.warningBg, borderColor: tokens.color.warningBorder },
  bandTagTextWarning: { color: tokens.color.warning },
  bandTagNeutral: { backgroundColor: tokens.color.bg, borderColor: tokens.color.border },
  bandTagTextNeutral: { color: tokens.color.muted },
  bandTagAccent: { backgroundColor: tokens.color.accentBg, borderColor: tokens.color.accent },
  bandTagTextAccent: { color: tokens.color.accent },
  bandTagSuccess: { backgroundColor: tokens.color.successBg, borderColor: tokens.color.successBorder },
  bandTagTextSuccess: { color: tokens.color.success },

  bandSentence: { fontSize: 14, fontWeight: "600", color: tokens.color.ink, lineHeight: 19 },

  bandPrimaryButton: {
    marginTop: tokens.space(1),
    minHeight: 48,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  bandPrimaryButtonLabel: { fontSize: 15, fontWeight: "700", color: tokens.color.onAccent },

  bandSecondaryButton: {
    minHeight: 40,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  bandSecondaryButtonLabel: { fontSize: 13, fontWeight: "600", color: tokens.color.danger },

  cancelConfirmRow: {
    marginTop: tokens.space(1),
    borderWidth: 1,
    borderColor: tokens.color.dangerBorder,
    backgroundColor: tokens.color.dangerBg,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    gap: tokens.space(2),
  },
  cancelConfirmText: { fontSize: 12, color: tokens.color.danger, lineHeight: 17, fontWeight: "600" },
  cancelConfirmButtons: { flexDirection: "row", justifyContent: "flex-end", gap: tokens.space(2) },
  cancelKeepButton: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: tokens.space(3),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelKeepButtonLabel: { fontSize: 13, fontWeight: "600", color: tokens.color.ink2 },
  cancelWithdrawButton: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: tokens.space(3),
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.danger,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelWithdrawButtonLabel: { fontSize: 13, fontWeight: "700", color: tokens.color.onAccent },
});
