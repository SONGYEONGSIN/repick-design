// Early Access Program opt-in (seller). Bandless by design: there is no
// blocked workflow and no multi-step progression here — a seller reads what
// the beta does and risks, then takes one direct, reversible action (enroll
// or leave) on a primary button in the normal content flow. No persistent
// bottom band is used or needed.
// The enroll/leave action does change on-screen meaning (status line + body
// copy swap), so that single status line sits inside a container with
// accessibilityLiveRegion="polite", and the line itself gets
// accessibilityRole="alert" only while it states the active "enrolled"
// condition — there is exactly one live region on this screen.
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  SafeAreaView,
  StyleSheet,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  PROGRAM_NAME,
  PROGRAM_TAGLINE,
  PROGRAM_SUMMARY,
  ENROLLED_SELLER_COUNT,
  BETA_INCLUDED_ITEMS,
  PROGRAM_RISKS,
  PROGRAM_UNENROLLED_STATUS,
  PROGRAM_ENROLLED_STATUS,
  PROGRAM_ENROLLED_DETAIL,
  type BetaIncludedItem,
} from "./data";

export default function SellerBetaProgramOptInScreen() {
  const [betaEnrolled, setBetaEnrolled] = useState(false);

  const handleToggleEnrollment = useCallback(() => {
    setBetaEnrolled((current) => !current);
  }, []);

  const renderIncludedItem = useCallback(
    ({ item }: { item: BetaIncludedItem }) => (
      <View style={styles.includedRow}>
        <View style={styles.includedMarker} />
        <View style={styles.includedTextCol}>
          <Text style={styles.includedTitle}>{item.title}</Text>
          <Text style={styles.includedDetail}>{item.detail}</Text>
        </View>
      </View>
    ),
    [],
  );

  const header = (
    <View style={styles.headerBlock}>
      <Text style={styles.tagline}>{PROGRAM_TAGLINE}</Text>
      <Text accessibilityRole="header" style={styles.title}>
        {PROGRAM_NAME}
      </Text>
      <Text style={styles.summary}>{PROGRAM_SUMMARY}</Text>
      <Text style={styles.statLine}>
        <Text style={styles.statNumber}>
          {ENROLLED_SELLER_COUNT.toLocaleString("en-US")}
        </Text>
        <Text> sellers currently enrolled</Text>
      </Text>
      <Text accessibilityRole="header" style={styles.sectionHeading}>
        What's included
      </Text>
    </View>
  );

  const footer = (
    <View style={styles.footerBlock}>
      <View
        accessibilityRole="header"
        style={styles.riskHeadingRow}
      >
        <Text style={styles.riskHeadingText}>Before you join</Text>
      </View>
      <View style={styles.riskCard}>
        {PROGRAM_RISKS.map((risk, index) => (
          <View
            key={risk}
            style={[
              styles.riskRow,
              index === PROGRAM_RISKS.length - 1 && styles.riskRowLast,
            ]}
          >
            <View style={styles.riskMarker} />
            <Text style={styles.riskText}>{risk}</Text>
          </View>
        ))}
      </View>

      <View
        accessibilityLiveRegion="polite"
        style={styles.statusBlock}
      >
        {betaEnrolled ? (
          <>
            <Text accessibilityRole="alert" style={styles.statusEnrolledLine}>
              {PROGRAM_ENROLLED_STATUS}
            </Text>
            <Text style={styles.statusDetail}>{PROGRAM_ENROLLED_DETAIL}</Text>
          </>
        ) : (
          <Text style={styles.statusUnenrolledLine}>
            {PROGRAM_UNENROLLED_STATUS}
          </Text>
        )}
      </View>

      <Pressable
        onPress={handleToggleEnrollment}
        accessibilityRole="button"
        accessibilityLabel={
          betaEnrolled
            ? "Leave the Early Access program"
            : "Join the Early Access program"
        }
        accessibilityHint={
          betaEnrolled
            ? "Removes the drafted-description feature from your listings immediately."
            : "Turns on drafted descriptions for your new listings immediately."
        }
        hitSlop={8}
        style={({ pressed }) => [
          styles.primaryButton,
          betaEnrolled ? styles.leaveButton : styles.joinButton,
          pressed && styles.primaryButtonPressed,
        ]}
      >
        <Text
          style={
            betaEnrolled ? styles.leaveButtonLabel : styles.joinButtonLabel
          }
        >
          {betaEnrolled ? "Leave program" : "Join Early Access"}
        </Text>
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={BETA_INCLUDED_ITEMS}
        keyExtractor={(item) => item.id}
        renderItem={renderIncludedItem}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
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
    paddingHorizontal: tokens.space(5),
    paddingBottom: tokens.space(10),
  },
  headerBlock: {
    paddingTop: tokens.space(4),
    paddingBottom: tokens.space(2),
  },
  tagline: {
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.4,
    color: tokens.color.accent,
    textTransform: "uppercase",
    marginBottom: tokens.space(2),
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(3),
  },
  summary: {
    fontSize: 15,
    lineHeight: 22,
    color: tokens.color.muted,
    marginBottom: tokens.space(4),
  },
  statLine: {
    fontSize: 13,
    color: tokens.color.faint,
    marginBottom: tokens.space(6),
  },
  statNumber: {
    fontVariant: ["tabular-nums"],
    fontWeight: "700",
    color: tokens.color.ink2,
  },
  sectionHeading: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.3,
    textTransform: "uppercase",
    color: tokens.color.faint,
    marginBottom: tokens.space(2),
  },
  includedRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: tokens.space(3),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: tokens.color.border,
  },
  includedMarker: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: tokens.color.accent,
    marginTop: 7,
    marginRight: tokens.space(3),
  },
  includedTextCol: {
    flex: 1,
  },
  includedTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  includedDetail: {
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.muted,
  },
  footerBlock: {
    marginTop: tokens.space(6),
  },
  riskHeadingRow: {
    marginBottom: tokens.space(2),
  },
  riskHeadingText: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.3,
    textTransform: "uppercase",
    color: tokens.color.warning,
  },
  riskCard: {
    backgroundColor: tokens.color.warningBg,
    borderWidth: 1,
    borderColor: tokens.color.warningBorder,
    borderRadius: tokens.radius.md,
    paddingHorizontal: tokens.space(4),
    paddingVertical: tokens.space(1),
    marginBottom: tokens.space(6),
  },
  riskRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: tokens.space(3),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: tokens.color.warningBorder,
  },
  riskRowLast: {
    borderBottomWidth: 0,
  },
  riskMarker: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: tokens.color.warning,
    marginTop: 7,
    marginRight: tokens.space(3),
  },
  riskText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.warning,
  },
  statusBlock: {
    marginBottom: tokens.space(5),
  },
  statusUnenrolledLine: {
    fontSize: 14,
    color: tokens.color.faint,
  },
  statusEnrolledLine: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.success,
    marginBottom: tokens.space(2),
  },
  statusDetail: {
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.muted,
  },
  primaryButton: {
    minHeight: 48,
    minWidth: 44,
    borderRadius: tokens.radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(5),
  },
  primaryButtonPressed: {
    opacity: 0.85,
  },
  joinButton: {
    backgroundColor: tokens.color.accent,
  },
  joinButtonLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  leaveButton: {
    backgroundColor: tokens.color.bg,
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  leaveButtonLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink2,
  },
});
