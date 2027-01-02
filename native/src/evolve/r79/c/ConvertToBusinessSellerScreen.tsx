// native/src/evolve/r79/c/ConvertToBusinessSellerScreen.tsx
//
// "Convert to a Business Seller Account" — an individual seller account
// upgrades to a business/professional tier. This is an eligibility-gated,
// IRREVERSIBLE account-type conversion with a before/after comparison, not
// a recurring form submission:
//
//   ineligible -> incomplete -> ready -> confirming -> converted
//
// `ineligible` is a real, derived state (every ELIGIBILITY_REQUIREMENTS item
// must be met) — this seller's dummy data happens to satisfy all of them, so
// the demo walks the full happy path, but the branch is genuinely evaluated,
// not hardcoded away.
//
// Deliberately different in mechanism from r76/a (Submit Seller Tax
// Withholding Information), which models a resubmit/reject review loop that
// a seller can repeat indefinitely:
//   - here, `converted` is terminal. There is no "resubmit" or "undo" path —
//     the Cancel button on the confirm step only returns to `ready`, it never
//     reopens a completed conversion.
//   - the payoff of converting is a standing before/after comparison table
//     (individual vs. business terms), not a hold/verify status pill.
//   - the "jump to the next incomplete field" control scrolls using
//     `measureLayout` against the ScrollView node directly, and clears its
//     highlight when that field becomes valid (not on a fixed timer) — see
//     jumpToField/useEffect below. r76/a (and two older evolve screens)
//     capture a single onLayout.y relative to the field's immediate parent
//     and clear the highlight via `HIGHLIGHT_DURATION_MS` + setTimeout; that
//     idiom is intentionally not reused here.
//
// See candidates/c.md for the brief gaps this screen had to resolve.

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  SafeAreaView,
  ScrollView,
  TextInput,
  StyleSheet,
  findNodeHandle,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  ACCOUNT_PROFILE,
  BUSINESS_TYPE_OPTIONS,
  ELIGIBILITY_REQUIREMENTS,
  FEE_COMPARISON_ROWS,
  CONVERSION_EFFECTIVE_DATE_LABEL,
  businessTypeLabel,
  type BusinessTypeKey,
  type BusinessTypeOption,
  type ComparisonRow,
  type EligibilityRequirement,
} from "./data";

type RequiredFieldKey = "legalBusinessName" | "businessType" | "taxId" | "businessAddress";

const REQUIRED_FIELD_ORDER: RequiredFieldKey[] = [
  "legalBusinessName",
  "businessType",
  "taxId",
  "businessAddress",
];

const FIELD_DISPLAY_LABEL: Record<RequiredFieldKey, string> = {
  legalBusinessName: "your legal business name",
  businessType: "your business type",
  taxId: "your Employer Identification Number",
  businessAddress: "your business address",
};

// Stage this screen is in. "ineligible" and "converted" are both terminal
// with respect to the form — one because there's nothing to fill in yet,
// the other because the conversion already happened and can't be redone.
type Stage = "ineligible" | "incomplete" | "ready" | "confirming" | "converted";

