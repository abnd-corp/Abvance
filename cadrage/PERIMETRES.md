# Périmètres des utilisateurs

Qui peut faire quoi, et comment un compte naît. Complète [SPECIFICATIONS.md](SPECIFICATIONS.md) §3 et §7. Réponses de Rudy du 2026-11-30.

Légende : ✅ autorisé · ❌ interdit · ❓ à confirmer (voir [questions ouvertes](#7-questions-ouvertes)).

## 1. Les populations

| | Équipe Abnd | Contacts client |
|---|---|---|
| **Qui** | Les salariés d'Abnd, éditeur et utilisateur de l'app | Les personnes d'une entreprise cliente sous abonnement de maintenance |
| **Naissance du compte** | Créé par un `owner` ou un `admin`, qui envoie un lien d'activation | Invité par e-mail par un `owner` ou un `admin`, qui s'inscrit via un lien temporaire |
| **Rattachement** | À l'organisation, puis aux projets où il est **affecté** | À **un seul** client, puis à plusieurs projets de ce client |
| **Voit** | Uniquement les projets où il est affecté | Les tickets ouverts par les contacts de **son entreprise** |
| **Connexion** | Mot de passe + code reçu par e-mail | Mot de passe + code reçu par e-mail |
| **Jeton d'accès (CLI, agent)** | ✅ | ❌ |

Pas d'inscription publique. L'app est hébergée en intranet : le risque qu'une personne extérieure atteigne l'écran d'initialisation est jugé nul et accepté.

## 2. Les rôles

Les rôles de la spec sont conservés.

| Rôle | Portée | En pratique |
|---|---|---|
| `owner` | Organisation | **Plein droit.** Les deux fondateurs. Agit sous son identité nommée. |
| `admin` | Organisation | **Gestionnaire pur** : comptes, clients, projets, journal d'audit. **Aucun accès aux tickets** et jamais visible du client. |
| `lead` | Projet | Responsable d'un projet. Seul rôle d'équipe, avec l'`owner`, à répondre au client. |
| `dev` | Projet | Réalise les tickets. |
| `observateur` | Projet | Lecture seule sur le périmètre interne. |
| `client` | Projet, via un client | Contact d'une entreprise cliente (voir §5 pour ses deux niveaux). |

> **Règle d'identité.** Tout ce que voit le client est écrit par une personne identifiable : un nom, pas « admin ». C'est pourquoi l'`admin` ne répond jamais au client.

## 3. Visibilité d'un ticket

**La visibilité est fixée par l'auteur à la création et ne change plus.**

| Ticket créé par | Nature | Visible par |
|---|---|---|
| Un contact client | Maintenance (issue) | Tous les contacts de son entreprise **et** toute l'équipe du projet, sans distinction |
| Un membre de l'équipe | Développement | L'équipe du projet seulement |

Il n'y a donc plus de drapeau « visible client » à basculer : l'auteur décide. Cela remplace la règle de cloisonnement de [SPECIFICATIONS.md](SPECIFICATIONS.md) §5.2 et §4.2.

## 4. Matrice des droits

| Action | owner | admin | lead | dev | observ. | client |
|---|:--:|:--:|:--:|:--:|:--:|:--:|
| Gérer l'organisation | ✅ | ➖ | ❌ | ❌ | ❌ | ❌ |
| Créer / archiver un projet, y rattacher un client | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Créer, désactiver, archiver un compte équipe | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Inviter, révoquer, renvoyer une invitation client | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Désactiver une entreprise cliente (et ses contacts) | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Affecter un membre ou un contact à un projet | ✅ | ✅ | ❓ | ❌ | ❌ | ❌ |
| Consulter le journal d'audit | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Archiver / supprimer un ticket ou un commentaire | ✅ | ❓ | ❌ | ❌ | ❌ | ❌ |
| Configurer tableaux et colonnes | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ |
| Voir les tickets des projets où affecté | ✅ | ❌ | ✅ | ✅ | ✅ | — |
| Créer un ticket de développement | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ |
| Déplacer un ticket dans le workflow | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ |
| Commenter en interne | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ |
| Répondre au client | ✅ | ❌ | ✅ | ❌ ❓ | ❌ | — |
| Créer une issue | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Voir les issues de son entreprise | — | — | — | — | — | ✅ |
| Commenter une issue de son entreprise | — | — | — | — | — | ✅ |
| Modifier une issue envoyée | — | — | — | — | — | ❌ |
| Clore ou annuler une issue | — | — | — | — | — | ✅ tant qu'elle est `Nouveau` |
| Remettre en cours une issue `Terminé` | — | — | — | — | — | ✅ |
| Rouvrir une issue `Fermé` | — | — | — | — | — | ❌ |
| Émettre un jeton d'accès | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |

Les droits du `client` varient selon son niveau (§5). Principes inchangés ([SPECIFICATIONS.md](SPECIFICATIONS.md) §7) : contrôle côté serveur à chaque requête, refus par défaut, un jeton n'accorde jamais plus que son propriétaire.

## 5. Droits au sein d'un client

Les contacts d'une entreprise n'ont pas tous les mêmes droits.

| Niveau | Droits sur les issues | Comptes |
|---|---|---|
| `contact` | Crée des issues. Commente. Clôt, annule, remet en cours **ses propres** issues. | Aucun |
| `responsable` | Comme un contact, et il gère aussi **les issues des autres contacts** de son entreprise. | **N'invite personne.** Seuls `owner` et `admin` invitent. |

Qui est `responsable` est décidé par un `owner` ou `admin`.

### Clore, annuler, remettre en cours

| Statut de l'issue | Ce que le client peut faire |
|---|---|
| `Nouveau` (pas encore pris en compte) | Clore ou annuler. |
| `Qualifié`, `En cours`, `En revue` | Rien : l'équipe a pris la main. Il peut commenter pour préciser. |
| `Terminé` | Valider (→ `Fermé`) ou remettre `En cours` avec un commentaire si c'est insuffisant. |
| `Fermé`, `Annulé`, `Refusé` | Rien. Pas de réouverture. |

« Pris en compte » = sorti de `Nouveau`. ❓

## 6. Cycle de vie d'un compte

### 6.1 Premier démarrage

1. L'app démarre. Le back compte les comptes équipe.
2. Aucun compte : le front affiche **l'écran d'initialisation** à la place de la connexion. Il crée l'organisation et le premier compte `owner`.
3. Dès qu'un compte existe, cet écran n'est plus jamais atteignable, même si deux demandes arrivent en même temps.
4. L'app affiche alors la connexion habituelle : l'utilisateur saisit ses identifiants.
5. Avec ce compte, il configure l'app : autres comptes, clients, projets.

Processus : [premier-demarrage.bpmn](bpmn/premier-demarrage.bpmn). Remplace le seed par variables d'environnement de [COMPTE-ADMIN.md](COMPTE-ADMIN.md).

### 6.2 Salarié d'Abnd

Un `owner` ou `admin` crée le compte, choisit le rôle et les projets. Le salarié reçoit un **lien d'activation** et choisit lui-même son mot de passe : personne d'autre ne le connaît. Même mécanisme que l'invitation client (24 h, à usage unique, révocable, renvoyable).

### 6.3 Contact client

1. Un `owner` ou `admin` saisit l'**entreprise** (créée si elle n'existe pas) et la liste des **e-mails** à inviter.
2. Chaque adresse reçoit un lien **à usage unique, valable 24 h**.
3. Le contact ouvre le lien, choisit son mot de passe. Son compte est rattaché à l'entreprise de l'invitation.
4. Un `owner` ou `admin` peut **révoquer** ou **renvoyer** une invitation. Un renvoi invalide le lien précédent.
5. Un `owner` ou `admin` affecte ensuite le contact aux projets de son entreprise.

Processus : [invitation-client.bpmn](bpmn/invitation-client.bpmn).

### 6.4 Connexion et code par e-mail

Après le mot de passe, un code est envoyé par e-mail. Il n'est **pas** demandé à chaque connexion, mais assez souvent pour contrôler l'identité. Proposition : un appareil reconnu est dispensé de code pendant 7 jours. Le code est redemandé sur un nouvel appareil, après un changement de mot de passe ou d'e-mail. ❓

### 6.5 Fin de vie

- Un compte n'est jamais supprimé : il est **archivé**, son historique reste. Par un `owner` ou `admin`.
- Désactiver une entreprise désactive tous ses contacts.
- Un compte archivé ou désactivé perd ses sessions et ses jetons immédiatement.

## 7. Questions ouvertes

1. **Archiver un ticket ou un commentaire.** Tu as dit `owner` et `admin`, mais l'`admin` n'a aucun accès aux tickets. Peut-il archiver sans les lire, ou seulement l'`owner` ?
2. **Dev et client.** Un `dev` ne répond pas au client : il passe par le `lead`. Confirmé ? Un projet peut-il exister sans `lead` ? Et le `lead` affecte-t-il lui-même des membres à son projet ?
3. **Commentaires internes.** Entre membres de l'équipe sur une issue, ils restent invisibles du client ? Tu as dit « il voit tout » pour l'équipe : je lis ça comme « l'équipe voit tout ».
4. **Demande reçue hors de l'app** (téléphone, e-mail). L'équipe ne peut pas créer d'issue à la place du client. Elle crée un ticket de développement interne, que le client ne voit pas. Convient-il ?
5. **Statut « pris en compte ».** C'est la sortie de `Nouveau`. Confirmé ?
6. **Code par e-mail.** Quel serveur d'envoi sert l'intranet ? Il faut qu'il existe avant le **tout premier compte**, sinon l'`owner` ne peut pas se connecter. La durée de 7 jours pour un appareil reconnu te convient-elle ?
7. **Cycle fixe ou colonnes libres.** Question de la spec §5.3, toujours ouverte. Le BPMN suppose un cycle fixe.
8. **abui.** Comment le front l'utilise-t-il : paquet npm privé, dépôt git, sous-module ? Quel est le nom du dépôt ?
