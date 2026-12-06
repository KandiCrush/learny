/**
 * Scripts de narration du cours « Les bases du réseau » — SOURCE UNIQUE.
 * - `npm run audio:scripts -- net-basics` écrit docs/audio-scripts-net-basics.md (UN texte, longueur affichée) ;
 * - un seul MP3 : `public/audio/net-basics/cours-reseau-bases.mp3` ;
 * - ensuite `python3 scripts/calibrate-sync.py --lesson=net-basics`.
 * Aucun nombre dans le texte lu (la voix les lit en toutes lettres) : les adresses exactes sont à l'écran.
 * Les sigles (IP, DNS, MAC, HTTP, TCP) sont épelés par la voix.
 * `PAUSES` ajoute une pause LONGUE après certaines lignes : le temps d'observer l'animation.
 */
export type SceneKey = 'why' | 'roles' | 'address' | 'packets' | 'protocol' | 'layers' | 'devices' | 'verdict'

/** Ordre des scènes = ordre de lecture dans le MP3 */
export const SCENE_ORDER: SceneKey[] = ['why', 'roles', 'address', 'packets', 'protocol', 'layers', 'devices', 'verdict']

export const AUDIO_FILE = 'cours-reseau-bases.mp3'
export const AUDIO_URL = `/audio/net-basics/${AUDIO_FILE}`

export const LINES: Record<SceneKey, string[]> = {
  why: [
    "Un ordinateur seul est limité : ses fichiers, son imprimante et sa connexion restent chez lui.",
    "Un réseau relie des machines pour qu'elles s'échangent des messages. Fichiers, pages web, vidéos : tout ça, ce sont des messages.",
    "Chez vous, un réseau, c'est déjà votre téléphone, votre ordinateur et la box. Et Internet, ce sont des millions de réseaux reliés entre eux.",
  ],
  roles: [
    "Dans un échange, il y a presque toujours deux rôles. Le client demande.",
    "Le serveur répond. Un serveur, c'est juste une machine qui attend des demandes.",
    "Votre navigateur est un client. Le site que vous visitez tourne sur un serveur.",
    "Et une même machine peut être client et serveur à la fois.",
  ],
  address: [
    "Pour envoyer un message, il faut une adresse. Chaque machine a une adresse IP, comme une adresse postale.",
    "Elle comporte deux parties : le réseau où se trouve la machine, puis la machine elle-même dans ce réseau.",
    "Mais personne ne retient ces chiffres. On tape un nom, et le DNS, l'annuaire d'Internet, le traduit en adresse IP.",
    "Chaque carte réseau possède aussi une adresse physique, l'adresse MAC, gravée par le fabricant. Elle sert à parler au voisin direct.",
  ],
  packets: [
    "Un message n'est pas envoyé d'un bloc. Il est coupé en petits morceaux : les paquets.",
    "Chaque paquet porte une étiquette : qui envoie, qui reçoit, et son numéro dans le message.",
    "Les paquets peuvent prendre des chemins différents, et arriver dans le désordre.",
    "Le destinataire les remet dans l'ordre grâce aux numéros.",
    "Si un paquet se perd, on le redemande. Puis le message est reconstitué.",
  ],
  protocol: [
    "Pour se comprendre, deux machines doivent suivre les mêmes règles. Ces règles s'appellent un protocole.",
    "Par exemple, le HTTP décrit comment demander une page web.",
    "Le TCP, lui, décrit comment s'assurer que tout arrive.",
    "Un protocole fixe le format des messages, l'ordre des échanges, et ce qu'on fait en cas de problème.",
  ],
  layers: [
    "Pour que ça reste simple, on empile le travail en couches. Chacune ne s'occupe que de sa tâche.",
    "En haut, l'application : votre navigateur, votre messagerie.",
    "Dessous, le transport : le TCP découpe en paquets et fiabilise.",
    "Puis le réseau : l'IP ajoute les adresses et choisit la direction.",
    "Enfin la liaison : on envoie sur le câble ou le Wi-Fi.",
    "À l'envoi, chaque couche ajoute son enveloppe. À l'arrivée, chaque couche retire la sienne, dans l'ordre inverse.",
  ],
  devices: [
    "Un switch relie les machines d'un même réseau. Il apprend leurs adresses MAC, et envoie chaque message au bon port seulement.",
    "Un routeur relie des réseaux différents. Il lit l'adresse IP, et choisit le prochain saut.",
    "Votre box fait les deux : un switch pour la maison, et un routeur vers Internet.",
  ],
  verdict: [
    "Récapitulons. Vous tapez un nom : le DNS donne l'adresse IP du serveur.",
    "Votre demande est coupée en paquets, enveloppée, puis passe par votre switch et votre box.",
    "Elle traverse des routeurs jusqu'au serveur, qui répond de la même façon.",
    "Tout le réseau tient en quelques idées : des adresses, des paquets, des protocoles et des couches.",
  ],
}

/** Pause plus longue après certaines lignes (clé = numéro de ligne) : le temps d'observer l'animation */
export const PAUSES: Partial<Record<SceneKey, Record<number, string>>> = {
  why: { 0: '[long pause]', 2: '[long pause]' },
  roles: { 0: '[long pause]', 1: '[long pause]', 3: '[long pause]' },
  address: { 1: '[long pause]', 2: '[long pause]' },
  packets: { 0: '[long pause]', 2: '[long pause]', 3: '[long pause]' },
  protocol: { 0: '[long pause]', 3: '[long pause]' },
  layers: { 1: '[long pause]', 2: '[long pause]', 3: '[long pause]', 4: '[long pause]' },
  devices: { 0: '[long pause]', 1: '[long pause]' },
  verdict: { 0: '[long pause]', 1: '[long pause]' },
}

/** Audio Tags (Eleven v3) — direction vocale, jamais affichés. Peu nombreux. */
export const TAGS: Partial<Record<SceneKey, Record<number, string>>> = {
  why: { 0: '[curious]' },
  address: { 2: '[thoughtful]' },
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
