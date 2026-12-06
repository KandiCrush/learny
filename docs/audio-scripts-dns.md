# Texte du cours à coller dans ElevenLabs — Eleven v3 (généré — ne pas modifier)

Source : `src/lessons/dns/narration.ts`. Procédure : voir le README, section « Voix ».

- **Un seul texte, un seul MP3** : `public/audio/dns/cours-dns.mp3`
- Après génération : `python3 scripts/calibrate-sync.py --lesson=dns`

## Texte à coller

Longueur : **3485 caractères** (limite : 5000) · scènes : why, names, cache, resolve, records, ttl, tools, verdict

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

## Scènes (début de chaque scène dans le texte)

| # | Scène | Première phrase |
|---|---|---|
| 1 | why | Les machines se retrouvent grâce à des adresses IP. Mais nous, nous retenons des noms. |
| 2 | names | Un nom de domaine se lit de droite à gauche. |
| 3 | cache | Avant de poser la question, votre ordinateur regarde s'il connaît déjà la réponse. |
| 4 | resolve | Sinon, il demande à un résolveur : celui de votre box, ou de votre fournisseur. |
| 5 | records | Un nom peut cacher plusieurs sortes d'informations, appelées enregistrements. |
| 6 | ttl | Chaque réponse vient avec une durée de vie. |
| 7 | tools | Pour interroger le DNS soi-même, il existe des commandes. |
| 8 | verdict | Récapitulons. Le DNS traduit un nom en adresse IP. |
