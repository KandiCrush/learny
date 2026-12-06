import { lazy } from 'react'
import type { Lesson } from '../types'
import { LEXICON } from './lexicon'
import { scenes } from './scenes'

// Le laboratoire est chargé à la demande : première ouverture du mode Exploration
const Explore = lazy(() => import('./Explore').then((m) => ({ default: m.Explore })))

export const tcpLesson: Lesson = {
  id: 'tcp',
  title: 'TCP et UDP',
  subtitle: 'Ports et sockets, ouverture de connexion, fiabilité, fenêtre, UDP, et lequel choisir.',
  scenes,
  Explore,
  lexicon: LEXICON,
}
