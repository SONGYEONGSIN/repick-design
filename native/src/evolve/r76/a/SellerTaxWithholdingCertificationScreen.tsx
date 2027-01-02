// native/src/evolve/r76/a/SellerTaxWithholdingCertificationScreen.tsx
//
// "Submit Seller Tax Withholding Information" — a seller-facing intake/
// certification flow (US W-9-style) that gates payout release above the
// marketplace's reporting threshold. Models a real state machine:
//   not_submitted -> pending -> verified
//                           \-> rejected (named reason) -> pending -> verified
//
// Band form chosen: the fixed bottom band is a genuine state-machine control
// (not a flood decoration). While a required field is still open it jumps to
// that field; once every field is complete it becomes the actual commit
// action (submit / resubmit). While a submission is under review the band
// is deliberately non-pressable (there is no "next incomplete point" to
// jump to during pending review) and simply states why payouts are still
// blocked. Once verified, the band is removed entirely — payouts are
// unblocked, so there is nothing left to gate.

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
} from "react-native";
import { tokens } from "../../../tokens";
import {
  ENTITY_TYPE_OPTIONS,
  EntityTypeKey,
  CertificationStatus,
  TIN_NAME_MISMATCH_REASON,
  SELLER_TAX_PROFILE,
  PAYOUT_HOLD_CENTS,
  REPORTING_THRESHOLD_CENTS,
  TODAY_LABEL,
  RESOLUTION_DELAY_MS,
  HIGHLIGHT_DURATION_MS,
} from "./data";

type RequiredFieldKey = "legalName" | "entityType" | "taxpayerId" | "certification";

const REQUIRED_FIELD_ORDER: RequiredFieldKey[] = [
  "legalName",
  "entityType",
  "taxpayerId",
  "certification",
];

// Hand-rolled digit grouping — avoids relying on Hermes's partial
// Intl/.toLocaleString support (see brief §5 / GENERATION.md §5).
function formatCurrencyCents(cents: number): string {
  const negative = cents < 0;
  const absCents = Math.abs(cents);
  const dollars = Math.floor(absCents / 100);
  const remainder = absCents % 100;
  const decimalStr = remainder < 10 ? `0${remainder}` : `${remainder}`;
  const dollarsStr = String(dollars);
  let grouped = "";
  let runLength = 0;
  for (let i = dollarsStr.length - 1; i >= 0; i--) {
    grouped = dollarsStr[i] + grouped;
    runLength++;
    if (runLength % 3 === 0 && i !== 0) {
      grouped = "," + grouped;
    }
  }
  return `${negative ? "-" : ""}$${grouped}.${decimalStr}`;
}

