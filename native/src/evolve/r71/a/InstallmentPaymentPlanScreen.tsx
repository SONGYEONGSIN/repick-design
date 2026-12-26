// Band form: blocked-workflow state machine (native/GENERATION.md §3, first form).
// A buyer must (1) pick an installment plan and (2) acknowledge the plan terms
// before the bottom band lets them confirm — it names the unmet step in a
// sentence and a tap jumps straight to it. There is exactly one live region on
// the screen: the band's outer Pressable carries accessibilityLiveRegion="polite"
// from first render onward (it is never unmounted), and only the Text inside it
// — carrying accessibilityRole="alert" — changes as the step changes. Confirming
// freezes a `confirmedSnapshot` of the chosen plan's breakdown so the receipt
// shown afterward can never drift if the underlying data were to change later.

import React from "react";
import { View, Text, Pressable, FlatList, SafeAreaView, StyleSheet } from "react-native";
import { tokens } from "../../../tokens";
import {
  checkoutItem,
  installmentPlans,
  computePlanBreakdown,
  wonLabel,
  planTermsSummary,
  planTermsFull,
  InstallmentPlan,
  PlanBreakdown,
} from "./data";

type UnmetStep = "choosePlan" | "ackTerms" | "readyToConfirm" | "settled";

interface ConfirmedSnapshot {
  plan: InstallmentPlan;
  breakdown: PlanBreakdown;
  itemPriceAtConfirmation: number;
}

function nextUnmetStep(selectedPlanId: string | null, termsAcknowledged: boolean): UnmetStep {
  if (!selectedPlanId) return "choosePlan";
  if (!termsAcknowledged) return "ackTerms";
  return "readyToConfirm";
}

