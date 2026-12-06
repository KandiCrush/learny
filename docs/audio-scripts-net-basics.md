# Texte du cours à coller dans ElevenLabs — Eleven v3 (généré — ne pas modifier)

Source : `src/lessons/net-basics/narration.ts`. Procédure : voir le README, section « Voix ».

- **Un seul texte, un seul MP3** : `public/audio/net-basics/cours-reseau-bases.mp3`
- Après génération : `python3 scripts/calibrate-sync.py --lesson=net-basics`

## Texte à coller

Longueur : **3372 caractères** (limite : 5000) · scènes : why, roles, address, packets, protocol, layers, devices, verdict

```
[curious] Un ordinateur seul est limité : ses fichiers, son imprimante et sa connexion restent chez lui. [long pause]
Un réseau relie des machines pour qu'elles s'échangent des messages. Fichiers, pages web, vidéos : tout ça, ce sont des messages. [short pause]
Chez vous, un réseau, c'est déjà votre téléphone, votre ordinateur et la box. Et Internet, ce sont des millions de réseaux reliés entre eux. [long pause]
Dans un échange, il y a presque toujours deux rôles. Le client demande. [long pause]
Le serveur répond. Un serveur, c'est juste une machine qui attend des demandes. [long pause]
Votre navigateur est un client. Le site que vous visitez tourne sur un serveur. [short pause]
Et une même machine peut être client et serveur à la fois. [long pause]
Pour envoyer un message, il faut une adresse. Chaque machine a une adresse IP, comme une adresse postale. [short pause]
Elle comporte deux parties : le réseau où se trouve la machine, puis la machine elle-même dans ce réseau. [long pause]
[thoughtful] Mais personne ne retient ces chiffres. On tape un nom, et le DNS, l'annuaire d'Internet, le traduit en adresse IP. [long pause]
Chaque carte réseau possède aussi une adresse physique, l'adresse MAC, gravée par le fabricant. Elle sert à parler au voisin direct. [short pause]
Un message n'est pas envoyé d'un bloc. Il est coupé en petits morceaux : les paquets. [long pause]
Chaque paquet porte une étiquette : qui envoie, qui reçoit, et son numéro dans le message. [short pause]
Les paquets peuvent prendre des chemins différents, et arriver dans le désordre. [long pause]
Le destinataire les remet dans l'ordre grâce aux numéros. [long pause]
Si un paquet se perd, on le redemande. Puis le message est reconstitué. [short pause]
Pour se comprendre, deux machines doivent suivre les mêmes règles. Ces règles s'appellent un protocole. [long pause]
Par exemple, le HTTP décrit comment demander une page web. [short pause]
Le TCP, lui, décrit comment s'assurer que tout arrive. [short pause]
Un protocole fixe le format des messages, l'ordre des échanges, et ce qu'on fait en cas de problème. [long pause]
Pour que ça reste simple, on empile le travail en couches. Chacune ne s'occupe que de sa tâche. [short pause]
En haut, l'application : votre navigateur, votre messagerie. [long pause]
Dessous, le transport : le TCP découpe en paquets et fiabilise. [long pause]
Puis le réseau : l'IP ajoute les adresses et choisit la direction. [long pause]
Enfin la liaison : on envoie sur le câble ou le Wi-Fi. [long pause]
À l'envoi, chaque couche ajoute son enveloppe. À l'arrivée, chaque couche retire la sienne, dans l'ordre inverse. [short pause]
Un switch relie les machines d'un même réseau. Il apprend leurs adresses MAC, et envoie chaque message au bon port seulement. [long pause]
Un routeur relie des réseaux différents. Il lit l'adresse IP, et choisit le prochain saut. [long pause]
Votre box fait les deux : un switch pour la maison, et un routeur vers Internet. [short pause]
Récapitulons. Vous tapez un nom : le DNS donne l'adresse IP du serveur. [long pause]
Votre demande est coupée en paquets, enveloppée, puis passe par votre switch et votre box. [long pause]
Elle traverse des routeurs jusqu'au serveur, qui répond de la même façon. [short pause]
[calm] Tout le réseau tient en quelques idées : des adresses, des paquets, des protocoles et des couches.
```

## Scènes (début de chaque scène dans le texte)

| # | Scène | Première phrase |
|---|---|---|
| 1 | why | Un ordinateur seul est limité : ses fichiers, son imprimante et sa connexion restent chez lui. |
| 2 | roles | Dans un échange, il y a presque toujours deux rôles. Le client demande. |
| 3 | address | Pour envoyer un message, il faut une adresse. Chaque machine a une adresse IP, comme une adresse postale. |
| 4 | packets | Un message n'est pas envoyé d'un bloc. Il est coupé en petits morceaux : les paquets. |
| 5 | protocol | Pour se comprendre, deux machines doivent suivre les mêmes règles. Ces règles s'appellent un protocole. |
| 6 | layers | Pour que ça reste simple, on empile le travail en couches. Chacune ne s'occupe que de sa tâche. |
| 7 | devices | Un switch relie les machines d'un même réseau. Il apprend leurs adresses MAC, et envoie chaque message au bon port seulement. |
| 8 | verdict | Récapitulons. Vous tapez un nom : le DNS donne l'adresse IP du serveur. |
