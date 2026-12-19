// native/src/evolve/r64/b/SendBalanceScreen.tsx
// Send Balance to Another User — a peer-to-peer transfer of the sender's
// in-app wallet balance to another repick user (distinct from payout, which
// sends balance out to a linked bank account).
//
// Deliberately NOT the fixed-bottom-band idiom: this is a plain validated
// inline scrolling form. The Send button lives inline in the scroll flow and
// is disabled until the form is valid; on submit, the button area transitions
// in place to a confirmed success state.

import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  SafeAreaView,
  StyleSheet,
  TextInput,
} from "react-native";
import { tokens } from "../../../tokens";
import { CURRENT_BALANCE, RECENT_RECIPIENTS, Recipient } from "./data";

function formatKRW(amount: number): string {
  return `KRW ${amount.toLocaleString("en-US")}`;
}

export default function SendBalanceScreen() {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [amountText, setAmountText] = useState("");
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const filteredRecipients = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return RECENT_RECIPIENTS;
    return RECENT_RECIPIENTS.filter(
      (r) => r.name.toLowerCase().includes(q) || r.handle.toLowerCase().includes(q)
    );
  }, [query]);

  const selectedRecipient = useMemo(
    () => RECENT_RECIPIENTS.find((r) => r.id === selectedId) ?? null,
    [selectedId]
  );

  // Live validation: recomputed directly from current state on every render,
  // never cached, so the insufficient-balance reason tracks the field as the
  // person types.
  const sanitizedAmount = amountText.replace(/[^0-9.]/g, "");
  const parsedAmount = Number(sanitizedAmount);
  const hasAmount = sanitizedAmount.length > 0 && !Number.isNaN(parsedAmount) && parsedAmount > 0;
  const exceedsBalance = hasAmount && parsedAmount > CURRENT_BALANCE;
  const isValid = Boolean(selectedRecipient) && hasAmount && !exceedsBalance;
  const remainingAfterSend = hasAmount && !exceedsBalance ? CURRENT_BALANCE - parsedAmount : null;

  function handleSend() {
    if (!isValid) return;
    setSubmitted(true);
  }

  function renderRecipient({ item }: { item: Recipient }) {
    const selected = item.id === selectedId;
    return (
      <Pressable
        onPress={() => setSelectedId(item.id)}
        style={[styles.recipientRow, selected && styles.recipientRowSelected]}
        accessibilityRole="button"
        accessibilityLabel={`Select ${item.name}, ${item.handle}`}
      >
        <View style={[styles.avatar, { backgroundColor: tokens.color[item.swatch] }]}>
          <Text style={styles.avatarText}>{item.initial}</Text>
        </View>
        <View style={styles.recipientInfo}>
          <Text style={styles.recipientName}>{item.name}</Text>
          <Text style={styles.recipientHandle}>{item.handle}</Text>
        </View>
        {selected ? (
          <View style={styles.selectedMark}>
            <Text style={styles.selectedMarkText}>Selected</Text>
          </View>
        ) : null}
      </Pressable>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={filteredRecipients}
        keyExtractor={(item) => item.id}
        renderItem={renderRecipient}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.helperText}>No recent contacts match your search.</Text>
        }
        ListHeaderComponent={
          <View>
            <Text style={styles.title} accessibilityRole="header">
              Send Balance to a User
            </Text>
            <Text style={styles.subtitle}>
              Transfer part of your in-app balance directly to another repick user.
            </Text>

            <View style={styles.balanceCard}>
              <Text style={styles.balanceLabel}>Available balance</Text>
              <Text style={styles.balanceValue}>{formatKRW(CURRENT_BALANCE)}</Text>
            </View>

            <Text style={styles.sectionLabel} accessibilityRole="header">
              Recipient
            </Text>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search recent contacts"
              placeholderTextColor={tokens.color.faint}
              style={styles.searchInput}
              accessibilityLabel="Search recent contacts"
            />
            {selectedRecipient ? (
              <Text style={styles.selectedSummary}>
                Sending to {selectedRecipient.name} ({selectedRecipient.handle})
              </Text>
            ) : (
              <Text style={styles.helperText}>Choose a recipient below.</Text>
            )}
          </View>
        }
        ListFooterComponent={
          <View>
            <Text style={styles.sectionLabel} accessibilityRole="header">
              Amount
            </Text>
            <TextInput
              value={amountText}
              onChangeText={setAmountText}
              placeholder="0"
              keyboardType="numeric"
              placeholderTextColor={tokens.color.faint}
              style={[styles.amountInput, exceedsBalance && styles.amountInputError]}
              accessibilityLabel="Amount to send, in KRW"
            />
            {exceedsBalance ? (
              <Text style={styles.errorText} accessibilityLiveRegion="polite">
                This amount exceeds your available balance of {formatKRW(CURRENT_BALANCE)}.
              </Text>
            ) : remainingAfterSend !== null ? (
              <Text style={styles.helperText}>
                Remaining after send: {formatKRW(remainingAfterSend)}
              </Text>
            ) : (
              <Text style={styles.helperText}>
                Enter an amount up to your available balance.
              </Text>
            )}

            <Text style={styles.sectionLabel} accessibilityRole="header">
              Note (optional)
            </Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="e.g. splitting the order"
              placeholderTextColor={tokens.color.faint}
              style={styles.noteInput}
              multiline
              accessibilityLabel="Optional note for this transfer"
            />

            {submitted ? (
              <View style={styles.successBox} accessibilityLiveRegion="polite">
                <Text style={styles.successText} accessibilityRole="alert">
                  Transfer sent: {formatKRW(parsedAmount)} to{" "}
                  {selectedRecipient ? selectedRecipient.name : "recipient"}.
                </Text>
                <Text style={styles.successSubtext}>
                  This transfer is complete and your balance has been updated.
                </Text>
              </View>
            ) : (
              <Pressable
                onPress={handleSend}
                disabled={!isValid}
                style={[styles.sendButton, !isValid && styles.sendButtonDisabled]}
                accessibilityRole="button"
                accessibilityLabel="Send balance to recipient"
              >
                <Text
                  style={[styles.sendButtonText, !isValid && styles.sendButtonTextDisabled]}
                >
                  Send
                </Text>
              </Pressable>
            )}
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  listContent: {
    paddingHorizontal: tokens.space(4),
    paddingBottom: tokens.space(10),
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
    marginTop: tokens.space(4),
  },
  subtitle: {
    fontSize: 14,
    color: tokens.color.muted,
    marginTop: tokens.space(1),
    marginBottom: tokens.space(4),
  },
  balanceCard: {
    backgroundColor: tokens.color.accentBg,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    marginBottom: tokens.space(5),
  },
  balanceLabel: {
    fontSize: 13,
    color: tokens.color.muted,
  },
  balanceValue: {
    fontSize: 20,
    fontWeight: "700",
    color: tokens.color.ink,
    marginTop: tokens.space(1),
    fontVariant: ["tabular-nums"],
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
    marginTop: tokens.space(5),
    marginBottom: tokens.space(2),
  },
  searchInput: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.sm,
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(3),
    fontSize: 15,
    color: tokens.color.ink,
    minHeight: 44,
  },
  helperText: {
    fontSize: 13,
    color: tokens.color.faint,
    marginTop: tokens.space(2),
  },
  selectedSummary: {
    fontSize: 13,
    color: tokens.color.accent,
    marginTop: tokens.space(2),
    fontWeight: "600",
  },
  recipientRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: tokens.space(3),
    paddingHorizontal: tokens.space(2),
    minHeight: 56,
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
    marginBottom: tokens.space(2),
  },
  recipientRowSelected: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accentBg,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: tokens.space(3),
  },
  avatarText: {
    color: tokens.color.onInk,
    fontWeight: "700",
    fontSize: 16,
  },
  recipientInfo: {
    flex: 1,
  },
  recipientName: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  recipientHandle: {
    fontSize: 13,
    color: tokens.color.muted,
    marginTop: 2,
  },
  selectedMark: {
    paddingHorizontal: tokens.space(2),
    paddingVertical: tokens.space(1),
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.accent,
    minHeight: 24,
    justifyContent: "center",
  },
  selectedMarkText: {
    color: tokens.color.onAccent,
    fontSize: 12,
    fontWeight: "600",
  },
  amountInput: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.sm,
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(3),
    fontSize: 18,
    color: tokens.color.ink,
    minHeight: 44,
    fontVariant: ["tabular-nums"],
  },
  amountInputError: {
    borderColor: tokens.color.dangerBorder,
    backgroundColor: tokens.color.dangerBg,
  },
  errorText: {
    fontSize: 13,
    color: tokens.color.danger,
    marginTop: tokens.space(2),
    fontWeight: "600",
  },
  noteInput: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.sm,
    paddingHorizontal: tokens.space(3),
    paddingVertical: tokens.space(3),
    fontSize: 14,
    color: tokens.color.ink,
    minHeight: 60,
    textAlignVertical: "top",
  },
  sendButton: {
    backgroundColor: tokens.color.accent,
    borderRadius: tokens.radius.md,
    paddingVertical: tokens.space(4),
    alignItems: "center",
    justifyContent: "center",
    marginTop: tokens.space(6),
    minHeight: 48,
  },
  sendButtonDisabled: {
    backgroundColor: tokens.color.border,
  },
  sendButtonText: {
    color: tokens.color.onAccent,
    fontSize: 16,
    fontWeight: "700",
  },
  sendButtonTextDisabled: {
    color: tokens.color.faint,
  },
  successBox: {
    backgroundColor: tokens.color.successBg,
    borderColor: tokens.color.successBorder,
    borderWidth: 1,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    marginTop: tokens.space(6),
  },
  successText: {
    color: tokens.color.success,
    fontSize: 16,
    fontWeight: "700",
  },
  successSubtext: {
    color: tokens.color.muted,
    fontSize: 13,
    marginTop: tokens.space(1),
  },
});
