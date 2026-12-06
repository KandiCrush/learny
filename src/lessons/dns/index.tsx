import { lazy } from 'react'
import type { Lesson } from '../types'
import { LEXICON } from './lexicon'
import { scenes } from './scenes'

// Le laboratoire est chargé à la demande : première ouverture du mode Exploration
const Explore = lazy(() => import('./Explore').then((m) => ({ default: m.Explore })))

export const dnsLesson: Lesson = {
  id: 'dns',
  title: 'Résolution DNS',
  subtitle: 'Noms de domaine, caches, résolveur, racine, enregistrements, durée de vie et pannes.',
  scenes,
  Explore,
  lexicon: LEXICON,
}
