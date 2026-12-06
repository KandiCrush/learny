import type { LexiconEntry } from '../types'

/** Lexique du cours « Les bases du réseau » : affiché par le bouton « Lexique » */
export const LEXICON: LexiconEntry[] = [
  { term: 'Réseau', definition: 'Des machines reliées entre elles pour s’échanger des messages : fichiers, pages web, vidéos.', aliases: ['network', 'LAN'] },
  { term: 'Internet', definition: 'L’ensemble de millions de réseaux reliés entre eux, à l’échelle de la planète.', aliases: ['web', 'toile'] },
  { term: 'Client', definition: 'La machine (ou le logiciel) qui fait une demande, par exemple votre navigateur.', aliases: ['navigateur'] },
  { term: 'Serveur', definition: 'Une machine qui attend des demandes et y répond, par exemple celle qui héberge un site web. Une même machine peut être client et serveur.', aliases: ['server', 'hébergeur'] },
  { term: 'Adresse IP', definition: 'L’adresse d’une machine sur le réseau, comme une adresse postale. Elle dit dans quel réseau se trouve la machine, puis laquelle c’est dans ce réseau.', aliases: ['IP', 'adresse réseau'] },
  { term: 'DNS', definition: 'L’annuaire d’Internet : il traduit un nom (exemple.fr) en adresse IP.', aliases: ['nom de domaine', 'annuaire'] },
  { term: 'Adresse MAC', definition: 'Adresse physique d’une carte réseau, gravée par le fabricant. Elle sert à parler à la machine voisine, sur le même réseau.', aliases: ['MAC', 'adresse physique', 'carte réseau'] },
  { term: 'Paquet', definition: 'Petit morceau d’un message, avec une étiquette : qui envoie, qui reçoit, et son numéro. Les paquets voyagent séparément.', aliases: ['packet', 'trame'] },
  { term: 'Retransmission', definition: 'Renvoi d’un paquet perdu, après qu’on a constaté son absence.', aliases: ['renvoi', 'paquet perdu'] },
  { term: 'Protocole', definition: 'Ensemble de règles communes : format des messages, ordre des échanges, que faire en cas de problème.', aliases: ['règles'] },
  { term: 'HTTP', definition: 'Le protocole qui décrit comment demander et recevoir une page web.', aliases: ['HTTPS', 'web'] },
  { term: 'TCP', definition: 'Le protocole qui découpe un message en paquets numérotés et s’assure que tout arrive, dans l’ordre.', aliases: ['fiabilité'] },
  { term: 'Couche', definition: 'Un niveau de travail dans la pile réseau : application, transport, réseau, liaison. Chaque couche ne s’occupe que de sa tâche.', aliases: ['modèle en couches', 'pile', 'OSI'] },
  { term: 'Encapsulation', definition: 'À l’envoi, chaque couche ajoute son enveloppe (ses informations) autour du message ; à l’arrivée, chaque couche retire la sienne.', aliases: ['enveloppe', 'en-tête'] },
  { term: 'Switch', definition: 'Équipement qui relie les machines d’un même réseau et envoie chaque message au bon port, grâce aux adresses MAC.', aliases: ['commutateur'] },
  { term: 'Routeur', definition: 'Équipement qui relie des réseaux différents : il lit l’adresse IP et choisit le prochain saut.', aliases: ['router', 'prochain saut'] },
  { term: 'Box', definition: 'L’appareil de votre fournisseur d’accès : il fait à la fois switch (pour la maison) et routeur (vers Internet).', aliases: ['passerelle', 'modem'] },
]
