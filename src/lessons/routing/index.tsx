import { lazy } from 'react'
import type { Lesson } from '../types'
import { LEXICON } from './lexicon'
import { scenes } from './scenes'

// Le laboratoire est chargé à la demande : première ouverture du mode Exploration
const Explore = lazy(() => import('./Explore').then((m) => ({ default: m.Explore })))

export const routingLesson: Lesson = {
  id: 'routing',
  title: 'Routage, passerelle et NAT',
  subtitle: 'Routeur, table de routage, sauts et TTL, NAT et table de ports, redirection de ports.',
  scenes,
  Explore,
  lexicon: LEXICON,
}
