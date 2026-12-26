// native/src/evolve/r65/a/RepairServiceRequestScreen.tsx
//
// "Request a Repair Service Before Relisting" — for a seller whose item either
// failed to sell or bounced back from a failed buyer inspection. The seller
// picks one repair/refurbishment service and acknowledges that the quoted
// price and turnaround are pre-inspection estimates before the request can
// go out. The bottom band is a blocked-workflow state machine: it names
// whichever requirement is still outstanding and, when tapped in that state,
// scrolls the screen to it; once both requirements are satisfied the exact
// same band turns into the live "Submit repair request" action.
import React, { useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  ScrollView,
  SafeAreaView,
  StyleSheet,
  type LayoutChangeEvent,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  RELIST_CANDIDATE,
  REPAIR_SERVICE_OPTIONS,
  DAMAGE_REFERENCE_PHOTOS,
  type RepairServiceOption,
} from "./data";

type RequestLifecycle = "choosing" | "requested";

// What the band should say and do for a given combination of "a service is
// picked" / "the turnaround note is acknowledged" / "the request already
// went out". Kept outside the component so it never closes over stale state.
function bandCopyFor(
  servicePicked: boolean,
  turnaroundAcked: boolean,
  lifecycle: RequestLifecycle,
): string {
  if (lifecycle === "requested") {
    return "Repair request sent. The partner shop will confirm the final price after inspecting the item.";
  }
  if (!servicePicked) {
    return "Choose a repair service to continue.";
  }
  if (!turnaroundAcked) {
    return "Confirm you understand the turnaround estimate to continue.";
  }
  return "Everything looks good — submit the repair request.";
}

