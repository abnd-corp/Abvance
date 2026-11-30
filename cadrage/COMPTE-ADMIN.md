# Compte administrateur initial

> **Mise à jour du 2026-11-30 — cette décision est révisée.** L'amorçage se fera par un **écran d'initialisation** dans l'interface, et non plus par un seed alimenté par des variables d'environnement. L'app est hébergée en intranet : le risque d'une prise de contrôle par un tiers pendant la fenêtre d'initialisation est accepté. La vérification en deux étapes passe du TOTP à un **code par e-mail**. Voir [PERIMETRES.md](PERIMETRES.md) §4.1 et les exigences EXG-020 à EXG-022 et EXG-029. Le reste de ce document est conservé pour mémoire ; les règles 1 à 3 et 5 restent à reprendre dans le nouveau flux.

> Décision actée le 2026-09-01. Complète les [spécifications](SPECIFICATIONS.md) §3.2, §8.1 et §8.5.
> **Statut : décidé, pas encore implémenté** — l'implémentation appartient au service `back`.

## Le problème

abvance n'a pas d'inscription publique : les comptes équipe sont créés par
l'organisation, les contacts clients sont invités (§3.1). D'où une question
d'amorçage : au tout premier démarrage, la base est vide, donc **personne** ne
peut se connecter, donc personne ne peut créer le premier compte.

Il faut un compte administrateur créé au déploiement, qui servira ensuite à
créer tous les autres.

## Ce qui est retenu

Un **seed d'amorçage** exécuté au démarrage du back, alimenté par des
variables d'environnement.

```bash
ABVANCE_ADMIN_EMAIL=admin@exemple.fr
ABVANCE_ADMIN_MOTDEPASSE=<généré à l'installation>
ABVANCE_ORG_NOM="Mon organisation"
ABVANCE_ORG_SLUG=mon-organisation
```

Au démarrage, le back :

1. Compte les utilisateurs de type `equipe`. **S'il y en a au moins un, il ne
   fait rien** — l'opération est idempotente, redémarrer ne réinitialise
   jamais un mot de passe existant.
2. Sinon, il crée l'organisation, puis l'utilisateur avec le rôle `owner`
   (§3.2 : le seul rôle non révocable par un admin), et son adhésion.
3. Il positionne `doit_changer_mot_de_passe = true` sur ce compte.
4. Il écrit l'événement dans le journal d'audit (§8.5).

## Les cinq règles à ne pas relâcher

**1. Jamais de mot de passe par défaut en dur.** Pas de `admin/admin`, pas de
valeur de repli. Si `ABVANCE_ADMIN_MOTDEPASSE` est absent au premier
démarrage, le back génère un mot de passe aléatoire et **l'affiche une seule
fois dans les logs de démarrage**, à la façon d'un jeton. Un mot de passe par
défaut connu est une porte ouverte sur toutes les instances déployées.

**2. Changement obligatoire à la première connexion.** Le mot de passe
d'amorçage transite par un fichier `.env` et par les logs : il doit être
considéré comme compromis dès l'instant où il est utilisé. Tant que
`doit_changer_mot_de_passe` est vrai, l'API refuse toute action autre que le
changement de mot de passe.

**3. MFA imposé dans la foulée.** Le §8.1 rend le TOTP obligatoire pour tout
compte équipe. Le compte le plus puissant de l'instance ne peut pas y faire
exception : après le changement de mot de passe, l'enrôlement TOTP est exigé
avant tout autre usage.

**4. Le seed est réservé au premier démarrage.** Il ne recrée pas le compte
s'il a été supprimé — un `owner` supprimé volontairement ne doit pas
réapparaître au redémarrage suivant. La récupération d'une instance sans
`owner` passe par une commande d'administration explicite, jamais par un effet
de bord du démarrage.

**5. Politique de mot de passe appliquée dès l'amorçage.** Minimum 12
caractères et vérification contre les corpus compromis (§8.1) : le compte
d'amorçage n'échappe pas à la règle qu'il fera respecter aux autres.

## Ce que ça implique côté front

Deux écrans restent à construire, dans cet ordre :

1. **Changement de mot de passe imposé** — affiché après connexion quand le
   serveur signale `doit_changer_mot_de_passe`. Sans échappatoire : ni menu,
   ni navigation, tant que ce n'est pas fait.
2. **Enrôlement TOTP** — QR code, vérification d'un premier code, et
   affichage des codes de récupération à usage unique (§8.1).

## Pourquoi pas les autres approches

**Un assistant d'installation web au premier lancement** (façon WordPress) :
la fenêtre entre le déploiement et la configuration est un moment où
n'importe qui atteignant l'URL devient administrateur. Le risque est faible
mais réel, et le gain de confort ne le justifie pas.

**Une commande CLI dédiée** (`make admin`) : elle serait plus propre, mais
elle impose une étape manuelle à chaque déploiement et empêche un démarrage
automatisé. Elle reste pertinente comme **outil de récupération** — c'est
d'ailleurs ce que prévoit la règle 4 — mais pas comme mécanisme principal.
