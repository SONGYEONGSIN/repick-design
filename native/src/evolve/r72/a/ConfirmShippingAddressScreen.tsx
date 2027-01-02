// native/src/evolve/r72/a/ConfirmShippingAddressScreen.tsx — auto-native-r72 candidate a.
//
// Domain: "Confirm Shipping to an Unverified/Mismatched Address" — a one-off,
// ship-time decision point. This is NOT account address management (that is
// "Saved Addresses" elsewhere in this catalog); there is no address book, no
// editing, no list of rows. A single order's buyer-entered address failed the
// carrier's verification check, and the seller — about to ship — must look at
// the carrier's suggested correction and immediately decide one of two things:
// ship to the address exactly as entered, or ask the buyer to fix it first.
//
// Band mechanism (GENERATION.md §3, the r13/a destructive-confirmation-row
// precedent, reused as a FORM only — style keys, copy and control flow below
// are written fresh for this screen):
//   - The bottom strip is permanently mounted (never unmounted across phases)
//     and carries accessibilityLiveRegion="polite" the whole time.
//   - "Request Correction" is the safe default: it is not destructive, so it
//     settles immediately, no extra confirmation step.
//   - "Ship Anyway" IS the destructive action (shipping to an address the
//     carrier could not verify, which can't be recalled once a label prints).
//     Pressing it does not ship anything — it flips the strip in place into a
//     Cancel / Ship Anyway two-button confirmation row. Only the final tap on
//     that second row actually commits.
//   - Exactly one sentence carries accessibilityRole="alert" at a time: the
//     confirmation question when the strip flips, and the outcome headline
//     once a decision settles. Nothing else in the strip is alert-flagged.
import React, { useCallback, useState } from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  ADDRESS_FIELD_ORDER,
  CARRIER_NAME,
  DECISION_RECORDED_AT,
  ENTERED_ADDRESS,
  SHIPMENT_ORDER,
  SUGGESTED_ADDRESS,
  fieldsDiffer,
  type AddressFields,
} from "./data";

type Phase =
  | "awaiting-decision"
  | "confirming-ship-anyway"
  | "correction-requested"
  | "shipped-as-entered";

type SettledDecision = {
  phase: "correction-requested" | "shipped-as-entered";
  // Frozen at the moment of commit — the outcome text below reads only from
  // this snapshot, never from ENTERED_ADDRESS directly, so the message can
  // never silently drift if anything upstream were to change later.
  address: AddressFields;
};

