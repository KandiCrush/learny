/**
 * Scripts de narration du cours « TCP et UDP » — SOURCE UNIQUE.
 * - `npm run audio:scripts -- tcp` écrit docs/audio-scripts-tcp.md (UN texte, longueur affichée) ;
 * - un seul MP3 : `public/audio/tcp/cours-tcp-udp.mp3` ;
 * - ensuite `python3 scripts/calibrate-sync.py --lesson=tcp`.
 * Aucun chiffre dans le texte lu ; les sigles (TCP, UDP, IP, SYN, ACK, FIN, DNS) sont épelés par la voix.
 * Les expressions `on` se comparent MOT PAR MOT (« l'UDP » = « l udp », « SYN-ACK » = « syn ack »).
 */
export type SceneKey = 'why' | 'ports' | 'handshake' | 'reliable' | 'window' | 'udp' | 'choice' | 'verdict'

export const SCENE_ORDER: SceneKey[] = ['why', 'ports', 'handshake', 'reliable', 'window', 'udp', 'choice', 'verdict']

export const AUDIO_FILE = 'cours-tcp-udp.mp3'
export const AUDIO_URL = `/audio/tcp/${AUDIO_FILE}`

export const LINES: Record<SceneKey, string[]> = {
  why: [
    "Le réseau IP livre les paquets au mieux, mais sans aucune garantie.",
    "Un paquet peut être perdu, dupliqué, ou arriver dans le désordre.",
    "C'est à la couche transport de réparer ces défauts, ou de les laisser tels quels. Il en existe deux principales.",
    "Le TCP, qui garantit tout, au prix de plus d'échanges. Et l'UDP, qui ne garantit rien, mais qui est rapide.",
  ],
  ports: [
    "Une adresse IP désigne une machine. Mais sur cette machine, plusieurs applications parlent en même temps.",
    "Le port désigne l'application : c'est un simple numéro.",
    "Par exemple, le web sécurisé écoute sur un port bien connu, le DNS sur un autre.",
    "Une adresse IP et un port forment une socket. Une connexion est définie par les deux sockets, une à chaque bout.",
  ],
  handshake: [
    "Avant d'échanger des données, le TCP ouvre une connexion, en trois messages.",
    "Le client envoie un SYN : je voudrais parler, voici mon numéro de départ.",
    "Le serveur répond par un SYN-ACK : d'accord, voici le mien, et j'ai bien reçu le tien.",
    "Le client confirme par un ACK. La connexion est ouverte, et les données peuvent circuler.",
    "À la fin, chaque côté envoie un FIN, pour fermer proprement.",
  ],
  reliable: [
    "Pour être fiable, le TCP numérote tout ce qu'il envoie.",
    "À chaque réception, le destinataire renvoie un accusé, l'ACK, qui indique jusqu'où il a tout reçu.",
    "Si un segment se perd, l'accusé ne vient pas.",
    "Après un délai, l'émetteur renvoie le segment manquant.",
    "Et comme tout est numéroté, le destinataire remet les segments dans l'ordre, même s'ils arrivent mélangés.",
  ],
  window: [
    "Attendre un accusé après chaque segment serait très lent.",
    "Alors l'émetteur envoie plusieurs segments d'affilée : c'est la fenêtre.",
    "Elle glisse à mesure que les accusés arrivent.",
    "Le destinataire peut aussi la réduire s'il est débordé : c'est le contrôle de flux.",
    "Et au début d'une connexion, la fenêtre démarre petite, puis grandit : le TCP teste ce que le réseau supporte. Si des paquets se perdent, il ralentit.",
  ],
  udp: [
    "L'UDP est beaucoup plus simple.",
    "Pas de connexion, pas de numéros, pas d'accusés : on envoie des messages, appelés datagrammes, et c'est tout.",
    "Si l'un se perd, personne ne le renvoie. S'ils arrivent dans le désordre, personne ne les range.",
    "Pour certains usages, c'est exactement ce qu'il faut : un appel vidéo préfère perdre une image que d'attendre.",
  ],
  choice: [
    "Alors, lequel choisir ?",
    "Si chaque octet compte, comme pour le web, le courrier ou le transfert de fichiers : le TCP.",
    "Si la rapidité compte plus que la perfection, comme pour la voix, la vidéo en direct ou les jeux : l'UDP.",
    "Et le DNS, que l'on a vu, utilise l'UDP : une question, une réponse, pas besoin d'une connexion.",
  ],
  verdict: [
    "Récapitulons. L'IP livre au mieux ; le transport décide de la garantie.",
    "Le port désigne l'application, et une connexion, c'est deux sockets.",
    "Le TCP ouvre par trois messages, numérote, accuse réception, renvoie ce qui manque, et règle sa vitesse avec la fenêtre.",
    "L'UDP envoie sans rien garantir, mais sans attendre.",
    "À vous de choisir, selon le besoin : fiabilité ou rapidité.",
  ],
}

/** Pause plus longue après certaines lignes (clé = numéro de ligne) : le temps d'observer l'animation */
export const PAUSES: Partial<Record<SceneKey, Record<number, string>>> = {
  why: { 1: '[long pause]', 2: '[long pause]' },
  ports: { 1: '[long pause]', 2: '[long pause]' },
  handshake: { 1: '[long pause]', 2: '[long pause]', 3: '[long pause]' },
  reliable: { 1: '[long pause]', 2: '[long pause]', 3: '[long pause]' },
  window: { 0: '[long pause]', 2: '[long pause]', 3: '[long pause]' },
  udp: { 1: '[long pause]', 2: '[long pause]' },
  choice: { 1: '[long pause]', 2: '[long pause]' },
  verdict: { 2: '[long pause]' },
}

/** Audio Tags (Eleven v3) — direction vocale, jamais affichés. Peu nombreux. */
export const TAGS: Partial<Record<SceneKey, Record<number, string>>> = {
  why: { 0: '[thoughtful]' },
  choice: { 0: '[curious]' },
  verdict: { 4: '[calm]' },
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
