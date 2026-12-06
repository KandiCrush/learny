// Provisoire : le MP3 n'existe pas encore. Sera remplacé par scripts/calibrate-sync.py --lesson=routing.
import type { SceneKey } from './narration'

/** Durée du MP3 au moment de la calibration (null = pas de MP3) */
export const FILE_DURATION: number | null = null

export const SEGMENTS: Record<SceneKey, { from: number; to: number } | null> = {
  router: null, table: null, hops: null, nat: null, ports: null, forward: null, tools: null, verdict: null,
}

export const SYNC: Record<SceneKey, { text: string; at: number }[]> = {
  router: [], table: [], hops: [], nat: [], ports: [], forward: [], tools: [], verdict: [],
}
