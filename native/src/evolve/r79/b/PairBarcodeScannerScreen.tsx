// native/src/evolve/r79/b/PairBarcodeScannerScreen.tsx — auto-native-r79
// candidate b.
//
// Pair a Bluetooth Barcode Scanner for Bulk Listing — this screen covers
// ONLY the device-pairing flow (discover nearby Bluetooth devices, connect,
// confirm with a test scan, disconnect/reconnect). It deliberately stops
// short of the bulk-listing form itself: once pairing is confirmed, the
// screen settles into a "ready" state rather than claiming to navigate
// anywhere, because this component has nothing to navigate to.
//
// State model: one `phase` state machine —
//   beforeSearch -> searching -> browsing -> connecting -> connected -> ready
//                                     ^            |
//                                     |            v
//                              (choose another) <- failed
//   connected -> disconnected -> (reconnect) -> connecting
// `testScanPhase` (idle -> scanning -> success) is a nested state machine
// that only exists while phase is "connected" or "ready"; the bottom action
// bar's "Done" button is blocked until it reaches "success" — a real gate,
// not a cosmetic one, since `handleDone` itself checks the same condition.
//
// Accessibility: exactly one `accessibilityLiveRegion="polite"` container on
// the whole screen (the status banner under the header). Every phase change
// and test-scan update rewrites its text, and that text carries
// `accessibilityRole="alert"` so screen-reader users hear the connection
// state change instead of relying on a visual spinner or dot color.
import React, { useEffect, useMemo, useRef, useState } from "react";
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
  NEARBY_DEVICES,
  NearbyDevice,
  TEST_SCAN_RESULT,
  getDeviceById,
} from "./data";

type Phase =
  | "beforeSearch"
  | "searching"
  | "browsing"
  | "connecting"
  | "connected"
  | "ready"
  | "failed"
  | "disconnected";

type TestScanPhase = "idle" | "scanning" | "success";

// Fixed simulated durations for this screen's three async steps. Chosen to
// be distinct from one another so the three states never finish in a
// confusing order on screen.
const SCAN_DISCOVERY_MS = 2100;
const CONNECT_SIMULATION_MS = 1900;
const TEST_SCAN_MS = 1300;

const COMPATIBLE_COUNT = NEARBY_DEVICES.filter((d) => d.isCompatible).length;
const OTHER_COUNT = NEARBY_DEVICES.length - COMPATIBLE_COUNT;

function signalLabel(bars: number): string {
  if (bars >= 3) return "strong signal";
  if (bars === 2) return "medium signal";
  return "weak signal";
}

