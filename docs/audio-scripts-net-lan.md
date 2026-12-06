# Texte du cours à coller dans ElevenLabs — Eleven v3 (généré — ne pas modifier)

Source : `src/lessons/net-lan/narration.ts`. Procédure : voir le README, section « Voix ».

- **Un seul texte, un seul MP3** : `public/audio/net-lan/cours-reseau-local.mp3`
- Après génération : `python3 scripts/calibrate-sync.py --lesson=net-lan`

## Texte à coller

Longueur : **2856 caractères** (limite : 5000) · scènes : goal, cable, ip, ping, three, dhcp, trouble, verdict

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

## Scènes (début de chaque scène dans le texte)

| # | Scène | Première phrase |
|---|---|---|
| 1 | goal | Relier deux ordinateurs est plus simple qu'on ne le croit. Il faut trois choses. |
| 2 | cable | Commençons avec deux ordinateurs et un câble Ethernet. |
| 3 | ip | On donne donc une adresse IP à chacun, dans le même réseau. |
| 4 | ping | Pour vérifier, on utilise la commande ping. |
| 5 | three | Avec trois ordinateurs, un seul câble ne suffit plus : chaque carte réseau n'a qu'un port. |
| 6 | dhcp | Régler les adresses à la main devient vite pénible. |
| 7 | trouble | Et si le ping échoue ? Il y a quatre suspects. |
| 8 | verdict | Récapitulons : une carte réseau, un lien, une adresse IP dans le même réseau. |
