# Processus BPMN

Les processus métier d'abvance, en BPMN 2.0. Ils complètent les [spécifications](../SPECIFICATIONS.md) : le texte dit les règles, le diagramme montre l'enchaînement et qui fait quoi.

| Fichier | Processus | Spécifications |
|---|---|---|
| [cycle-de-vie-ticket.bpmn](cycle-de-vie-ticket.bpmn) | Du signalement à la fermeture d'un ticket | §5.3 |
| [premier-demarrage.bpmn](premier-demarrage.bpmn) | Initialisation de l'app quand aucun compte n'existe | [PERIMETRES.md](../PERIMETRES.md) §6.1 |
| [invitation-client.bpmn](invitation-client.bpmn) | Invitation d'un contact client (même mécanisme pour un salarié) | [PERIMETRES.md](../PERIMETRES.md) §6.3 |

## Ouvrir et modifier

- **VS Code** : extension *BPMN Editor* (bpmn.io), ou ouvrir le fichier sur <https://demo.bpmn.io>.
- **Camunda Modeler** : application de bureau, ouvre le `.bpmn` directement.

Le fichier contient la mise en page : ce qu'on enregistre depuis l'éditeur se relit à l'identique.

## Conventions

- Un fichier = un processus. Nom en minuscules, tirets.
- Un couloir (*lane*) par acteur : contact client, équipe, système.
- Chaque tâche cite dans sa documentation l'exigence qui la porte (`EXG-xxx`). Les règles transverses (cloisonnement, journalisation) ne sont pas dessinées : elles figurent dans la documentation du processus et dans les exigences.
- Une modification du diagramme se fait dans la même Pull Request que celle des exigences qu'elle touche.

## Traçabilité

[Besoins](../besoins/BESOINS.md) → [exigences](../exigences/EXIGENCES.md) → éléments BPMN. La colonne *BPMN* des exigences donne l'identifiant de l'élément concerné.
