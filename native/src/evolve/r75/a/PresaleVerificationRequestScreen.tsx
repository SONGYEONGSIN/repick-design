// native/src/evolve/r75/a/PresaleVerificationRequestScreen.tsx — auto-native-r75
// candidate a.
//
// Domain: pre-sale, BUYER-initiated, PER-LISTING extra verification. A buyer
// who is about to commit to one specific high-value listing asks the seller
// for a fixed set of extra proof before they buy — not an account-level KYC
// re-check, not a staff review queue, not a view of an already-issued
// certificate. See candidates/a.md for the full duplication self-check
// against the three nearest-named neighbors in this catalog
// (SellerIdentityRecheckScreen r61/a, AuthenticatorReviewQueueScreen r51/c,
// AuthenticationCertificateScreen native/src/certificate) and why this
// screen's state shape differs from each of them.
//
// State machine (phase): selecting -> requested -> responding ->
// fulfilled | expired, with a destructive cancelled branch out of
// requested/responding. Nothing here is a static label: the countdown is a
// real ticking integer (plain arithmetic each second, never Date.now/new
// Date), and "responding"/"fulfilled"/"expired" are all derived from how
// many of the buyer's own requested proof items have actually come back.
//
// Band: one persistent, always-mounted accessibilityLiveRegion="polite"
// container reused across every phase.
//   - selecting: a selection-count-derived band. 0 selected -> collapsed via
//     height:0/overflow:hidden on the container and fontSize:0 on the
//     live-region Text (mounted, not unmounted). >0 selected -> a real
//     sentence + "Send Verification Request" CTA, tagged alert only on this
//     genuine 0-vs->0 transition.
//   - requested/responding: a "why you're still waiting" sentence (updates
//     only when the real fulfilled count changes, never on the per-second
//     tick) plus a real Cancel Request action. Canceling turns the band's own
//     action row into a Cancel/Confirm two-button pair in place — no native
//     Alert — per the destructive-action convention for this app.
//   - fulfilled: a persistent read-only action bar once proceeded; before
//     that, a real "Mark Ready to Purchase" action.
//   - expired/cancelled: a persistent action bar with a real "Send a New
//     Request" action that actually resets the flow.
// The ticking countdown lives in the header, as plain (non-alert) text, so
// it never re-triggers the live region every second — only genuine phase/
// fulfillment transitions do.
import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  SafeAreaView,
  StyleSheet,
  type ListRenderItem,
} from "react-native";
import { tokens } from "../../../tokens";
import {
  DEADLINE_SECONDS,
  FULFILLMENT_PRIORITY,
  LISTING,
  PROOF_ITEM_DEFS,
  SELLER,
  formatCentsAsDollars,
  formatCountdown,
  type ProofId,
  type ProofItemDef,
} from "./data";

type Phase = "selecting" | "requested" | "responding" | "fulfilled" | "expired" | "cancelled";

interface StatusBandProps {
  phase: Phase;
  selectedCount: number;
  fulfilledCount: number;
  totalRequested: number;
  confirmingCancel: boolean;
  proceeded: boolean;
  sellerName: string;
  onSend: () => void;
  onRequestCancel: () => void;
  onDismissCancel: () => void;
  onConfirmCancel: () => void;
  onProceed: () => void;
  onViewChecklist: () => void;
  onReset: () => void;
}

