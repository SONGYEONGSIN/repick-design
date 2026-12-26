// native/src/evolve/r66/a/AccessibilitySettingsScreen.tsx
//
// "Manage Accessibility Settings" — an in-app (not OS-level) settings screen.
// Every control here is instant-apply: there is no submit step, no blocked
// workflow, nothing destructive. Per GENERATION.md section 3, that means no
// band at all is the correct choice — adding a Save/confirm band would be
// manufactured work for a band that has none to do.
import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  TEXT_SIZE_STEPS,
  DEFAULT_TEXT_SIZE_STEP_ID,
  PREVIEW_BASE_FONT_SIZE,
  PREVIEW_SAMPLE_TEXT,
  REDUCE_MOTION_DEFAULT,
  HAPTIC_FEEDBACK_DEFAULT,
  type TextSizeStepId,
} from "./data";

export default function AccessibilitySettingsScreen() {
  const [textSizeStepId, setTextSizeStepId] = useState<TextSizeStepId>(
    DEFAULT_TEXT_SIZE_STEP_ID
  );
  const [reduceMotionEnabled, setReduceMotionEnabled] = useState(
    REDUCE_MOTION_DEFAULT
  );
  const [hapticFeedbackEnabled, setHapticFeedbackEnabled] = useState(
    HAPTIC_FEEDBACK_DEFAULT
  );

  const activeStep =
    TEXT_SIZE_STEPS.find((step) => step.id === textSizeStepId) ??
    TEXT_SIZE_STEPS[1];

  function selectTextSizeStep(id: TextSizeStepId) {
    setTextSizeStepId(id);
  }

  return (
    <SafeAreaView style={styles.screenRoot}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.screenHeader}>
          <Text
            style={styles.screenTitle}
            accessibilityRole="header"
          >
            Accessibility Settings
          </Text>
          <Text style={styles.screenSubtitle}>
            These controls apply across the app right away. There is nothing
            to save.
          </Text>
        </View>

        {/* --- Text size --- */}
        <View style={styles.settingsSection}>
          <Text style={styles.sectionLabel}>Text Size</Text>
          <Text style={styles.sectionCaption}>
            Choose how large body text appears throughout the app.
          </Text>

          <View style={styles.textSizeStepRow}>
            {TEXT_SIZE_STEPS.map((step) => {
              const isSelected = step.id === textSizeStepId;
              return (
                <Pressable
                  key={step.id}
                  onPress={() => selectTextSizeStep(step.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`Set text size to ${step.label}`}
                  hitSlop={6}
                  style={({ pressed }) => [
                    styles.textSizeStepChip,
                    isSelected && styles.textSizeStepChipSelected,
                    pressed && styles.textSizeStepChipPressed,
                  ]}
                >
                  {isSelected ? (
                    <Text style={styles.textSizeCheckGlyph}>✓</Text>
                  ) : null}
                  <Text
                    style={[
                      styles.textSizeStepChipLabel,
                      isSelected && styles.textSizeStepChipLabelSelected,
                    ]}
                  >
                    {step.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.textSizePreviewCard}>
            <Text style={styles.textSizePreviewCaption}>Preview</Text>
            <Text
              style={[
                styles.textSizePreviewSample,
                { fontSize: PREVIEW_BASE_FONT_SIZE * activeStep.scale },
              ]}
            >
              {PREVIEW_SAMPLE_TEXT}
            </Text>
          </View>

          <View
            style={styles.textSizeAnnouncement}
            accessibilityLiveRegion="polite"
          >
            <Text accessibilityRole="alert" style={styles.textSizeAnnouncementText}>
              Text size set to {activeStep.label}.
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* --- Reduce motion --- */}
        <View style={styles.settingsSection}>
          <Text style={styles.sectionLabel}>Motion</Text>
          <ToggleRow
            title="Reduce Motion"
            caption="Turns off slide-in transitions and other decorative animation elsewhere in the app."
            label="Reduce decorative motion throughout the app"
            checked={reduceMotionEnabled}
            onToggle={() => setReduceMotionEnabled((prev) => !prev)}
          />
        </View>

        <View style={styles.divider} />

        {/* --- Haptic feedback --- */}
        <View style={styles.settingsSection}>
          <Text style={styles.sectionLabel}>Haptics</Text>
          <ToggleRow
            title="Haptic Feedback"
            caption="Turns off the vibration that normally plays when you press buttons elsewhere in the app."
            label="Vibrate when buttons are pressed throughout the app"
            checked={hapticFeedbackEnabled}
            onToggle={() => setHapticFeedbackEnabled((prev) => !prev)}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

interface ToggleRowProps {
  title: string;
  caption: string;
  label: string;
  checked: boolean;
  onToggle: () => void;
}

function ToggleRow({ title, caption, label, checked, onToggle }: ToggleRowProps) {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="switch"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      accessibilityHint={checked ? "Double tap to turn off." : "Double tap to turn on."}
      style={({ pressed }) => [
        styles.toggleRow,
        pressed && styles.toggleRowPressed,
      ]}
    >
      <View style={styles.toggleRowText}>
        <Text style={styles.toggleRowTitle}>{title}</Text>
        <Text style={styles.toggleRowCaption}>{caption}</Text>
      </View>
      <View style={styles.toggleControl}>
        <Text
          style={[
            styles.toggleStateLabel,
            checked && styles.toggleStateLabelOn,
          ]}
        >
          {checked ? "On" : "Off"}
        </Text>
        <View
          style={[styles.toggleTrack, checked && styles.toggleTrackOn]}
        >
          <View
            style={[styles.toggleThumb, checked && styles.toggleThumbOn]}
          />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  scrollContent: {
    paddingHorizontal: tokens.space(5),
    paddingBottom: tokens.space(10),
  },
  screenHeader: {
    paddingTop: tokens.space(4),
    paddingBottom: tokens.space(5),
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  screenSubtitle: {
    marginTop: tokens.space(2),
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.muted,
  },
  settingsSection: {
    paddingVertical: tokens.space(4),
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: tokens.color.faint,
  },
  sectionCaption: {
    marginTop: tokens.space(1),
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.muted,
  },
  divider: {
    height: 1,
    backgroundColor: tokens.color.border,
  },
  textSizeStepRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: tokens.space(2),
    marginTop: tokens.space(3),
  },
  textSizeStepChip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: tokens.space(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  textSizeStepChipSelected: {
    borderColor: tokens.color.accent,
    borderWidth: 2,
    backgroundColor: tokens.color.accentBg,
  },
  textSizeStepChipPressed: {
    opacity: 0.85,
  },
  textSizeCheckGlyph: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.accent,
    marginRight: tokens.space(1),
  },
  textSizeStepChipLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: tokens.color.ink2,
  },
  textSizeStepChipLabelSelected: {
    fontWeight: "700",
    color: tokens.color.accent,
  },
  textSizePreviewCard: {
    marginTop: tokens.space(4),
    padding: tokens.space(4),
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  textSizePreviewCaption: {
    fontSize: 12,
    fontWeight: "600",
    color: tokens.color.faint,
    marginBottom: tokens.space(2),
  },
  textSizePreviewSample: {
    color: tokens.color.ink,
    lineHeight: 26,
  },
  textSizeAnnouncement: {
    marginTop: tokens.space(2),
  },
  textSizeAnnouncementText: {
    fontSize: 13,
    color: tokens.color.muted,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 44,
    marginTop: tokens.space(3),
    gap: tokens.space(3),
  },
  toggleRowPressed: {
    opacity: 0.85,
  },
  toggleRowText: {
    flex: 1,
  },
  toggleRowTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  toggleRowCaption: {
    marginTop: tokens.space(1),
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.muted,
  },
  toggleControl: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(2),
  },
  toggleStateLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.faint,
    minWidth: 28,
    textAlign: "right",
  },
  toggleStateLabelOn: {
    color: tokens.color.accent,
  },
  toggleTrack: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: tokens.color.border,
    padding: 3,
    justifyContent: "center",
  },
  toggleTrackOn: {
    backgroundColor: tokens.color.accent,
  },
  toggleThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: tokens.color.bg,
    alignSelf: "flex-start",
  },
  toggleThumbOn: {
    alignSelf: "flex-end",
  },
});