export default function PairBarcodeScannerScreen() {
  const [phase, setPhase] = useState<Phase>("beforeSearch");
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(
    null
  );
  const [failureReason, setFailureReason] = useState("");
  const [testScanPhase, setTestScanPhase] = useState<TestScanPhase>("idle");
  const [liveMessage, setLiveMessage] = useState(
    "Not connected. Scan for nearby devices to pair a barcode scanner."
  );

  // Only one async step is ever in flight at a time (search, connect, or
  // test-scan), so a single timer ref is enough — it is always cleared
  // before a new step schedules its own timer, and on unmount.
  const pendingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clearPendingTimer() {
    if (pendingTimerRef.current) {
      clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
  }

  useEffect(() => clearPendingTimer, []);

  const selectedDevice = useMemo(
    () => (selectedDeviceId ? getDeviceById(selectedDeviceId) : undefined),
    [selectedDeviceId]
  );

  function handleStartScan() {
    clearPendingTimer();
    setSelectedDeviceId(null);
    setFailureReason("");
    setTestScanPhase("idle");
    setPhase("searching");
    setLiveMessage("Searching for nearby Bluetooth devices…");
    pendingTimerRef.current = setTimeout(() => {
      setPhase("browsing");
      setLiveMessage(
        `Found ${COMPATIBLE_COUNT} compatible scanner${
          COMPATIBLE_COUNT === 1 ? "" : "s"
        } and ${OTHER_COUNT} other nearby device${
          OTHER_COUNT === 1 ? "" : "s"
        }. Tap a scanner below to connect.`
      );
    }, SCAN_DISCOVERY_MS);
  }

  function handleCancelSearch() {
    clearPendingTimer();
    setPhase("beforeSearch");
    setLiveMessage(
      "Search cancelled. Scan again when you're ready to pair a scanner."
    );
  }

  function connectToDevice(device: NearbyDevice) {
    if (!device.isCompatible) return;
    clearPendingTimer();
    setSelectedDeviceId(device.id);
    setFailureReason("");
    setTestScanPhase("idle");
    setPhase("connecting");
    setLiveMessage(`Connecting to ${device.name}…`);
    pendingTimerRef.current = setTimeout(() => {
      if (device.connectOutcome === "success") {
        setPhase("connected");
        setLiveMessage(
          `Connected to ${device.name}. Run a test scan below before you finish pairing.`
        );
      } else {
        const reason = device.failureReason ?? "Couldn't connect. Try again.";
        setFailureReason(reason);
        setPhase("failed");
        setLiveMessage(`Couldn't connect to ${device.name}. ${reason}`);
      }
    }, CONNECT_SIMULATION_MS);
  }

  function handleCancelConnecting() {
    clearPendingTimer();
    setPhase("browsing");
    setLiveMessage("Connection cancelled. Choose a device from the list below.");
  }

  function handleRetry() {
    if (selectedDevice) connectToDevice(selectedDevice);
  }

  function handleChooseDifferent() {
    clearPendingTimer();
    setSelectedDeviceId(null);
    setFailureReason("");
    setPhase("browsing");
    setLiveMessage("Choose a different device from the list below.");
  }

  function handleSendTestScan() {
    if (phase !== "connected" || testScanPhase !== "idle") return;
    clearPendingTimer();
    setTestScanPhase("scanning");
    setLiveMessage("Scanning test barcode…");
    pendingTimerRef.current = setTimeout(() => {
      setTestScanPhase("success");
      setLiveMessage(
        `Test scan successful. Detected "${TEST_SCAN_RESULT.productGuess}", barcode ${TEST_SCAN_RESULT.barcodeValue}.`
      );
    }, TEST_SCAN_MS);
  }

  function handleDone() {
    if (phase !== "connected" || testScanPhase !== "success") return;
    setPhase("ready");
    setLiveMessage(
      `Pairing finished. ${
        selectedDevice?.name ?? "The scanner"
      } is ready — scanning a barcode during bulk listing will prefill fields like the ones shown above.`
    );
  }

  function handleDisconnect() {
    if (!selectedDevice) return;
    clearPendingTimer();
    setPhase("disconnected");
    setTestScanPhase("idle");
    setLiveMessage(
      `${selectedDevice.name} disconnected. Reconnect to keep using it for bulk listing.`
    );
  }

  function handleReconnect() {
    if (selectedDevice) connectToDevice(selectedDevice);
  }

  function renderDeviceRow({ item }: { item: NearbyDevice }) {
    if (!item.isCompatible) {
      return (
        <View style={[styles.deviceRow, styles.deviceRowIncompatible]}>
          <View style={styles.deviceRowTop}>
            <Text style={styles.deviceName}>{item.name}</Text>
            <Text style={styles.incompatibleTag}>Not a scanner</Text>
          </View>
          <View style={styles.deviceRowMeta}>
            <SignalBars filled={item.signalBars} />
            <Text style={styles.deviceMetaText}>
              Bluetooth · {item.macSuffix}
            </Text>
          </View>
        </View>
      );
    }

    const disabled = phase !== "browsing";
    return (
      <Pressable
        onPress={() => connectToDevice(item)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`${item.name}, barcode scanner, ${signalLabel(
          item.signalBars
        )}`}
        accessibilityHint="Connects to this scanner."
        style={({ pressed }) => [
          styles.deviceRow,
          styles.deviceRowCompatible,
          pressed && !disabled && styles.deviceRowPressed,
        ]}
      >
        <View style={styles.deviceRowTop}>
          <Text style={styles.deviceName}>{item.name}</Text>
          <Text style={styles.compatibleTag}>Scanner</Text>
        </View>
        <View style={styles.deviceRowMeta}>
          <SignalBars filled={item.signalBars} />
          <Text style={styles.deviceMetaText}>
            Bluetooth · {item.macSuffix} · {signalLabel(item.signalBars)}
          </Text>
        </View>
      </Pressable>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>
          Pair Your Barcode Scanner
        </Text>
        <Text style={styles.subtitle}>
          Connect a handheld Bluetooth scanner so you can scan an item's
          barcode during bulk listing. This screen covers only the
          connection step, not the listing form itself.
        </Text>
      </View>

      <View accessibilityLiveRegion="polite" style={styles.liveRegion}>
        <Text accessibilityRole="alert" style={styles.liveText}>
          {liveMessage}
        </Text>
      </View>

      <View style={styles.content}>
        {phase === "beforeSearch" && <BeforeSearchCard />}
        {phase === "searching" && <SearchingCard />}
        {phase === "browsing" && (
          <FlatList
            style={styles.deviceList}
            data={NEARBY_DEVICES}
            keyExtractor={(item) => item.id}
            renderItem={renderDeviceRow}
            ListHeaderComponent={
              <Text style={styles.listHint}>
                Tap a scanner below to connect. Other nearby Bluetooth
                devices are listed but can't be used here.
              </Text>
            }
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            contentContainerStyle={styles.listContent}
          />
        )}
        {phase === "connecting" && selectedDevice && (
          <ConnectingCard device={selectedDevice} />
        )}
        {phase === "failed" && selectedDevice && (
          <FailedCard device={selectedDevice} reason={failureReason} />
        )}
        {(phase === "connected" || phase === "ready") && selectedDevice && (
          <ConnectedCard
            device={selectedDevice}
            testScanPhase={testScanPhase}
            onSendTestScan={handleSendTestScan}
            ready={phase === "ready"}
          />
        )}
        {phase === "disconnected" && selectedDevice && (
          <DisconnectedCard device={selectedDevice} />
        )}
      </View>

      <View style={styles.actionBar}>
        {phase === "beforeSearch" && (
          <>
            <Text style={styles.actionBarHint}>
              Turn on your scanner and keep it nearby, then search to find
              it.
            </Text>
            <View style={styles.actionRow}>
              <ActionButton
                label="Scan for Nearby Devices"
                variant="primary"
                onPress={handleStartScan}
                accessibilityHint="Searches for nearby Bluetooth devices for a few seconds."
              />
            </View>
          </>
        )}

        {phase === "searching" && (
          <>
            <Text style={styles.actionBarHint}>
              Searching for nearby Bluetooth devices…
            </Text>
            <View style={styles.actionRow}>
              <ActionButton
                label="Cancel Search"
                variant="secondary"
                onPress={handleCancelSearch}
                accessibilityHint="Stops the device search."
              />
            </View>
          </>
        )}

        {phase === "browsing" && (
          <>
            <Text style={styles.actionBarHint}>
              Tap a compatible scanner above to connect.
            </Text>
            <View style={styles.actionRow}>
              <ActionButton
                label="Search Again"
                variant="secondary"
                onPress={handleStartScan}
                accessibilityHint="Searches again for nearby Bluetooth devices."
              />
            </View>
          </>
        )}

        {phase === "connecting" && selectedDevice && (
          <>
            <Text style={styles.actionBarHint}>
              Connecting to {selectedDevice.name}…
            </Text>
            <View style={styles.actionRow}>
              <ActionButton
                label="Cancel"
                variant="secondary"
                onPress={handleCancelConnecting}
                accessibilityHint="Stops connecting to this device."
              />
            </View>
          </>
        )}

        {phase === "failed" && (
          <>
            <Text style={styles.actionBarHint}>
              Couldn't finish pairing. Try again or pick another device.
            </Text>
            <View style={styles.actionRow}>
              <ActionButton
                label="Choose a Different Device"
                variant="secondary"
                onPress={handleChooseDifferent}
                accessibilityHint="Returns to the list of nearby devices."
              />
              <ActionButton
                label="Try Again"
                variant="primary"
                onPress={handleRetry}
                accessibilityHint="Tries to connect to this device again."
              />
            </View>
          </>
        )}

        {phase === "connected" && (
          <>
            <Text style={styles.actionBarHint}>
              {testScanPhase === "success"
                ? "Test scan confirmed. You can finish pairing."
                : "Run a test scan below before you finish pairing."}
            </Text>
            <View style={styles.actionRow}>
              <ActionButton
                label="Disconnect"
                variant="secondary"
                onPress={handleDisconnect}
                accessibilityHint="Disconnects the scanner."
              />
              <ActionButton
                label="Done"
                variant="primary"
                disabled={testScanPhase !== "success"}
                onPress={handleDone}
                accessibilityHint={
                  testScanPhase === "success"
                    ? "Marks pairing as finished. You can disconnect anytime from this screen."
                    : undefined
                }
              />
            </View>
          </>
        )}

        {phase === "ready" && (
          <>
            <Text style={styles.actionBarHint}>
              Paired and ready for bulk listing.
            </Text>
            <View style={styles.actionRow}>
              <ActionButton
                label="Disconnect"
                variant="secondary"
                onPress={handleDisconnect}
                accessibilityHint="Disconnects the scanner."
              />
            </View>
          </>
        )}

        {phase === "disconnected" && selectedDevice && (
          <>
            <Text style={styles.actionBarHint}>
              {selectedDevice.name} is disconnected.
            </Text>
            <View style={styles.actionRow}>
              <ActionButton
                label="Search Again"
                variant="secondary"
                onPress={handleStartScan}
                accessibilityHint="Searches again for nearby Bluetooth devices."
              />
              <ActionButton
                label="Reconnect"
                variant="primary"
                onPress={handleReconnect}
                accessibilityHint="Reconnects to the same scanner."
              />
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

function SignalBars({ filled }: { filled: number }) {
  return (
    <View
      style={styles.signalBarsRow}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {[1, 2, 3, 4].map((i) => (
        <View
          key={i}
          style={[
            styles.signalBar,
            { height: 4 + i * 3 },
            i <= filled ? styles.signalBarFilled : styles.signalBarEmpty,
          ]}
        />
      ))}
    </View>
  );
}

function BeforeSearchCard() {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Why pair a scanner?</Text>
      <Text style={styles.cardBody}>
        A handheld Bluetooth barcode scanner lets you scan an item's barcode
        during bulk listing instead of typing its details by hand.
      </Text>
      <View style={styles.bulletList}>
        <Text style={styles.bulletItem}>
          • Scan once per item to help fill in fields like product and
          category
        </Text>
        <Text style={styles.bulletItem}>
          • Works with any scanner that supports Bluetooth Low Energy
        </Text>
        <Text style={styles.bulletItem}>
          • Disconnect and reconnect anytime from this screen
        </Text>
      </View>
    </View>
  );
}

function SearchingCard() {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Searching…</Text>
      <Text style={styles.cardBody}>
        Looking for nearby Bluetooth devices. Keep your scanner powered on
        and within a few feet of this phone.
      </Text>
    </View>
  );
}

function ConnectingCard({ device }: { device: NearbyDevice }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Connecting to {device.name}</Text>
      <Text style={styles.cardBody}>
        This usually takes a few seconds. Don't close the app or turn off
        the scanner.
      </Text>
    </View>
  );
}

function FailedCard({
  device,
  reason,
}: {
  device: NearbyDevice;
  reason: string;
}) {
  return (
    <View style={[styles.card, styles.cardDanger]}>
      <Text style={[styles.cardTitle, styles.cardTitleDanger]}>
        Couldn't connect to {device.name}
      </Text>
      <Text style={styles.cardBody}>{reason}</Text>
    </View>
  );
}

function ConnectedCard({
  device,
  testScanPhase,
  onSendTestScan,
  ready,
}: {
  device: NearbyDevice;
  testScanPhase: TestScanPhase;
  onSendTestScan: () => void;
  ready: boolean;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.connectedHeaderRow}>
        <View style={styles.connectedDot} />
        <Text style={styles.cardTitle}>{device.name}</Text>
      </View>
      <Text style={styles.deviceMetaText}>
        Battery {device.batteryPercent}% · Firmware {device.firmwareVersion}
      </Text>

      <View style={styles.divider} />

      <Text style={styles.cardTitle}>Test scan</Text>
      <Text style={styles.cardBody}>
        {ready
          ? "Already confirmed. Scanning a barcode during bulk listing will prefill fields like the ones below."
          : "Scan any barcode with the connected scanner, or tap below to simulate one, to confirm it's working before you finish pairing."}
      </Text>

      {testScanPhase !== "success" ? (
        <Pressable
          onPress={onSendTestScan}
          disabled={testScanPhase === "scanning"}
          accessibilityRole="button"
          accessibilityLabel={
            testScanPhase === "scanning"
              ? "Test scan in progress"
              : "Send test scan"
          }
          accessibilityHint={
            testScanPhase === "scanning"
              ? undefined
              : "Simulates scanning a barcode to confirm the scanner is working."
          }
          style={({ pressed }) => [
            styles.testScanButton,
            testScanPhase === "scanning" && styles.testScanButtonDisabled,
            pressed &&
              testScanPhase !== "scanning" &&
              styles.testScanButtonPressed,
          ]}
        >
          <Text style={styles.testScanButtonText}>
            {testScanPhase === "scanning" ? "Scanning…" : "Send Test Scan"}
          </Text>
        </Pressable>
      ) : (
        <View style={styles.testScanResult}>
          <Text style={styles.testScanResultLabel}>Detected</Text>
          <Text style={styles.testScanResultValue}>
            {TEST_SCAN_RESULT.productGuess}
          </Text>
          <Text style={styles.testScanResultMeta}>
            Barcode {TEST_SCAN_RESULT.barcodeValue} ·{" "}
            {TEST_SCAN_RESULT.suggestedCategory}
          </Text>
          <Text style={styles.testScanResultMeta}>
            Default condition: {TEST_SCAN_RESULT.suggestedConditionDefault}
          </Text>
        </View>
      )}
    </View>
  );
}

function DisconnectedCard({ device }: { device: NearbyDevice }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{device.name} is disconnected</Text>
      <Text style={styles.cardBody}>
        Reconnect to keep using it for bulk listing, or search again to pair
        a different scanner.
      </Text>
    </View>
  );
}

function ActionButton({
  label,
  variant,
  onPress,
  disabled,
  accessibilityHint,
}: {
  label: string;
  variant: "primary" | "secondary";
  onPress: () => void;
  disabled?: boolean;
  accessibilityHint?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={disabled ? undefined : accessibilityHint}
      style={({ pressed }) => [
        styles.actionButton,
        variant === "primary"
          ? styles.actionButtonPrimary
          : styles.actionButtonSecondary,
        disabled && styles.actionButtonDisabled,
        pressed && !disabled && styles.actionButtonPressed,
      ]}
    >
      <Text
        style={[
          variant === "primary"
            ? styles.actionButtonTextPrimary
            : styles.actionButtonTextSecondary,
          disabled && styles.actionButtonTextDisabled,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  header: {
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(4),
    paddingBottom: tokens.space(2),
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  subtitle: {
    marginTop: tokens.space(1),
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.muted,
  },
  liveRegion: {
    marginHorizontal: tokens.space(4),
    marginTop: tokens.space(2),
    marginBottom: tokens.space(1),
    paddingVertical: tokens.space(2),
    paddingHorizontal: tokens.space(3),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  liveText: {
    fontSize: 13,
    fontWeight: "600",
    color: tokens.color.ink,
  },
  content: {
    flex: 1,
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(2),
  },
  card: {
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  cardBody: {
    marginTop: tokens.space(1),
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.muted,
  },
  cardDanger: {
    backgroundColor: tokens.color.dangerBg,
    borderColor: tokens.color.dangerBorder,
  },
  cardTitleDanger: {
    color: tokens.color.danger,
  },
  bulletList: {
    marginTop: tokens.space(3),
    gap: tokens.space(2),
  },
  bulletItem: {
    fontSize: 13,
    lineHeight: 18,
    color: tokens.color.ink2,
  },
  listHint: {
    marginBottom: tokens.space(3),
    fontSize: 12,
    color: tokens.color.faint,
  },
  deviceList: {
    flex: 1,
  },
  listContent: {
    paddingBottom: tokens.space(4),
  },
  separator: {
    height: tokens.space(3),
  },
  deviceRow: {
    borderWidth: 1,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    minHeight: 44,
  },
  deviceRowCompatible: {
    backgroundColor: tokens.color.bg,
    borderColor: tokens.color.border,
  },
  deviceRowIncompatible: {
    backgroundColor: tokens.color.bg,
    borderColor: tokens.color.border,
    opacity: 0.6,
  },
  deviceRowPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  deviceRowTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  deviceName: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  compatibleTag: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    color: tokens.color.accent,
    backgroundColor: tokens.color.accentBg,
    paddingHorizontal: tokens.space(2),
    paddingVertical: tokens.space(1) / 2,
    borderRadius: tokens.radius.sm,
    overflow: "hidden",
  },
  incompatibleTag: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    color: tokens.color.faint,
  },
  deviceRowMeta: {
    marginTop: tokens.space(2),
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(2),
  },
  deviceMetaText: {
    fontSize: 12,
    color: tokens.color.faint,
  },
  signalBarsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 2,
  },
  signalBar: {
    width: 4,
    borderRadius: 1,
  },
  signalBarFilled: {
    backgroundColor: tokens.color.accent,
  },
  signalBarEmpty: {
    backgroundColor: tokens.color.border,
  },
  connectedHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.space(2),
  },
  connectedDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: tokens.color.success,
  },
  divider: {
    height: 1,
    backgroundColor: tokens.color.border,
    marginVertical: tokens.space(3),
  },
  testScanButton: {
    marginTop: tokens.space(3),
    minHeight: 44,
    borderRadius: tokens.radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(3),
    backgroundColor: tokens.color.ink,
  },
  testScanButtonDisabled: {
    backgroundColor: tokens.color.border,
  },
  testScanButtonPressed: {
    opacity: 0.85,
  },
  testScanButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.onInk,
  },
  testScanResult: {
    marginTop: tokens.space(3),
    borderWidth: 1,
    borderColor: tokens.color.successBorder,
    backgroundColor: tokens.color.successBg,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
  },
  testScanResultLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    color: tokens.color.success,
  },
  testScanResultValue: {
    marginTop: tokens.space(1),
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  testScanResultMeta: {
    marginTop: tokens.space(1),
    fontSize: 12,
    color: tokens.color.muted,
  },
  actionBar: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    paddingHorizontal: tokens.space(4),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(3),
    backgroundColor: tokens.color.bg,
  },
  actionBarHint: {
    fontSize: 12,
    color: tokens.color.muted,
    marginBottom: tokens.space(2),
  },
  actionRow: {
    flexDirection: "row",
    gap: tokens.space(3),
  },
  actionButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: tokens.radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(3),
    borderWidth: 1,
  },
  actionButtonPrimary: {
    backgroundColor: tokens.color.ink,
    borderColor: tokens.color.ink,
  },
  actionButtonSecondary: {
    backgroundColor: tokens.color.bg,
    borderColor: tokens.color.border,
  },
  actionButtonDisabled: {
    backgroundColor: tokens.color.bg,
    borderColor: tokens.color.border,
  },
  actionButtonPressed: {
    opacity: 0.85,
  },
  actionButtonTextPrimary: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.onInk,
    textAlign: "center",
  },
  actionButtonTextSecondary: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.ink,
    textAlign: "center",
  },
  actionButtonTextDisabled: {
    color: tokens.color.faint,
  },
});