export default function InstallmentPaymentPlanScreen() {
  const [selectedPlanId, setSelectedPlanId] = React.useState<string | null>(null);
  const [termsAcknowledged, setTermsAcknowledged] = React.useState(false);
  const [fullTermsOpen, setFullTermsOpen] = React.useState(false);
  const [attentionStep, setAttentionStep] = React.useState<UnmetStep | null>(null);
  const [confirmedSnapshot, setConfirmedSnapshot] = React.useState<ConfirmedSnapshot | null>(null);

  const listRef = React.useRef<FlatList<InstallmentPlan>>(null);

  const step: UnmetStep = confirmedSnapshot ? "settled" : nextUnmetStep(selectedPlanId, termsAcknowledged);

  const selectedPlan = installmentPlans.find((p) => p.id === selectedPlanId) ?? null;
  const previewBreakdown = selectedPlan ? computePlanBreakdown(checkoutItem.price, selectedPlan) : null;

  function handleSelectPlan(planId: string) {
    if (confirmedSnapshot) return;
    setSelectedPlanId(planId);
    if (attentionStep === "choosePlan") setAttentionStep(null);
  }

  function handleToggleAck() {
    if (confirmedSnapshot) return;
    setTermsAcknowledged((prev) => !prev);
    if (attentionStep === "ackTerms") setAttentionStep(null);
  }

  function handleBandPress() {
    if (step === "choosePlan") {
      setAttentionStep("choosePlan");
      listRef.current?.scrollToOffset({ offset: 0, animated: true });
    } else if (step === "ackTerms") {
      setAttentionStep("ackTerms");
      listRef.current?.scrollToEnd({ animated: true });
    } else if (step === "readyToConfirm" && selectedPlan && previewBreakdown) {
      setConfirmedSnapshot({
        plan: selectedPlan,
        breakdown: previewBreakdown,
        itemPriceAtConfirmation: checkoutItem.price,
      });
    }
  }

  const bandMessage = (() => {
    switch (step) {
      case "choosePlan":
        return "You haven't chosen a payment plan yet. Tap to jump to the plan choices.";
      case "ackTerms":
        return "Review and acknowledge the plan terms before you can confirm. Tap to jump there.";
      case "readyToConfirm":
        return selectedPlan && previewBreakdown
          ? `Ready to confirm your ${selectedPlan.installmentCount}-payment plan of ${wonLabel(previewBreakdown.perInstallment)} each. Tap to confirm.`
          : "Ready to confirm.";
      case "settled":
        return confirmedSnapshot
          ? `Plan confirmed. First installment of ${wonLabel(confirmedSnapshot.breakdown.perInstallment)} is scheduled today.`
          : "Plan confirmed.";
    }
  })();

  const bandHint = (() => {
    switch (step) {
      case "choosePlan":
        return "Scrolls up to the payment plan choices so you can pick one.";
      case "ackTerms":
        return "Scrolls down to the terms so you can review and acknowledge them.";
      case "readyToConfirm":
        return "Confirms the selected payment plan and schedules the first installment.";
      case "settled":
        return undefined;
    }
  })();

  function renderPlanRow({ item }: { item: InstallmentPlan }) {
    const breakdown = computePlanBreakdown(checkoutItem.price, item);
    const isSelected = selectedPlanId === item.id;
    const isHighlighted = attentionStep === "choosePlan" && !selectedPlanId;
    return (
      <Pressable
        onPress={() => handleSelectPlan(item.id)}
        disabled={!!confirmedSnapshot}
        accessibilityRole="radio"
        accessibilityState={{ selected: isSelected, disabled: !!confirmedSnapshot }}
        accessibilityLabel={`${item.installmentCount} payments of ${wonLabel(breakdown.perInstallment)} each, ${item.cadenceLabel.toLowerCase()}${breakdown.feeAmount > 0 ? `, includes a ${wonLabel(breakdown.feeAmount)} plan fee` : ", no plan fee"}`}
        style={({ pressed }) => [
          styles.planRow,
          isSelected && styles.planRowSelected,
          isHighlighted && styles.planRowHighlighted,
          pressed && styles.planRowPressed,
          confirmedSnapshot && !isSelected && styles.planRowDisabled,
        ]}
      >
        <View style={styles.planRadioOuter}>
          {isSelected && <View style={styles.planRadioInner} />}
        </View>
        <View style={styles.planRowBody}>
          <Text style={styles.planRowTitle}>{item.installmentCount} payments</Text>
          <Text style={styles.planRowSub}>{item.cadenceLabel} · {wonLabel(breakdown.perInstallment)} each</Text>
          <Text style={styles.planRowFee}>
            {breakdown.feeAmount > 0 ? `Includes a ${wonLabel(breakdown.feeAmount)} plan fee` : "No plan fee"}
          </Text>
        </View>
        <Text style={[styles.planRowTotal, styles.tabular]}>{wonLabel(breakdown.totalPayable)}</Text>
      </Pressable>
    );
  }

  const listHeader = (
    <View>
      <Text accessibilityRole="header" style={styles.screenTitle}>Make a Payment Plan</Text>
      <View style={styles.itemCard}>
        <Text style={styles.itemTitle}>{checkoutItem.title}</Text>
        <Text style={styles.itemSeller}>Sold by {checkoutItem.seller}</Text>
        <Text style={[styles.itemPrice, styles.tabular]}>{wonLabel(checkoutItem.price)}</Text>
        <View style={styles.eligibilityPill}>
          <Text style={styles.eligibilityPillText}>Eligible for payment plans</Text>
        </View>
      </View>

      {confirmedSnapshot && (
        <View style={styles.confirmedCard}>
          <Text style={styles.confirmedCardTitle}>Plan confirmed</Text>
          <Text style={styles.confirmedCardBody}>
            {confirmedSnapshot.plan.installmentCount} payments of {wonLabel(confirmedSnapshot.breakdown.perInstallment)}, {wonLabel(confirmedSnapshot.breakdown.finalInstallment)} on the last payment. First installment is scheduled today.
          </Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>Choose a plan</Text>
    </View>
  );

  const listFooter = (
    <View>
      <Text style={styles.sectionTitle}>Review the terms</Text>
      <Pressable
        onPress={handleToggleAck}
        disabled={!!confirmedSnapshot}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: termsAcknowledged, disabled: !!confirmedSnapshot }}
        accessibilityLabel="I have read and agree to the installment plan terms"
        style={({ pressed }) => [
          styles.ackRow,
          attentionStep === "ackTerms" && !termsAcknowledged && styles.ackRowHighlighted,
          pressed && styles.ackRowPressed,
          confirmedSnapshot && styles.ackRowDisabled,
        ]}
      >
        <View style={[styles.checkboxBox, termsAcknowledged && styles.checkboxBoxChecked]}>
          {termsAcknowledged && <View style={styles.checkboxMark} />}
        </View>
        <View style={styles.ackRowBody}>
          <Text style={styles.ackRowTitle}>I have read and agree to the plan terms</Text>
          <Text style={styles.ackRowSummary}>{planTermsSummary}</Text>
        </View>
      </Pressable>

      <Pressable
        onPress={() => setFullTermsOpen((prev) => !prev)}
        accessibilityRole="button"
        accessibilityState={{ expanded: fullTermsOpen }}
        accessibilityLabel={fullTermsOpen ? "Hide the full plan agreement" : "Show the full plan agreement"}
        accessibilityHint="Expands or collapses the full agreement text on this screen; nothing opens separately."
        style={({ pressed }) => [styles.expandRow, pressed && styles.expandRowPressed]}
      >
        <Text style={styles.expandRowText}>{fullTermsOpen ? "Hide full agreement" : "View full agreement"}</Text>
      </Pressable>
      {fullTermsOpen && (
        <View style={styles.fullTermsBox}>
          <Text style={styles.fullTermsText}>{planTermsFull}</Text>
        </View>
      )}

      <View style={styles.footerSpacer} />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        ref={listRef}
        data={installmentPlans}
        keyExtractor={(item) => item.id}
        renderItem={renderPlanRow}
        ListHeaderComponent={listHeader}
        ListFooterComponent={listFooter}
        contentContainerStyle={styles.listContent}
      />
      <Pressable
        onPress={handleBandPress}
        disabled={step === "settled"}
        accessibilityRole="button"
        accessibilityLiveRegion="polite"
        accessibilityState={{ disabled: step === "settled" }}
        accessibilityHint={bandHint}
        style={({ pressed }) => [
          styles.band,
          step === "readyToConfirm" && styles.bandReadyState,
          step === "settled" && styles.bandSettledState,
          pressed && step !== "settled" && styles.bandPressed,
        ]}
      >
        <Text accessibilityRole="alert" style={[styles.bandText, step === "settled" && styles.bandTextSettled]}>
          {bandMessage}
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}

const SPACE = tokens.space;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  listContent: {
    paddingHorizontal: SPACE(4),
    paddingTop: SPACE(4),
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: SPACE(4),
  },
  itemCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: SPACE(4),
    marginBottom: SPACE(5),
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  itemSeller: {
    fontSize: 13,
    color: tokens.color.muted,
    marginTop: SPACE(1),
  },
  itemPrice: {
    fontSize: 20,
    fontWeight: "700",
    color: tokens.color.ink,
    marginTop: SPACE(3),
    fontVariant: ["tabular-nums"],
  },
  eligibilityPill: {
    alignSelf: "flex-start",
    backgroundColor: tokens.color.accentBg,
    borderRadius: tokens.radius.sm,
    paddingHorizontal: SPACE(2.5),
    paddingVertical: SPACE(1),
    marginTop: SPACE(3),
  },
  eligibilityPillText: {
    fontSize: 12,
    fontWeight: "600",
    color: tokens.color.accent,
  },
  confirmedCard: {
    backgroundColor: tokens.color.successBg,
    borderColor: tokens.color.successBorder,
    borderWidth: 1,
    borderRadius: tokens.radius.md,
    padding: SPACE(4),
    marginBottom: SPACE(5),
  },
  confirmedCardTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.success,
  },
  confirmedCardBody: {
    fontSize: 13,
    color: tokens.color.ink2,
    marginTop: SPACE(1),
    lineHeight: 19,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: SPACE(3),
  },
  planRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: SPACE(4),
    marginBottom: SPACE(3),
    minHeight: 44,
  },
  planRowSelected: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accentBg,
  },
  planRowHighlighted: {
    borderColor: tokens.color.accent,
    borderWidth: 2,
  },
  planRowPressed: {
    opacity: 0.75,
  },
  planRowDisabled: {
    opacity: 0.5,
  },
  planRadioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: tokens.color.faint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACE(3),
  },
  planRadioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: tokens.color.accent,
  },
  planRowBody: {
    flex: 1,
  },
  planRowTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  planRowSub: {
    fontSize: 13,
    color: tokens.color.muted,
    marginTop: SPACE(0.5),
    fontVariant: ["tabular-nums"],
  },
  planRowFee: {
    fontSize: 12,
    color: tokens.color.faint,
    marginTop: SPACE(0.5),
  },
  planRowTotal: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink2,
    marginLeft: SPACE(2),
  },
  ackRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: SPACE(4),
    minHeight: 44,
  },
  ackRowHighlighted: {
    borderColor: tokens.color.accent,
    borderWidth: 2,
  },
  ackRowPressed: {
    opacity: 0.75,
  },
  ackRowDisabled: {
    opacity: 0.5,
  },
  checkboxBox: {
    width: 22,
    height: 22,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: tokens.color.faint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACE(3),
    marginTop: SPACE(0.5),
  },
  checkboxBoxChecked: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  checkboxMark: {
    width: 10,
    height: 10,
    borderRadius: 2,
    backgroundColor: tokens.color.onAccent,
  },
  ackRowBody: {
    flex: 1,
  },
  ackRowTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  ackRowSummary: {
    fontSize: 12,
    color: tokens.color.muted,
    marginTop: SPACE(1),
    lineHeight: 17,
  },
  expandRow: {
    minHeight: 44,
    justifyContent: "center",
    paddingVertical: SPACE(2),
    marginTop: SPACE(1),
  },
  expandRowPressed: {
    opacity: 0.6,
  },
  expandRowText: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.accent,
  },
  fullTermsBox: {
    backgroundColor: tokens.color.accentBg,
    borderRadius: tokens.radius.md,
    padding: SPACE(4),
    marginBottom: SPACE(2),
  },
  fullTermsText: {
    fontSize: 12,
    color: tokens.color.ink2,
    lineHeight: 18,
  },
  footerSpacer: {
    height: SPACE(24),
  },
  band: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: 64,
    backgroundColor: tokens.color.ink,
    paddingHorizontal: SPACE(4),
    paddingVertical: SPACE(3),
    justifyContent: "center",
  },
  bandReadyState: {
    backgroundColor: tokens.color.accent,
  },
  bandSettledState: {
    backgroundColor: tokens.color.successBg,
    borderTopWidth: 1,
    borderTopColor: tokens.color.successBorder,
  },
  bandPressed: {
    opacity: 0.85,
  },
  bandText: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.onInk,
    lineHeight: 19,
  },
  bandTextSettled: {
    color: tokens.color.success,
  },
  tabular: {
    fontVariant: ["tabular-nums"],
  },
});
