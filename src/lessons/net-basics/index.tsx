import { lazy } from 'react'
import type { Lesson } from '../types'
import { LEXICON } from './lexicon'
import { scenes } from './scenes'

// Le laboratoire est chargé à la demande : première ouverture du mode Exploration
const Explore = lazy(() => import('./Explore').then((m) => ({ default: m.Explore })))

export const netBasicsLesson: Lesson = {
  id: 'net-basics',
  title: 'Les bases du réseau',
  subtitle: 'Client et serveur, adresses, paquets, protocoles, couches, switch et routeur.',
  scenes,
  Explore,
  lexicon: LEXICON,
}
