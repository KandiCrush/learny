# Texte du cours à coller dans ElevenLabs — Eleven v3 (généré — ne pas modifier)

Source : `src/lessons/net-ip/narration.ts`. Procédure : voir le README, section « Voix ».

- **Un seul texte, un seul MP3** : `public/audio/net-ip/cours-ip.mp3`
- Après génération : `python3 scripts/calibrate-sync.py --lesson=net-ip`

## Texte à coller

Longueur : **3441 caractères** (limite : 5000) · scènes : bits, mask, cidr, range, split, private, gateway, verdict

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

## Scènes (début de chaque scène dans le texte)

| # | Scène | Première phrase |
|---|---|---|
| 1 | bits | Une adresse IP, pour l'ordinateur, c'est une suite de trente-deux bits. |
| 2 | mask | Le masque de sous-réseau est lui aussi fait de trente-deux bits : d'abord des un, puis des zéros. |
| 3 | cidr | Écrire tout le masque est long. On compte simplement les un. |
| 4 | range | Dans un réseau, deux adresses sont réservées. |
| 5 | split | Un grand réseau peut être découpé en sous-réseaux. |
| 6 | private | Toutes les adresses ne sont pas visibles sur Internet. |
| 7 | gateway | Comment une machine décide-t-elle où envoyer un message ? |
| 8 | verdict | Récapitulons. Une adresse IP, ce sont trente-deux bits. |
