# Dossier Réseaux — les 6 textes à coller dans ElevenLabs (Eleven v3)

Récapitulatif généré à partir de `docs/audio-scripts-<cours>.md` (sources : `src/lessons/<cours>/narration.ts`). **Ne pas modifier ici** : relancer `npm run audio:scripts -- <cours>` après toute modification du texte.

Pour chaque cours : un seul texte, un seul MP3 (< 5 000 caractères), à enregistrer sous le nom indiqué, puis `python3 scripts/calibrate-sync.py --lesson=<cours>`.

| # | Cours | Caractères | MP3 à enregistrer |
|---|---|---|---|
| 1 | Les bases du réseau | 3372 | `public/audio/net-basics/cours-reseau-bases.mp3` |
| 2 | Relier 2 ou 3 ordinateurs | 2856 | `public/audio/net-lan/cours-reseau-local.mp3` |
| 3 | Adresses IP et sous-réseaux | 3441 | `public/audio/net-ip/cours-ip.mp3` |
| 4 | Résolution DNS | 3485 | `public/audio/dns/cours-dns.mp3` |
| 5 | Routage, passerelle et NAT | 3706 | `public/audio/routing/cours-routage.mp3` |
| 6 | TCP et UDP | 3423 | `public/audio/tcp/cours-tcp-udp.mp3` |

## 1 · Les bases du réseau

MP3 : `public/audio/net-basics/cours-reseau-bases.mp3` · 3372 caractères · calibration : `python3 scripts/calibrate-sync.py --lesson=net-basics`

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

## 2 · Relier 2 ou 3 ordinateurs

MP3 : `public/audio/net-lan/cours-reseau-local.mp3` · 2856 caractères · calibration : `python3 scripts/calibrate-sync.py --lesson=net-lan`

```
[curious] Relier deux ordinateurs est plus simple qu'on ne le croit. Il faut trois choses. [short pause]
Une carte réseau dans chaque machine : un port Ethernet, ou le Wi-Fi. [long pause]
Un lien entre les deux : un câble, ou les ondes. [long pause]
Et chaque machine a besoin d'une adresse IP, pour que l'on sache qui est qui. [short pause]
Commençons avec deux ordinateurs et un câble Ethernet. [long pause]
Quand on branche le câble, les cartes réseau détectent un signal : le lien est établi. [long pause]
Mais ils ne peuvent pas encore se parler : ils n'ont pas d'adresse sur ce réseau. [short pause]
On donne donc une adresse IP à chacun, dans le même réseau. [short pause]
Le premier reçoit l'adresse terminée par dix, le second celle terminée par onze. Le début est identique : c'est la marque du même réseau. [long pause]
Le masque de sous-réseau dit où s'arrête la partie réseau. Ici, les trois premiers blocs. [long pause]
Deux machines qui ont le même début d'adresse, selon le masque, sont voisines. Sinon, elles ne se voient pas directement. [long pause]
Pour vérifier, on utilise la commande ping. [short pause]
Elle envoie un petit message à l'autre machine, et attend sa réponse. [long pause]
Si la réponse arrive, le temps aller-retour s'affiche : tout fonctionne. [long pause]
La commande est la même sur macOS, Windows et Linux. [short pause]
Avec trois ordinateurs, un seul câble ne suffit plus : chaque carte réseau n'a qu'un port. [long pause]
On ajoute un switch : chaque machine est branchée sur lui. [long pause]
Le switch relaie les messages vers la bonne machine, grâce aux adresses MAC. [long pause]
Chaque ordinateur reçoit sa propre adresse, dans le même réseau : dix, onze et douze. [short pause]
Régler les adresses à la main devient vite pénible. [short pause]
Dans la plupart des réseaux, la box distribue les adresses automatiquement. C'est le protocole DHCP. [short pause]
Un ordinateur qui arrive demande une adresse. La box lui en prête une, pour un temps limité. [long pause]
Chez vous, c'est ce qui se passe quand vous branchez un câble ou rejoignez le Wi-Fi. [short pause]
[thoughtful] Et si le ping échoue ? Il y a quatre suspects. [short pause]
Le câble : le lien est-il établi ? Le voyant doit être allumé. [long pause]
Les adresses : sont-elles dans le même réseau, et différentes l'une de l'autre ? [long pause]
Le pare-feu : il peut bloquer le ping, même si tout est bien branché. [long pause]
Et la machine elle-même : est-elle allumée, et sa carte réseau activée ? [short pause]
Récapitulons : une carte réseau, un lien, une adresse IP dans le même réseau. [short pause]
Avec deux machines, un câble suffit. Avec trois, on ajoute un switch. [short pause]
La box peut distribuer les adresses avec le DHCP. [long pause]
[calm] Et le ping permet de tout vérifier. Vous savez maintenant monter un petit réseau.
```

