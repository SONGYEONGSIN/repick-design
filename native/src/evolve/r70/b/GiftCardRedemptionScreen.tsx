// native/src/evolve/r70/b/GiftCardRedemptionScreen.tsx — auto-native-r70 candidate b.
//
// Screen: Gift Card Redemption — a buyer enters a gift card code, checks its
// balance, and (only once a check has come back valid) applies that balance
// to their account balance.
//
// Band-form decision (native/GENERATION.md §3): this is neither a blocked
// multi-step workflow (there's exactly one meaningful action, "apply", and
// it has exactly one precondition — a valid check) nor a selection-driven
// list. A fixed bottom band here would just be relocating the one real
// control away from the field it depends on. So this screen is deliberately
// band-less: "Check balance" sits directly under the code input, and
// "Apply to balance" only ever appears inside the valid-result card right
// above where it would act — never rendered disabled, so there is no
// disabled control for anyone to puzzle over (see the accessibilityHint
// rule in §4). The content simply scrolls; nothing is pinned to the bottom.
//
// State machine (in the screen, not in a band): entry → checked → applied.
// Editing the code after a check drops back to entry so a stale result
// can never sit next to a code it no longer describes. Applying is a
// terminal action: its confirmation is captured into a frozen object at
// the moment of success, never re-derived from the (still-editable-until-
// locked) code field, so a later redemption can't silently rewrite it.
import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  SafeAreaView,
  ScrollView,
  StyleSheet,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  lookupGiftCard,
  formatWon,
  STARTING_ACCOUNT_BALANCE_WON,
  CODE_FORMAT_HINT,
  INITIAL_CODE_TEXT,
  type GiftCardLookupResult,
} from "./data";

type Phase = "entry" | "checked" | "applied";

type AppliedConfirmation = {
  code: string;
  appliedAmountWon: number;
  newBalanceWon: number;
};

