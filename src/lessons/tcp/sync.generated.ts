// Provisoire : le MP3 n'existe pas encore. Sera remplacé par scripts/calibrate-sync.py --lesson=tcp.
import type { SceneKey } from './narration'

/** Durée du MP3 au moment de la calibration (null = pas de MP3) */
export const FILE_DURATION: number | null = null

export const SEGMENTS: Record<SceneKey, { from: number; to: number } | null> = {
  why: null, ports: null, handshake: null, reliable: null, window: null, udp: null, choice: null, verdict: null,
}

export const SYNC: Record<SceneKey, { text: string; at: number }[]> = {
  why: [], ports: [], handshake: [], reliable: [], window: [], udp: [], choice: [], verdict: [],
}
