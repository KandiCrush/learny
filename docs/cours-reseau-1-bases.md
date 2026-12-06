# Cours réseau 1 — Les bases du réseau (brouillon à relire)

Id prévu : `net-basics` · Dossier : Réseaux · Durée de voix visée : ≈ 3 minutes · 8 scènes.
Objectif : à la fin, l'élève sait expliquer ce qu'est un réseau, qui parle à qui (client/serveur), comment on
retrouve une machine (adresse), pourquoi les messages sont coupés en paquets, ce qu'est un protocole, les quatre
couches, et le rôle d'un switch et d'un routeur.

Règles de voix appliquées : sigles épelés (IP, DNS, TCP, HTTP), aucun nombre dans le texte lu (les adresses
exactes sont montrées à l'écran, pas dites), phrases courtes, une phrase par étape visuelle.

---

## Scène 1 — `why` : pourquoi un réseau
**Texte**
1. Un ordinateur seul est limité : ses fichiers, son imprimante, sa connexion restent chez lui.
2. Un réseau relie des machines pour qu'elles s'échangent des messages. Fichiers, pages web, vidéos : tout ça, ce sont des messages.
3. Chez vous, un réseau, c'est déjà votre téléphone, votre ordinateur et la box. Internet, c'est des millions de réseaux reliés entre eux.

**Visuel** : un ordinateur isolé ; apparition de l'imprimante, d'un téléphone, de la box ; les liens se tracent ;
dézoom : la maison devient un point parmi d'autres réseaux (Internet).

## Scène 2 — `roles` : client et serveur
**Texte**
1. Dans un échange, il y a presque toujours deux rôles. Le client demande.
2. Le serveur répond. Un serveur, c'est juste une machine qui attend des demandes.
3. Votre navigateur est un client. Le site que vous visitez tourne sur un serveur. Une même machine peut être client et serveur à la fois.

**Visuel** : un client envoie « Donne-moi la page » (flèche), le serveur renvoie la page. Puis la même machine
porte deux étiquettes (client / serveur).

## Scène 3 — `address` : retrouver une machine
**Texte**
1. Pour envoyer un message, il faut une adresse. Chaque machine a une adresse IP, comme une adresse postale.
2. Elle se compose de deux parties : le réseau où se trouve la machine, et la machine elle-même dans ce réseau.
3. Mais personne ne retient ces chiffres. On tape un nom, et le DNS, l'annuaire d'Internet, le traduit en adresse IP.
4. Chaque carte réseau possède aussi une adresse physique, l'adresse MAC, gravée par le fabricant. Elle sert à parler à son voisin direct.

**Visuel** : adresses affichées sur chaque machine (192.168.1.10, .11, .12) ; la partie réseau colorée d'une couleur
et la partie machine d'une autre ; une requête « exemple.fr ? » interroge le DNS qui répond par une IP ; la MAC
apparaît sous l'IP.

## Scène 4 — `packets` : couper en paquets
**Texte**
1. Un message n'est pas envoyé d'un bloc. Il est coupé en petits morceaux, les paquets.
2. Chaque paquet porte une étiquette : qui envoie, qui reçoit, et son numéro dans le message.
3. Les paquets peuvent prendre des chemins différents, et arriver dans le désordre.
4. Le destinataire les remet dans l'ordre grâce aux numéros. Si un paquet se perd, on le redemande.

**Visuel** : une image se découpe en 6 paquets numérotés ; ils partent par deux routes ; l'un arrive avant un
autre ; le récepteur les range ; un paquet disparaît, il est redemandé, puis l'image se reconstitue.

## Scène 5 — `protocol` : parler la même langue
**Texte**
1. Pour se comprendre, deux machines doivent suivre les mêmes règles. Ces règles s'appellent un protocole.
2. Par exemple, le HTTP décrit comment demander une page web. Le TCP décrit comment s'assurer que tout arrive.
3. Le protocole fixe le format des messages, l'ordre des échanges, et ce qu'on fait en cas de problème.

**Visuel** : deux interlocuteurs ; sans protocole : bulles illisibles ; avec : dialogue structuré
(« Bonjour » → « Bonjour » → demande → réponse → « Au revoir »). Étiquettes HTTP et TCP.

## Scène 6 — `layers` : les couches
**Texte**
1. Pour que ça reste simple, on empile le travail en couches. Chacune ne s'occupe que de sa tâche.
2. En haut, l'application : votre navigateur, votre messagerie. Dessous, le transport : TCP découpe et fiabilise.
3. Puis le réseau : IP ajoute les adresses et choisit la direction. Enfin la liaison : on envoie sur le câble ou le Wi-Fi.
4. À l'envoi, chaque couche ajoute son enveloppe. À l'arrivée, chaque couche retire la sienne, dans l'ordre inverse.

**Visuel** : pile de 4 couches ; le message descend et s'entoure d'une enveloppe par couche (encapsulation) ;
traverse le câble ; remonte en se déshabillant. Couleurs fidèles à chaque couche, réutilisées dans les cours suivants.

## Scène 7 — `devices` : les équipements
**Texte**
1. Un switch relie les machines d'un même réseau. Il apprend leurs adresses MAC et envoie chaque message au bon port seulement.
2. Un routeur relie des réseaux différents. Il lit l'adresse IP et choisit le prochain saut.
3. Votre box fait les deux : un switch pour la maison, et un routeur vers Internet.

**Visuel** : 3 machines sur un switch (le trait ne s'allume que vers la bonne) ; puis deux réseaux reliés par un
routeur ; la box dessinée comme la fusion des deux.

## Scène 8 — `verdict` : le voyage complet
**Texte**
1. Récapitulons. Vous tapez un nom : le DNS donne l'adresse IP du serveur.
2. Votre demande est coupée en paquets, ajoutée d'enveloppes, puis passe par votre switch et votre box.
3. Elle traverse des routeurs jusqu'au serveur, qui renvoie la réponse par le même principe.
4. Tout le réseau tient en quelques idées : une adresse, des paquets, des protocoles et des couches.

**Visuel** : animation de bout en bout, rejouant les scènes précédentes en accéléré avec les mêmes couleurs.

---

## Mode Exploration (proposition)
- Choisir un message (page web, e-mail, fichier) et sa taille → voir le nombre de paquets.
- Curseur « chance de perte » (0 à 30 %) → voir les retransmissions.
- Basculer entre vue « enveloppes » et vue « trajet ».

## Quiz (3 questions, façon « prédire avant de voir »)
1. Qui initie l'échange : le client ou le serveur ?
2. Un paquet arrive avant le précédent : que se passe-t-il ?
3. Switch ou routeur : lequel utilise l'adresse IP ?

## Lexique prévu
Réseau, client, serveur, adresse IP, adresse MAC, DNS, paquet, protocole, HTTP, TCP, couche, encapsulation,
switch, routeur, passerelle (box).
