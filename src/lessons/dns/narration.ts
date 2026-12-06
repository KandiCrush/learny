/**
 * Scripts de narration du cours « Résolution DNS » — SOURCE UNIQUE.
 * - `npm run audio:scripts -- dns` écrit docs/audio-scripts-dns.md (UN texte, longueur affichée) ;
 * - un seul MP3 : `public/audio/dns/cours-dns.mp3` ;
 * - ensuite `python3 scripts/calibrate-sync.py --lesson=dns`.
 * Aucun chiffre dans le texte lu ; les sigles (DNS, IP, MX, TXT, CNAME, AAAA, F R) sont épelés par la voix.
 * Les expressions `on` se comparent MOT PAR MOT (« l'adresse » = un mot, « Ceux-ci » = « ceux ci »).
 */
export type SceneKey = 'why' | 'names' | 'cache' | 'resolve' | 'records' | 'ttl' | 'tools' | 'verdict'

export const SCENE_ORDER: SceneKey[] = ['why', 'names', 'cache', 'resolve', 'records', 'ttl', 'tools', 'verdict']

export const AUDIO_FILE = 'cours-dns.mp3'
export const AUDIO_URL = `/audio/dns/${AUDIO_FILE}`

export const LINES: Record<SceneKey, string[]> = {
  why: [
    "Les machines se retrouvent grâce à des adresses IP. Mais nous, nous retenons des noms.",
    "Le DNS est l'annuaire d'Internet : on lui donne un nom, il rend une adresse IP.",
    "Sans lui, il faudrait connaître par cœur l'adresse de chaque site.",
    "Et si un site change de serveur, son nom reste le même : seule l'entrée de l'annuaire change.",
  ],
  names: [
    "Un nom de domaine se lit de droite à gauche.",
    "À droite, la racine, que l'on ne voit pas. Puis l'extension : F R, com, org.",
    "Ensuite le nom choisi par le propriétaire : exemple. Et enfin, tout à gauche, un sous-domaine : W W W, par exemple.",
    "Chaque niveau est géré par un acteur différent : c'est ce qui évite un annuaire unique et centralisé.",
  ],
  cache: [
    "Avant de poser la question, votre ordinateur regarde s'il connaît déjà la réponse.",
    "Il consulte d'abord la mémoire du navigateur, puis celle du système, puis un petit fichier appelé hosts, que l'on peut modifier à la main.",
    "Si l'un d'eux connaît le nom, la réponse est immédiate, et le réseau n'est même pas utilisé.",
  ],
  resolve: [
    "Sinon, il demande à un résolveur : celui de votre box, ou de votre fournisseur.",
    "Le résolveur ne connaît pas la réponse. Il commence par interroger un serveur racine.",
    "La racine ne connaît pas le site, mais sait qui gère F R. Elle renvoie vers les serveurs de F R.",
    "Ceux-ci ne connaissent pas non plus l'adresse, mais savent qui gère exemple.",
    "Le serveur de exemple, lui, détient la réponse : l'adresse IP de W W W.",
    "Le résolveur la renvoie à votre ordinateur, et la garde en mémoire pour la prochaine fois.",
  ],
  records: [
    "Un nom peut cacher plusieurs sortes d'informations, appelées enregistrements.",
    "L'enregistrement A donne une adresse IP. Le AAAA donne une adresse du nouveau format, plus longue.",
    "Le CNAME dit : ce nom est un alias d'un autre nom.",
    "Le MX indique quel serveur reçoit les courriers de ce domaine.",
    "Et le TXT sert à y déposer du texte : preuves de propriété, règles contre l'usurpation.",
  ],
  ttl: [
    "Chaque réponse vient avec une durée de vie.",
    "Pendant ce temps, le résolveur et votre ordinateur la gardent en cache, et ne reposent pas la question.",
    "La deuxième visite est donc bien plus rapide que la première.",
    "Mais si l'adresse d'un site change, certains continuent d'utiliser l'ancienne jusqu'à la fin de cette durée : c'est ce qu'on appelle la propagation.",
  ],
  tools: [
    "Pour interroger le DNS soi-même, il existe des commandes.",
    "Sur macOS et Linux, dig ou host. Sur Windows, nslookup, que l'on trouve aussi ailleurs.",
    "Quand le DNS tombe en panne, un signe ne trompe pas : le ping vers une adresse IP fonctionne, mais le ping vers un nom échoue.",
    "Dans ce cas, le réseau va bien. On peut changer de résolveur dans les réglages, par exemple pour celui de Google ou de Cloudflare.",
  ],
  verdict: [
    "Récapitulons. Le DNS traduit un nom en adresse IP.",
    "Le nom se lit de droite à gauche : racine, extension, domaine, sous-domaine.",
    "Le résolveur interroge la racine, puis l'extension, puis le serveur du domaine.",
    "Les réponses sont gardées en cache pendant leur durée de vie.",
    "Et si les noms ne marchent plus alors que les adresses marchent, c'est le DNS qu'il faut regarder.",
  ],
}

/** Pause plus longue après certaines lignes (clé = numéro de ligne) : le temps d'observer l'animation */
export const PAUSES: Partial<Record<SceneKey, Record<number, string>>> = {
  why: { 1: '[long pause]', 3: '[long pause]' },
  names: { 1: '[long pause]', 2: '[long pause]' },
  cache: { 1: '[long pause]' },
  resolve: { 1: '[long pause]', 2: '[long pause]', 3: '[long pause]', 4: '[long pause]' },
  records: { 1: '[long pause]', 2: '[long pause]', 3: '[long pause]' },
  ttl: { 1: '[long pause]', 2: '[long pause]' },
  tools: { 1: '[long pause]', 2: '[long pause]' },
  verdict: { 2: '[long pause]' },
}

/** Audio Tags (Eleven v3) — direction vocale, jamais affichés. Peu nombreux. */
export const TAGS: Partial<Record<SceneKey, Record<number, string>>> = {
  why: { 0: '[curious]' },
  tools: { 2: '[thoughtful]' },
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
