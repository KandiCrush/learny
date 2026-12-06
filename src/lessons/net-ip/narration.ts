/**
 * Scripts de narration du cours « Adresses IP et sous-réseaux » — SOURCE UNIQUE.
 * - `npm run audio:scripts -- net-ip` écrit docs/audio-scripts-net-ip.md (UN texte, longueur affichée) ;
 * - un seul MP3 : `public/audio/net-ip/cours-ip.mp3` ;
 * - ensuite `python3 scripts/calibrate-sync.py --lesson=net-ip`.
 * Aucun chiffre dans le texte lu (nombres en toutes lettres) ; adresses, masques et tailles sont à l'écran.
 * Les sigles (IP, ET) sont épelés. Les expressions `on` se comparent MOT PAR MOT (« l'adresse » = un mot, « trente-deux » = un mot).
 */
export type SceneKey = 'bits' | 'mask' | 'cidr' | 'range' | 'split' | 'private' | 'gateway' | 'verdict'

export const SCENE_ORDER: SceneKey[] = ['bits', 'mask', 'cidr', 'range', 'split', 'private', 'gateway', 'verdict']

export const AUDIO_FILE = 'cours-ip.mp3'
export const AUDIO_URL = `/audio/net-ip/${AUDIO_FILE}`

export const LINES: Record<SceneKey, string[]> = {
  bits: [
    "Une adresse IP, pour l'ordinateur, c'est une suite de trente-deux bits.",
    "On la découpe en quatre groupes de huit bits : les octets.",
    "Chaque octet va de zéro à deux cent cinquante-cinq, et on les écrit séparés par des points.",
    "Un octet se lit avec huit interrupteurs. Chacun vaut une puissance de deux : cent vingt-huit, soixante-quatre, et ainsi de suite jusqu'à un.",
    "Pour dix, on allume le huit et le deux. Et dix, c'est bien huit plus deux.",
  ],
  mask: [
    "Le masque de sous-réseau est lui aussi fait de trente-deux bits : d'abord des un, puis des zéros.",
    "Les un désignent la partie réseau. Les zéros désignent la partie machine.",
    "Pour trouver le réseau d'une adresse, on compare bit à bit l'adresse et le masque : un et un donne un, tout le reste donne zéro.",
    "Le résultat est l'adresse du réseau : la partie machine est effacée.",
  ],
  cidr: [
    "Écrire tout le masque est long. On compte simplement les un.",
    "Vingt-quatre un, cela s'écrit slash vingt-quatre. C'est la notation que l'on rencontre partout.",
    "Plus ce nombre est grand, plus le réseau est petit : il reste moins de bits pour les machines.",
    "Slash seize laisse seize bits aux machines, slash vingt-quatre en laisse huit, slash vingt-six en laisse six.",
  ],
  range: [
    "Dans un réseau, deux adresses sont réservées.",
    "La première, où tous les bits machine sont à zéro, est l'adresse du réseau lui-même.",
    "La dernière, où ils sont tous à un, est l'adresse de diffusion : un message envoyé là est reçu par tout le monde.",
    "Il reste donc le nombre d'adresses, moins deux, pour les machines. Avec huit bits, cela fait deux cent cinquante-quatre machines.",
  ],
  split: [
    "Un grand réseau peut être découpé en sous-réseaux.",
    "On emprunte un bit à la partie machine pour l'ajouter à la partie réseau : un slash vingt-quatre devient deux slash vingt-cinq.",
    "Chaque moitié a ses propres adresses : la première, de zéro à cent vingt-sept, la seconde, de cent vingt-huit à deux cent cinquante-cinq.",
    "Pourquoi faire ça ? Pour organiser, isoler un service des autres, et limiter les messages de diffusion.",
  ],
  private: [
    "Toutes les adresses ne sont pas visibles sur Internet.",
    "Trois plages sont réservées aux réseaux privés, comme celui de votre maison.",
    "Elles ne sont pas uniques dans le monde : chez vous et chez votre voisin, la même adresse privée peut exister.",
    "Seule votre box possède une adresse publique, unique, donnée par votre fournisseur. Elle parle à Internet à la place de toutes vos machines.",
  ],
  gateway: [
    "Comment une machine décide-t-elle où envoyer un message ?",
    "Elle compare l'adresse visée avec son propre réseau, grâce au masque.",
    "Si la destination est dans le même réseau, elle l'envoie directement.",
    "Sinon, elle l'envoie à la passerelle : le routeur qui sait sortir du réseau. Chez vous, c'est votre box.",
  ],
  verdict: [
    "Récapitulons. Une adresse IP, ce sont trente-deux bits.",
    "Le masque sépare le réseau de la machine.",
    "Le slash donne la taille du réseau, et on peut le découper en sous-réseaux.",
    "Les adresses privées restent chez vous : seule la box parle à Internet.",
    "Et pour sortir de son réseau, un message passe par la passerelle.",
  ],
}

/** Pause plus longue après certaines lignes (clé = numéro de ligne) : le temps d'observer l'animation */
export const PAUSES: Partial<Record<SceneKey, Record<number, string>>> = {
  bits: { 1: '[long pause]', 2: '[long pause]', 3: '[long pause]' },
  mask: { 1: '[long pause]', 2: '[long pause]' },
  cidr: { 1: '[long pause]', 2: '[long pause]' },
  range: { 2: '[long pause]', 3: '[long pause]' },
  split: { 1: '[long pause]', 2: '[long pause]' },
  private: { 1: '[long pause]', 2: '[long pause]' },
  gateway: { 1: '[long pause]', 2: '[long pause]' },
  verdict: { 2: '[long pause]' },
}

/** Audio Tags (Eleven v3) — direction vocale, jamais affichés. Peu nombreux. */
export const TAGS: Partial<Record<SceneKey, Record<number, string>>> = {
  bits: { 0: '[curious]' },
  gateway: { 0: '[thoughtful]' },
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
