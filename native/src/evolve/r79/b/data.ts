// native/src/evolve/r79/b/data.ts — auto-native-r79 candidate b.
//
// Deterministic dummy data for the Bluetooth barcode scanner pairing flow.
// Nothing here uses Math.random, Date.now, or an argument-less `new Date()` —
// every nearby device, signal strength, battery level, and test-scan result
// is a fixed literal, so the screen renders identically on every load.

export type DeviceKind = "scanner" | "other";
export type ConnectOutcome = "success" | "failed";

export type NearbyDevice = {
  id: string;
  name: string;
  kind: DeviceKind;
  // 1-4 filled bars in the signal indicator. Deliberately NOT uniform across
  // the fixed list below — one strong, one mid, one weak — so the "does the
  // signal-strength preset actually change the outcome" check in the design
  // brief has real variation to point at (weak signal is the one that fails
  // to connect; strong/mid both succeed).
  signalBars: 1 | 2 | 3 | 4;
  macSuffix: string;
  isCompatible: boolean;
  // Only present/meaningful when isCompatible is true.
  connectOutcome?: ConnectOutcome;
  failureReason?: string;
  batteryPercent?: number;
  firmwareVersion?: string;
};

// Five devices a phone's Bluetooth radio would plausibly see nearby: three
// handheld scanners (varying signal + one that fails to connect) and two
// ordinary consumer Bluetooth accessories that are NOT scanners, so the
// pairing list has to distinguish "nearby" from "usable for bulk listing."
export const NEARBY_DEVICES: NearbyDevice[] = [
  {
    id: "dev-scanpro",
    name: "RePick Scan Pro 2",
    kind: "scanner",
    signalBars: 4,
    macSuffix: "4B:2E",
    isCompatible: true,
    connectOutcome: "success",
    batteryPercent: 82,
    firmwareVersion: "2.3.1",
  },
  {
    id: "dev-hs200",
    name: "ScanTech HS-200",
    kind: "scanner",
    signalBars: 3,
    macSuffix: "A1:09",
    isCompatible: true,
    connectOutcome: "success",
    batteryPercent: 54,
    firmwareVersion: "1.8.0",
  },
  {
    id: "dev-mini",
    name: "QuickCode Mini",
    kind: "scanner",
    signalBars: 1,
    macSuffix: "77:C3",
    isCompatible: true,
    connectOutcome: "failed",
    failureReason:
      "Signal was too weak to finish pairing. Move within a few feet of the scanner and try again.",
  },
  {
    id: "dev-speaker",
    name: "JBL Clip 4 Speaker",
    kind: "other",
    signalBars: 4,
    macSuffix: "90:5F",
    isCompatible: false,
  },
  {
    id: "dev-earbuds",
    name: "Sony WH-CH520",
    kind: "other",
    signalBars: 2,
    macSuffix: "E2:1A",
    isCompatible: false,
  },
];

export function getDeviceById(id: string): NearbyDevice | undefined {
  return NEARBY_DEVICES.find((device) => device.id === id);
}

// Fixed result of the one-tap "test scan" a seller runs right after
// connecting, so they can confirm the scanner actually talks to the app
// before they walk away to start bulk listing. This is a believable mock
// decode, not a real barcode database lookup.
export const TEST_SCAN_RESULT = {
  barcodeValue: "012345678905",
  productGuess: "Men's Running Shoe, Size 10",
  suggestedCategory: "Shoes & Sneakers",
  suggestedConditionDefault: "Good (editable before you save)",
};