export default function ConvertToBusinessSellerScreen() {
  const [legalBusinessName, setLegalBusinessName] = useState("");
  const [businessType, setBusinessType] = useState<BusinessTypeKey | null>(null);
  const [taxId, setTaxId] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [highlightedField, setHighlightedField] = useState<RequiredFieldKey | null>(null);
  // The only non-derived "progress" state. Moves forward only: form ->
  // confirming -> converted. Cancel from confirming goes back to form, but
  // once converted there is no handler anywhere that moves it backward.
  const [phase, setPhase] = useState<"form" | "confirming" | "converted">("form");

  const scrollRef = useRef<ScrollView | null>(null);
  const fieldNodeRefs = useRef<Partial<Record<RequiredFieldKey, View | null>>>({});

  const isEligible = ELIGIBILITY_REQUIREMENTS.every((requirement) => requirement.met);
  const firstUnmetRequirement: EligibilityRequirement | undefined = ELIGIBILITY_REQUIREMENTS.find(
    (requirement) => !requirement.met,
  );

  const isFieldComplete = useCallback(
    (key: RequiredFieldKey): boolean => {
      if (key === "legalBusinessName") return legalBusinessName.trim().length > 0;
      if (key === "businessType") return businessType !== null;
      if (key === "taxId") return taxId.length === 9;
      return businessAddress.trim().length >= 10;
    },
    [legalBusinessName, businessType, taxId, businessAddress],
  );

  const getNextIncompleteField = useCallback((): RequiredFieldKey | null => {
    for (const key of REQUIRED_FIELD_ORDER) {
      if (!isFieldComplete(key)) return key;
    }
    return null;
  }, [isFieldComplete]);

  const nextIncompleteField = getNextIncompleteField();
  const isFormComplete = nextIncompleteField === null;

  let stage: Stage;
  if (!isEligible) {
    stage = "ineligible";
  } else if (phase === "converted") {
    stage = "converted";
  } else if (phase === "confirming") {
    stage = "confirming";
  } else if (isFormComplete) {
    stage = "ready";
  } else {
    stage = "incomplete";
  }

  // Clears a field's highlight once it becomes valid — driven by the edit
  // itself, not a fixed-duration timer.
  useEffect(() => {
    if (highlightedField && isFieldComplete(highlightedField)) {
      setHighlightedField(null);
    }
  }, [highlightedField, isFieldComplete]);

  const jumpToField = useCallback((key: RequiredFieldKey) => {
    const fieldNode = fieldNodeRefs.current[key];
    const scrollNode = scrollRef.current;
    if (fieldNode && scrollNode) {
      const scrollHandle = findNodeHandle(scrollNode);
      if (scrollHandle) {
        (fieldNode as unknown as {
          measureLayout: (
            handle: number,
            onSuccess: (x: number, y: number) => void,
            onFail: () => void,
          ) => void;
        }).measureLayout(
          scrollHandle,
          (_x: number, y: number) => {
            scrollNode.scrollTo({ y: Math.max(y - tokens.space(6), 0), animated: true });
          },
          () => {},
        );
      }
    }
    setHighlightedField(key);
  }, []);

  const handleBandPress = useCallback(() => {
    if (stage === "ineligible") return; // band is non-pressable in this stage
    if (stage === "incomplete") {
      if (nextIncompleteField) jumpToField(nextIncompleteField);
      return;
    }
    if (stage === "ready") {
      setPhase("confirming");
    }
  }, [stage, nextIncompleteField, jumpToField]);

  const handleCancelConfirm = useCallback(() => {
    setPhase("form");
  }, []);

  const handleConfirmConversion = useCallback(() => {
    setPhase("converted");
  }, []);

  const accountTypeLabel = stage === "converted" ? "Business" : ACCOUNT_PROFILE.currentAccountTypeLabel;
  const isConverted = stage === "converted";

  // ---- single live-region banner, covering every stage transition ----
  let bannerText = "";
  if (stage === "ineligible" && firstUnmetRequirement) {
    bannerText = `This account doesn't yet qualify for business conversion: ${firstUnmetRequirement.label}. ${firstUnmetRequirement.detail}`;
  } else if (stage === "incomplete") {
    bannerText = "Eligible to convert. Finish the required business details below to continue.";
  } else if (stage === "ready") {
    bannerText =
      "All required business details are complete. Converting replaces your Individual seller profile and can't be undone.";
  } else if (stage === "confirming") {
    bannerText =
      "Confirm business conversion. This replaces your Individual seller profile with a Business seller profile and can't be undone.";
  } else {
    bannerText = `Converted on ${CONVERSION_EFFECTIVE_DATE_LABEL} — this account is now a Business seller account. The terms below reflect what's in effect now.`;
  }

  const statusLabel =
    stage === "ineligible"
      ? "Not eligible"
      : stage === "incomplete"
      ? "Eligible — incomplete"
      : stage === "ready"
      ? "Ready to convert"
      : stage === "confirming"
      ? "Confirm to continue"
      : "Converted";

  const statusPillStyle =
    stage === "converted"
      ? [styles.statusPill, styles.statusPillSuccess]
      : stage === "ineligible"
      ? [styles.statusPill, styles.statusPillDanger]
      : stage === "confirming"
      ? [styles.statusPill, styles.statusPillWarning]
      : [styles.statusPill, styles.statusPillNeutral];

  const statusPillTextStyle =
    stage === "converted"
      ? [styles.statusPillText, styles.statusPillTextSuccess]
      : stage === "ineligible"
      ? [styles.statusPillText, styles.statusPillTextDanger]
      : stage === "confirming"
      ? [styles.statusPillText, styles.statusPillTextWarning]
      : [styles.statusPillText, styles.statusPillTextNeutral];

  const editable = stage === "incomplete" || stage === "ready";

  const renderEligibilityRow = useCallback(
    ({ item }: { item: EligibilityRequirement }) => (
      <View style={styles.eligibilityRow}>
        <View
          style={[
            styles.eligibilityMark,
            item.met ? styles.eligibilityMarkMet : styles.eligibilityMarkUnmet,
          ]}
        >
          {item.met ? (
            <View style={styles.checkmark}>
              <View style={styles.checkmarkShort} />
              <View style={styles.checkmarkLong} />
            </View>
          ) : (
            <Text style={styles.eligibilityMarkDash}>—</Text>
          )}
        </View>
        <View style={styles.eligibilityTextCol}>
          <Text style={styles.eligibilityLabel}>{item.label}</Text>
          <Text style={styles.eligibilityDetail}>{item.detail}</Text>
        </View>
      </View>
    ),
    [],
  );

  const renderBusinessTypeOption = useCallback(
    ({ item }: { item: BusinessTypeOption }) => {
      const selected = businessType === item.key;
      return (
        <Pressable
          onPress={() => setBusinessType(item.key)}
          disabled={!editable}
          accessibilityRole="radio"
          accessibilityState={{ checked: selected, disabled: !editable }}
          accessibilityLabel={item.label}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          style={[styles.radioRow, selected ? styles.radioRowSelected : null]}
        >
          <View style={[styles.radioCircle, selected ? styles.radioCircleSelected : null]}>
            {selected ? <View style={styles.radioCircleDot} /> : null}
          </View>
          <View style={styles.radioTextCol}>
            <Text style={styles.radioLabel}>{item.label}</Text>
            <Text style={styles.radioDetail}>{item.detail}</Text>
          </View>
        </Pressable>
      );
    },
    [businessType, editable],
  );

  const renderComparisonRow = useCallback(
    ({ item }: { item: ComparisonRow }) => (
      <View style={styles.comparisonRow}>
        <Text style={styles.comparisonLabel}>{item.label}</Text>
        <View style={styles.comparisonValues}>
          <View style={styles.comparisonColumn}>
            <Text style={styles.comparisonColumnHeading}>
              {isConverted ? "Before" : "Individual (current)"}
            </Text>
            <Text style={styles.comparisonColumnValueMuted}>{item.individualValue}</Text>
          </View>
          <View style={styles.comparisonColumn}>
            <Text style={styles.comparisonColumnHeading}>
              {isConverted ? "Now" : "Business (after converting)"}
            </Text>
            <Text style={styles.comparisonColumnValueAccent}>{item.businessValue}</Text>
          </View>
        </View>
      </View>
    ),
    [isConverted],
  );

  // ---- bottom band: a genuine state-machine control, only present while
  // there is something blocking the next step. No band once confirming
  // (the live region above takes over as the action surface) or converted
  // (nothing left to do).
  let bandVisible = true;
  let bandPressable = true;
  let bandHeadline = "";
  let bandCta = "";
  let bandHint = "";

  if (stage === "ineligible") {
    bandPressable = false;
    bandHeadline = firstUnmetRequirement
      ? `Not yet eligible: ${firstUnmetRequirement.label}.`
      : "Not yet eligible for business conversion.";
  } else if (stage === "incomplete") {
    bandHeadline = `Finish ${FIELD_DISPLAY_LABEL[nextIncompleteField as RequiredFieldKey]} to continue.`;
    bandCta = "Continue";
    bandHint = "Scrolls to the next required field that still needs to be completed.";
  } else if (stage === "ready") {
    bandHeadline = "All required business details are complete. Converting can't be undone.";
    bandCta = "Review and convert";
    bandHint = "Opens the confirmation step above. Nothing is converted yet.";
  } else {
    bandVisible = false;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text accessibilityRole="header" style={styles.heading}>
            Convert to a Business Seller Account
          </Text>
          <Text style={styles.subhead}>
            Switch {ACCOUNT_PROFILE.sellerName}'s account from an Individual seller profile to a Business
            seller profile. This changes your fee schedule and unlocks bulk tools, and it can't be reversed
            once confirmed.
          </Text>

          <View style={styles.accountTypeRow}>
            <Text style={styles.accountTypeRowLabel}>Account type</Text>
            <View
              style={[
                styles.accountTypePill,
                isConverted ? styles.accountTypePillBusiness : styles.accountTypePillIndividual,
              ]}
            >
              <Text
                style={[
                  styles.accountTypePillText,
                  isConverted ? styles.accountTypePillTextBusiness : styles.accountTypePillTextIndividual,
                ]}
              >
                {accountTypeLabel}
              </Text>
            </View>
          </View>

          <View style={styles.liveRegion} accessibilityLiveRegion="polite">
            <View style={statusPillStyle}>
              <Text style={statusPillTextStyle}>{statusLabel}</Text>
            </View>
            <Text accessibilityRole="alert" style={styles.bannerText}>
              {bannerText}
            </Text>

            {stage === "confirming" ? (
              <View style={styles.confirmButtonRow}>
                <Pressable
                  onPress={handleCancelConfirm}
                  accessibilityRole="button"
                  accessibilityLabel="Cancel"
                  accessibilityHint="Returns to the business details form. Nothing is converted."
                  style={styles.cancelButton}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={handleConfirmConversion}
                  accessibilityRole="button"
                  accessibilityLabel="Confirm conversion"
                  accessibilityHint="Converts this account to a Business seller account. This can't be undone."
                  style={styles.confirmButton}
                >
                  <Text style={styles.confirmButtonText}>Confirm conversion</Text>
                </Pressable>
              </View>
            ) : null}
          </View>

          {stage !== "converted" ? (
            <View style={styles.section}>
              <Text style={styles.sectionHeading}>Eligibility</Text>
              <FlatList
                data={ELIGIBILITY_REQUIREMENTS}
                keyExtractor={(item) => item.key}
                renderItem={renderEligibilityRow}
                scrollEnabled={false}
              />
            </View>
          ) : null}

          {isEligible ? (
            <View style={styles.section}>
              <Text style={styles.sectionHeading}>Required business details</Text>

              {editable ? (
                <>
                  <View
                    ref={(node) => {
                      fieldNodeRefs.current.legalBusinessName = node;
                    }}
                    style={[
                      styles.fieldBlock,
                      highlightedField === "legalBusinessName" ? styles.fieldHighlight : null,
                    ]}
                  >
                    <Text style={styles.fieldLabel}>Legal business name *</Text>
                    <TextInput
                      value={legalBusinessName}
                      onChangeText={setLegalBusinessName}
                      placeholder="Legal business name"
                      placeholderTextColor={tokens.color.faint}
                      accessibilityLabel="Legal business name"
                      style={styles.textInput}
                    />
                  </View>

                  <View
                    ref={(node) => {
                      fieldNodeRefs.current.businessType = node;
                    }}
                    style={[
                      styles.fieldBlock,
                      highlightedField === "businessType" ? styles.fieldHighlight : null,
                    ]}
                  >
                    <Text style={styles.fieldLabel}>Business type *</Text>
                    <View accessibilityRole="radiogroup" accessibilityLabel="Business type">
                      <FlatList
                        data={BUSINESS_TYPE_OPTIONS}
                        keyExtractor={(item) => item.key}
                        renderItem={renderBusinessTypeOption}
                        scrollEnabled={false}
                      />
                    </View>
                  </View>

                  <View
                    ref={(node) => {
                      fieldNodeRefs.current.taxId = node;
                    }}
                    style={[styles.fieldBlock, highlightedField === "taxId" ? styles.fieldHighlight : null]}
                  >
                    <Text style={styles.fieldLabel}>Employer Identification Number (EIN) *</Text>
                    <TextInput
                      value={taxId}
                      onChangeText={(text) => setTaxId(text.replace(/[^0-9]/g, "").slice(0, 9))}
                      placeholder="123456789"
                      placeholderTextColor={tokens.color.faint}
                      keyboardType="number-pad"
                      maxLength={9}
                      accessibilityLabel="Employer Identification Number, 9 digits, no dashes"
                      style={styles.textInput}
                    />
                    <Text style={styles.fieldHelperText}>9 digits, no dashes.</Text>
                  </View>

                  <View
                    ref={(node) => {
                      fieldNodeRefs.current.businessAddress = node;
                    }}
                    style={[
                      styles.fieldBlock,
                      highlightedField === "businessAddress" ? styles.fieldHighlight : null,
                    ]}
                  >
                    <Text style={styles.fieldLabel}>Business address *</Text>
                    <TextInput
                      value={businessAddress}
                      onChangeText={setBusinessAddress}
                      placeholder="Street address, city, state, ZIP"
                      placeholderTextColor={tokens.color.faint}
                      multiline
                      accessibilityLabel="Business address: street, city, state, ZIP"
                      style={[styles.textInput, styles.textInputMultiline]}
                    />
                  </View>
                </>
              ) : (
                <View style={styles.summaryBlock}>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Legal business name</Text>
                    <Text style={styles.summaryValue}>{legalBusinessName || "—"}</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Business type</Text>
                    <Text style={styles.summaryValue}>{businessTypeLabel(businessType)}</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>EIN</Text>
                    <Text style={styles.summaryValue}>{taxId || "—"}</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Business address</Text>
                    <Text style={styles.summaryValue}>{businessAddress || "—"}</Text>
                  </View>
                </View>
              )}
            </View>
          ) : null}

          <View style={styles.section}>
            <Text style={styles.sectionHeading}>
              {isConverted ? "What changed" : "What changes when you convert"}
            </Text>
            <FlatList
              data={FEE_COMPARISON_ROWS}
              keyExtractor={(item) => item.key}
              renderItem={renderComparisonRow}
              scrollEnabled={false}
            />
          </View>
        </ScrollView>

        {bandVisible ? (
          bandPressable ? (
            <Pressable
              onPress={handleBandPress}
              accessibilityRole="button"
              accessibilityLabel={`${bandHeadline} ${bandCta}`}
              accessibilityHint={bandHint}
              style={styles.band}
            >
              <Text style={styles.bandHeadline}>{bandHeadline}</Text>
              <Text style={styles.bandCta}>{bandCta}</Text>
            </Pressable>
          ) : (
            <View style={styles.band}>
              <Text style={styles.bandHeadline}>{bandHeadline}</Text>
            </View>
          )
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  container: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(5),
    paddingBottom: tokens.space(10),
  },
  heading: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  subhead: {
    marginTop: tokens.space(2),
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.muted,
  },
  accountTypeRow: {
    marginTop: tokens.space(4),
    flexDirection: "row",
    alignItems: "center",
  },
  accountTypeRowLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.muted,
    marginRight: tokens.space(3),
  },
  accountTypePill: {
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(1),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
  },
  accountTypePillIndividual: {
    backgroundColor: tokens.color.bg,
    borderColor: tokens.color.border,
  },
  accountTypePillBusiness: {
    backgroundColor: tokens.color.accentBg,
    borderColor: tokens.color.accent,
  },
  accountTypePillText: {
    fontSize: 12,
    fontWeight: "700",
  },
  accountTypePillTextIndividual: {
    color: tokens.color.ink2,
  },
  accountTypePillTextBusiness: {
    color: tokens.color.accent,
  },
  liveRegion: {
    marginTop: tokens.space(5),
  },
  statusPill: {
    alignSelf: "flex-start",
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(1),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
  },
  statusPillNeutral: {
    backgroundColor: tokens.color.bg,
    borderColor: tokens.color.border,
  },
  statusPillWarning: {
    backgroundColor: tokens.color.warningBg,
    borderColor: tokens.color.warningBorder,
  },
  statusPillSuccess: {
    backgroundColor: tokens.color.successBg,
    borderColor: tokens.color.successBorder,
  },
  statusPillDanger: {
    backgroundColor: tokens.color.dangerBg,
    borderColor: tokens.color.dangerBorder,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: "700",
  },
  statusPillTextNeutral: { color: tokens.color.muted },
  statusPillTextWarning: { color: tokens.color.warning },
  statusPillTextSuccess: { color: tokens.color.success },
  statusPillTextDanger: { color: tokens.color.danger },
  bannerText: {
    marginTop: tokens.space(3),
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  confirmButtonRow: {
    marginTop: tokens.space(4),
    flexDirection: "row",
  },
  cancelButton: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: tokens.space(3),
    marginRight: tokens.space(2),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink2,
  },
  confirmButton: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: tokens.space(3),
    marginLeft: tokens.space(2),
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
  },
  confirmButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  section: {
    marginTop: tokens.space(7),
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(3),
  },
  eligibilityRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: tokens.space(3),
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.border,
  },
  eligibilityMark: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginRight: tokens.space(3),
    marginTop: tokens.space(1),
  },
  eligibilityMarkMet: {
    borderColor: tokens.color.success,
    backgroundColor: tokens.color.successBg,
  },
  eligibilityMarkUnmet: {
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  eligibilityMarkDash: {
    fontSize: 12,
    color: tokens.color.faint,
  },
  checkmark: {
    width: 10,
    height: 10,
  },
  checkmarkShort: {
    position: "absolute",
    width: 2,
    height: 5,
    backgroundColor: tokens.color.success,
    left: 1,
    top: 4,
    transform: [{ rotate: "45deg" }],
  },
  checkmarkLong: {
    position: "absolute",
    width: 2,
    height: 9,
    backgroundColor: tokens.color.success,
    left: 6,
    top: 0,
    transform: [{ rotate: "-45deg" }],
  },
  eligibilityTextCol: {
    flex: 1,
  },
  eligibilityLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  eligibilityDetail: {
    marginTop: tokens.space(1),
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.muted,
  },
  fieldBlock: {
    paddingVertical: tokens.space(3),
    paddingHorizontal: tokens.space(3),
    marginBottom: tokens.space(3),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: "transparent",
  },
  fieldHighlight: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.bg,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink2,
    marginBottom: tokens.space(2),
  },
  fieldHelperText: {
    marginTop: tokens.space(2),
    fontSize: 12,
    color: tokens.color.faint,
  },
  textInput: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.sm,
    paddingHorizontal: tokens.space(3),
    fontSize: 15,
    color: tokens.color.ink,
    backgroundColor: tokens.color.bg,
  },
  textInputMultiline: {
    minHeight: 64,
    paddingTop: tokens.space(3),
    textAlignVertical: "top",
  },
  radioRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: 44,
    paddingVertical: tokens.space(2),
    paddingHorizontal: tokens.space(2),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: "transparent",
  },
  radioRowSelected: {
    backgroundColor: tokens.color.accentBg,
    borderColor: tokens.color.accent,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    marginRight: tokens.space(3),
    marginTop: tokens.space(1),
  },
  radioCircleSelected: {
    borderColor: tokens.color.accent,
  },
  radioCircleDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: tokens.color.accent,
  },
  radioTextCol: {
    flex: 1,
  },
  radioLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  radioDetail: {
    marginTop: tokens.space(1),
    fontSize: 12,
    lineHeight: 17,
    color: tokens.color.muted,
  },
  summaryBlock: {
    marginTop: tokens.space(1),
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: tokens.space(3),
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.border,
  },
  summaryLabel: {
    fontSize: 13,
    color: tokens.color.muted,
    flexShrink: 1,
    marginRight: tokens.space(3),
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: "600",
    color: tokens.color.ink,
    textAlign: "right",
    flexShrink: 1,
  },
  comparisonRow: {
    paddingVertical: tokens.space(3),
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.border,
  },
  comparisonLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(2),
  },
  comparisonValues: {
    flexDirection: "row",
  },
  comparisonColumn: {
    flex: 1,
    paddingRight: tokens.space(2),
  },
  comparisonColumnHeading: {
    fontSize: 11,
    fontWeight: "700",
    color: tokens.color.faint,
    textTransform: "uppercase",
    marginBottom: tokens.space(1),
  },
  comparisonColumnValueMuted: {
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.muted,
  },
  comparisonColumnValueAccent: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "700",
    color: tokens.color.accent,
  },
  band: {
    minHeight: 56,
    paddingHorizontal: tokens.space(5),
    paddingVertical: tokens.space(4),
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  bandHeadline: {
    fontSize: 14,
    lineHeight: 19,
    color: tokens.color.ink,
    fontWeight: "600",
  },
  bandCta: {
    marginTop: tokens.space(2),
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.accent,
  },
});
