export const GUEST_PROGRESS_KEY = "misi-nusantara-guest-missions";
export const COMPLETION_SIGNAL_KEY = "misi-nusantara-last-mission";
export const MISSION_COMPLETED_EVENT = "misi-nusantara:mission-completed";

export interface CompletionSignal {
  id: string;
  sessionId: string | null;
  guestCompletedMissions?: number;
}

export function readGuestCompletedMissions() {
  if (typeof window === "undefined") return 0;
  try {
    const value = Number(window.localStorage.getItem(GUEST_PROGRESS_KEY));
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  } catch {
    return 0;
  }
}

export function parseCompletionSignal(raw: string | null): CompletionSignal | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<CompletionSignal>;
    if (
      typeof value.id !== "string" ||
      (typeof value.sessionId !== "string" && value.sessionId !== null)
    ) {
      return null;
    }
    return value as CompletionSignal;
  } catch {
    return null;
  }
}

/** Pemberitahuan lokal langsung; sesi akun tetap dihitung ulang dari server. */
export function publishMissionCompleted(sessionId: string | null) {
  if (typeof window === "undefined") return;

  let guestCompletedMissions: number | undefined;
  if (!sessionId) {
    guestCompletedMissions = readGuestCompletedMissions() + 1;
    try {
      window.localStorage.setItem(
        GUEST_PROGRESS_KEY,
        String(guestCompletedMissions)
      );
    } catch {
      // Progres tetap bergerak di tab aktif walau penyimpanan browser ditolak.
    }
  }

  const id =
    sessionId ??
    globalThis.crypto?.randomUUID?.() ??
    `guest-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const signal: CompletionSignal = {
    id,
    sessionId,
    guestCompletedMissions,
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
