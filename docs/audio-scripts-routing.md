# Texte du cours à coller dans ElevenLabs — Eleven v3 (généré — ne pas modifier)

Source : `src/lessons/routing/narration.ts`. Procédure : voir le README, section « Voix ».

- **Un seul texte, un seul MP3** : `public/audio/routing/cours-routage.mp3`
- Après génération : `python3 scripts/calibrate-sync.py --lesson=routing`

## Texte à coller

Longueur : **3706 caractères** (limite : 5000) · scènes : router, table, hops, nat, ports, forward, tools, verdict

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

## Scènes (début de chaque scène dans le texte)

| # | Scène | Première phrase |
|---|---|---|
| 1 | router | Pour relier deux réseaux différents, il faut un routeur. |
| 2 | table | Comment le routeur sait-il quel chemin prendre ? Grâce à sa table de routage. |
| 3 | hops | Un paquet traverse souvent plusieurs routeurs, que l'on appelle des sauts. |
| 4 | nat | Il y a un problème : les adresses privées de votre maison ne sont pas utilisables sur Internet. |
| 5 | ports | Mais si deux machines parlent en même temps, comment la box ne les confond-elle pas ? |
| 6 | forward | Le NAT protège aussi : de l'extérieur, personne ne peut joindre directement une machine de votre maison. |
| 7 | tools | Pour voir le chemin d'un paquet, on utilise traceroute, ou tracert sur Windows. |
| 8 | verdict | Récapitulons. Un routeur relie des réseaux : il a une adresse dans chacun. |
