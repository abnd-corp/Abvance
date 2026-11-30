# Exigences

Une exigence dit **quoi** : un comportement précis et vérifiable. Chacune renvoie au besoin qu'elle couvre ([BESOINS.md](../besoins/BESOINS.md)) et à l'élément du processus qui la réalise. Une exigence sans besoin, ou un besoin sans exigence, est un trou à combler.

Statut : `validé` · `à valider` (hypothèse de la spec, ou conséquence que la spec ne tranche pas).

## Cycle de vie du ticket

Processus : [cycle-de-vie-ticket.bpmn](../bpmn/cycle-de-vie-ticket.bpmn). Spécifications §4, §5, §7.

| ID | Exigence | Critère d'acceptation | Besoin | BPMN | Statut |
|---|---|---|---|---|---|
| EXG-001 | Un contact client peut créer une issue dans un projet de son client. | L'issue est créée avec nature `maintenance`, statut `Nouveau`, auteur = le contact. Elle est visible des contacts de son entreprise et de l'équipe du projet. | BES-001 | `Task_CreerIssue` | validé |
| EXG-002 | Un membre de l'équipe peut créer un ticket de développement. | Nature `developpement`, statut `Nouveau`. Le ticket n'est jamais visible d'un client. | BES-002 | `Task_CreerDev` | validé |
| EXG-003 | Chaque ticket reçoit à sa création une référence humaine unique dans son projet. | Format `CLE-n`, séquence propre au projet, jamais réutilisée, même après suppression ou refus. | BES-001 | `Task_Reference` | validé |
| EXG-004 | Un ticket `Nouveau` est soit qualifié, soit refusé. Le refus exige un motif. | Un refus sans motif est rejeté. Le motif est enregistré et visible du client si le ticket l'est. | BES-002 | `Task_Trier`, `Task_Refuser` | validé |
| EXG-005 | La qualification impose une priorité et au moins un assigné. | Passer à `Qualifié` sans priorité ou sans assigné est rejeté. | BES-002 | `Task_Qualifier` | à valider |
| EXG-006 | Seuls les rôles `dev`, `lead`, `admin` et `owner` font avancer un ticket. | Un contact client ou un `observateur` qui tente une transition reçoit un refus. | BES-003 | `Task_Realiser` | validé |
| EXG-007 | Une relecture refusée renvoie le ticket `En cours` avec un commentaire obligatoire. | Le retour sans commentaire est rejeté. Le commentaire est interne par défaut. | BES-003 | `Gw_Revue` | à valider |
| EXG-008 | Quand une issue passe `Terminé`, son auteur est notifié. | Une notification est émise une fois par passage à `Terminé`. Aucune pour un ticket interne. | BES-001, BES-004 | `Task_Notifier` | à valider |
| EXG-009 | Sur une issue `Terminé`, le client la valide ou la remet `En cours` avec un commentaire obligatoire. | Validation → `Fermé`. Remise en cours sans commentaire rejetée. Seul l'auteur ou un `responsable` de son entreprise peut statuer. | BES-004 | `Task_Valider`, `Gw_Accepte` | validé |
| EXG-010 | Un ticket interne se ferme sans validation client. | Depuis `Terminé`, un `dev` ou plus peut le passer `Fermé` directement. | BES-003 | `End_FermeInterne` | à valider |
| EXG-011 | Un ticket est visible selon son auteur : créé par un contact, il l'est des contacts de la même entreprise et de l'équipe du projet ; créé par l'équipe, il est interne. Filtrage côté serveur. | Requête directe par identifiant d'un ticket interne ou d'une autre entreprise : réponse identique à « introuvable ». Vrai aussi pour commentaires et pièces jointes. | BES-005 | transverse | validé |
| EXG-012 | Chaque transition de statut est journalisée : qui, quand, statut de départ, statut d'arrivée, commentaire. | Une entrée d'audit par transition, y compris la création. Le journal n'est pas modifiable depuis l'API. | BES-006 | transverse | validé |
| EXG-013 | La visibilité d'un ticket est fixée à sa création et ne change plus. | Aucune action ne permet de rendre un ticket interne visible d'un client, ni l'inverse. | BES-005 | transverse | validé |
| EXG-014 | Toute transition non listée est refusée. | Le serveur vérifie la paire (statut courant, statut cible) et le rôle à chaque appel, API et CLI comprises. | BES-003, BES-005 | transverse | validé |

