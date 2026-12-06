import { lazy } from 'react'
import type { Lesson } from '../types'
import { LEXICON } from './lexicon'
import { scenes } from './scenes'

// La calculatrice est chargée à la demande : première ouverture du mode Exploration
const Explore = lazy(() => import('./Explore').then((m) => ({ default: m.Explore })))

export const netIpLesson: Lesson = {
  id: 'net-ip',
  title: 'Adresses IP et sous-réseaux',
  subtitle: 'Bits et octets, masque, notation slash, plage d’un réseau, sous-réseaux, adresses privées et passerelle.',
  scenes,
  Explore,
  lexicon: LEXICON,
}
