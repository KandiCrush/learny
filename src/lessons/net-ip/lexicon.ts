import type { LexiconEntry } from '../types'

/** Lexique du cours « Adresses IP et sous-réseaux » */
export const LEXICON: LexiconEntry[] = [
  { term: 'Bit', definition: 'Le plus petit morceau d’information : 0 ou 1. Une adresse IPv4 en contient 32.', aliases: ['binaire', '32 bits'] },
  { term: 'Octet', definition: 'Un groupe de 8 bits. Il se note avec un nombre de 0 à 255. Une adresse IPv4 est faite de 4 octets séparés par des points.', aliases: ['byte', '255'] },
  { term: 'Adresse IP (IPv4)', definition: 'Une adresse de 32 bits, écrite en 4 nombres (ex. 192.168.1.10). Elle contient une partie réseau et une partie machine.', aliases: ['IP', 'IPv4'] },
  { term: 'Masque de sous-réseau', definition: 'Une suite de 1 puis de 0 sur 32 bits : les 1 couvrent la partie réseau, les 0 la partie machine (ex. 255.255.255.0).', aliases: ['masque', 'netmask'] },
  { term: 'Notation slash (CIDR)', definition: 'Manière courte d’écrire le masque : le nombre de bits à 1. /24 veut dire 255.255.255.0.', aliases: ['CIDR', 'préfixe', '/24', 'slash'] },
  { term: 'Adresse du réseau', definition: 'La première adresse d’un réseau, où tous les bits machine valent 0. On la trouve en faisant « adresse ET masque ». Elle ne désigne aucune machine.', aliases: ['réseau', 'ET logique'] },
  { term: 'Adresse de diffusion', definition: 'La dernière adresse d’un réseau, où tous les bits machine valent 1. Un message envoyé là est reçu par toutes les machines du réseau.', aliases: ['broadcast'] },
  { term: 'Machines utilisables', definition: 'Les adresses d’un réseau moins deux (réseau et diffusion). Avec 8 bits pour les machines : 2⁸ − 2 = 254.', aliases: ['hôtes', 'hosts', 'plage'] },
  { term: 'Sous-réseau', definition: 'Un réseau découpé en parties plus petites, en empruntant des bits à la partie machine. Sert à organiser, isoler et limiter la diffusion.', aliases: ['subnet', 'découpage', 'VLSM'] },
  { term: 'Adresse privée', definition: 'Adresse réservée aux réseaux locaux : 10.x.x.x, 172.16 à 172.31, 192.168.x.x. Non uniques dans le monde, invisibles sur Internet.', aliases: ['RFC 1918', 'privée'] },
  { term: 'Adresse publique', definition: 'Adresse unique au monde, donnée par le fournisseur d’accès. Votre box en a une et parle à Internet pour toutes vos machines.', aliases: ['publique', 'IP publique'] },
  { term: 'Passerelle', definition: 'Le routeur par lequel une machine envoie les messages destinés à un autre réseau. Chez vous, c’est la box. Elle doit être dans le même réseau que la machine.', aliases: ['gateway', 'routeur par défaut', 'box'] },
  { term: 'Diffusion (broadcast)', definition: 'Message destiné à toutes les machines d’un réseau. Un réseau trop grand en reçoit beaucoup : découper aide.', aliases: ['broadcast'] },
]
