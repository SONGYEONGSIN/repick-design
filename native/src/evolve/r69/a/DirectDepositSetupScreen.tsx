// native/src/evolve/r69/a/DirectDepositSetupScreen.tsx
//
// Seller onboarding → payouts: enter bank details to enable automatic
// payout deposits. Form 1 (blocked-workflow state machine): the fixed
// bottom band states, in a full sentence, exactly which field is still
// invalid, recomputed fresh from live field state on every render. Once
// every field is valid the band becomes a real submit action; on success
// the outcome is frozen at submit time and every input is locked so a
// later edit can never silently rewrite what the confirmation claims.

import { useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  SafeAreaView,
  StyleSheet,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  LayoutChangeEvent,
} from "react-native";
import { tokens } from "../../../tokens";
import { BANK_OPTIONS, BankOption, COPY } from "./data";

type FieldKey = "bank" | "routing" | "account" | "holder";

function digitsOnly(value: string): string {
  return value.replace(/[^0-9]/g, "");
}

export default function DirectDepositSetupScreen() {
  const [bankId, setBankId] = useState<string | null>(null);
  const [bankPickerOpen, setBankPickerOpen] = useState(false);
  const [routing, setRouting] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [holderName, setHolderName] = useState("");

  // Per-field "touched" state only gates when inline helper text turns into
  // an error tone — the band's gating logic below never depends on this.
  const [routingTouched, setRoutingTouched] = useState(false);
  const [accountTouched, setAccountTouched] = useState(false);
  const [holderTouched, setHolderTouched] = useState(false);

  const [submitted, setSubmitted] = useState(false);
  const [frozenConfirmation, setFrozenConfirmation] = useState<{
    bankLabel: string;
    last4: string;
  } | null>(null);

  const scrollRef = useRef<ScrollView>(null);
  const routingInputRef = useRef<TextInput>(null);
  const accountInputRef = useRef<TextInput>(null);
  const holderInputRef = useRef<TextInput>(null);
  const fieldOffsetsRef = useRef<Partial<Record<FieldKey, number>>>({});

  const selectedBank: BankOption | null = useMemo(
    () => BANK_OPTIONS.find((bank) => bank.id === bankId) ?? null,
    [bankId]
  );

  const isBankValid = selectedBank !== null;
  const isRoutingValid = /^\d{9}$/.test(routing);
  const isAccountValid = /^\d{4,17}$/.test(accountNumber);
  const isHolderValid = holderName.trim().length >= 2;

  // Recomputed fresh on every render from live state — never memoized past a
  // single render, never written to a ref/store — so if the seller clears a
  // field that was previously valid, this immediately points back at it.
  let blockedField: FieldKey | null = null;
  let blockedMessage = "";
  if (!isBankValid) {
    blockedField = "bank";
    blockedMessage = "Select your bank to continue.";
  } else if (!isRoutingValid) {
    blockedField = "routing";
    blockedMessage = "Add a 9-digit routing number to continue.";
  } else if (!isAccountValid) {
    blockedField = "account";
    blockedMessage = "Enter a valid account number (4–17 digits) to continue.";
  } else if (!isHolderValid) {
    blockedField = "holder";
    blockedMessage = "Enter the account holder's name to continue.";
  }
  const isReadyToSubmit = blockedField === null;

  const recordFieldOffset = (key: FieldKey) => (event: LayoutChangeEvent) => {
    fieldOffsetsRef.current[key] = event.nativeEvent.layout.y;
  };

  const jumpToField = (key: FieldKey) => {
    const y = fieldOffsetsRef.current[key] ?? 0;
    scrollRef.current?.scrollTo({ y: Math.max(y - tokens.space(4), 0), animated: true });
    if (key === "bank") {
      setBankPickerOpen(true);
    } else if (key === "routing") {
      requestAnimationFrame(() => routingInputRef.current?.focus());
    } else if (key === "account") {
      requestAnimationFrame(() => accountInputRef.current?.focus());
    } else if (key === "holder") {
      requestAnimationFrame(() => holderInputRef.current?.focus());
    }
  };

  const handleBandPress = () => {
    if (submitted) return;
    if (blockedField) {
      jumpToField(blockedField);
      return;
    }
    // Snapshot the outcome at the moment of success. This is the only place
    // these values are read for display purposes from here on — the frozen
    // copy, never live state — so continuing to type in a (now locked) field
    // cannot silently rewrite what this confirmation claims happened.
    setFrozenConfirmation({
      bankLabel: selectedBank ? selectedBank.label : "",
      last4: accountNumber.slice(-4),
    });
    setSubmitted(true);
    setBankPickerOpen(false);
  };

  const bandMessage = submitted
    ? frozenConfirmation
      ? `Direct deposit enabled for ••••${frozenConfirmation.last4}`
      : ""
    : isReadyToSubmit
      ? "Save payout details"
      : blockedMessage;

  const bandSubtext = submitted && frozenConfirmation
    ? `${frozenConfirmation.bankLabel} account linked`
    : isReadyToSubmit
      ? undefined
      : "Tap to go to the field that needs attention";

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flexFill}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          ref={scrollRef}
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View onLayout={recordFieldOffset("bank")}>
            <Text accessibilityRole="header" style={styles.headerTitle}>
              {COPY.title}
            </Text>
            <Text style={styles.headerSubtitle}>{COPY.subtitle}</Text>

            <Text style={styles.fieldGroupLabel}>{COPY.bankLabel}</Text>
            <Pressable
              disabled={submitted}
              onPress={() => setBankPickerOpen((open) => !open)}
              accessibilityRole="button"
              accessibilityLabel={
                selectedBank ? `Bank: ${selectedBank.label}. Change bank.` : COPY.bankPlaceholder
              }
              style={({ pressed }) => [
                styles.bankPickerRow,
                submitted && styles.inputLocked,
                pressed && !submitted && styles.pressedDim,
              ]}
            >
              <Text
                style={selectedBank ? styles.bankPickerText : styles.bankPickerPlaceholder}
              >
                {selectedBank ? selectedBank.label : COPY.bankPlaceholder}
              </Text>
              {!submitted && <Text style={styles.bankPickerChevron}>{bankPickerOpen ? "⌃" : "⌄"}</Text>}
            </Pressable>

            {bankPickerOpen && !submitted && (
              <View style={styles.bankListPanel}>
                <FlatList
                  data={BANK_OPTIONS}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                  renderItem={({ item }) => {
                    const isSelected = item.id === bankId;
                    return (
                      <Pressable
                        onPress={() => {
                          setBankId(item.id);
                          setBankPickerOpen(false);
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={item.label}
                        accessibilityState={{ selected: isSelected }}
                        style={({ pressed }) => [
                          styles.bankOptionRow,
                          isSelected && styles.bankOptionRowSelected,
                          pressed && styles.pressedDim,
                        ]}
                      >
                        <Text
                          style={isSelected ? styles.bankOptionLabelSelected : styles.bankOptionLabel}
                        >
                          {item.label}
                        </Text>
                        {isSelected && <Text style={styles.bankOptionCheckMark}>✓</Text>}
                      </Pressable>
                    );
                  }}
                />
              </View>
            )}
          </View>

          <View onLayout={recordFieldOffset("routing")} style={styles.fieldGroup}>
            <Text style={styles.fieldGroupLabel}>{COPY.routingLabel}</Text>
            <View style={[styles.textInputBox, submitted && styles.inputLocked]}>
              <TextInput
                ref={routingInputRef}
                value={routing}
                editable={!submitted}
                onChangeText={(text) => setRouting(digitsOnly(text).slice(0, 9))}
                onBlur={() => setRoutingTouched(true)}
                placeholder={COPY.routingPlaceholder}
                placeholderTextColor={tokens.color.faint}
                keyboardType="number-pad"
                maxLength={9}
                accessibilityLabel={COPY.routingLabel}
                style={styles.textInputField}
              />
            </View>
            <Text style={[styles.fieldHint, routingTouched && !isRoutingValid && styles.fieldHintError]}>
              {routingTouched && !isRoutingValid
                ? "Routing number must be exactly 9 digits."
                : "9 digits, no spaces or dashes."}
            </Text>
          </View>

          <View onLayout={recordFieldOffset("account")} style={styles.fieldGroup}>
            <Text style={styles.fieldGroupLabel}>{COPY.accountLabel}</Text>
            <View style={[styles.textInputBox, submitted && styles.inputLocked]}>
              <TextInput
                ref={accountInputRef}
                value={accountNumber}
                editable={!submitted}
                onChangeText={(text) => setAccountNumber(digitsOnly(text).slice(0, 17))}
                onBlur={() => setAccountTouched(true)}
                placeholder={COPY.accountPlaceholder}
                placeholderTextColor={tokens.color.faint}
                keyboardType="number-pad"
                maxLength={17}
                accessibilityLabel={COPY.accountLabel}
                style={styles.textInputField}
              />
            </View>
            <Text style={[styles.fieldHint, accountTouched && !isAccountValid && styles.fieldHintError]}>
              {accountTouched && !isAccountValid
                ? "Account number must be 4–17 digits."
                : "4–17 digits."}
            </Text>
          </View>

          <View onLayout={recordFieldOffset("holder")} style={styles.fieldGroup}>
            <Text style={styles.fieldGroupLabel}>{COPY.holderLabel}</Text>
            <View style={[styles.textInputBox, submitted && styles.inputLocked]}>
              <TextInput
                ref={holderInputRef}
                value={holderName}
                editable={!submitted}
                onChangeText={setHolderName}
                onBlur={() => setHolderTouched(true)}
                placeholder={COPY.holderPlaceholder}
                placeholderTextColor={tokens.color.faint}
                autoCapitalize="words"
                accessibilityLabel={COPY.holderLabel}
                style={styles.textInputField}
              />
            </View>
            <Text style={[styles.fieldHint, holderTouched && !isHolderValid && styles.fieldHintError]}>
              {holderTouched && !isHolderValid ? "Enter the name on the account." : COPY.holderHelper}
            </Text>
          </View>

          <View style={styles.bandSpacer} />
        </ScrollView>

        {/*
          Single top-level live-region wrapper, mounted across every state
          this screen can be in (blocked → ready → submitted). The INNER
          content swaps by `submitted`/`blockedField`, but this container and
          its accessibilityLiveRegion prop are never duplicated or remounted
          as a second subtree.
        */}
        <View style={styles.payoutBandWrap} accessibilityLiveRegion="polite">
          <Pressable
            disabled={submitted}
            onPress={handleBandPress}
            accessibilityRole={submitted ? "text" : "button"}
            accessibilityHint={
              submitted
                ? undefined
                : isReadyToSubmit
                  ? "Saves your payout details."
                  : "Jumps to the field that needs attention."
            }
            style={({ pressed }) => [
              styles.payoutBandInner,
              isReadyToSubmit && !submitted && styles.payoutBandInnerActionable,
              submitted && styles.payoutBandInnerDone,
              pressed && !submitted && styles.pressedDim,
            ]}
          >
            <Text
              accessibilityRole="alert"
              style={[
                styles.payoutBandMessageText,
                isReadyToSubmit && !submitted && styles.payoutBandMessageTextOnAccent,
              ]}
            >
              {bandMessage}
            </Text>
            {bandSubtext ? <Text style={styles.payoutBandSubtext}>{bandSubtext}</Text> : null}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: tokens.color.bg },
  flexFill: { flex: 1 },
  scrollArea: { flex: 1 },
  scrollContent: {
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(4),
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(2),
  },
  headerSubtitle: {
    fontSize: 14,
    color: tokens.color.muted,
    lineHeight: 20,
    marginBottom: tokens.space(6),
  },
  fieldGroup: { marginTop: tokens.space(6) },
  fieldGroupLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink2,
    marginBottom: tokens.space(2),
  },
  bankPickerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(3),
    backgroundColor: tokens.color.bg,
  },
  bankPickerText: { fontSize: 15, color: tokens.color.ink },
  bankPickerPlaceholder: { fontSize: 15, color: tokens.color.faint },
  bankPickerChevron: { fontSize: 14, color: tokens.color.muted },
  bankListPanel: {
    marginTop: tokens.space(2),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    overflow: "hidden",
  },
  bankOptionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(3),
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  bankOptionRowSelected: { backgroundColor: tokens.color.accentBg },
  bankOptionLabel: { fontSize: 14, color: tokens.color.ink },
  bankOptionLabelSelected: { fontSize: 14, color: tokens.color.accent, fontWeight: "700" },
  bankOptionCheckMark: { fontSize: 14, color: tokens.color.accent, fontWeight: "700" },
  textInputBox: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.space(3),
    backgroundColor: tokens.color.bg,
  },
  textInputField: {
    fontSize: 15,
    color: tokens.color.ink,
    paddingVertical: tokens.space(3),
    fontVariant: ["tabular-nums"],
  },
  inputLocked: { backgroundColor: tokens.color.accentBg, opacity: 0.7 },
  fieldHint: { fontSize: 12, color: tokens.color.faint, marginTop: tokens.space(1) },
  fieldHintError: { color: tokens.color.danger },
  pressedDim: { opacity: 0.8 },
  bandSpacer: { height: tokens.space(28) },
  payoutBandWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(6),
  },
  payoutBandInner: {
    borderRadius: tokens.radius.md,
    paddingVertical: tokens.space(4),
    paddingHorizontal: tokens.space(4),
    backgroundColor: tokens.color.accentBg,
    alignItems: "center",
  },
  payoutBandInnerActionable: {
    backgroundColor: tokens.color.accent,
  },
  payoutBandInnerDone: {
    backgroundColor: tokens.color.successBg,
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
  },
  payoutBandMessageText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
    textAlign: "center",
  },
  payoutBandMessageTextOnAccent: {
    color: tokens.color.onAccent,
  },
  payoutBandSubtext: {
    fontSize: 12,
    color: tokens.color.muted,
    marginTop: tokens.space(1),
    textAlign: "center",
  },
});
