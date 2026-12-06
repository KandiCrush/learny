// Provisoire : le MP3 n'existe pas encore. Sera remplacé par scripts/calibrate-sync.py --lesson=net-ip.
import type { SceneKey } from './narration'

/** Durée du MP3 au moment de la calibration (null = pas de MP3) */
export const FILE_DURATION: number | null = null

export const SEGMENTS: Record<SceneKey, { from: number; to: number } | null> = {
  bits: null, mask: null, cidr: null, range: null, split: null, private: null, gateway: null, verdict: null,
}

export const SYNC: Record<SceneKey, { text: string; at: number }[]> = {
  bits: [], mask: [], cidr: [], range: [], split: [], private: [], gateway: [], verdict: [],
}
