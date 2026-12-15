// Records de spectateurs des directs (live-peaks.json, tenu à jour par scripts/check-live.mjs
// via le workflow live-status). Lu une seule fois par build ; en cas d'échec → aucun record.
export type LivePeak = { peak: number; at: string; title?: string; discipline?: string };

// Seuil d'affichage public : sous ce nombre, le record n'est pas mis en avant (peu vendeur).
export const LIVE_PEAK_MIN = 100;

let cache: Promise<Record<string, LivePeak>> | null = null;

export function getLivePeaks(): Promise<Record<string, LivePeak>> {
  if (!cache) {
    cache = (async () => {
      try {
        const r = await fetch(process.env.LIVE_PEAKS_URL || 'https://lsei.tv/live-peaks.json', { signal: AbortSignal.timeout(10000) });
        if (!r.ok) return {};
        const j = await r.json();
        return j && typeof j === 'object' && !Array.isArray(j) ? j : {};
      } catch { return {}; }
    })();
  }
  return cache;
}
