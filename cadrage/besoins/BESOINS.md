# Besoins

Un besoin dit **pourquoi** : ce qu'un acteur cherche à obtenir, sans préjuger de la solution. Il se vérifie à travers les exigences qui le couvrent ([EXIGENCES.md](../exigences/EXIGENCES.md)).

Statut : `validé` (acté) · `à valider` (proposé, issu d'une hypothèse de la spec).

## Cycle de vie du ticket

Processus : [cycle-de-vie-ticket.bpmn](../bpmn/cycle-de-vie-ticket.bpmn).

| ID | Acteur | Besoin | Statut |
|---|---|---|---|
| BES-001 | Contact client | Signaler un problème en quelques secondes et savoir ce qu'il devient, sans avoir à relancer l'équipe. | validé |
| BES-002 | Équipe | Décider vite de ce qui entre dans le périmètre et de ce qui n'y entre pas, et pouvoir le justifier au client. | validé |
| BES-003 | Équipe | Faire avancer le travail avec une étape de relecture avant qu'il soit déclaré terminé. | à valider |
| BES-004 | Contact client | Confirmer que la correction répond bien à sa demande avant que le ticket soit clos. | à valider |
| BES-005 | Client, organisation | Être certain qu'un client ne voit jamais ce qui concerne un autre client ni le travail interne. | validé |
| BES-006 | Owner | Savoir qui a fait quoi sur un ticket, et quand, pour les litiges et les audits. | validé |

## Comptes, accès et cohérence visuelle

Périmètres détaillés : [PERIMETRES.md](../PERIMETRES.md).

| ID | Acteur | Besoin | Statut |
|---|---|---|---|
| BES-010 | Owner | Initialiser l'app au premier démarrage depuis l'interface, sans manipulation technique, puis la paramétrer avec un compte actif. | validé |
| BES-011 | Owner | Créer les comptes des salariés d'Abnd et fixer leur rôle. | validé |
| BES-012 | Owner | Donner accès à plusieurs contacts d'une entreprise cliente de façon sûre, sans leur communiquer de mot de passe. | validé |
| BES-013 | Contact client | S'inscrire simplement à partir de l'e-mail reçu. | validé |
| BES-014 | Abnd | Protéger tous les comptes par une seconde vérification. | validé |
| BES-015 | Entreprise cliente | Que ses contacts n'aient pas tous les mêmes droits, et gérer ses propres contacts. | à valider |
| BES-016 | Owner | Couper l'accès d'un salarié ou d'une entreprise sans perdre l'historique. | validé |
| BES-017 | Équipe | Une interface visuellement cohérente entre les services d'Abnd (bibliothèque abui). | validé |

## Vues, échanges, sécurité et automatisation

| ID | Acteur | Besoin | Statut |
|---|---|---|---|
| BES-018 | Équipe | Regarder le même travail sous trois angles : colonnes d'avancement, liste de travail, structure arborescente. | validé |
| BES-019 | Contact client, équipe | Joindre une capture ou un fichier à une issue pour mieux l'expliquer, sans exposer l'app. | validé |
| BES-020 | Équipe | Automatiser des tâches et confier du travail à un agent IA sans partager de mot de passe. | validé |
| BES-021 | Owner | Que les sessions soient sûres et qu'un accès volé ou perdu se coupe aussitôt. | validé |
| BES-022 | Équipe | Créer l'issue de suivi sur le forge git (GitLab) depuis une issue cliente, sans quitter abvance ni recopier le texte. | validé |
| BES-023 | Équipe | Voir et suivre, dans une présentation claire, le travail qui vit sur le forge git, sans ouvrir chaque outil. | validé |
| BES-024 | Équipe | Confier à un agent IA la consultation et la création d'issues, avec les mêmes droits et la même traçabilité qu'une personne. | validé |
| BES-025 | Collaborateur | Faire tout cela depuis une interface graphique, sans passer par un agent ni par la ligne de commande. | validé |
