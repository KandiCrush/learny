/**
 * Scripts de narration du cours « Relier 2 ou 3 ordinateurs » — SOURCE UNIQUE.
 * - `npm run audio:scripts -- net-lan` écrit docs/audio-scripts-net-lan.md (UN texte, longueur affichée) ;
 * - un seul MP3 : `public/audio/net-lan/cours-reseau-local.mp3` ;
 * - ensuite `python3 scripts/calibrate-sync.py --lesson=net-lan`.
 * Aucun chiffre dans le texte lu (nombres en toutes lettres) ; les adresses, masques et commandes sont à l'écran.
 * Les sigles (IP, DHCP) sont épelés par la voix. Les expressions `on` se comparent MOT PAR MOT (« l'adresse » = un mot).
 */
export type SceneKey = 'goal' | 'cable' | 'ip' | 'ping' | 'three' | 'dhcp' | 'trouble' | 'verdict'

export const SCENE_ORDER: SceneKey[] = ['goal', 'cable', 'ip', 'ping', 'three', 'dhcp', 'trouble', 'verdict']

export const AUDIO_FILE = 'cours-reseau-local.mp3'
export const AUDIO_URL = `/audio/net-lan/${AUDIO_FILE}`

export const LINES: Record<SceneKey, string[]> = {
  goal: [
    "Relier deux ordinateurs est plus simple qu'on ne le croit. Il faut trois choses.",
    "Une carte réseau dans chaque machine : un port Ethernet, ou le Wi-Fi.",
    "Un lien entre les deux : un câble, ou les ondes.",
    "Et chaque machine a besoin d'une adresse IP, pour que l'on sache qui est qui.",
  ],
  cable: [
    "Commençons avec deux ordinateurs et un câble Ethernet.",
    "Quand on branche le câble, les cartes réseau détectent un signal : le lien est établi.",
    "Mais ils ne peuvent pas encore se parler : ils n'ont pas d'adresse sur ce réseau.",
  ],
  ip: [
    "On donne donc une adresse IP à chacun, dans le même réseau.",
    "Le premier reçoit l'adresse terminée par dix, le second celle terminée par onze. Le début est identique : c'est la marque du même réseau.",
    "Le masque de sous-réseau dit où s'arrête la partie réseau. Ici, les trois premiers blocs.",
    "Deux machines qui ont le même début d'adresse, selon le masque, sont voisines. Sinon, elles ne se voient pas directement.",
  ],
  ping: [
    "Pour vérifier, on utilise la commande ping.",
    "Elle envoie un petit message à l'autre machine, et attend sa réponse.",
    "Si la réponse arrive, le temps aller-retour s'affiche : tout fonctionne.",
    "La commande est la même sur macOS, Windows et Linux.",
  ],
  three: [
    "Avec trois ordinateurs, un seul câble ne suffit plus : chaque carte réseau n'a qu'un port.",
    "On ajoute un switch : chaque machine est branchée sur lui.",
    "Le switch relaie les messages vers la bonne machine, grâce aux adresses MAC.",
    "Chaque ordinateur reçoit sa propre adresse, dans le même réseau : dix, onze et douze.",
  ],
  dhcp: [
    "Régler les adresses à la main devient vite pénible.",
    "Dans la plupart des réseaux, la box distribue les adresses automatiquement. C'est le protocole DHCP.",
    "Un ordinateur qui arrive demande une adresse. La box lui en prête une, pour un temps limité.",
    "Chez vous, c'est ce qui se passe quand vous branchez un câble ou rejoignez le Wi-Fi.",
  ],
  trouble: [
    "Et si le ping échoue ? Il y a quatre suspects.",
    "Le câble : le lien est-il établi ? Le voyant doit être allumé.",
    "Les adresses : sont-elles dans le même réseau, et différentes l'une de l'autre ?",
    "Le pare-feu : il peut bloquer le ping, même si tout est bien branché.",
    "Et la machine elle-même : est-elle allumée, et sa carte réseau activée ?",
  ],
  verdict: [
    "Récapitulons : une carte réseau, un lien, une adresse IP dans le même réseau.",
    "Avec deux machines, un câble suffit. Avec trois, on ajoute un switch.",
    "La box peut distribuer les adresses avec le DHCP.",
    "Et le ping permet de tout vérifier. Vous savez maintenant monter un petit réseau.",
  ],
}

/** Pause plus longue après certaines lignes (clé = numéro de ligne) : le temps d'observer l'animation */
export const PAUSES: Partial<Record<SceneKey, Record<number, string>>> = {
  goal: { 1: '[long pause]', 2: '[long pause]' },
  cable: { 0: '[long pause]', 1: '[long pause]' },
  ip: { 1: '[long pause]', 2: '[long pause]', 3: '[long pause]' },
  ping: { 1: '[long pause]', 2: '[long pause]' },
  three: { 0: '[long pause]', 1: '[long pause]', 2: '[long pause]' },
  dhcp: { 2: '[long pause]' },
  trouble: { 1: '[long pause]', 2: '[long pause]', 3: '[long pause]' },
  verdict: { 2: '[long pause]' },
}

/** Audio Tags (Eleven v3) — direction vocale, jamais affichés. Peu nombreux. */
export const TAGS: Partial<Record<SceneKey, Record<number, string>>> = {
  goal: { 0: '[curious]' },
  trouble: { 0: '[thoughtful]' },
  verdict: { 3: '[calm]' },
}

export const INLINE_TAGS: [SceneKey, number, string, string][] = []

export const narrationOf = (k: SceneKey) => LINES[k].join(' ')

/** Pause par défaut entre deux lignes */
export const V3_PAUSE = '[short pause]'

export const taggedLines = (k: SceneKey): string[] =>
  LINES[k].map((line, i) => {
    let t = line
    for (const [sk, li, phrase, tag] of INLINE_TAGS) if (sk === k && li === i) t = t.replace(phrase, `${tag} ${phrase}`)
    const tag = TAGS[k]?.[i]
    return `${tag ? tag + ' ' : ''}${t}`
  })

const withPause = (k: SceneKey) => taggedLines(k).map((l, i) => ({ l, p: PAUSES[k]?.[i] ?? V3_PAUSE }))

/** LE texte du cours : toutes les scènes, dans l'ordre, à coller en une seule fois dans ElevenLabs */
export const courseScript = () => {
  const all = SCENE_ORDER.flatMap(withPause)
  return all.map((x, i) => (i < all.length - 1 ? `${x.l} ${x.p}\n` : x.l)).join('')
}
