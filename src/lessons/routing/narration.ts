/**
 * Scripts de narration du cours « Routage, passerelle et NAT » — SOURCE UNIQUE.
 * - `npm run audio:scripts -- routing` écrit docs/audio-scripts-routing.md (UN texte, longueur affichée) ;
 * - un seul MP3 : `public/audio/routing/cours-routage.mp3` ;
 * - ensuite `python3 scripts/calibrate-sync.py --lesson=routing`.
 * Aucun chiffre dans le texte lu ; les sigles (NAT, MAC, IP) sont épelés par la voix (NAT = « N A T »).
 * Les expressions `on` se comparent MOT PAR MOT (« l'adresse » = un mot).
 */
export type SceneKey = 'router' | 'table' | 'hops' | 'nat' | 'ports' | 'forward' | 'tools' | 'verdict'

export const SCENE_ORDER: SceneKey[] = ['router', 'table', 'hops', 'nat', 'ports', 'forward', 'tools', 'verdict']

export const AUDIO_FILE = 'cours-routage.mp3'
export const AUDIO_URL = `/audio/routing/${AUDIO_FILE}`

export const LINES: Record<SceneKey, string[]> = {
  router: [
    "Pour relier deux réseaux différents, il faut un routeur.",
    "Un routeur a plusieurs interfaces : une dans chaque réseau, avec une adresse dans chacun.",
    "Il reçoit un paquet d'un côté, regarde l'adresse de destination, et le renvoie de l'autre côté si c'est le bon chemin.",
    "Chez vous, votre box est un routeur : une interface côté maison, une côté Internet.",
  ],
  table: [
    "Comment le routeur sait-il quel chemin prendre ? Grâce à sa table de routage.",
    "C'est une liste de lignes : pour tel réseau de destination, envoyer à tel voisin, par telle interface.",
    "Quand plusieurs lignes conviennent, le routeur choisit la plus précise : celle dont le masque est le plus long.",
    "Et s'il n'y en a aucune, il utilise la route par défaut : la porte de sortie.",
  ],
  hops: [
    "Un paquet traverse souvent plusieurs routeurs, que l'on appelle des sauts.",
    "Chaque routeur décide seul, avec sa propre table : il ne connaît que le prochain pas, pas le trajet complet.",
    "À chaque saut, le routeur retire un à la durée de vie du paquet. Arrivée à zéro, le paquet est jeté.",
    "Cela évite qu'un paquet tourne en rond pour toujours, si deux routeurs se renvoient la balle.",
    "L'adresse IP du paquet reste la même pendant tout le voyage. Seule l'adresse MAC change, à chaque saut.",
  ],
  nat: [
    "Il y a un problème : les adresses privées de votre maison ne sont pas utilisables sur Internet.",
    "Votre box les remplace par son unique adresse publique : c'est le NAT, la traduction d'adresses.",
    "Le paquet part avec l'adresse de la box comme expéditeur. Pour le serveur, il n'y a qu'une seule machine : la box.",
    "Au retour, la box sait à qui rendre la réponse, et la redonne à la bonne machine.",
  ],
  ports: [
    "Mais si deux machines parlent en même temps, comment la box ne les confond-elle pas ?",
    "Elle utilise les ports. Pour chaque connexion, elle note dans une table : la machine, son port, et le port externe qu'elle a choisi.",
    "La réponse revient sur ce port externe : la box consulte sa table, et sait pour qui elle est.",
    "Si un paquet arrive sans qu'aucune ligne ne corresponde, la box ne sait pas à qui le donner : elle le jette.",
  ],
  forward: [
    "Le NAT protège aussi : de l'extérieur, personne ne peut joindre directement une machine de votre maison.",
    "Mais si vous hébergez un serveur chez vous, il faut dire à la box où envoyer les connexions entrantes.",
    "C'est la redirection de ports : tout ce qui arrive sur tel port de la box part vers telle machine, sur tel port.",
    "À utiliser avec prudence : vous ouvrez une porte vers l'extérieur.",
  ],
  tools: [
    "Pour voir le chemin d'un paquet, on utilise traceroute, ou tracert sur Windows.",
    "La commande envoie des paquets avec une durée de vie de un, puis deux, puis trois : chaque routeur qui jette le paquet se fait connaître.",
    "Pour voir la table de routage de sa machine : ip route sur Linux, netstat moins r n sur macOS, route print sur Windows.",
    "Et si la route par défaut manque, ou pointe au mauvais endroit, la machine ne sort plus de son réseau.",
  ],
  verdict: [
    "Récapitulons. Un routeur relie des réseaux : il a une adresse dans chacun.",
    "Il choisit la route la plus précise de sa table, ou la route par défaut.",
    "Chaque routeur décide seul, saut après saut, et la durée de vie évite les boucles.",
    "Le NAT remplace les adresses privées par l'adresse publique de la box, grâce aux ports.",
    "Et pour recevoir de l'extérieur, il faut une redirection de ports.",
  ],
}

/** Pause plus longue après certaines lignes (clé = numéro de ligne) : le temps d'observer l'animation */
export const PAUSES: Partial<Record<SceneKey, Record<number, string>>> = {
  router: { 1: '[long pause]', 2: '[long pause]' },
  table: { 1: '[long pause]', 2: '[long pause]' },
  hops: { 1: '[long pause]', 2: '[long pause]', 3: '[long pause]' },
  nat: { 1: '[long pause]', 2: '[long pause]' },
  ports: { 1: '[long pause]', 2: '[long pause]' },
  forward: { 1: '[long pause]', 2: '[long pause]' },
  tools: { 1: '[long pause]', 2: '[long pause]' },
  verdict: { 3: '[long pause]' },
}

/** Audio Tags (Eleven v3) — direction vocale, jamais affichés. Peu nombreux. */
export const TAGS: Partial<Record<SceneKey, Record<number, string>>> = {
  nat: { 0: '[thoughtful]' },
  ports: { 0: '[curious]' },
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
