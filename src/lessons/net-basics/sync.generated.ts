// Provisoire : le MP3 n'existe pas encore. Sera remplacé par scripts/calibrate-sync.py --lesson=net-basics.
import type { SceneKey } from './narration'

/** Durée du MP3 au moment de la calibration (null = pas de MP3) */
export const FILE_DURATION: number | null = null

export const SEGMENTS: Record<SceneKey, { from: number; to: number } | null> = {
  why: null, roles: null, address: null, packets: null, protocol: null, layers: null, devices: null, verdict: null,
}

export const SYNC: Record<SceneKey, { text: string; at: number }[]> = {
  why: [], roles: [], address: [], packets: [], protocol: [], layers: [], devices: [], verdict: [],
}
