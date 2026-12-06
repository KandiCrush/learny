import type { LexiconEntry } from '../types'

/** Lexique du cours « Routage, passerelle et NAT » */
export const LEXICON: LexiconEntry[] = [
  { term: 'Routeur', definition: 'Équipement qui relie des réseaux différents : il reçoit un paquet, lit l’adresse de destination et le renvoie par la bonne interface.', aliases: ['router', 'box'] },
  { term: 'Interface', definition: 'Une « patte » du routeur dans un réseau, avec sa propre adresse IP dans ce réseau.', aliases: ['eth0', 'carte réseau'] },
  { term: 'Table de routage', definition: 'La liste des lignes du routeur : pour tel réseau de destination, envoyer à tel voisin, par telle interface.', aliases: ['route', 'routes'] },
  { term: 'Route la plus précise', definition: 'Quand plusieurs lignes conviennent, le routeur retient celle dont le masque est le plus long (la plus petite plage).', aliases: ['plus long préfixe', 'longest prefix match'] },
  { term: 'Route par défaut', definition: 'La ligne utilisée quand aucune autre ne convient : 0.0.0.0/0, vers la « porte de sortie ».', aliases: ['0.0.0.0/0', 'passerelle par défaut', 'gateway'] },
  { term: 'Saut', definition: 'Le passage par un routeur. Un paquet traverse souvent plusieurs sauts.', aliases: ['hop', 'prochain saut', 'next hop'] },
  { term: 'Durée de vie (TTL)', definition: 'Un compteur du paquet : chaque routeur retire 1. Arrivé à 0, le paquet est jeté, ce qui évite les boucles sans fin.', aliases: ['TTL', 'boucle'] },
  { term: 'Adresse MAC et saut', definition: 'L’adresse IP du paquet ne change pas pendant le voyage ; l’adresse MAC change à chaque saut (celle du prochain voisin).', aliases: ['MAC', 'encapsulation'] },
  { term: 'Adresse privée', definition: 'Adresse réservée aux réseaux locaux (10.x, 172.16-31.x, 192.168.x) : non routable sur Internet.', aliases: ['privée', 'RFC 1918'] },
  { term: 'NAT', definition: 'Traduction d’adresses : la box remplace l’adresse privée de l’expéditeur par son adresse publique, et fait l’inverse au retour.', aliases: ['traduction d’adresses', 'PAT', 'masquerade'] },
  { term: 'Port', definition: 'Un numéro qui distingue les conversations d’une même machine. Avec le NAT, la box choisit un port externe par connexion.', aliases: ['numéro de port', 'port externe'] },
  { term: 'Table NAT', definition: 'La table de la box : machine interne + port interne ↔ port externe choisi. C’est elle qui permet de rendre la réponse à la bonne machine.', aliases: ['table de traduction', 'connexions suivies'] },
  { term: 'Redirection de ports', definition: 'Règle qui envoie tout ce qui arrive sur un port de la box vers une machine et un port internes. Indispensable pour héberger un serveur chez soi.', aliases: ['port forwarding', 'ouverture de ports', 'DMZ'] },
  { term: 'traceroute / tracert', definition: 'Commande qui envoie des paquets avec un TTL de 1, 2, 3… : chaque routeur qui les jette se fait connaître, ce qui révèle le chemin.', aliases: ['tracert', 'traceroute', 'chemin'] },
  { term: 'ip route / route print', definition: 'Commandes qui affichent la table de routage de la machine : ip route (Linux), netstat -rn (macOS), route print (Windows).', aliases: ['netstat', 'route'] },
]
