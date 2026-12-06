import type { LexiconEntry } from '../types'

/** Lexique du cours « TCP et UDP » */
export const LEXICON: LexiconEntry[] = [
  { term: 'Couche transport', definition: 'La couche au-dessus d’IP : elle décide si l’on garantit la livraison (TCP) ou non (UDP), et elle distingue les applications grâce aux ports.', aliases: ['transport', 'couche 4'] },
  { term: 'Port', definition: 'Un numéro qui désigne une application sur une machine : 443 (web sécurisé), 53 (DNS), 22 (accès à distance)…', aliases: ['numéro de port', '443', '80', '53', '22'] },
  { term: 'Socket', definition: 'Une adresse IP + un port (192.0.2.44:443). Une connexion TCP est identifiée par les deux sockets, une à chaque bout.', aliases: ['connexion', 'quadruplet', 'prise'] },
  { term: 'TCP', definition: 'Protocole de transport fiable : connexion, numéros, accusés de réception, renvoi, ordre respecté, contrôle de la vitesse.', aliases: ['fiable', 'connecté'] },
  { term: 'UDP', definition: 'Protocole de transport simple : pas de connexion, pas d’accusé, pas de renvoi. Rapide et léger.', aliases: ['datagramme', 'sans connexion'] },
  { term: 'Datagramme', definition: 'Un message UDP : envoyé tel quel, sans garantie qu’il arrive, ni dans quel ordre.', aliases: ['message UDP'] },
  { term: 'Segment', definition: 'Un morceau de données TCP, avec son numéro de séquence.', aliases: ['segments', 'paquet TCP'] },
  { term: 'Poignée de main en trois temps', definition: 'L’ouverture d’une connexion TCP : SYN, puis SYN-ACK, puis ACK.', aliases: ['three-way handshake', 'handshake', 'SYN', 'SYN-ACK'] },
  { term: 'Numéro de séquence', definition: 'Le numéro d’un octet (ou d’un segment) dans le flux. Il permet de remettre dans l’ordre et de repérer ce qui manque.', aliases: ['seq', 'numérotation'] },
  { term: 'ACK (accusé de réception)', definition: 'Message du destinataire : « j’ai tout reçu jusqu’au numéro N ». Sans accusé, l’émetteur finit par renvoyer.', aliases: ['accusé', 'acquittement'] },
  { term: 'Retransmission', definition: 'Renvoi d’un segment dont l’accusé n’est pas venu après un certain délai.', aliases: ['renvoi', 'timeout', 'RTO', 'délai'] },
  { term: 'Fenêtre', definition: 'Le nombre de segments que l’émetteur peut envoyer sans avoir reçu d’accusé. Elle glisse à mesure que les accusés arrivent.', aliases: ['fenêtre glissante', 'window'] },
  { term: 'Contrôle de flux', definition: 'Le destinataire annonce la taille de fenêtre qu’il peut absorber, pour ne pas être submergé.', aliases: ['flow control'] },
  { term: 'Démarrage lent', definition: 'Au début d’une connexion, la fenêtre d’envoi part petite et grandit, pour tester ce que le réseau supporte ; une perte la fait redescendre.', aliases: ['slow start', 'contrôle de congestion', 'congestion'] },
  { term: 'FIN', definition: 'Message qui annonce qu’un côté a fini d’envoyer : chaque côté ferme le sien, ce qui clôt proprement la connexion.', aliases: ['fermeture', 'close'] },
  { term: 'RTT', definition: 'Le temps d’un aller-retour (envoi + accusé). Il limite la vitesse d’un TCP à fenêtre fixe.', aliases: ['aller-retour', 'latence'] },
]