## 3 · Adresses IP et sous-réseaux

MP3 : `public/audio/net-ip/cours-ip.mp3` · 3441 caractères · calibration : `python3 scripts/calibrate-sync.py --lesson=net-ip`

```
[curious] Une adresse IP, pour l'ordinateur, c'est une suite de trente-deux bits. [short pause]
On la découpe en quatre groupes de huit bits : les octets. [long pause]
Chaque octet va de zéro à deux cent cinquante-cinq, et on les écrit séparés par des points. [long pause]
Un octet se lit avec huit interrupteurs. Chacun vaut une puissance de deux : cent vingt-huit, soixante-quatre, et ainsi de suite jusqu'à un. [long pause]
Pour dix, on allume le huit et le deux. Et dix, c'est bien huit plus deux. [short pause]
Le masque de sous-réseau est lui aussi fait de trente-deux bits : d'abord des un, puis des zéros. [short pause]
Les un désignent la partie réseau. Les zéros désignent la partie machine. [long pause]
Pour trouver le réseau d'une adresse, on compare bit à bit l'adresse et le masque : un et un donne un, tout le reste donne zéro. [long pause]
Le résultat est l'adresse du réseau : la partie machine est effacée. [short pause]
Écrire tout le masque est long. On compte simplement les un. [short pause]
Vingt-quatre un, cela s'écrit slash vingt-quatre. C'est la notation que l'on rencontre partout. [long pause]
Plus ce nombre est grand, plus le réseau est petit : il reste moins de bits pour les machines. [long pause]
Slash seize laisse seize bits aux machines, slash vingt-quatre en laisse huit, slash vingt-six en laisse six. [short pause]
Dans un réseau, deux adresses sont réservées. [short pause]
La première, où tous les bits machine sont à zéro, est l'adresse du réseau lui-même. [short pause]
La dernière, où ils sont tous à un, est l'adresse de diffusion : un message envoyé là est reçu par tout le monde. [long pause]
Il reste donc le nombre d'adresses, moins deux, pour les machines. Avec huit bits, cela fait deux cent cinquante-quatre machines. [long pause]
Un grand réseau peut être découpé en sous-réseaux. [short pause]
On emprunte un bit à la partie machine pour l'ajouter à la partie réseau : un slash vingt-quatre devient deux slash vingt-cinq. [long pause]
Chaque moitié a ses propres adresses : la première, de zéro à cent vingt-sept, la seconde, de cent vingt-huit à deux cent cinquante-cinq. [long pause]
Pourquoi faire ça ? Pour organiser, isoler un service des autres, et limiter les messages de diffusion. [short pause]
Toutes les adresses ne sont pas visibles sur Internet. [short pause]
Trois plages sont réservées aux réseaux privés, comme celui de votre maison. [long pause]
Elles ne sont pas uniques dans le monde : chez vous et chez votre voisin, la même adresse privée peut exister. [long pause]
Seule votre box possède une adresse publique, unique, donnée par votre fournisseur. Elle parle à Internet à la place de toutes vos machines. [short pause]
[thoughtful] Comment une machine décide-t-elle où envoyer un message ? [short pause]
Elle compare l'adresse visée avec son propre réseau, grâce au masque. [long pause]
Si la destination est dans le même réseau, elle l'envoie directement. [long pause]
Sinon, elle l'envoie à la passerelle : le routeur qui sait sortir du réseau. Chez vous, c'est votre box. [short pause]
Récapitulons. Une adresse IP, ce sont trente-deux bits. [short pause]
Le masque sépare le réseau de la machine. [short pause]
Le slash donne la taille du réseau, et on peut le découper en sous-réseaux. [long pause]
Les adresses privées restent chez vous : seule la box parle à Internet. [short pause]
[calm] Et pour sortir de son réseau, un message passe par la passerelle.
```