export default function ConfirmShippingAddressScreen() {
  const [phase, setPhase] = useState<Phase>("awaiting-decision");
  const [settled, setSettled] = useState<SettledDecision | null>(null);

  const requestCorrection = useCallback(() => {
    setSettled({ phase: "correction-requested", address: ENTERED_ADDRESS });
    setPhase("correction-requested");
  }, []);

  const beginShipAnywayConfirm = useCallback(() => {
    setPhase("confirming-ship-anyway");
  }, []);

  const backOutOfShipAnyway = useCallback(() => {
    setPhase("awaiting-decision");
  }, []);

  const finalizeShipAnyway = useCallback(() => {
    setSettled({ phase: "shipped-as-entered", address: ENTERED_ADDRESS });
    setPhase("shipped-as-entered");
  }, []);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.screenHeading} accessibilityRole="header">
          Address Verification Mismatch
        </Text>
        <Text style={styles.screenSubheading}>
          Order {SHIPMENT_ORDER.orderNumber} · {SHIPMENT_ORDER.itemName}
        </Text>
        <Text style={styles.buyerLine}>Buyer: {SHIPMENT_ORDER.buyerName}</Text>

        <View style={styles.carrierNotice}>
          <View style={styles.carrierNoticeBadge} importantForAccessibility="no-hide-descendants">
            <Text style={styles.carrierNoticeBadgeText}>!</Text>
          </View>
          <Text style={styles.carrierNoticeText}>
            {CARRIER_NAME} could not verify this address as entered. Compare it with the
            suggested correction below before this order ships.
          </Text>
        </View>

        <AddressCard title="Address as entered" accent={false}>
          <Text style={styles.addressRecipient}>{ENTERED_ADDRESS.recipient}</Text>
          {ADDRESS_FIELD_ORDER.map(({ key, label }) => (
            <View key={key} style={styles.addressLine}>
              <Text style={styles.addressLineLabel}>{label}</Text>
              <Text style={styles.addressLineValue}>{ENTERED_ADDRESS[key]}</Text>
            </View>
          ))}
        </AddressCard>

        <AddressCard title={`${CARRIER_NAME}-suggested correction`} accent>
          <Text style={styles.addressRecipient}>{SUGGESTED_ADDRESS.recipient}</Text>
          {ADDRESS_FIELD_ORDER.map(({ key, label }) => {
            const changed = fieldsDiffer(ENTERED_ADDRESS, SUGGESTED_ADDRESS, key);
            return (
              <View key={key} style={styles.addressLine}>
                <Text style={styles.addressLineLabel}>{label}</Text>
                <View style={styles.addressLineValueGroup}>
                  <Text style={changed ? styles.addressLineValueChanged : styles.addressLineValue}>
                    {SUGGESTED_ADDRESS[key]}
                  </Text>
                  {changed ? (
                    <Text style={styles.addressLineWas}>(entered: {ENTERED_ADDRESS[key]})</Text>
                  ) : null}
                </View>
              </View>
            );
          })}
        </AddressCard>
      </ScrollView>

      <View style={styles.actionStrip} accessibilityLiveRegion="polite">
        {phase === "awaiting-decision" ? (
          <>
            <Text style={styles.actionStripLede}>Choose how to proceed with this shipment.</Text>
            <View style={styles.actionStripRow}>
              <Pressable
                onPress={requestCorrection}
                accessibilityRole="button"
                accessibilityLabel="Request correction"
                accessibilityHint="Asks the buyer to confirm or fix their address before this order ships. Does not ship the order."
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={({ pressed }) => [styles.correctionButton, pressed && styles.pressedDim]}
              >
                <Text style={styles.correctionButtonText}>Request Correction</Text>
              </Pressable>
              <Pressable
                onPress={beginShipAnywayConfirm}
                accessibilityRole="button"
                accessibilityLabel="Ship anyway"
                accessibilityHint="Opens a confirmation to ship to the address exactly as entered, without carrier verification."
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={({ pressed }) => [styles.shipAnywayButton, pressed && styles.pressedDim]}
              >
                <Text style={styles.shipAnywayButtonText}>Ship Anyway</Text>
              </Pressable>
            </View>
          </>
        ) : null}

        {phase === "confirming-ship-anyway" ? (
          <>
            <Text style={styles.actionStripAlertText} accessibilityRole="alert">
              Ship to the address exactly as entered? Once the label prints, this can't be
              undone.
            </Text>
            <View style={styles.actionStripRow}>
              <Pressable
                onPress={backOutOfShipAnyway}
                accessibilityRole="button"
                accessibilityLabel="Cancel"
                accessibilityHint="Backs out of shipping to the unverified address and returns to the decision."
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={({ pressed }) => [styles.backOutButton, pressed && styles.pressedDim]}
              >
                <Text style={styles.backOutButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={finalizeShipAnyway}
                accessibilityRole="button"
                accessibilityLabel="Confirm, ship anyway"
                accessibilityHint="Finalizes shipping to the address exactly as entered, unverified. This can't be undone."
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={({ pressed }) => [styles.finalizeShipButton, pressed && styles.pressedDim]}
              >
                <Text style={styles.finalizeShipButtonText}>Ship Anyway</Text>
              </Pressable>
            </View>
          </>
        ) : null}

        {phase === "correction-requested" && settled ? (
          <>
            <Text style={styles.actionStripAlertText} accessibilityRole="alert">
              Correction requested.
            </Text>
            <Text style={styles.actionStripDetail}>
              {SHIPMENT_ORDER.buyerName} will be asked to confirm their address before "
              {SHIPMENT_ORDER.itemName}" ships. Recorded {DECISION_RECORDED_AT}.
            </Text>
          </>
        ) : null}

        {phase === "shipped-as-entered" && settled ? (
          <>
            <Text style={styles.actionStripAlertText} accessibilityRole="alert">
              Shipping to the address as entered.
            </Text>
            <Text style={styles.actionStripDetail}>
              This order will ship to {settled.address.street}, {settled.address.unit},
              unverified. Recorded {DECISION_RECORDED_AT}.
            </Text>
          </>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

function AddressCard({
  title,
  accent,
  children,
}: {
  title: string;
  accent: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={[styles.addressCard, accent && styles.addressCardAccent]}>
      <Text style={styles.addressCardTitle}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(4),
    paddingBottom: tokens.space(6),
  },
  screenHeading: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  screenSubheading: {
    marginTop: tokens.space(1),
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink2,
  },
  buyerLine: {
    marginTop: tokens.space(1),
    fontSize: 13,
    color: tokens.color.muted,
  },
  carrierNotice: {
    marginTop: tokens.space(4),
    flexDirection: "row",
    alignItems: "flex-start",
    gap: tokens.space(2),
    padding: tokens.space(3),
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.warningBg,
    borderWidth: 1,
    borderColor: tokens.color.warningBorder,
  },
  carrierNoticeBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: tokens.color.warning,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  carrierNoticeBadgeText: {
    color: tokens.color.onAccent,
    fontSize: 13,
    fontWeight: "800",
  },
  carrierNoticeText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink2,
  },
  addressCard: {
    marginTop: tokens.space(4),
    padding: tokens.space(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  addressCardAccent: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accentBg,
  },
  addressCardTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.faint,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginBottom: tokens.space(2),
  },
  addressRecipient: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  addressLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: tokens.space(1),
  },
  addressLineLabel: {
    width: 56,
    fontSize: 13,
    color: tokens.color.faint,
  },
  addressLineValueGroup: {
    flex: 1,
    alignItems: "flex-end",
  },
  addressLineValue: {
    flex: 1,
    textAlign: "right",
    fontSize: 15,
    color: tokens.color.ink2,
  },
  addressLineValueChanged: {
    textAlign: "right",
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.accent,
  },
  addressLineWas: {
    marginTop: 2,
    fontSize: 12,
    color: tokens.color.faint,
  },
  actionStrip: {
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(4),
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    gap: tokens.space(2),
  },
  actionStripLede: {
    fontSize: 14,
    color: tokens.color.muted,
  },
  actionStripAlertText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
    lineHeight: 20,
  },
  actionStripDetail: {
    fontSize: 13,
    color: tokens.color.muted,
    lineHeight: 18,
  },
  actionStripRow: {
    flexDirection: "row",
    gap: tokens.space(3),
  },
  correctionButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: tokens.space(3),
    paddingHorizontal: tokens.space(3),
  },
  correctionButtonText: {
    color: tokens.color.onAccent,
    fontSize: 15,
    fontWeight: "700",
  },
  shipAnywayButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.warning,
    backgroundColor: tokens.color.bg,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: tokens.space(3),
    paddingHorizontal: tokens.space(3),
  },
  shipAnywayButtonText: {
    color: tokens.color.warning,
    fontSize: 15,
    fontWeight: "700",
  },
  backOutButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: tokens.space(3),
    paddingHorizontal: tokens.space(3),
  },
  backOutButtonText: {
    color: tokens.color.ink2,
    fontSize: 15,
    fontWeight: "700",
  },
  finalizeShipButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.danger,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: tokens.space(3),
    paddingHorizontal: tokens.space(3),
  },
  finalizeShipButtonText: {
    color: tokens.color.onAccent,
    fontSize: 15,
    fontWeight: "700",
  },
  pressedDim: {
    opacity: 0.85,
  },
});