// Formats a taxpayer-ID string as it's typed: digits only, capped at 9,
// grouped "NN-NNNNNNN" once past the second digit.
function formatTaxpayerIdInput(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, "").slice(0, 9);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}-${digits.slice(2)}`;
}

function taxpayerIdDigitCount(formatted: string): number {
  return formatted.replace(/[^0-9]/g, "").length;
}

function entityTypeLabel(key: EntityTypeKey | null): string {
  if (key === null) return "Not selected";
  const found = ENTITY_TYPE_OPTIONS.find((option) => option.key === key);
  return found ? found.label : "Not selected";
}

const HELD_AMOUNT_LABEL = formatCurrencyCents(PAYOUT_HOLD_CENTS);
const THRESHOLD_LABEL = formatCurrencyCents(REPORTING_THRESHOLD_CENTS);

const SUBMIT_BAND_HEADLINE =
  "Payouts are on hold until this is verified — every field below is complete, so you're ready to submit.";
const INCOMPLETE_BAND_PREFIX = "Payouts are on hold until this is verified.";
const PENDING_BAND_TEXT =
  "Payouts remain on hold while we verify your submitted certification. This typically takes under 1 business day.";
const RESUBMIT_READY_HEADLINE =
  "The flagged field has been updated. Payouts remain on hold until you resubmit for re-verification.";

export default function SellerTaxWithholdingCertificationScreen() {
  const [status, setStatus] = useState<CertificationStatus>("not_submitted");
  const [bannerText, setBannerText] = useState<string>(
    `${INCOMPLETE_BAND_PREFIX} Complete and submit your W-9 certification below.`
  );

  const [formLegalName, setFormLegalName] = useState<string>(SELLER_TAX_PROFILE.legalNameOnFile);
  const [formEntityType, setFormEntityType] = useState<EntityTypeKey | null>(null);
  const [formTaxpayerId, setFormTaxpayerId] = useState<string>("");
  const [certChecked, setCertChecked] = useState<boolean>(false);
  const [taxpayerIdEditedSinceRejection, setTaxpayerIdEditedSinceRejection] = useState<boolean>(false);
  const [highlightedField, setHighlightedField] = useState<RequiredFieldKey | null>(null);

  const submissionCountRef = useRef<number>(0);
  const scrollRef = useRef<ScrollView | null>(null);
  const fieldOffsets = useRef<Partial<Record<RequiredFieldKey, number>>>({});
  const highlightTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isFieldComplete = useCallback(
    (key: RequiredFieldKey): boolean => {
      if (key === "legalName") return formLegalName.trim().length > 0;
      if (key === "entityType") return formEntityType !== null;
      if (key === "taxpayerId") return taxpayerIdDigitCount(formTaxpayerId) === 9;
      return certChecked;
    },
    [formLegalName, formEntityType, formTaxpayerId, certChecked]
  );

  const getNextIncompleteField = useCallback((): RequiredFieldKey | null => {
    for (const key of REQUIRED_FIELD_ORDER) {
      if (!isFieldComplete(key)) return key;
    }
    return null;
  }, [isFieldComplete]);

  const jumpToField = useCallback((key: RequiredFieldKey) => {
    const y = fieldOffsets.current[key];
    if (typeof y === "number") {
      scrollRef.current?.scrollTo({ y: Math.max(y - tokens.space(6), 0), animated: true });
    }
    setHighlightedField(key);
    if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
    highlightTimeoutRef.current = setTimeout(() => setHighlightedField(null), HIGHLIGHT_DURATION_MS);
  }, []);

  const commitSubmission = useCallback(() => {
    submissionCountRef.current += 1;
    setStatus("pending");
    if (submissionCountRef.current === 1) {
      setBannerText("Certification submitted — payouts remain on hold while we verify your information.");
    } else {
      setBannerText(
        "Certification resubmitted — payouts remain on hold while we verify your corrected information."
      );
    }
  }, []);

  const handleBandPress = useCallback(() => {
    if (status === "not_submitted") {
      const next = getNextIncompleteField();
      if (next) {
        jumpToField(next);
        return;
      }
      commitSubmission();
      return;
    }
    if (status === "rejected") {
      if (!taxpayerIdEditedSinceRejection) {
        jumpToField("taxpayerId");
        return;
      }
      const next = getNextIncompleteField();
      if (next) {
        jumpToField(next);
        return;
      }
      commitSubmission();
      return;
    }
    // pending / verified: the band is not pressable in those states.
  }, [status, taxpayerIdEditedSinceRejection, getNextIncompleteField, jumpToField, commitSubmission]);

  // Simulated review resolution: fixed-duration timer, not tied to
  // Date.now or randomness. First submission always surfaces the named
  // TIN/name-mismatch reason; any later submission verifies.
  useEffect(() => {
    if (status !== "pending") return undefined;
    const timeoutId = setTimeout(() => {
      if (submissionCountRef.current === 1) {
        setStatus("rejected");
        setTaxpayerIdEditedSinceRejection(false);
        setBannerText(
          `Certification rejected: ${TIN_NAME_MISMATCH_REASON.label}. Payouts remain on hold until you correct and resubmit.`
        );
      } else {
        setStatus("verified");
        setBannerText("Certification verified. Payouts are no longer on hold.");
      }
    }, RESOLUTION_DELAY_MS);
    return () => clearTimeout(timeoutId);
  }, [status]);

  useEffect(() => {
    return () => {
      if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
    };
  }, []);

  const handleTaxpayerIdChange = useCallback(
    (text: string) => {
      setFormTaxpayerId(formatTaxpayerIdInput(text));
      if (status === "rejected") setTaxpayerIdEditedSinceRejection(true);
    },
    [status]
  );

  const editable = status === "not_submitted" || status === "rejected";

  // ---- band content for the current state ----
  let bandVisible = true;
  let bandPressable = true;
  let bandHeadline = "";
  let bandCta = "";
  let bandHint = "";

  if (status === "not_submitted") {
    const next = getNextIncompleteField();
    if (next) {
      const fieldLabel =
        next === "legalName"
          ? "your legal name"
          : next === "entityType"
          ? "your federal tax classification"
          : next === "taxpayerId"
          ? "your taxpayer ID"
          : "the certification statement";
      bandHeadline = `${INCOMPLETE_BAND_PREFIX} Finish ${fieldLabel} to continue.`;
      bandCta = "Continue →";
      bandHint = "Scrolls to the next field that still needs to be completed.";
    } else {
      bandHeadline = SUBMIT_BAND_HEADLINE;
      bandCta = "Submit certification";
      bandHint = "Submits your certification for verification. Payouts remain on hold until verified.";
    }
  } else if (status === "rejected") {
    if (!taxpayerIdEditedSinceRejection) {
      bandHeadline = `Payouts remain on hold: ${TIN_NAME_MISMATCH_REASON.label}.`;
      bandCta = "Review taxpayer ID";
      bandHint = "Scrolls to the taxpayer ID field that was flagged.";
    } else {
      const next = getNextIncompleteField();
      if (next) {
        bandHeadline = `${INCOMPLETE_BAND_PREFIX} One more field needs to be finished before you can resubmit.`;
        bandCta = "Continue →";
        bandHint = "Scrolls to the next field that still needs to be completed.";
      } else {
        bandHeadline = RESUBMIT_READY_HEADLINE;
        bandCta = "Resubmit certification";
        bandHint = "Resubmits your corrected certification for verification. Payouts remain on hold until verified.";
      }
    }
  } else if (status === "pending") {
    bandPressable = false;
    bandHeadline = PENDING_BAND_TEXT;
  } else {
    bandVisible = false;
  }

  const statusPillStyle =
    status === "verified"
      ? [styles.statusPill, styles.statusPillSuccess]
      : status === "rejected"
      ? [styles.statusPill, styles.statusPillDanger]
      : status === "pending"
      ? [styles.statusPill, styles.statusPillWarning]
      : [styles.statusPill, styles.statusPillNeutral];

  const statusPillTextStyle =
    status === "verified"
      ? [styles.statusPillText, styles.statusPillTextSuccess]
      : status === "rejected"
      ? [styles.statusPillText, styles.statusPillTextDanger]
      : status === "pending"
      ? [styles.statusPillText, styles.statusPillTextWarning]
      : [styles.statusPillText, styles.statusPillTextNeutral];

  const statusPillLabel =
    status === "verified"
      ? "Verified"
      : status === "rejected"
      ? "Needs correction"
      : status === "pending"
      ? "Pending verification"
      : "Not submitted";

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
            Submit Seller Tax Withholding Information
          </Text>
          <Text style={styles.subhead}>
            The marketplace requires a completed W-9-style certification before releasing payouts above the
            federal reporting threshold.
          </Text>

          <View style={styles.liveRegion} accessibilityLiveRegion="polite">
            <View style={statusPillStyle}>
              <Text style={statusPillTextStyle}>{statusPillLabel}</Text>
            </View>
            <Text accessibilityRole="alert" style={styles.bannerText}>
              {bannerText}
            </Text>
            {status !== "verified" ? (
              <View style={styles.holdDetailRow}>
                <Text style={styles.holdDetailText}>
                  {HELD_AMOUNT_LABEL} in payouts is on hold, pending this certification.
                </Text>
                <Text style={styles.holdDetailMuted}>Reporting threshold: {THRESHOLD_LABEL} per calendar year.</Text>
              </View>
            ) : (
              <View style={styles.holdDetailRow}>
                <Text style={styles.holdDetailText}>
                  {HELD_AMOUNT_LABEL} that was on hold is now eligible for payout.
                </Text>
              </View>
            )}
            {status === "rejected" ? (
              <View style={styles.reasonCard}>
                <Text style={styles.reasonCardTitle}>Why this was rejected</Text>
                <Text style={styles.reasonCardLabel}>{TIN_NAME_MISMATCH_REASON.label}</Text>
                <Text style={styles.reasonCardDetail}>{TIN_NAME_MISMATCH_REASON.detail}</Text>
              </View>
            ) : null}
          </View>

          {editable ? (
            <View style={styles.form}>
              <View
                style={[styles.fieldBlock, highlightedField === "legalName" ? styles.fieldHighlight : null]}
                onLayout={(e) => {
                  fieldOffsets.current.legalName = e.nativeEvent.layout.y;
                }}
              >
                <Text style={styles.fieldLabel}>Legal name (as shown on your tax return)</Text>
                <TextInput
                  value={formLegalName}
                  onChangeText={setFormLegalName}
                  placeholder="Full legal name"
                  placeholderTextColor={tokens.color.faint}
                  accessibilityLabel="Legal name as shown on your tax return"
                  style={styles.textInput}
                />
              </View>

              <View
                style={[styles.fieldBlock, highlightedField === "entityType" ? styles.fieldHighlight : null]}
                onLayout={(e) => {
                  fieldOffsets.current.entityType = e.nativeEvent.layout.y;
                }}
              >
                <Text style={styles.fieldLabel}>Federal tax classification</Text>
                <View accessibilityRole="radiogroup" accessibilityLabel="Federal tax classification">
                  <FlatList
                    data={ENTITY_TYPE_OPTIONS}
                    horizontal
                    keyExtractor={(item) => item.key}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipRow}
                    renderItem={({ item }) => {
                      const selected = formEntityType === item.key;
                      return (
                        <Pressable
                          onPress={() => setFormEntityType(item.key)}
                          accessibilityRole="radio"
                          accessibilityState={{ checked: selected }}
                          accessibilityLabel={item.label}
                          hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
                          style={[styles.chip, selected ? styles.chipSelected : null]}
                        >
                          <Text style={[styles.chipText, selected ? styles.chipTextSelected : null]}>
                            {item.label}
                          </Text>
                        </Pressable>
                      );
                    }}
                  />
                </View>
              </View>

              <View
                style={[styles.fieldBlock, highlightedField === "taxpayerId" ? styles.fieldHighlight : null]}
                onLayout={(e) => {
                  fieldOffsets.current.taxpayerId = e.nativeEvent.layout.y;
                }}
              >
                <Text style={styles.fieldLabel}>Taxpayer ID (SSN or EIN) — 9 digits</Text>
                <TextInput
                  value={formTaxpayerId}
                  onChangeText={handleTaxpayerIdChange}
                  placeholder="00-0000000"
                  placeholderTextColor={tokens.color.faint}
                  keyboardType="number-pad"
                  maxLength={10}
                  accessibilityLabel="Taxpayer ID, 9 digits"
                  style={styles.textInput}
                />
                {status === "rejected" && !taxpayerIdEditedSinceRejection ? (
                  <Text style={styles.fieldFlagNote}>Flagged — this field needs a correction.</Text>
                ) : null}
              </View>

              <View
                style={[styles.fieldBlock, highlightedField === "certification" ? styles.fieldHighlight : null]}
                onLayout={(e) => {
                  fieldOffsets.current.certification = e.nativeEvent.layout.y;
                }}
              >
                <Pressable
                  onPress={() => setCertChecked((prev) => !prev)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: certChecked }}
                  accessibilityLabel="Certify that this tax information is correct"
                  accessibilityHint="Marks this certification as signed with today's date."
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  style={styles.certRow}
                >
                  <View style={[styles.checkbox, certChecked ? styles.checkboxChecked : null]}>
                    {certChecked ? (
                      <View style={styles.checkmark}>
                        <View style={styles.checkmarkShort} />
                        <View style={styles.checkmarkLong} />
                      </View>
                    ) : null}
                  </View>
                  <View style={styles.certTextCol}>
                    <Text style={styles.certText}>
                      Under penalties of perjury, I certify that the information above is correct.
                    </Text>
                    {certChecked ? <Text style={styles.certDate}>Certified {TODAY_LABEL}</Text> : null}
                  </View>
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.form}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Legal name</Text>
                <Text style={styles.summaryValue}>{formLegalName || "—"}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Federal tax classification</Text>
                <Text style={styles.summaryValue}>{entityTypeLabel(formEntityType)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Taxpayer ID</Text>
                <Text style={styles.summaryValue}>{formTaxpayerId || "—"}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Certification</Text>
                <Text style={styles.summaryValue}>Signed {TODAY_LABEL}</Text>
              </View>
            </View>
          )}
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
  holdDetailRow: {
    marginTop: tokens.space(2),
  },
  holdDetailText: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink2,
  },
  holdDetailMuted: {
    marginTop: tokens.space(1),
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.muted,
  },
  reasonCard: {
    marginTop: tokens.space(4),
    padding: tokens.space(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.dangerBorder,
    backgroundColor: tokens.color.dangerBg,
  },
  reasonCardTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: tokens.color.danger,
    textTransform: "uppercase",
  },
  reasonCardLabel: {
    marginTop: tokens.space(2),
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  reasonCardDetail: {
    marginTop: tokens.space(2),
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.ink2,
  },
  form: {
    marginTop: tokens.space(6),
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
  fieldFlagNote: {
    marginTop: tokens.space(2),
    fontSize: 12,
    fontWeight: "600",
    color: tokens.color.danger,
  },
  chipRow: {
    paddingVertical: tokens.space(1),
  },
  chip: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: tokens.space(4),
    paddingVertical: tokens.space(4),
    marginRight: tokens.space(2),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  chipSelected: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accentBg,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink2,
  },
  chipTextSelected: {
    color: tokens.color.accent,
  },
  certRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: 44,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: tokens.radius.sm,
    borderWidth: 2,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    marginRight: tokens.space(3),
    marginTop: tokens.space(1),
  },
  checkboxChecked: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  checkmark: {
    width: 10,
    height: 10,
  },
  checkmarkShort: {
    position: "absolute",
    width: 2,
    height: 5,
    backgroundColor: tokens.color.onAccent,
    left: 1,
    top: 4,
    transform: [{ rotate: "45deg" }],
  },
  checkmarkLong: {
    position: "absolute",
    width: 2,
    height: 9,
    backgroundColor: tokens.color.onAccent,
    left: 6,
    top: 0,
    transform: [{ rotate: "-45deg" }],
  },
  certTextCol: {
    flex: 1,
  },
  certText: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink2,
  },
  certDate: {
    marginTop: tokens.space(1),
    fontSize: 12,
    fontWeight: "600",
    color: tokens.color.accent,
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
