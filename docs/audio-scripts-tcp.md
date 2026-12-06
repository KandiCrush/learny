# Texte du cours à coller dans ElevenLabs — Eleven v3 (généré — ne pas modifier)

Source : `src/lessons/tcp/narration.ts`. Procédure : voir le README, section « Voix ».

- **Un seul texte, un seul MP3** : `public/audio/tcp/cours-tcp-udp.mp3`
- Après génération : `python3 scripts/calibrate-sync.py --lesson=tcp`

## Texte à coller

Longueur : **3423 caractères** (limite : 5000) · scènes : why, ports, handshake, reliable, window, udp, choice, verdict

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

## Scènes (début de chaque scène dans le texte)

| # | Scène | Première phrase |
|---|---|---|
| 1 | why | Le réseau IP livre les paquets au mieux, mais sans aucune garantie. |
| 2 | ports | Une adresse IP désigne une machine. Mais sur cette machine, plusieurs applications parlent en même temps. |
| 3 | handshake | Avant d'échanger des données, le TCP ouvre une connexion, en trois messages. |
| 4 | reliable | Pour être fiable, le TCP numérote tout ce qu'il envoie. |
| 5 | window | Attendre un accusé après chaque segment serait très lent. |
| 6 | udp | L'UDP est beaucoup plus simple. |
| 7 | choice | Alors, lequel choisir ? |
| 8 | verdict | Récapitulons. L'IP livre au mieux ; le transport décide de la garantie. |