## 4 · Résolution DNS

MP3 : `public/audio/dns/cours-dns.mp3` · 3485 caractères · calibration : `python3 scripts/calibrate-sync.py --lesson=dns`

```
[curious] Les machines se retrouvent grâce à des adresses IP. Mais nous, nous retenons des noms. [short pause]
Le DNS est l'annuaire d'Internet : on lui donne un nom, il rend une adresse IP. [long pause]
Sans lui, il faudrait connaître par cœur l'adresse de chaque site. [short pause]
Et si un site change de serveur, son nom reste le même : seule l'entrée de l'annuaire change. [long pause]
Un nom de domaine se lit de droite à gauche. [short pause]
À droite, la racine, que l'on ne voit pas. Puis l'extension : F R, com, org. [long pause]
Ensuite le nom choisi par le propriétaire : exemple. Et enfin, tout à gauche, un sous-domaine : W W W, par exemple. [long pause]
Chaque niveau est géré par un acteur différent : c'est ce qui évite un annuaire unique et centralisé. [short pause]
Avant de poser la question, votre ordinateur regarde s'il connaît déjà la réponse. [short pause]
Il consulte d'abord la mémoire du navigateur, puis celle du système, puis un petit fichier appelé hosts, que l'on peut modifier à la main. [long pause]
Si l'un d'eux connaît le nom, la réponse est immédiate, et le réseau n'est même pas utilisé. [short pause]
Sinon, il demande à un résolveur : celui de votre box, ou de votre fournisseur. [short pause]
Le résolveur ne connaît pas la réponse. Il commence par interroger un serveur racine. [long pause]
La racine ne connaît pas le site, mais sait qui gère F R. Elle renvoie vers les serveurs de F R. [long pause]
Ceux-ci ne connaissent pas non plus l'adresse, mais savent qui gère exemple. [long pause]
Le serveur de exemple, lui, détient la réponse : l'adresse IP de W W W. [long pause]
Le résolveur la renvoie à votre ordinateur, et la garde en mémoire pour la prochaine fois. [short pause]
Un nom peut cacher plusieurs sortes d'informations, appelées enregistrements. [short pause]
L'enregistrement A donne une adresse IP. Le AAAA donne une adresse du nouveau format, plus longue. [long pause]
Le CNAME dit : ce nom est un alias d'un autre nom. [long pause]
Le MX indique quel serveur reçoit les courriers de ce domaine. [long pause]
Et le TXT sert à y déposer du texte : preuves de propriété, règles contre l'usurpation. [short pause]
Chaque réponse vient avec une durée de vie. [short pause]
Pendant ce temps, le résolveur et votre ordinateur la gardent en cache, et ne reposent pas la question. [long pause]
La deuxième visite est donc bien plus rapide que la première. [long pause]
Mais si l'adresse d'un site change, certains continuent d'utiliser l'ancienne jusqu'à la fin de cette durée : c'est ce qu'on appelle la propagation. [short pause]
Pour interroger le DNS soi-même, il existe des commandes. [short pause]
Sur macOS et Linux, dig ou host. Sur Windows, nslookup, que l'on trouve aussi ailleurs. [long pause]
[thoughtful] Quand le DNS tombe en panne, un signe ne trompe pas : le ping vers une adresse IP fonctionne, mais le ping vers un nom échoue. [long pause]
Dans ce cas, le réseau va bien. On peut changer de résolveur dans les réglages, par exemple pour celui de Google ou de Cloudflare. [short pause]
Récapitulons. Le DNS traduit un nom en adresse IP. [short pause]
Le nom se lit de droite à gauche : racine, extension, domaine, sous-domaine. [short pause]
Le résolveur interroge la racine, puis l'extension, puis le serveur du domaine. [long pause]
Les réponses sont gardées en cache pendant leur durée de vie. [short pause]
[calm] Et si les noms ne marchent plus alors que les adresses marchent, c'est le DNS qu'il faut regarder.
```

