import type { LexiconEntry } from '../types'

/** Lexique du cours « Relier 2 ou 3 ordinateurs » */
export const LEXICON: LexiconEntry[] = [
  { term: 'Carte réseau', definition: 'Le composant d’une machine qui envoie et reçoit les messages : un port Ethernet (câble) ou une puce Wi-Fi. Elle porte l’adresse MAC.', aliases: ['NIC', 'Ethernet', 'port réseau', 'Wi-Fi'] },
  { term: 'Câble Ethernet', definition: 'Le câble qui relie deux cartes réseau. Quand les deux bouts sont branchés, les cartes détectent un signal : le lien est établi.', aliases: ['RJ45', 'câble réseau', 'lien'] },
  { term: 'Adresse IP', definition: 'L’adresse d’une machine sur le réseau, par exemple 192.168.1.10. Dans un même réseau, chaque machine doit avoir une adresse différente.', aliases: ['IP', 'IPv4'] },
  { term: 'Masque de sous-réseau', definition: 'Il indique quelle partie de l’adresse IP désigne le réseau, et quelle partie désigne la machine. Avec 255.255.255.0, les trois premiers nombres sont la partie réseau.', aliases: ['masque', 'netmask', '255.255.255.0', '/24'] },
  { term: 'Sous-réseau', definition: 'Un groupe de machines qui partagent le même début d’adresse selon le masque : elles se parlent directement, sans routeur.', aliases: ['même réseau', 'voisines'] },
  { term: 'Ping', definition: 'Commande qui envoie un petit message à une machine et mesure le temps de la réponse. Elle sert à vérifier que deux machines se voient.', aliases: ['ICMP', 'aller-retour', 'latence'] },
  { term: 'Switch', definition: 'Boîtier où l’on branche plusieurs machines : il relaie chaque message vers le bon port, grâce aux adresses MAC.', aliases: ['commutateur', 'hub'] },
  { term: 'Box', definition: 'L’appareil de votre fournisseur d’accès : il fait switch, routeur, et souvent DHCP pour la maison.', aliases: ['routeur', 'passerelle'] },
  { term: 'DHCP', definition: 'Le service qui distribue automatiquement les adresses IP : une machine qui arrive en demande une, la box lui en prête une pour un temps limité (le bail).', aliases: ['bail', 'adresse automatique', 'attribution automatique'] },
  { term: 'Adresse statique', definition: 'Une adresse IP réglée à la main, qui ne change pas. À l’inverse d’une adresse donnée par le DHCP.', aliases: ['IP fixe', 'manuelle'] },
  { term: 'Pare-feu', definition: 'Un filtre qui accepte ou refuse les messages entrants. Il peut bloquer un ping même si tout est bien branché.', aliases: ['firewall'] },
  { term: 'Adresse MAC', definition: 'Adresse physique gravée dans la carte réseau : le switch s’en sert pour envoyer chaque message au bon port.', aliases: ['MAC'] },
]