export default function GiftCardRedemptionScreen() {
  const [codeText, setCodeText] = useState(INITIAL_CODE_TEXT);
  const [phase, setPhase] = useState<Phase>("entry");
  const [lookupResult, setLookupResult] = useState<GiftCardLookupResult | null>(null);
  const [accountBalance, setAccountBalance] = useState(STARTING_ACCOUNT_BALANCE_WON);
  const [confirmation, setConfirmation] = useState<AppliedConfirmation | null>(null);

  const locked = phase === "applied";
  const canCheck = !locked && codeText.trim() !== "";
  const canApply = phase === "checked" && lookupResult?.status === "valid";

  function handleChangeCode(text: string) {
    setCodeText(text);
    if (phase === "checked") {
      // The field no longer matches the code the last check described —
      // drop the stale result rather than show it next to new text.
      setPhase("entry");
      setLookupResult(null);
    }
  }

  function handleCheckBalance() {
    if (!canCheck) return;
    setLookupResult(lookupGiftCard(codeText));
    setPhase("checked");
  }

  function handleApply() {
    if (!canApply || !lookupResult || lookupResult.balanceWon == null) return;
    const appliedAmountWon = lookupResult.balanceWon;
    const newBalanceWon = accountBalance + appliedAmountWon;
    setAccountBalance(newBalanceWon);
    setConfirmation({ code: lookupResult.code, appliedAmountWon, newBalanceWon });
    setPhase("applied");
  }

  function handleStartOver() {
    setCodeText("");
    setPhase("entry");
    setLookupResult(null);
    setConfirmation(null);
  }

  function statusMessage(): string {
    if (phase === "applied" && confirmation) {
      return `Applied ${formatWon(confirmation.appliedAmountWon)} from gift card ${confirmation.code}. Your account balance is now ${formatWon(confirmation.newBalanceWon)}.`;
    }
    if (phase === "checked" && lookupResult) {
      if (lookupResult.status === "valid" && lookupResult.balanceWon != null) {
        return `Gift card ${lookupResult.code} has a balance of ${formatWon(lookupResult.balanceWon)}. Ready to apply to your account balance.`;
      }
      if (lookupResult.status === "already-applied") {
        return `Gift card ${lookupResult.code} has already been applied and has no remaining balance.`;
      }
      if (lookupResult.status === "expired") {
        return `Gift card ${lookupResult.code} expired on ${lookupResult.expiresOn} and can't be applied.`;
      }
      return `We couldn't find a gift card with that code. Check it and try again.`;
    }
    return "";
  }

  const bannerTone: "neutral" | "success" | "warning" | "danger" =
    phase === "applied"
      ? "success"
      : phase === "checked" && lookupResult
        ? lookupResult.status === "valid"
          ? "success"
          : lookupResult.status === "already-applied"
            ? "warning"
            : "danger" // expired or not-found
        : "neutral";

  const message = statusMessage();

  return (
    <SafeAreaView style={styles.screenRoot}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerBlock}>
          <Text style={styles.heading} accessibilityRole="header">
            Redeem a gift card
          </Text>
          <Text style={styles.subheading}>
            Check a gift card's balance, then apply it to your account balance.
          </Text>
        </View>

        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Your account balance</Text>
          <Text style={styles.balanceAmount}>{formatWon(accountBalance)}</Text>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeading} accessibilityRole="header">
            Gift card code
          </Text>

          <View
            style={[
              styles.codeInputWrapper,
              locked && styles.codeInputWrapperLocked,
            ]}
          >
            <TextInput
              value={codeText}
              onChangeText={handleChangeCode}
              editable={!locked}
              autoCapitalize="characters"
              autoCorrect={false}
              placeholder="RPCK-XXXX-XXXX-XXXX"
              placeholderTextColor={tokens.color.faint}
              accessibilityLabel="Gift card code"
              style={styles.codeInput}
            />
          </View>
          <Text style={styles.codeHint}>{CODE_FORMAT_HINT}</Text>

          {!locked && (
            <Pressable
              onPress={handleCheckBalance}
              disabled={!canCheck}
              accessibilityRole="button"
              accessibilityLabel="Check balance"
              // Only promise a result while the control can actually act —
              // when disabled (empty field) there is nothing to describe.
              accessibilityHint={
                canCheck ? "Looks up this gift card's balance." : undefined
              }
              accessibilityState={{ disabled: !canCheck }}
              style={({ pressed }) => [
                styles.checkButton,
                !canCheck && styles.checkButtonDisabled,
                pressed && canCheck && styles.checkButtonPressed,
              ]}
            >
              <Text
                style={[
                  styles.checkButtonText,
                  !canCheck && styles.checkButtonTextDisabled,
                ]}
              >
                Check balance
              </Text>
            </Pressable>
          )}
        </View>

        <View style={styles.liveRegionWrap} accessibilityLiveRegion="polite">
          {message !== "" && (
            <View
              style={[
                styles.statusBanner,
                bannerTone === "success" && styles.statusBannerSuccess,
                bannerTone === "warning" && styles.statusBannerWarning,
                bannerTone === "danger" && styles.statusBannerDanger,
              ]}
            >
              <Text
                accessibilityRole="alert"
                style={[
                  styles.statusBannerText,
                  bannerTone === "success" && styles.statusBannerTextSuccess,
                  bannerTone === "warning" && styles.statusBannerTextWarning,
                  bannerTone === "danger" && styles.statusBannerTextDanger,
                ]}
              >
                {message}
              </Text>
            </View>
          )}
        </View>

        {phase === "checked" && lookupResult?.status === "valid" && lookupResult.balanceWon != null && (
          <View style={styles.resultCard}>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Card balance</Text>
              <Text style={styles.resultValue}>{formatWon(lookupResult.balanceWon)}</Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Expires</Text>
              <Text style={styles.resultValue}>{lookupResult.expiresOn}</Text>
            </View>

            <Pressable
              onPress={handleApply}
              accessibilityRole="button"
              accessibilityLabel={`Apply ${formatWon(lookupResult.balanceWon)} to your account balance`}
              accessibilityHint="Adds this gift card's balance to your account balance."
              style={({ pressed }) => [
                styles.applyButton,
                pressed && styles.applyButtonPressed,
              ]}
            >
              <Text style={styles.applyButtonText}>Apply to balance</Text>
            </Pressable>
          </View>
        )}

        {phase === "applied" && confirmation && (
          <View style={styles.confirmationCard}>
            <Text style={styles.confirmationTitle}>Gift card applied</Text>
            <Text style={styles.confirmationLine}>Code: {confirmation.code}</Text>
            <Text style={styles.confirmationLine}>
              Applied: {formatWon(confirmation.appliedAmountWon)}
            </Text>
            <Text style={styles.confirmationLine}>
              New account balance: {formatWon(confirmation.newBalanceWon)}
            </Text>

            <Pressable
              onPress={handleStartOver}
              accessibilityRole="button"
              accessibilityLabel="Enter a different gift card code"
              accessibilityHint="Clears this code so you can redeem another gift card."
              style={({ pressed }) => [
                styles.resetButton,
                pressed && styles.resetButtonPressed,
              ]}
            >
              <Text style={styles.resetButtonText}>Enter a different code</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenRoot: { flex: 1, backgroundColor: tokens.color.bg },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(5),
    paddingBottom: tokens.space(10),
  },

  headerBlock: {},
  heading: {
    fontSize: 24,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  subheading: {
    fontSize: 14,
    color: tokens.color.muted,
    marginTop: tokens.space(2),
    lineHeight: 20,
  },

  balanceCard: {
    marginTop: tokens.space(5),
    padding: tokens.space(5),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
  },
  balanceLabel: {
    fontSize: 13,
    color: tokens.color.muted,
  },
  balanceAmount: {
    fontSize: 28,
    fontWeight: "800",
    color: tokens.color.ink,
    marginTop: tokens.space(1),
    fontVariant: ["tabular-nums"],
  },

  sectionBlock: {
    marginTop: tokens.space(7),
  },
  sectionHeading: {
    fontSize: 17,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(3),
  },

  codeInputWrapper: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.space(4),
    justifyContent: "center",
  },
  codeInputWrapperLocked: {
    backgroundColor: tokens.color.accentBg,
    borderColor: tokens.color.accent,
  },
  codeInput: {
    fontSize: 16,
    fontWeight: "600",
    color: tokens.color.ink,
    paddingVertical: tokens.space(2),
    letterSpacing: 0.5,
  },
  codeHint: {
    fontSize: 12,
    color: tokens.color.faint,
    marginTop: tokens.space(2),
    lineHeight: 16,
  },

  checkButton: {
    marginTop: tokens.space(4),
    minHeight: 48,
    borderRadius: tokens.radius.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.color.ink,
  },
  checkButtonPressed: {
    opacity: 0.85,
  },
  checkButtonDisabled: {
    backgroundColor: tokens.color.border,
  },
  checkButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onInk,
  },
  checkButtonTextDisabled: {
    color: tokens.color.faint,
  },

  liveRegionWrap: {
    marginTop: tokens.space(4),
  },
  statusBanner: {
    padding: tokens.space(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  statusBannerSuccess: {
    borderColor: tokens.color.successBorder,
    backgroundColor: tokens.color.successBg,
  },
  statusBannerWarning: {
    borderColor: tokens.color.warningBorder,
    backgroundColor: tokens.color.warningBg,
  },
  statusBannerDanger: {
    borderColor: tokens.color.dangerBorder,
    backgroundColor: tokens.color.dangerBg,
  },
  statusBannerText: {
    fontSize: 13,
    color: tokens.color.ink2,
    lineHeight: 18,
  },
  statusBannerTextSuccess: {
    color: tokens.color.success,
    fontWeight: "600",
  },
  statusBannerTextWarning: {
    color: tokens.color.warning,
    fontWeight: "600",
  },
  statusBannerTextDanger: {
    color: tokens.color.danger,
    fontWeight: "600",
  },

  resultCard: {
    marginTop: tokens.space(4),
    padding: tokens.space(5),
    borderWidth: 1,
    borderColor: tokens.color.accent,
    borderRadius: tokens.radius.md,
    gap: tokens.space(2),
  },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  resultLabel: {
    fontSize: 13,
    color: tokens.color.muted,
  },
  resultValue: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  applyButton: {
    marginTop: tokens.space(3),
    minHeight: 48,
    borderRadius: tokens.radius.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.color.accent,
  },
  applyButtonPressed: {
    opacity: 0.85,
  },
  applyButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },

  confirmationCard: {
    marginTop: tokens.space(4),
    padding: tokens.space(5),
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
    backgroundColor: tokens.color.successBg,
    borderRadius: tokens.radius.md,
    gap: tokens.space(1),
  },
  confirmationTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  confirmationLine: {
    fontSize: 13,
    color: tokens.color.ink2,
    fontVariant: ["tabular-nums"],
  },
  resetButton: {
    marginTop: tokens.space(4),
    minHeight: 44,
    borderRadius: tokens.radius.md,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  resetButtonPressed: {
    backgroundColor: tokens.color.border,
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink2,
  },
});
