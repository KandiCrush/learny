import { lazy } from 'react'
import type { Lesson } from '../types'
import { LEXICON } from './lexicon'
import { scenes } from './scenes'

// L'atelier est chargé à la demande : première ouverture du mode Exploration
const Explore = lazy(() => import('./Explore').then((m) => ({ default: m.Explore })))

export const netLanLesson: Lesson = {
  id: 'net-lan',
  title: 'Relier 2 ou 3 ordinateurs',
  subtitle: 'Carte réseau, câble, adresses IP et masque, ping, switch, DHCP, et quoi vérifier quand ça ne marche pas.',
  scenes,
  Explore,
  lexicon: LEXICON,
}
