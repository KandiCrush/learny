// Provisoire : le MP3 n'existe pas encore. Sera remplacé par scripts/calibrate-sync.py --lesson=net-lan.
import type { SceneKey } from './narration'

/** Durée du MP3 au moment de la calibration (null = pas de MP3) */
export const FILE_DURATION: number | null = null

export const SEGMENTS: Record<SceneKey, { from: number; to: number } | null> = {
  goal: null, cable: null, ip: null, ping: null, three: null, dhcp: null, trouble: null, verdict: null,
}

export const SYNC: Record<SceneKey, { text: string; at: number }[]> = {
  goal: [], cable: [], ip: [], ping: [], three: [], dhcp: [], trouble: [], verdict: [],
}
