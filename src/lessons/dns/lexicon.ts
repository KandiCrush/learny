import type { LexiconEntry } from '../types'

/** Lexique du cours « Résolution DNS » */
export const LEXICON: LexiconEntry[] = [
  { term: 'DNS', definition: 'Le système d’annuaire d’Internet : il traduit un nom (exemple.fr) en adresse IP.', aliases: ['annuaire', 'Domain Name System'] },
  { term: 'Nom de domaine', definition: 'Un nom lisible comme www.exemple.fr. Il se lit de droite à gauche : racine, extension, domaine, sous-domaine.', aliases: ['domaine', 'URL', 'nom de site'] },
  { term: 'Extension (TLD)', definition: 'La fin du nom : .fr, .com, .org. Chaque extension est gérée par un organisme différent.', aliases: ['TLD', '.fr', '.com', 'suffixe'] },
  { term: 'Sous-domaine', definition: 'Le début d’un nom, choisi par le propriétaire du domaine : www, mail, boutique…', aliases: ['www', 'host'] },
  { term: 'Serveur racine', definition: 'Le point de départ de toute résolution : il ne connaît pas les sites, mais sait vers quels serveurs envoyer pour chaque extension.', aliases: ['racine', 'root'] },
  { term: 'Résolveur', definition: 'Le serveur qui pose les questions à votre place et garde les réponses en mémoire. Souvent celui de la box ou du fournisseur d’accès.', aliases: ['resolver', 'serveur DNS', 'DNS récursif'] },
  { term: 'Serveur faisant autorité', definition: 'Le serveur qui détient la réponse officielle pour un domaine : c’est lui qui sait l’adresse de www.exemple.fr.', aliases: ['autoritaire', 'serveur de noms', 'NS'] },
  { term: 'Enregistrement DNS', definition: 'Une ligne de l’annuaire : un nom, un type, une valeur et une durée de vie.', aliases: ['record', 'zone'] },
  { term: 'A / AAAA', definition: 'A donne une adresse IPv4 (courte). AAAA donne une adresse IPv6 (plus longue).', aliases: ['AAAA', 'IPv6'] },
  { term: 'CNAME', definition: 'Un alias : « ce nom est un autre nom pour exemple.fr ». Le résolveur suit l’alias pour trouver l’adresse.', aliases: ['alias'] },
  { term: 'MX', definition: 'Indique quel serveur reçoit les courriers électroniques d’un domaine.', aliases: ['courrier', 'mail', 'e-mail'] },
  { term: 'TXT', definition: 'Un enregistrement de texte libre : preuves de propriété, règles anti-usurpation du courrier (SPF).', aliases: ['SPF', 'texte'] },
  { term: 'Cache DNS', definition: 'Mémoire des réponses déjà obtenues : navigateur, système, résolveur. Elle évite de reposer la même question.', aliases: ['mémoire', 'cache'] },
  { term: 'Durée de vie (TTL)', definition: 'Le temps pendant lequel une réponse peut être gardée en cache. Après, il faut redemander.', aliases: ['TTL', 'expiration'] },
  { term: 'Propagation', definition: 'Le délai pendant lequel d’anciens caches servent encore l’ancienne adresse après un changement : au plus la durée de vie.', aliases: ['changement d’adresse', 'migration'] },
  { term: 'Fichier hosts', definition: 'Petit fichier texte de la machine où l’on associe soi-même un nom à une adresse. Il est consulté avant le DNS.', aliases: ['hosts', '/etc/hosts'] },
  { term: 'dig / host / nslookup', definition: 'Commandes pour interroger le DNS à la main. dig et host sur macOS et Linux ; nslookup sur Windows (et ailleurs).', aliases: ['dig', 'host', 'nslookup', 'commande'] },
  { term: 'NXDOMAIN', definition: 'Réponse du DNS : « ce nom n’existe pas ».', aliases: ['introuvable', 'nom inconnu'] },
]