// Isolated on purpose: this is the screen's one persistent live region. It
// receives only primitives + stable (useCallback'd) handlers — never the
// per-second countdown — so React.memo's shallow prop comparison keeps it
// from re-rendering on every tick. It only re-renders, and only then
// re-tags its sentence as accessibilityRole="alert", on a genuine
// selection-count or phase/fulfillment transition.
const StatusBand = memo(function StatusBand({
  phase,
  selectedCount,
  fulfilledCount,
  totalRequested,
  confirmingCancel,
  proceeded,
  sellerName,
  onSend,
  onRequestCancel,
  onDismissCancel,
  onConfirmCancel,
  onProceed,
  onViewChecklist,
  onReset,
}: StatusBandProps) {
  const isWaiting = phase === "requested" || phase === "responding";
  const bandCollapsed = phase === "selecting" && selectedCount === 0;

  let bandSentence = "";
  let bandAlert = false;
  let bandAction: ReactNode = null;

  if (phase === "selecting") {
    bandAlert = true; // the only transition in this phase is 0 <-> >0 selected
    bandSentence = bandCollapsed
      ? ""
      : `${selectedCount} proof item${selectedCount === 1 ? "" : "s"} selected. Send this request to ${sellerName} — they'll have 48 hours to respond.`;
    bandAction = bandCollapsed ? null : (
      <Pressable
        onPress={onSend}
        accessibilityRole="button"
        accessibilityLabel="Send verification request"
        accessibilityHint="Sends your selected proof items to the seller and starts the 48-hour window."
        style={({ pressed }) => [styles.bandCta, pressed && styles.bandCtaPressed]}
      >
        <Text style={styles.bandCtaText}>Send Verification Request</Text>
      </Pressable>
    );
  } else if (isWaiting) {
    bandAlert = true;
    bandSentence = confirmingCancel
      ? "Canceling stops the request immediately — the seller won't be asked for anything further."
      : phase === "requested"
      ? `Request sent. Waiting on ${sellerName} to respond — ${fulfilledCount} of ${totalRequested} items received so far.`
      : `${sellerName} is responding — ${fulfilledCount} of ${totalRequested} items received so far.`;
    bandAction = confirmingCancel ? (
      <View style={styles.bandConfirmRow}>
        <Pressable
          onPress={onDismissCancel}
          accessibilityRole="button"
          accessibilityLabel="Keep request"
          accessibilityHint="Closes this without canceling your verification request."
          style={({ pressed }) => [
            styles.bandConfirmButton,
            styles.bandConfirmKeep,
            pressed && styles.bandCtaPressed,
          ]}
        >
          <Text style={styles.bandConfirmKeepText}>Keep Request</Text>
        </Pressable>
        <Pressable
          onPress={onConfirmCancel}
          accessibilityRole="button"
          accessibilityLabel="Confirm cancel request"
          accessibilityHint="Cancels the verification request immediately. This can't be undone."
          style={({ pressed }) => [
            styles.bandConfirmButton,
            styles.bandConfirmDanger,
            pressed && styles.bandCtaPressed,
          ]}
        >
          <Text style={styles.bandConfirmDangerText}>Confirm Cancel</Text>
        </Pressable>
      </View>
    ) : (
      <Pressable
        onPress={onRequestCancel}
        accessibilityRole="button"
        accessibilityLabel="Cancel request"
        accessibilityHint="Shows a confirmation before canceling the verification request."
        style={({ pressed }) => [styles.bandCancelButton, pressed && styles.bandCtaPressed]}
      >
        <Text style={styles.bandCancelButtonText}>Cancel Request</Text>
      </Pressable>
    );
  } else if (phase === "fulfilled") {
    bandAlert = true;
    if (proceeded) {
      bandSentence = "Marked ready to purchase. You can still review the checklist above anytime.";
      bandAction = (
        <Pressable
          onPress={onViewChecklist}
          accessibilityRole="button"
          accessibilityLabel="View checklist"
          accessibilityHint="Scrolls back up to the fulfilled checklist."
          style={({ pressed }) => [styles.bandCancelButton, pressed && styles.bandCtaPressed]}
        >
          <Text style={styles.bandCancelButtonText}>View Checklist</Text>
        </Pressable>
      );
    } else {
      bandSentence = `All ${totalRequested} requested items are in — you're clear to review them and buy with confidence.`;
      bandAction = (
        <Pressable
          onPress={onProceed}
          accessibilityRole="button"
          accessibilityLabel="Mark ready to purchase"
          accessibilityHint="Confirms you've reviewed the verification checklist and are ready to buy."
          style={({ pressed }) => [styles.bandCta, pressed && styles.bandCtaPressed]}
        >
          <Text style={styles.bandCtaText}>Mark Ready to Purchase</Text>
        </Pressable>
      );
    }
  } else if (phase === "expired") {
    bandAlert = true;
    bandSentence = `The 48-hour window closed before everything arrived — ${fulfilledCount} of ${totalRequested} items came in. Send a new request, or go ahead without it.`;
    bandAction = (
      <Pressable
        onPress={onReset}
        accessibilityRole="button"
        accessibilityLabel="Send a new request"
        accessibilityHint="Clears the expired request and lets you choose proof items again."
        style={({ pressed }) => [styles.bandCta, pressed && styles.bandCtaPressed]}
      >
        <Text style={styles.bandCtaText}>Send a New Request</Text>
      </Pressable>
    );
  } else if (phase === "cancelled") {
    bandAlert = true;
    bandSentence = "You canceled this verification request.";
    bandAction = (
      <Pressable
        onPress={onReset}
        accessibilityRole="button"
        accessibilityLabel="Start a new request"
        accessibilityHint="Lets you choose proof items again and send a fresh request."
        style={({ pressed }) => [styles.bandCta, pressed && styles.bandCtaPressed]}
      >
        <Text style={styles.bandCtaText}>Start a New Request</Text>
      </Pressable>
    );
  }

  return (
    <View
      style={[styles.band, bandCollapsed && styles.bandCollapsed]}
      accessibilityLiveRegion="polite"
    >
      <Text
        accessibilityRole={bandAlert && !bandCollapsed ? "alert" : undefined}
        style={[styles.bandSentence, bandCollapsed && styles.bandSentenceCollapsed]}
      >
        {bandSentence}
      </Text>
      {!bandCollapsed ? bandAction : null}
    </View>
  );
});