## Questions ouvertes

À trancher avant de passer les exigences `à valider` en `validé`.

1. **Cycle imposé ou colonnes libres ?** La spec §5.3 le laisse ouvert. Ce BPMN suppose un cycle fixe (`Nouveau`, `Qualifié`, `En cours`, `En revue`, `Terminé`, `Fermé`, `Refusé`). Si les colonnes sont libres, EXG-014 doit parler de types de colonne.
2. **Qui relit ?** Le relecteur doit-il être différent de la personne qui a réalisé le travail ?
3. **Le client peut-il contester un refus ?** Le BPMN actuel termine à `Refusé` sans recours.
4. **Fermeture automatique.** Que se passe-t-il si le client ne valide jamais ? Fermeture après un délai, ou relance ?
5. **Réouverture après fermeture.** Un ticket `Fermé` peut-il être rouvert, par qui, et dans quel délai ?
6. **Transitions arrière.** Autorise-t-on `Qualifié` → `Nouveau` ou `En cours` → `Qualifié` (ré-assignation) ? Le BPMN ne les montre pas.

## Comptes, accès et périmètres

Périmètres : [PERIMETRES.md](../PERIMETRES.md). Processus : [premier-demarrage.bpmn](../bpmn/premier-demarrage.bpmn) et [invitation-client.bpmn](../bpmn/invitation-client.bpmn).