## 5 · Routage, passerelle et NAT

MP3 : `public/audio/routing/cours-routage.mp3` · 3706 caractères · calibration : `python3 scripts/calibrate-sync.py --lesson=routing`

```
Pour relier deux réseaux différents, il faut un routeur. [short pause]
Un routeur a plusieurs interfaces : une dans chaque réseau, avec une adresse dans chacun. [long pause]
Il reçoit un paquet d'un côté, regarde l'adresse de destination, et le renvoie de l'autre côté si c'est le bon chemin. [long pause]
Chez vous, votre box est un routeur : une interface côté maison, une côté Internet. [short pause]
Comment le routeur sait-il quel chemin prendre ? Grâce à sa table de routage. [short pause]
C'est une liste de lignes : pour tel réseau de destination, envoyer à tel voisin, par telle interface. [long pause]
Quand plusieurs lignes conviennent, le routeur choisit la plus précise : celle dont le masque est le plus long. [long pause]
Et s'il n'y en a aucune, il utilise la route par défaut : la porte de sortie. [short pause]
Un paquet traverse souvent plusieurs routeurs, que l'on appelle des sauts. [short pause]
Chaque routeur décide seul, avec sa propre table : il ne connaît que le prochain pas, pas le trajet complet. [long pause]
À chaque saut, le routeur retire un à la durée de vie du paquet. Arrivée à zéro, le paquet est jeté. [long pause]
Cela évite qu'un paquet tourne en rond pour toujours, si deux routeurs se renvoient la balle. [long pause]
L'adresse IP du paquet reste la même pendant tout le voyage. Seule l'adresse MAC change, à chaque saut. [short pause]
[thoughtful] Il y a un problème : les adresses privées de votre maison ne sont pas utilisables sur Internet. [short pause]
Votre box les remplace par son unique adresse publique : c'est le NAT, la traduction d'adresses. [long pause]
Le paquet part avec l'adresse de la box comme expéditeur. Pour le serveur, il n'y a qu'une seule machine : la box. [long pause]
Au retour, la box sait à qui rendre la réponse, et la redonne à la bonne machine. [short pause]
[curious] Mais si deux machines parlent en même temps, comment la box ne les confond-elle pas ? [short pause]
Elle utilise les ports. Pour chaque connexion, elle note dans une table : la machine, son port, et le port externe qu'elle a choisi. [long pause]
La réponse revient sur ce port externe : la box consulte sa table, et sait pour qui elle est. [long pause]
Si un paquet arrive sans qu'aucune ligne ne corresponde, la box ne sait pas à qui le donner : elle le jette. [short pause]
Le NAT protège aussi : de l'extérieur, personne ne peut joindre directement une machine de votre maison. [short pause]
Mais si vous hébergez un serveur chez vous, il faut dire à la box où envoyer les connexions entrantes. [long pause]
C'est la redirection de ports : tout ce qui arrive sur tel port de la box part vers telle machine, sur tel port. [long pause]
À utiliser avec prudence : vous ouvrez une porte vers l'extérieur. [short pause]
Pour voir le chemin d'un paquet, on utilise traceroute, ou tracert sur Windows. [short pause]
La commande envoie des paquets avec une durée de vie de un, puis deux, puis trois : chaque routeur qui jette le paquet se fait connaître. [long pause]
Pour voir la table de routage de sa machine : ip route sur Linux, netstat moins r n sur macOS, route print sur Windows. [long pause]
Et si la route par défaut manque, ou pointe au mauvais endroit, la machine ne sort plus de son réseau. [short pause]
Récapitulons. Un routeur relie des réseaux : il a une adresse dans chacun. [short pause]
Il choisit la route la plus précise de sa table, ou la route par défaut. [short pause]
Chaque routeur décide seul, saut après saut, et la durée de vie évite les boucles. [short pause]
Le NAT remplace les adresses privées par l'adresse publique de la box, grâce aux ports. [long pause]
[calm] Et pour recevoir de l'extérieur, il faut une redirection de ports.
```