export default function PresaleVerificationRequestScreen() {
  const [selected, setSelected] = useState<Partial<Record<ProofId, boolean>>>({});
  const [phase, setPhase] = useState<Phase>("selecting");
  const [requestedIds, setRequestedIds] = useState<ProofId[]>([]);
  const [fulfilled, setFulfilled] = useState<Partial<Record<ProofId, boolean>>>({});
  const [remainingSeconds, setRemainingSeconds] = useState<number>(DEADLINE_SECONDS);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [proceeded, setProceeded] = useState(false);

  const listRef = useRef<FlatList<ProofItemDef>>(null);

  const selectedIds = useMemo(
    () => PROOF_ITEM_DEFS.filter((d) => selected[d.id]).map((d) => d.id),
    [selected],
  );
  const selectedCount = selectedIds.length;

  const requestedDefs = useMemo(
    () => PROOF_ITEM_DEFS.filter((d) => requestedIds.includes(d.id)),
    [requestedIds],
  );
  const totalRequested = requestedIds.length;
  const fulfilledCount = useMemo(
    () => requestedIds.filter((id) => fulfilled[id]).length,
    [requestedIds, fulfilled],
  );
  const nextToDeliver = useMemo<ProofId | null>(() => {
    for (const id of FULFILLMENT_PRIORITY) {
      if (requestedIds.includes(id) && !fulfilled[id]) return id;
    }
    return null;
  }, [requestedIds, fulfilled]);

  const isWaiting = phase === "requested" || phase === "responding";

  // Real ticking countdown: a plain integer decremented once per real
  // second, never read from Date.now()/new Date(). Only runs while the
  // buyer is actually waiting on the seller.
  useEffect(() => {
    if (!isWaiting) return;
    const timer = setInterval(() => {
      setRemainingSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isWaiting]);

  // Deadline reached before everything came back -> expire.
  useEffect(() => {
    if (isWaiting && remainingSeconds === 0) {
      setPhase("expired");
    }
  }, [isWaiting, remainingSeconds]);

  // Fulfillment progress drives the requested -> responding -> fulfilled
  // transitions. These are genuine state changes (how many real items have
  // arrived), not re-renders, so each one is a legitimate point to re-tag
  // the band's alert sentence.
  useEffect(() => {
    if (totalRequested === 0) return;
    if (phase === "requested" && fulfilledCount > 0 && fulfilledCount < totalRequested) {
      setPhase("responding");
    } else if (
      (phase === "requested" || phase === "responding") &&
      fulfilledCount === totalRequested
    ) {
      setPhase("fulfilled");
    }
  }, [phase, fulfilledCount, totalRequested]);

  function toggleProof(id: ProofId) {
    if (phase !== "selecting") return;
    setSelected((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  // Handlers passed to the memoized StatusBand are wrapped in useCallback so
  // their identity only changes when something that should genuinely
  // re-render the band changes (selectedIds, phase) — never on the
  // per-second countdown tick, which none of them depend on.
  const sendRequest = useCallback(() => {
    if (selectedIds.length === 0) return;
    setRequestedIds(selectedIds);
    setFulfilled({});
    setRemainingSeconds(DEADLINE_SECONDS);
    setProceeded(false);
    setConfirmingCancel(false);
    setPhase("requested");
  }, [selectedIds]);

  function checkForUpdates() {
    if (!isWaiting || !nextToDeliver) return;
    setFulfilled((prev) => ({ ...prev, [nextToDeliver]: true }));
  }

  const requestCancel = useCallback(() => {
    setConfirmingCancel(true);
  }, []);

  const dismissCancel = useCallback(() => {
    setConfirmingCancel(false);
  }, []);

  const confirmCancel = useCallback(() => {
    setConfirmingCancel(false);
    setPhase("cancelled");
  }, []);

  const proceedToPurchase = useCallback(() => {
    setProceeded(true);
  }, []);

  const scrollToChecklistTop = useCallback(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  }, []);

  const resetToSelecting = useCallback(() => {
    setSelected({});
    setRequestedIds([]);
    setFulfilled({});
    setRemainingSeconds(DEADLINE_SECONDS);
    setProceeded(false);
    setConfirmingCancel(false);
    setPhase("selecting");
  }, []);

  const renderSelectRow: ListRenderItem<ProofItemDef> = ({ item }) => {
    const checked = !!selected[item.id];
    return (
      <Pressable
        onPress={() => toggleProof(item.id)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={item.label}
        accessibilityHint="Adds this item to the proof you're requesting from the seller."
        style={({ pressed }) => [
          styles.proofRow,
          checked && styles.proofRowChecked,
          pressed && styles.proofRowPressed,
        ]}
      >
        <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
          {checked ? <Text style={styles.checkboxGlyph}>{"✓"}</Text> : null}
        </View>
        <View style={styles.proofTextCol}>
          <Text style={styles.proofLabel}>{item.label}</Text>
          <Text style={styles.proofDescription}>{item.description}</Text>
        </View>
      </Pressable>
    );
  };

  const renderChecklistRow: ListRenderItem<ProofItemDef> = ({ item }) => {
    const done = !!fulfilled[item.id];
    return (
      <View style={styles.proofRow}>
        <View
          style={[styles.marker, done ? styles.markerDone : styles.markerPending]}
          accessible
          accessibilityLabel={done ? "Received" : "Pending"}
        >
          <Text style={[styles.markerGlyph, done && styles.markerGlyphDone]}>
            {done ? "✓" : "···"}
          </Text>
        </View>
        <View style={styles.proofTextCol}>
          <Text style={styles.proofLabel}>{item.label}</Text>
          <Text style={styles.proofDescription}>{item.description}</Text>
          <Text style={[styles.statusNote, done ? styles.statusNoteDone : styles.statusNotePending]}>
            {done ? item.fulfilledNote : "Pending — waiting on the seller."}
          </Text>
        </View>
      </View>
    );
  };

  const statusChip = (() => {
    switch (phase) {
      case "requested":
        return { label: "Requested", style: styles.chipNeutral, textStyle: styles.chipTextNeutral };
      case "responding":
        return { label: "Seller responding", style: styles.chipAccent, textStyle: styles.chipTextAccent };
      case "fulfilled":
        return { label: "Fulfilled", style: styles.chipSuccess, textStyle: styles.chipTextSuccess };
      case "expired":
        return { label: "Expired", style: styles.chipDanger, textStyle: styles.chipTextDanger };
      case "cancelled":
        return { label: "Canceled", style: styles.chipMuted, textStyle: styles.chipTextMuted };
      default:
        return null;
    }
  })();

  const header = (
    <View style={styles.headerBlock}>
      <Text style={styles.kicker}>PRE-SALE VERIFICATION REQUEST</Text>
      <Text accessibilityRole="header" style={styles.title}>
        Request extra verification before you buy
      </Text>

      <View style={styles.listingCard}>
        <View style={styles.photoBox}>
          <Text style={styles.photoBoxLabel}>{LISTING.photoLabel}</Text>
        </View>
        <View style={styles.listingMeta}>
          <Text style={styles.listingTitle}>{LISTING.title}</Text>
          <Text style={styles.listingPrice}>{formatCentsAsDollars(LISTING.priceCents)}</Text>
          <Text style={styles.listingRef}>Listing {LISTING.id}</Text>
        </View>
      </View>

      <View style={styles.sellerRow}>
        <Text style={styles.sellerName}>{SELLER.name}</Text>
        <Text style={styles.sellerMeta}>
          {SELLER.handle} · {SELLER.salesCount} sales · selling since {SELLER.memberSinceYear}
        </Text>
      </View>

      <View style={styles.statusCard}>
        {statusChip ? (
          <View style={[styles.chip, statusChip.style]}>
            <Text style={[styles.chipText, statusChip.textStyle]}>{statusChip.label}</Text>
          </View>
        ) : null}

        {phase === "selecting" ? (
          <Text style={styles.statusSentence}>
            Choose the proof you want from {SELLER.name} before you commit to this
            purchase. Once you send the request, the seller has 48 hours to respond.
          </Text>
        ) : null}

        {isWaiting ? (
          <>
            {/* Plain, non-alert text: this re-renders every second as the
                countdown ticks, so it must never carry accessibilityRole
                "alert" — only genuine phase/fulfillment transitions do,
                down in the band. */}
            <Text style={styles.countdownText}>
              Time left to respond: {formatCountdown(remainingSeconds)}
            </Text>
            <Text style={styles.statusSentence}>
              {fulfilledCount} of {totalRequested} requested item
              {totalRequested === 1 ? "" : "s"} received so far.
            </Text>
            <Pressable
              onPress={checkForUpdates}
              disabled={!nextToDeliver}
              accessibilityRole="button"
              accessibilityLabel="Check for updates from seller"
              accessibilityHint="Shows the next proof item the seller has uploaded, if any."
              style={({ pressed }) => [
                styles.checkUpdatesButton,
                !nextToDeliver && styles.checkUpdatesButtonDisabled,
                pressed && !!nextToDeliver && styles.checkUpdatesButtonPressed,
              ]}
            >
              <Text style={styles.checkUpdatesButtonText}>
                {nextToDeliver ? "Check for updates" : "All items checked"}
              </Text>
            </Pressable>
          </>
        ) : null}

        {phase === "fulfilled" ? (
          <Text style={styles.statusSentence}>
            All {totalRequested} requested item{totalRequested === 1 ? "" : "s"} are in.
            Review the checklist below before you buy.
          </Text>
        ) : null}

        {phase === "expired" ? (
          <Text style={styles.statusSentence}>
            {fulfilledCount} of {totalRequested} item{totalRequested === 1 ? "" : "s"}{" "}
            arrived before the 48-hour window closed.
          </Text>
        ) : null}

        {phase === "cancelled" ? (
          <Text style={styles.statusSentence}>
            You canceled this request before the seller finished responding.
          </Text>
        ) : null}
      </View>

      <Text accessibilityRole="header" style={styles.sectionHead}>
        {phase === "selecting" ? "Choose proof items to request" : "Checklist"}
      </Text>
      <Text style={styles.sectionSub}>
        {phase === "selecting"
          ? "Select at least one. The seller will see exactly this list — nothing more."
          : "Exactly what you requested — nothing the seller wasn't asked for."}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.screenRoot}>
      <FlatList
        ref={listRef}
        data={phase === "selecting" ? PROOF_ITEM_DEFS : requestedDefs}
        keyExtractor={(item) => item.id}
        renderItem={phase === "selecting" ? renderSelectRow : renderChecklistRow}
        extraData={[selected, fulfilled, phase]}
        ListHeaderComponent={header}
        ItemSeparatorComponent={() => <View style={styles.rowGap} />}
        ListFooterComponent={<View style={styles.listFooterSpacer} />}
        contentContainerStyle={styles.listContent}
      />

      <StatusBand
        phase={phase}
        selectedCount={selectedCount}
        fulfilledCount={fulfilledCount}
        totalRequested={totalRequested}
        confirmingCancel={confirmingCancel}
        proceeded={proceeded}
        sellerName={SELLER.name}
        onSend={sendRequest}
        onRequestCancel={requestCancel}
        onDismissCancel={dismissCancel}
        onConfirmCancel={confirmCancel}
        onProceed={proceedToPurchase}
        onViewChecklist={scrollToChecklistTop}
        onReset={resetToSelecting}
      />
    </SafeAreaView>
  );
}

export { PresaleVerificationRequestScreen };

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: tokens.color.bg,
  },
  listContent: {
    paddingHorizontal: tokens.space(5),
  },
  rowGap: {
    height: tokens.space(3),
  },
  listFooterSpacer: {
    height: tokens.space(8),
  },

  headerBlock: {
    paddingTop: tokens.space(4),
    paddingBottom: tokens.space(2),
  },
  kicker: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.6,
    color: tokens.color.faint,
  },
  title: {
    marginTop: tokens.space(2),
    fontSize: 24,
    fontWeight: "700",
    letterSpacing: -0.3,
    color: tokens.color.ink,
    lineHeight: 30,
  },

  listingCard: {
    flexDirection: "row",
    gap: tokens.space(4),
    marginTop: tokens.space(4),
    paddingBottom: tokens.space(4),
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.border,
  },
  photoBox: {
    width: 88,
    height: 88,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.swatch1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens.space(2),
  },
  photoBoxLabel: {
    fontSize: 10,
    color: tokens.color.ink2,
    textAlign: "center",
  },
  listingMeta: {
    flex: 1,
    justifyContent: "center",
    gap: 2,
  },
  listingTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.ink,
    lineHeight: 20,
  },
  listingPrice: {
    marginTop: 2,
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  listingRef: {
    fontSize: 11,
    color: tokens.color.faint,
  },

  sellerRow: {
    paddingVertical: tokens.space(3),
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.border,
    gap: 2,
  },
  sellerName: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.ink2,
  },
  sellerMeta: {
    fontSize: 12,
    color: tokens.color.faint,
    fontVariant: ["tabular-nums"],
  },

  statusCard: {
    marginTop: tokens.space(4),
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(4),
    gap: tokens.space(2),
  },
  chip: {
    alignSelf: "flex-start",
    paddingHorizontal: tokens.space(2),
    paddingVertical: tokens.space(1),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.3,
    textTransform: "uppercase",
  },
  chipNeutral: { backgroundColor: tokens.color.accentBg, borderColor: tokens.color.accent },
  chipTextNeutral: { color: tokens.color.accent },
  chipAccent: { backgroundColor: tokens.color.warningBg, borderColor: tokens.color.warningBorder },
  chipTextAccent: { color: tokens.color.warning },
  chipSuccess: { backgroundColor: tokens.color.successBg, borderColor: tokens.color.successBorder },
  chipTextSuccess: { color: tokens.color.success },
  chipDanger: { backgroundColor: tokens.color.dangerBg, borderColor: tokens.color.dangerBorder },
  chipTextDanger: { color: tokens.color.danger },
  chipMuted: { backgroundColor: tokens.color.bg, borderColor: tokens.color.border },
  chipTextMuted: { color: tokens.color.faint },

  statusSentence: {
    fontSize: 13,
    lineHeight: 19,
    color: tokens.color.muted,
  },
  countdownText: {
    fontSize: 20,
    fontWeight: "700",
    color: tokens.color.ink,
    fontVariant: ["tabular-nums"],
  },
  checkUpdatesButton: {
    alignSelf: "flex-start",
    minHeight: 44,
    paddingHorizontal: tokens.space(4),
    borderRadius: tokens.radius.sm,
    borderWidth: 1,
    borderColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  checkUpdatesButtonDisabled: {
    borderColor: tokens.color.border,
  },
  checkUpdatesButtonPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  checkUpdatesButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.accent,
  },

  sectionHead: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.color.ink,
    marginTop: tokens.space(5),
  },
  sectionSub: {
    fontSize: 12,
    color: tokens.color.muted,
    marginTop: tokens.space(1),
    marginBottom: tokens.space(1),
  },

  proofRow: {
    flexDirection: "row",
    gap: tokens.space(3),
    minHeight: 44,
    borderWidth: 1,
    borderColor: tokens.color.border,
    borderRadius: tokens.radius.md,
    padding: tokens.space(3),
    backgroundColor: tokens.color.bg,
  },
  proofRowChecked: {
    borderColor: tokens.color.accent,
  },
  proofRowPressed: {
    backgroundColor: tokens.color.accentBg,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: tokens.radius.sm,
    borderWidth: 1.5,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: tokens.color.accent,
    borderColor: tokens.color.accent,
  },
  checkboxGlyph: {
    fontSize: 13,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  proofTextCol: {
    flex: 1,
    gap: 2,
  },
  proofLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink,
  },
  proofDescription: {
    fontSize: 12,
    lineHeight: 17,
    color: tokens.color.muted,
  },

  marker: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  markerDone: {
    backgroundColor: tokens.color.success,
  },
  markerPending: {
    borderWidth: 1.5,
    borderColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
  },
  markerGlyph: {
    fontSize: 12,
    fontWeight: "700",
    color: tokens.color.faint,
  },
  markerGlyphDone: {
    color: tokens.color.onAccent,
  },
  statusNote: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 2,
  },
  statusNoteDone: {
    color: tokens.color.success,
  },
  statusNotePending: {
    color: tokens.color.warning,
  },

  band: {
    borderTopWidth: 1,
    borderTopColor: tokens.color.border,
    backgroundColor: tokens.color.bg,
    paddingHorizontal: tokens.space(5),
    paddingTop: tokens.space(3),
    paddingBottom: tokens.space(5),
    gap: tokens.space(3),
  },
  bandCollapsed: {
    height: 0,
    paddingTop: 0,
    paddingBottom: 0,
    borderTopWidth: 0,
    gap: 0,
    overflow: "hidden",
  },
  bandSentence: {
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 19,
    color: tokens.color.ink2,
  },
  bandSentenceCollapsed: {
    fontSize: 0,
    lineHeight: 0,
  },
  bandCta: {
    minHeight: 48,
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  bandCtaPressed: {
    opacity: 0.85,
  },
  bandCtaText: {
    fontSize: 15,
    fontWeight: "700",
    color: tokens.color.onAccent,
  },
  bandCancelButton: {
    minHeight: 48,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
    alignItems: "center",
    justifyContent: "center",
  },
  bandCancelButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink2,
  },
  bandConfirmRow: {
    flexDirection: "row",
    gap: tokens.space(3),
  },
  bandConfirmButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  bandConfirmKeep: {
    borderColor: tokens.color.border,
  },
  bandConfirmKeepText: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.ink2,
  },
  bandConfirmDanger: {
    borderColor: tokens.color.danger,
    backgroundColor: tokens.color.dangerBg,
  },
  bandConfirmDangerText: {
    fontSize: 14,
    fontWeight: "700",
    color: tokens.color.danger,
  },
});
