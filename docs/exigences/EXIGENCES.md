# Exigences

Une exigence dit **quoi** : un comportement précis et vérifiable. Chacune renvoie au besoin qu'elle couvre ([BESOINS.md](../besoins/BESOINS.md)) et à l'élément du processus qui la réalise. Une exigence sans besoin, ou un besoin sans exigence, est un trou à combler.

Statut : `validé` · `à valider` (hypothèse de la spec, ou conséquence que la spec ne tranche pas).

## Cycle de vie du ticket

Processus : [cycle-de-vie-ticket.bpmn](../bpmn/cycle-de-vie-ticket.bpmn). Spécifications §4, §5, §7.

| ID | Exigence | Critère d'acceptation | Besoin | BPMN | Statut |
|---|---|---|---|---|---|
| EXG-001 | Un contact client peut créer une issue dans un projet de son client. | L'issue est créée avec nature `maintenance`, `visible_client = vrai`, statut `Nouveau`, auteur = le contact. | BES-001 | `Task_CreerIssue` | validé |
| EXG-002 | Un membre de l'équipe peut créer un ticket de développement. | Le ticket est créé avec nature `developpement`, `visible_client = faux`, statut `Nouveau`. | BES-002 | `Task_CreerDev` | validé |
| EXG-003 | Chaque ticket reçoit à sa création une référence humaine unique dans son projet. | Format `CLE-n`, séquence propre au projet, jamais réutilisée, même après suppression ou refus. | BES-001 | `Task_Reference` | validé |
| EXG-004 | Un ticket `Nouveau` est soit qualifié, soit refusé. Le refus exige un motif. | Un refus sans motif est rejeté. Le motif est enregistré et visible du client si le ticket l'est. | BES-002 | `Task_Trier`, `Task_Refuser` | validé |
| EXG-005 | La qualification impose une priorité et au moins un assigné. | Passer à `Qualifié` sans priorité ou sans assigné est rejeté. | BES-002 | `Task_Qualifier` | à valider |
| EXG-006 | Seuls les rôles `dev`, `lead`, `admin` et `owner` font avancer un ticket. | Un contact client ou un `observateur` qui tente une transition reçoit un refus. | BES-003 | `Task_Realiser` | validé |
| EXG-007 | Une relecture refusée renvoie le ticket `En cours` avec un commentaire obligatoire. | Le retour sans commentaire est rejeté. Le commentaire est interne par défaut. | BES-003 | `Gw_Revue` | à valider |
| EXG-008 | Quand un ticket visible client passe `Terminé`, le contact auteur est notifié. | Une notification est émise une fois par passage à `Terminé`. Aucune pour un ticket non visible. | BES-001, BES-004 | `Task_Notifier` | à valider |
| EXG-009 | Le contact client valide ou rejette la résolution. Le rejet exige un commentaire et rouvre le ticket `En cours`. | Validation → `Fermé`. Rejet sans commentaire rejeté. Seul un contact du client concerné peut statuer. | BES-004 | `Task_Valider`, `Gw_Accepte` | à valider |
| EXG-010 | Un ticket non visible client se ferme sans validation client. | Depuis `Terminé`, un `dev` ou plus peut le passer `Fermé` directement. | BES-003 | `End_FermeInterne` | à valider |
| EXG-011 | Un compte client ne voit un ticket que si `visible_client = vrai` et que le ticket appartient à un projet de son client. Le filtrage se fait côté serveur. | Requête directe par identifiant d'un ticket non visible ou d'un autre client : réponse identique à « introuvable ». Vrai aussi pour commentaires internes et pièces jointes. | BES-005 | transverse | validé |
| EXG-012 | Chaque transition de statut est journalisée : qui, quand, statut de départ, statut d'arrivée, commentaire. | Une entrée d'audit par transition, y compris la création. Le journal n'est pas modifiable depuis l'API. | BES-006 | transverse | validé |
| EXG-013 | Basculer `visible_client` est une action explicite et journalisée. | Impossible par effet de bord d'une autre modification. Une entrée d'audit dédiée est écrite. | BES-005, BES-006 | transverse | validé |
| EXG-014 | Toute transition non listée est refusée. | Le serveur vérifie la paire (statut courant, statut cible) et le rôle à chaque appel, API et CLI comprises. | BES-003, BES-005 | transverse | validé |

## Questions ouvertes

À trancher avant de passer les exigences `à valider` en `validé`.

1. **Cycle imposé ou colonnes libres ?** La spec §5.3 le laisse ouvert. Ce BPMN suppose un cycle fixe (`Nouveau`, `Qualifié`, `En cours`, `En revue`, `Terminé`, `Fermé`, `Refusé`). Si les colonnes sont libres, EXG-014 doit parler de types de colonne.
2. **Qui relit ?** Le relecteur doit-il être différent de la personne qui a réalisé le travail ?
3. **Le client peut-il contester un refus ?** Le BPMN actuel termine à `Refusé` sans recours.
4. **Fermeture automatique.** Que se passe-t-il si le client ne valide jamais ? Fermeture après un délai, ou relance ?
5. **Réouverture après fermeture.** Un ticket `Fermé` peut-il être rouvert, par qui, et dans quel délai ?
6. **Transitions arrière.** Autorise-t-on `Qualifié` → `Nouveau` ou `En cours` → `Qualifié` (ré-assignation) ? Le BPMN ne les montre pas.
