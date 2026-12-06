import type { PhraseAt } from './clock'
import { clamp, easeInOut } from './math'
import type { SoundCue } from '../lessons/types'

/**
 * Petits outils communs aux scènes : tout s'exprime par des EXPRESSIONS de la narration (jamais par des secondes
 * écrites à la main). `tag` ne sert qu'à nommer la leçon dans l'avertissement « expression introuvable ».
 */
export function kit(tag: string) {
  /** 0 → 1 en `lenSec` secondes à partir du moment où la voix dit `on` (+ `offsetSec`) */
  const fade = (progress: number, at: PhraseAt, on: string, offsetSec = 0, lenSec = 0.8): number => {
    const a = at(on, offsetSec), b = at(on, offsetSec + lenSec)
    if (a == null || b == null) {
      if (import.meta.env?.DEV) console.warn(`[${tag}] expression introuvable : « ${on} »`)
      return 0
    }
    return easeInOut(clamp((progress - a) / Math.max(1e-4, b - a)))
  }
  /** un effet sonore calé sur la voix */
  const cue = (at: PhraseAt, on: string, offsetSec: number, sound: SoundCue['sound'], extra: Partial<SoundCue> = {}): SoundCue[] => {
    const p = at(on, offsetSec)
    return p == null ? [] : [{ at: p, sound, ...extra }]
  }
  return { fade, cue }
}

export const mix = (a: number, b: number, u: number) => a + (b - a) * u