export default function RepairServiceRequestScreen() {
  const [chosenServiceId, setChosenServiceId] = useState<string | null>(null);
  const [turnaroundAcked, setTurnaroundAcked] = useState(false);
  const [sellerNote, setSellerNote] = useState("");
  const [lifecycle, setLifecycle] = useState<RequestLifecycle>("choosing");
  const [sentServiceId, setSentServiceId] = useState<string | null>(null);
  const [sentNote, setSentNote] = useState("");

  const scrollRef = useRef<ScrollView>(null);
  const serviceListTop = useRef(0);
  const turnaroundRowTop = useRef(0);

  const isLocked = lifecycle === "requested";

  // Recomputed fresh every render — never cached — so clearing a prior
  // choice (e.g. deselecting the acknowledgement) immediately re-blocks.
  const hasChosenService = chosenServiceId !== null;
  const requestIsReady = hasChosenService && turnaroundAcked;

  const captureServiceListTop = (event: LayoutChangeEvent) => {
    serviceListTop.current = event.nativeEvent.layout.y;
  };

  const captureTurnaroundRowTop = (event: LayoutChangeEvent) => {
    turnaroundRowTop.current = event.nativeEvent.layout.y;
  };

  const jumpTo = (y: number) => {
    scrollRef.current?.scrollTo({ y: Math.max(y - 16, 0), animated: true });
  };

  const handleChooseService = (id: string) => {
    if (isLocked) return;
    setChosenServiceId((current) => (current === id ? null : id));
  };

  const handleToggleAck = () => {
    if (isLocked) return;
    setTurnaroundAcked((prev) => !prev);
  };

  const handleBandPress = () => {
    if (isLocked) return;
    if (!hasChosenService) {
      jumpTo(serviceListTop.current);
      return;
    }
    if (!turnaroundAcked) {
      jumpTo(turnaroundRowTop.current);
      return;
    }
    setSentServiceId(chosenServiceId);
    setSentNote(sellerNote);
    setLifecycle("requested");
  };

  const sentService: RepairServiceOption | undefined = REPAIR_SERVICE_OPTIONS.find(
    (option) => option.id === sentServiceId,
  );

  const bandMessage = bandCopyFor(hasChosenService, turnaroundAcked, lifecycle);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scrollBody}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.introBlock}>
          <Text style={styles.screenTitle} accessibilityRole="header">
            Request a Repair Service Before Relisting
          </Text>
          <Text style={styles.screenSubtitle}>
            Send this item to a repick partner repair shop so it's ready to go
            back on the shelf in better condition.
          </Text>
        </View>

        <View style={styles.itemCard}>
          <Text style={styles.itemName}>{RELIST_CANDIDATE.itemName}</Text>
          <Text style={styles.itemMeta}>
            {RELIST_CANDIDATE.category} · {RELIST_CANDIDATE.size} · last listed{" "}
            {RELIST_CANDIDATE.lastListedOn} at {RELIST_CANDIDATE.originalListingPrice}
          </Text>
          <View style={styles.conditionTag}>
            <Text style={styles.conditionTagText}>{RELIST_CANDIDATE.conditionLabel}</Text>
          </View>
          <Text style={styles.returnReasonText}>{RELIST_CANDIDATE.returnReason}</Text>
        </View>

        <View onLayout={captureServiceListTop}>
          <Text style={styles.sectionHeading} accessibilityRole="header">
            Choose a repair service
          </Text>
          <Text style={styles.sectionHint}>
            Prices and turnaround are estimates — the shop confirms the final
            quote once they've inspected the item in person.
          </Text>

          {REPAIR_SERVICE_OPTIONS.map((option) => {
            const isChosen = option.id === chosenServiceId;
            return (
              <Pressable
                key={option.id}
                onPress={() => handleChooseService(option.id)}
                disabled={isLocked}
                accessibilityRole="radio"
                accessibilityLabel={`${option.title}, ${option.priceEstimateLabel}, ${option.turnaroundDays} business day${option.turnaroundDays === 1 ? "" : "s"} turnaround`}
                accessibilityState={{ selected: isChosen, disabled: isLocked }}
                hitSlop={{ top: 2, bottom: 2, left: 2, right: 2 }}
                style={({ pressed }) => [
                  styles.serviceRow,
                  isChosen && styles.serviceRowChosen,
                  pressed && !isLocked && styles.serviceRowPressed,
                ]}
              >
                <View style={[styles.serviceRadioOuter, isChosen && styles.serviceRadioOuterChosen]}>
                  {isChosen ? <View style={styles.serviceRadioInner} /> : null}
                </View>
                <View style={styles.serviceRowBody}>
                  <Text style={styles.serviceTitle}>{option.title}</Text>
                  <Text style={styles.serviceSummary}>{option.summary}</Text>
                  <Text style={styles.servicePriceLine}>
                    {option.priceEstimateLabel} · {option.turnaroundDays} business day
                    {option.turnaroundDays === 1 ? "" : "s"}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.photoBlock}>
          <Text style={styles.sectionHeading} accessibilityRole="header">
            Reference photos for the shop
          </Text>
          <View style={styles.photoStrip}>
            {DAMAGE_REFERENCE_PHOTOS.map((photo, index) => (
              <View key={photo.id} style={styles.photoThumb}>
                <Text
                  style={styles.photoThumbIndex}
                  accessibilityLabel={`Attached photo: ${photo.label}`}
                >
                  {index + 1}
                </Text>
              </View>
            ))}
          </View>
          <Text style={styles.photoCaption}>
            {DAMAGE_REFERENCE_PHOTOS.length} of {DAMAGE_REFERENCE_PHOTOS.length} reference
            photos attached from the original listing.
          </Text>
        </View>

        <Pressable
          onPress={handleToggleAck}
          onLayout={captureTurnaroundRowTop}
          disabled={isLocked}
          accessibilityRole="checkbox"
          accessibilityLabel="I understand the price and turnaround shown are estimates until the repair shop inspects the item."
          accessibilityState={{ checked: turnaroundAcked, disabled: isLocked }}
          hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
          style={styles.ackRow}
        >
          <View style={[styles.ackMark, turnaroundAcked && styles.ackMarkChecked]}>
            {turnaroundAcked ? <Text style={styles.ackMarkGlyph}>✓</Text> : null}
          </View>
          <Text style={styles.ackLabel}>
            I understand the price and turnaround above are estimates until the
            repair shop inspects the item in person.
          </Text>
        </Pressable>

        <View style={styles.noteBlock}>
          <Text style={styles.sectionHeading} accessibilityRole="header">
            Note for the repair shop
          </Text>
          <Text style={styles.sectionHint}>Optional — anything the technician should know.</Text>
          <TextInput
            value={lifecycle === "requested" ? sentNote : sellerNote}
            onChangeText={setSellerNote}
            editable={!isLocked}
            multiline
            placeholder="e.g. Please keep the original lining color if possible."
            placeholderTextColor={tokens.color.faint}
            accessibilityLabel="Note for the repair shop, optional"
            style={[styles.noteInput, isLocked && styles.noteInputLocked]}
          />
        </View>

        {lifecycle === "requested" && sentService ? (
          <View style={styles.receiptCard}>
            <Text style={styles.receiptHeading} accessibilityRole="header">
              Submitted request summary
            </Text>
            <Text style={styles.receiptLine}>{sentService.title}</Text>
            <Text style={styles.receiptLine}>
              {sentService.priceEstimateLabel} · {sentService.turnaroundDays} business day
              {sentService.turnaroundDays === 1 ? "" : "s"} turnaround
            </Text>
            {sentNote.length > 0 ? (
              <Text style={styles.receiptNote}>Note: {sentNote}</Text>
            ) : null}
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.bandRegion} accessibilityLiveRegion="polite">
        <Pressable
          onPress={handleBandPress}
          disabled={isLocked}
          accessibilityRole="button"
          accessibilityState={{ disabled: isLocked }}
          style={[
            styles.band,
            requestIsReady && !isLocked && styles.bandReady,
            isLocked && styles.bandDone,
          ]}
        >
          <Text
            style={[
              styles.bandText,
              requestIsReady && !isLocked && styles.bandTextReady,
              isLocked && styles.bandTextDone,
            ]}
            accessibilityRole="alert"
          >
            {bandMessage}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  scrollBody: {
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(6),
    paddingBottom: tokens.space(32),
  },
  introBlock: {
    marginBottom: tokens.space(6),
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(2),
  },
  screenSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.muted,
  },
  itemCard: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    marginBottom: tokens.space(6),
  },
  itemName: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  itemMeta: {
    fontSize: 13,
    color: tokens.color.muted,
    marginBottom: tokens.space(3),
  },
  conditionTag: {
    alignSelf: "flex-start",
    backgroundColor: tokens.color.warningBg,
    borderWidth: 1,
    borderColor: tokens.color.warningBorder,
    borderRadius: tokens.radius.sm,
    paddingHorizontal: tokens.space(2),
    paddingVertical: tokens.space(1),
    marginBottom: tokens.space(3),
  },
  conditionTagText: {
    fontSize: 12,
    fontWeight: "600",
    color: tokens.color.warning,
  },
  returnReasonText: {
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.ink2,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  sectionHint: {
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.faint,
    marginBottom: tokens.space(3),
  },
  serviceRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: 44,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    marginBottom: tokens.space(3),
  },
  serviceRowChosen: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accentBg,
  },
  serviceRowPressed: {
    opacity: 0.85,
  },
  serviceRadioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: tokens.color.faint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: tokens.space(3),
    marginTop: tokens.space(1),
  },
  serviceRadioOuterChosen: {
    borderColor: tokens.color.accent,
  },
  serviceRadioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: tokens.color.accent,
  },
  serviceRowBody: {
    flex: 1,
  },
  serviceTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink,
    marginBottom: tokens.space(1),
  },
  serviceSummary: {
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.muted,
    marginBottom: tokens.space(2),
  },
  servicePriceLine: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink2,
    fontVariant: ["tabular-nums"],
  },
  photoBlock: {
    marginTop: tokens.space(6),
    marginBottom: tokens.space(6),
  },
  photoStrip: {
    flexDirection: "row",
    marginBottom: tokens.space(2),
  },
  photoThumb: {
    width: 56,
    height: 56,
    borderRadius: tokens.radius.sm,
    backgroundColor: tokens.color.swatch1,
    alignItems: "center",
    justifyContent: "center",
    marginRight: tokens.space(3),
  },
  photoThumbIndex: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onInk,
  },
  photoCaption: {
    fontSize: 12,
    color: tokens.color.faint,
  },
  ackRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    minHeight: 44,
    paddingVertical: tokens.space(2),
    marginBottom: tokens.space(6),
  },
  ackMark: {
    width: 22,
    height: 22,
    borderRadius: tokens.radius.sm,
    borderWidth: 2,
    borderColor: tokens.color.faint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: tokens.space(3),
    marginTop: tokens.space(1),
  },
  ackMarkChecked: {
    borderColor: tokens.color.accent,
    backgroundColor: tokens.color.accent,
  },
  ackMarkGlyph: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  ackLabel: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.ink2,
  },
  noteBlock: {
    marginBottom: tokens.space(6),
  },
  noteInput: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    minHeight: 72,
    fontSize: 14,
    color: tokens.color.ink,
    textAlignVertical: "top",
  },
  noteInputLocked: {
    backgroundColor: tokens.color.accentBg,
    color: tokens.color.muted,
  },
  receiptCard: {
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
    backgroundColor: tokens.color.successBg,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    marginBottom: tokens.space(6),
  },
  receiptHeading: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.success,
    marginBottom: tokens.space(2),
  },
  receiptLine: {
    fontSize: 14,
    color: tokens.color.ink2,
    marginBottom: tokens.space(1),
  },
  receiptNote: {
    fontSize: 13,
    color: tokens.color.muted,
    marginTop: tokens.space(2),
  },
  bandRegion: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: tokens.color.bg,
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(6),
  },
  band: {
    minHeight: 44,
    borderRadius: tokens.radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(4),
    paddingVertical: tokens.space(3),
    backgroundColor: tokens.color.accentBg,
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  bandReady: {
    backgroundColor: tokens.color.accent,
    borderColor: tokens.color.accent,
  },
  bandDone: {
    backgroundColor: tokens.color.successBg,
    borderColor: tokens.color.successBorder,
  },
  bandText: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.color.ink2,
    textAlign: "center",
  },
  bandTextReady: {
    color: tokens.color.onAccent,
  },
  bandTextDone: {
    color: tokens.color.success,
  },
});
