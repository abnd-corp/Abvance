# Périmètres des utilisateurs

Qui peut faire quoi, et comment un compte naît. Complète [SPECIFICATIONS.md](SPECIFICATIONS.md) §3 et §7. Réponses de Rudy du 2026-11-30.

Légende : ✅ autorisé · ❌ interdit · ❓ à confirmer (voir [questions ouvertes](#7-questions-ouvertes)).

## 1. Les populations

| | Équipe Abnd | Contacts client |
|---|---|---|
| **Qui** | Les salariés d'Abnd, éditeur et utilisateur de l'app | Les personnes d'une entreprise cliente sous abonnement de maintenance |
| **Naissance du compte** | Créé par un `owner`, qui envoie un lien d'activation | Invité par e-mail par un `owner`, qui s'inscrit via un lien temporaire |
| **Rattachement** | À l'organisation | À **un seul** client, puis à plusieurs projets de ce client |
| **Voit** | Uniquement les projets où il est affecté | Les tickets ouverts par les contacts de **son entreprise** |
| **Connexion** | Mot de passe + code reçu par e-mail | Mot de passe + code reçu par e-mail |
| **Jeton d'accès (CLI, agent)** | ✅ | ❌ |

Pas d'inscription publique. L'app est hébergée en intranet : le risque qu'une personne extérieure atteigne l'écran d'initialisation est jugé nul et accepté.

## 2. Les rôles

Équipe de deux personnes : pas de sous-rôles pour l'instant. **Deux `owner`, plein droit.** Les sous-rôles viendront plus tard.

| Rôle | État | En pratique |
|---|---|---|
| `owner` | **Actif** | Les deux fondateurs. Plein droit : comptes, clients, projets, tickets, journal d'audit. Agit sous son identité nommée. |
| `client` | **Actif** | Contact d'une entreprise cliente, à deux niveaux : `contact` et `responsable` (§5). |
| `admin` | Plus tard | Gestionnaire pur : comptes, clients, projets, audit. Aucun accès aux tickets, jamais visible du client. |
| `lead`, `dev`, `observateur` | Plus tard | Sous-rôles de projet de la spec §3.2. |

> **Règle d'identité.** Tout ce que voit le client est écrit par une personne identifiable : un nom, pas « admin ». À respecter quand les sous-rôles arriveront : un `admin` n'écrira jamais côté client.

## 3. Visibilité d'un ticket

**La visibilité est fixée par l'auteur à la création et ne change plus.**

| Ticket créé par | Nature | Visible par |
|---|---|---|
| Un contact client | Maintenance (issue) | Tous les contacts de son entreprise **et** toute l'équipe, sans distinction |
| Un membre de l'équipe | Développement | L'équipe du projet seulement |

Il n'y a donc plus de drapeau « visible client » à basculer : l'auteur décide. Cela remplace la règle de cloisonnement de [SPECIFICATIONS.md](SPECIFICATIONS.md) §5.2 et §4.2.

## 4. Matrice des droits

| Action | owner | contact | responsable |
|---|:--:|:--:|:--:|
| Gérer l'organisation, les projets, les clients | ✅ | ❌ | ❌ |
| Créer, désactiver, archiver un compte équipe | ✅ | ❌ | ❌ |
| Inviter, révoquer, renvoyer une invitation client | ✅ | ❌ | ❌ |
| Désactiver une entreprise cliente (et ses contacts) | ✅ | ❌ | ❌ |
| Affecter un contact à un projet de son entreprise | ✅ | ❌ | ❌ |
| Définir qui est `responsable` | ✅ | ❌ | ❌ |
| Consulter le journal d'audit | ✅ | ❌ | ❌ |
| Archiver / supprimer un ticket ou un commentaire | ✅ | ❌ | ❌ |
| Configurer tableaux et colonnes | ✅ | ❌ | ❌ |
| Voir tous les tickets, internes compris | ✅ | ❌ | ❌ |
| Créer un ticket de développement (interne) | ✅ | ❌ | ❌ |
| Déplacer un ticket dans le workflow | ✅ | ❌ | ❌ |
| Commenter n'importe quel ticket | ✅ | ❌ | ❌ |
| Créer une issue | ❌ | ✅ | ✅ |
| Voir les issues de son entreprise | — | ✅ | ✅ |
| Commenter une issue de son entreprise | — | ✅ | ✅ |
| Modifier une issue envoyée | — | ❌ | ❌ |
| Clore ou annuler une issue tant qu'elle est `Nouveau` | — | ✅ les siennes | ✅ toutes |
| Remettre `En cours` une issue `Terminé` ou la valider | — | ✅ les siennes | ✅ toutes |
| Rouvrir une issue `Fermé` | — | ❌ | ❌ |
| Émettre un jeton d'accès | ✅ | ❌ | ❌ |

Un contact commente uniquement ce qu'il voit : les issues de son entreprise. Principes inchangés ([SPECIFICATIONS.md](SPECIFICATIONS.md) §7) : contrôle côté serveur à chaque requête, refus par défaut, un jeton n'accorde jamais plus que son propriétaire.

## 5. Droits au sein d'un client

Les contacts d'une entreprise n'ont pas tous les mêmes droits.

| Niveau | Droits sur les issues | Comptes |
|---|---|---|
| `contact` | Crée des issues. Commente. Clôt, annule, remet en cours **ses propres** issues. | Aucun |
| `responsable` | Comme un contact, et il gère aussi **les issues des autres contacts** de son entreprise. | **N'invite personne.** Seuls `owner` invitent. |

Qui est `responsable` est décidé par un `owner`.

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

Un `owner` crée le compte et choisit son rôle. Le salarié reçoit un **lien d'activation** et choisit lui-même son mot de passe : personne d'autre ne le connaît. Même mécanisme que l'invitation client (24 h, à usage unique, révocable, renvoyable).

### 6.3 Contact client

1. Un `owner` saisit l'**entreprise** (créée si elle n'existe pas) et la liste des **e-mails** à inviter.
2. Chaque adresse reçoit un lien **à usage unique, valable 24 h**.
3. Le contact ouvre le lien, choisit son mot de passe. Son compte est rattaché à l'entreprise de l'invitation.
4. Un `owner` peut **révoquer** ou **renvoyer** une invitation. Un renvoi invalide le lien précédent.
5. Un `owner` affecte ensuite le contact aux projets de son entreprise.

Processus : [invitation-client.bpmn](bpmn/invitation-client.bpmn).

### 6.4 Connexion et code par e-mail

Après le mot de passe, un code est envoyé par e-mail. Il n'est **pas** demandé à chaque connexion, mais assez souvent pour contrôler l'identité. Proposition : un appareil reconnu est dispensé de code pendant 7 jours. Le code est redemandé sur un nouvel appareil, après un changement de mot de passe ou d'e-mail. ❓

### 6.5 Fin de vie

- Un compte n'est jamais supprimé : il est **archivé**, son historique reste. Par un `owner`.
- Désactiver une entreprise désactive tous ses contacts.
- Un compte archivé ou désactivé perd ses sessions et ses jetons immédiatement.

## 7. Décisions récentes et questions ouvertes

**Décidé le 2026-11-30**
- Deux `owner`, pas de sous-rôles pour l'instant.
- Un ticket demandé hors de l'app (téléphone, e-mail) devient un ticket interne que le client ne voit pas.
- Le cycle du ticket est **fixe** : `Nouveau`, `Qualifié`, `En cours`, `En revue`, `Terminé`, `Fermé`, plus `Refusé` et `Annulé`.
- L'envoi des e-mails passe par un serveur SMTP déjà disponible, configuré par variables d'environnement.

**Questions ouvertes**
1. **Premier compte.** L'écran d'initialisation crée un compte `owner` (qui crée ensuite le second). Confirmé ?
2. **Commentaires internes.** Les deux `owner` peuvent-ils s'écrire des notes invisibles du client sur une issue ? La spec le prévoit (drapeau `interne` sur un commentaire). Garder ?
3. **Visibilité des projets.** Les deux `owner` voient tous les projets. L'affectation à un projet ne concerne que les contacts (et les futurs sous-rôles). Confirmé ?
4. **Code par e-mail.** Un appareil reconnu est dispensé de code pendant 7 jours. Convient-il ?
5. **abui.** Comment le front l'utilise-t-il : paquet npm privé, dépôt git, sous-module ? Quel est le nom du dépôt ?