## 6 · TCP et UDP

MP3 : `public/audio/tcp/cours-tcp-udp.mp3` · 3423 caractères · calibration : `python3 scripts/calibrate-sync.py --lesson=tcp`

```
[thoughtful] Le réseau IP livre les paquets au mieux, mais sans aucune garantie. [short pause]
Un paquet peut être perdu, dupliqué, ou arriver dans le désordre. [long pause]
C'est à la couche transport de réparer ces défauts, ou de les laisser tels quels. Il en existe deux principales. [long pause]
Le TCP, qui garantit tout, au prix de plus d'échanges. Et l'UDP, qui ne garantit rien, mais qui est rapide. [short pause]
Une adresse IP désigne une machine. Mais sur cette machine, plusieurs applications parlent en même temps. [short pause]
Le port désigne l'application : c'est un simple numéro. [long pause]
Par exemple, le web sécurisé écoute sur un port bien connu, le DNS sur un autre. [long pause]
Une adresse IP et un port forment une socket. Une connexion est définie par les deux sockets, une à chaque bout. [short pause]
Avant d'échanger des données, le TCP ouvre une connexion, en trois messages. [short pause]
Le client envoie un SYN : je voudrais parler, voici mon numéro de départ. [long pause]
Le serveur répond par un SYN-ACK : d'accord, voici le mien, et j'ai bien reçu le tien. [long pause]
Le client confirme par un ACK. La connexion est ouverte, et les données peuvent circuler. [long pause]
À la fin, chaque côté envoie un FIN, pour fermer proprement. [short pause]
Pour être fiable, le TCP numérote tout ce qu'il envoie. [short pause]
À chaque réception, le destinataire renvoie un accusé, l'ACK, qui indique jusqu'où il a tout reçu. [long pause]
Si un segment se perd, l'accusé ne vient pas. [long pause]
Après un délai, l'émetteur renvoie le segment manquant. [long pause]
Et comme tout est numéroté, le destinataire remet les segments dans l'ordre, même s'ils arrivent mélangés. [short pause]
Attendre un accusé après chaque segment serait très lent. [long pause]
Alors l'émetteur envoie plusieurs segments d'affilée : c'est la fenêtre. [short pause]
Elle glisse à mesure que les accusés arrivent. [long pause]
Le destinataire peut aussi la réduire s'il est débordé : c'est le contrôle de flux. [long pause]
Et au début d'une connexion, la fenêtre démarre petite, puis grandit : le TCP teste ce que le réseau supporte. Si des paquets se perdent, il ralentit. [short pause]
L'UDP est beaucoup plus simple. [short pause]
Pas de connexion, pas de numéros, pas d'accusés : on envoie des messages, appelés datagrammes, et c'est tout. [long pause]
Si l'un se perd, personne ne le renvoie. S'ils arrivent dans le désordre, personne ne les range. [long pause]
Pour certains usages, c'est exactement ce qu'il faut : un appel vidéo préfère perdre une image que d'attendre. [short pause]
[curious] Alors, lequel choisir ? [short pause]
Si chaque octet compte, comme pour le web, le courrier ou le transfert de fichiers : le TCP. [long pause]
Si la rapidité compte plus que la perfection, comme pour la voix, la vidéo en direct ou les jeux : l'UDP. [long pause]
Et le DNS, que l'on a vu, utilise l'UDP : une question, une réponse, pas besoin d'une connexion. [short pause]
Récapitulons. L'IP livre au mieux ; le transport décide de la garantie. [short pause]
Le port désigne l'application, et une connexion, c'est deux sockets. [short pause]
Le TCP ouvre par trois messages, numérote, accuse réception, renvoie ce qui manque, et règle sa vitesse avec la fenêtre. [long pause]
L'UDP envoie sans rien garantir, mais sans attendre. [short pause]
[calm] À vous de choisir, selon le besoin : fiabilité ou rapidité.
```
