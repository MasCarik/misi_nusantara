import {
  getExpeditionStop,
  getNextExpeditionStop,
  normalizeCompletedExpeditionStops,
} from "@/lib/expedition/itinerary";

export const GUEST_PROGRESS_KEY = "misi-nusantara-guest-expedition-stops";
export const COMPLETION_SIGNAL_KEY = "misi-nusantara-last-mission";
export const MISSION_COMPLETED_EVENT = "misi-nusantara:mission-completed";

export interface CompletionSignal {
  id: string;
  sessionId: string | null;
  expeditionStopId: string | null;
  guestCompletedStopIds?: string[];
}

export function readGuestCompletedStopIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const value: unknown = JSON.parse(
      window.localStorage.getItem(GUEST_PROGRESS_KEY) ?? "[]"
    );
    if (!Array.isArray(value)) return [];

    return normalizeCompletedExpeditionStops(
      value.filter(
        (id): id is string =>
          typeof id === "string" && getExpeditionStop(id) !== undefined
      )
    );
  } catch {
    return [];
  }
}

export function parseCompletionSignal(
  raw: string | null
): CompletionSignal | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<CompletionSignal>;
    if (
      typeof value.id !== "string" ||
      (typeof value.sessionId !== "string" && value.sessionId !== null) ||
      (typeof value.expeditionStopId !== "string" &&
        value.expeditionStopId !== null) ||
      (typeof value.expeditionStopId === "string" &&
        !getExpeditionStop(value.expeditionStopId))
    ) {
      return null;
    }
    return value as CompletionSignal;
  } catch {
    return null;
  }
}

/** Pos tamu hanya disimpan lokal; progres akun tetap dibaca dari server. */
export function publishMissionCompleted(
  sessionId: string | null,
  expeditionStopId?: string
) {
  if (typeof window === "undefined") return;

  let guestCompletedStopIds: string[] | undefined;
  if (!sessionId && expeditionStopId && getExpeditionStop(expeditionStopId)) {
    const completed = readGuestCompletedStopIds();
    const nextStop = getNextExpeditionStop(completed);
    if (nextStop?.id === expeditionStopId) {
      guestCompletedStopIds = [...completed, expeditionStopId];
      try {
        window.localStorage.setItem(
          GUEST_PROGRESS_KEY,
          JSON.stringify(guestCompletedStopIds)
        );
      } catch {
        // Sesi aktif tetap dapat menampilkan perubahan meski storage ditolak.
      }
    } else {
      guestCompletedStopIds = completed;
    }
  }

  const id =
    sessionId ??
    globalThis.crypto?.randomUUID?.() ??
    `guest-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const signal: CompletionSignal = {
    id,
    sessionId,
    expeditionStopId: expeditionStopId ?? null,
    guestCompletedStopIds,
  };

  try {
    window.localStorage.setItem(COMPLETION_SIGNAL_KEY, JSON.stringify(signal));
  } catch {
    // CustomEvent di bawah tetap memperbarui tab aktif.
  }
  window.dispatchEvent(
    new CustomEvent(MISSION_COMPLETED_EVENT, { detail: signal })
  );
}
