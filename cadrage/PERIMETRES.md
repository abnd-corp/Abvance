# Périmètres des utilisateurs

Qui peut faire quoi, et comment un compte naît. Complète [SPECIFICATIONS.md](SPECIFICATIONS.md) §3 et §7. Réponses de Rudy du 2026-11-30.

Légende : ✅ autorisé · ❌ interdit · ❓ à confirmer (voir [questions ouvertes](#7-questions-ouvertes)).

## 1. Les populations

| | Équipe Abnd | Contacts client |
|---|---|---|
| **Qui** | Les salariés d'Abnd, éditeur et utilisateur de l'app | Les personnes d'une entreprise cliente sous abonnement de maintenance |
| **Naissance du compte** | Créé par un `owner`, qui envoie un lien d'activation | Invité par e-mail par un `owner`, qui s'inscrit via un lien temporaire |
| **Rattachement** | À l'organisation, puis aux projets où il est **affecté** (sauf les `owner`) | À **un seul** client, puis à plusieurs projets de ce client |
| **Voit** | Uniquement les projets où il est affecté | Les tickets ouverts par les contacts de **son entreprise** |
| **Connexion** | Mot de passe + code reçu par e-mail | Mot de passe + code reçu par e-mail |
| **Jeton d'accès (CLI, agent)** | ✅ | ❌ |

Pas d'inscription publique. L'app est hébergée en intranet : le risque qu'une personne extérieure atteigne l'écran d'initialisation est jugé nul et accepté.

## 2. Les rôles

Pas de compte `admin` : l'`owner` gère les comptes. Trois rôles d'équipe, plus le client.

| Rôle | Portée | En pratique |
|---|---|---|
| `owner` | Organisation | Les deux fondateurs. Plein droit : comptes, clients, projets, affectations, tickets, journal d'audit, archivage. Voit tous les projets. |
| `lead` | Projet | Responsable d'un projet : configure ses tableaux, travaille et répond au client. Ne voit que ses projets. |
| `dev` | Projet | Réalise les tickets de ses projets. |
| `client` | Projet, via un client | Contact d'une entreprise cliente, à deux niveaux : `contact` et `responsable` (§5). |

L'`observateur` de la spec §3.2 n'est pas retenu pour l'instant.

> **Règle d'identité.** Tout ce que voit le client est écrit par une personne identifiable : un nom, jamais un compte générique.

## 3. Visibilité d'un ticket

**Qui fait foi, selon le travail :**

| Travail | Où il vit | Visible par |
|---|---|---|
| Issue cliente (maintenance) | **abvance** | Tous les contacts de l'entreprise du client **et** toute l'équipe, sans distinction |
| Travail de développement | **Le forge git (GitLab)** | L'équipe seulement. abvance affiche toutes les issues du forge d'un projet, jamais à un client |

abvance ne stocke donc **que les issues clientes**. Il n'y a plus de ticket de « nature développement » dans abvance : c'est une issue du forge, créée, lue et modifiée par le connecteur.

Il n'y a pas de drapeau « visible client » à basculer, ni de commentaire interne sur une issue cliente : tout commentaire est vu de tous ceux qui voient l'issue. Les échanges internes se font sur le forge ou de vive voix.

## 4. Matrice des droits

| Action | owner | lead | dev | contact | responsable |
|---|:--:|:--:|:--:|:--:|:--:|
| Gérer organisation, projets, clients | ✅ | ❌ | ❌ | ❌ | ❌ |
| Créer, désactiver, archiver un compte équipe | ✅ | ❌ | ❌ | ❌ | ❌ |
| Inviter, révoquer, renvoyer une invitation | ✅ | ❌ | ❌ | ❌ | ❌ |
| Désactiver une entreprise cliente | ✅ | ❌ | ❌ | ❌ | ❌ |
| Affecter un membre ou un contact à un projet | ✅ | ❌ | ❌ | ❌ | ❌ |
| Définir qui est `responsable` | ✅ | ❌ | ❌ | ❌ | ❌ |
| Consulter le journal d'audit | ✅ | ❌ | ❌ | ❌ | ❌ |
| Archiver / supprimer un ticket ou un commentaire | ✅ | ❌ | ❌ | ❌ | ❌ |
| Configurer les tableaux d'un projet | ✅ | ✅ | ❌ | ❌ | ❌ |
| Voir les tickets d'un projet | ✅ tous | ✅ affectés | ✅ affectés | — | — |
| Voir, créer, commenter, modifier les issues du forge, via abvance | ✅ | ✅ | ✅ | ❌ | ❌ |
| Déplacer une issue cliente dans le workflow | ✅ | ✅ | ✅ | ❌ | ❌ |
| Commenter une issue (c'est répondre au client) | ✅ | ✅ | ✅ | ✅ | ✅ |
| Créer une issue | ❌ | ❌ | ❌ | ✅ | ✅ |
| Voir les issues de son entreprise | — | — | — | ✅ | ✅ |
| Modifier une issue envoyée | ❌ | ❌ | ❌ | ❌ | ❌ |
| Clore ou annuler une issue `Nouveau` | — | — | — | ✅ les siennes | ✅ toutes |
| Valider ou remettre `En cours` une issue `Terminé` | — | — | — | ✅ les siennes | ✅ toutes |
| Rouvrir une issue `Fermé` | ❌ | ❌ | ❌ | ❌ | ❌ |
| Configurer le connecteur du forge d'un projet | ✅ | ❌ | ❌ | ❌ | ❌ |
| Émettre un jeton d'accès | ✅ | ✅ | ✅ | ❌ | ❌ |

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

Un `owner` crée le compte, choisit son rôle et l'affecte à ses projets. Le salarié reçoit un **lien d'activation** et choisit lui-même son mot de passe : personne d'autre ne le connaît. Même mécanisme que l'invitation client (24 h, à usage unique, révocable, renvoyable).

### 6.3 Contact client

1. Un `owner` saisit l'**entreprise** (créée si elle n'existe pas) et la liste des **e-mails** à inviter.
2. Chaque adresse reçoit un lien **à usage unique, valable 24 h**.
3. Le contact ouvre le lien, choisit son mot de passe. Son compte est rattaché à l'entreprise de l'invitation.
4. Un `owner` peut **révoquer** ou **renvoyer** une invitation. Un renvoi invalide le lien précédent.
5. Un `owner` affecte ensuite le contact aux projets de son entreprise.

Processus : [invitation-client.bpmn](bpmn/invitation-client.bpmn).

### 6.4 Connexion et code par e-mail

Après le mot de passe, un code est envoyé par e-mail. Il n'est **pas** demandé à chaque connexion, mais assez souvent pour contrôler l'identité. Pour cela, l'app **mémorise le navigateur** après une vérification réussie : pendant 7 jours (à valider), ce navigateur n'a plus à saisir de code. Le code est redemandé quand il expire, sur un nouveau navigateur, ou après un changement de mot de passe ou d'e-mail.

### 6.5 Fin de vie

- Un compte n'est jamais supprimé : il est **archivé**, son historique reste. Par un `owner`.
- Désactiver une entreprise désactive tous ses contacts.
- Un compte archivé ou désactivé perd ses sessions et ses jetons immédiatement.

## 7. Décisions récentes et questions ouvertes

**Décidé le 2026-11-30**
- Rôles d'équipe : `owner`, `lead`, `dev`. Pas d'`admin`, pas d'`observateur`.
- Le premier compte créé à l'initialisation est un `owner` ; il crée le second.
- Les `owner` voient tous les projets.
- Pas de commentaire interne.
- Une demande reçue hors de l'app devient une issue du forge, que le client ne voit pas.
- Le cycle du ticket est **fixe** : `Nouveau`, `Qualifié`, `En cours`, `En revue`, `Terminé`, `Fermé`, plus `Refusé` et `Annulé`.
- L'envoi des e-mails passe par un serveur SMTP déjà disponible, configuré par variables d'environnement.

**Décidé ensuite**
- Un `dev` peut commenter une issue cliente : pour dire qu'elle est traitée, prise en compte pour une prochaine mise à jour, ou qu'un problème de maintenance est à régler tout de suite.
- Appareil reconnu : 7 jours.
- Plusieurs tableaux par projet, avec des vues générales et des vues liées à l'utilisateur connecté (EXG-043, EXG-062 à EXG-065).
- Le client n'a qu'une liste de ses issues (EXG-047).
- Les clients peuvent joindre des fichiers ; types et tailles à fixer, avec des contrôles stricts (EXG-049, EXG-066).
- Le suivi interne passe par le forge git de l'équipe, quel qu'il soit : abvance n'en dépend pas.
- abui : dépôt [abnd-corp/abui](https://github.com/abnd-corp/abui), encore vide (modèle de projet), branches `dev`, `staging`, `main`.

- **abvance se place entre le forge et Abnd** : mise en forme et suivi. Il offre une interface graphique, une API et un serveur MCP pour les agents IA (EXG-078 à EXG-085).

**Décidé à propos du forge**
- **GitLab porte le développement** ; **abvance porte le côté client.** Les tickets de développement ne sont pas dupliqués dans abvance.
- abvance affiche **toutes** les issues du forge d'un projet, à l'équipe seulement.
- Un agent IA peut tout faire sur les tickets, sans validation humaine. Les actions d'administration restent exclues du MCP (EXG-080, à confirmer).

- Fichiers : pas de limite stricte voulue, mais une limite configurable par défaut pour éviter les abus (10 Mo, 10 fichiers par issue, à ajuster).

**Questions ouvertes**
1. **abui.** Dépôt vide pour l'instant : on attend ses composants (boutons, champs, modales, tableaux) avant de les brancher. Comment sera-t-il publié (paquet npm sur GitHub Packages, dépôt git) ?