| ID | Exigence | Critère d'acceptation | Besoin | BPMN | Statut |
|---|---|---|---|---|---|
| EXG-020 | Si aucun compte équipe n'existe, le front affiche l'écran d'initialisation à la place de la connexion. | Base vide : l'écran d'initialisation s'affiche, aucune autre page n'est accessible. Base non vide : la connexion s'affiche. | BES-010 | `premier-demarrage.bpmn` | validé |
| EXG-021 | L'initialisation crée l'organisation et un premier compte `owner`, puis devient définitivement inaccessible. | Deux requêtes d'initialisation simultanées : une seule réussit. Après la première, toute tentative reçoit un refus. | BES-010 | `premier-demarrage.bpmn` | validé |
| EXG-022 | Après l'initialisation, l'utilisateur est renvoyé à la connexion et saisit ses identifiants. | Aucune session n'est ouverte automatiquement à l'issue de l'initialisation. | BES-010 | `premier-demarrage.bpmn` | validé |
| EXG-023 | Seuls `owner` et `admin` créent un compte équipe, et le salarié reçoit un lien d'activation pour choisir son mot de passe. Il n'existe aucune inscription publique. | Un autre rôle reçoit un refus. L'admin ne connaît jamais le mot de passe. Le lien suit les règles d'EXG-025 et EXG-026. | BES-011 | `invitation-client.bpmn` (même mécanisme) | validé |
| EXG-024 | Un `owner` ou `admin` invite un ou plusieurs e-mails pour une entreprise donnée. | Un e-mail est envoyé par adresse, chacun avec son lien. L'entreprise est créée si elle n'existe pas. | BES-012 | `invitation-client.bpmn` | validé |
| EXG-025 | Le lien d'invitation est à usage unique et expire au bout de 24 h. | Jeton aléatoire, stocké haché. Un lien utilisé ou expiré est refusé avec un message qui ne dit pas pourquoi. | BES-012, BES-013 | `invitation-client.bpmn` | validé |
| EXG-026 | Une invitation peut être révoquée ou renvoyée. | La révocation rend le lien inutilisable. Le renvoi invalide le lien précédent et en émet un nouveau. | BES-012 | `invitation-client.bpmn` | validé |
| EXG-027 | L'inscription par lien crée un contact rattaché au client de l'invitation, avec l'e-mail de l'invitation. | Le contact ne peut pas changer d'entreprise ni d'e-mail à l'inscription. | BES-013 | `invitation-client.bpmn` | validé |
| EXG-028 | Un contact appartient à un seul client et peut être affecté à plusieurs projets de ce client. | Affecter un contact à un projet d'un autre client est refusé. | BES-012 | transverse | validé |
| EXG-029 | Tout compte valide un code reçu par e-mail à la connexion, sauf sur un appareil reconnu (7 jours, à valider). | Code redemandé sur un nouvel appareil, après changement de mot de passe ou d'e-mail, ou quand la dispense expire. Remplace le TOTP du §8.1. | BES-014 | à modéliser | à valider |
| EXG-030 | Un compte est archivé, jamais supprimé. Ses sessions et jetons sont révoqués immédiatement. | L'historique reste consultable. Une requête avec un jeton d'un compte archivé est refusée. | BES-016 | transverse | validé |
| EXG-031 | Désactiver une entreprise désactive tous ses contacts. | Après désactivation, aucun contact de l'entreprise ne peut se connecter ni utiliser une session ouverte. | BES-016 | transverse | validé |
| EXG-032 | Un membre de l'équipe ne voit que les projets où il est affecté. | Un projet non affecté n'apparaît ni en liste ni par accès direct. | BES-005 | transverse | validé |
| EXG-033 | Un contact voit toutes les issues de son entreprise et l'identité des personnes qui y travaillent. | Il ne voit aucune issue d'une autre entreprise. | BES-001, BES-005 | transverse | validé |
| EXG-034 | Un contact ne modifie pas une issue envoyée. Il peut la commenter à tout moment. Il peut la clore ou l'annuler tant qu'elle est `Nouveau`. Pas de réouverture après `Fermé`. | Clôture ou annulation après sortie de `Nouveau` : refusée. Modification : refusée. Réouverture : n'existe pas. | BES-001, BES-004 | `Boundary_Annulation` | validé |
| EXG-035 | Seule l'équipe peut émettre des jetons d'accès. | Un compte client qui en demande un reçoit un refus. | BES-005 | transverse | validé |
| EXG-036 | Seuls `owner` et `admin` consultent le journal d'audit. L'archivage d'un ticket ou commentaire est réservé à l'`owner` (`admin` à confirmer). | Un autre rôle reçoit un refus. | BES-006 | transverse | à valider |
| EXG-037 | Le front utilise la bibliothèque abui pour ses composants visuels. | Aucun composant de base (bouton, champ, modale, tableau) n'est redéfini dans le front quand abui le fournit. | BES-017 | transverse | validé |
| EXG-038 | Un contact est `contact` ou `responsable`. Le `responsable` gère les issues des autres contacts de son entreprise mais n'invite personne. | Un `responsable` qui invite reçoit un refus. Un `contact` n'agit que sur ses propres issues. | BES-015 | transverse | validé |
| EXG-039 | Ce que voit le client est toujours rattaché à une personne identifiable. L'`admin` n'écrit jamais côté client. | Aucun commentaire visible d'un client n'a pour auteur un `admin`. Le rôle `admin` n'a aucun accès aux tickets. | BES-001, BES-005 | transverse | validé |
| EXG-040 | Les `owner` sont les deux fondateurs et ont plein droit. | Les deux comptes ont le rôle `owner`. Aucun `admin` ne peut en révoquer un. | BES-010 | transverse | validé |

## Décisions du 2026-11-30 intégrées au cycle de vie du ticket

- **Annulation et clôture par le client** tant que l'issue est `Nouveau` : événement `Boundary_Annulation` sur le triage.
- **Pas de réouverture après `Fermé`**. En revanche, un ticket `Terminé` peut être remis `En cours` par le client (flux `F_17`).
- **Visibilité** fixée par l'auteur, sans bascule (EXG-011, EXG-013).
- **Réponse au client** : `lead` et `owner` uniquement.
