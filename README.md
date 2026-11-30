# Abvance

Outil web de gestion de tickets, sécurisé et en ligne, pensé pour faire travailler
ensemble une équipe de développement et ses clients sur les mêmes projets.

📄 **[Spécifications](cadrage/SPECIFICATIONS.md)** — document vivant, à lire avant toute
discussion technique.

Cadrage : [besoins](cadrage/besoins/BESOINS.md) → [exigences](cadrage/exigences/EXIGENCES.md)
→ [processus BPMN](cadrage/bpmn/README.md).

## Démarrage

Prérequis : Docker et `make`. Rien d'autre — Node tourne dans le conteneur.

```bash
git clone https://github.com/abnd-corp/abvance.git
cd abvance
make install    # construit les images
make up         # démarre la stack
```

Le front est alors sur <http://localhost:5173>.

## Commandes

`make` seul affiche la liste complète.

```bash
make up            # démarre
make down          # arrête
make logs          # suit les logs (make logs s=front pour un service)
make ps            # état des conteneurs
make shell         # shell dans le conteneur (make shell s=front)
make open          # ouvre le front dans le navigateur
make rebuild       # reconstruit les images sans cache
make clean         # supprime conteneurs, volumes et images du projet
```

Dans VS Code, `Ctrl+Shift+P` → **Run Task** → *abvance : démarrer et ouvrir*
lance la stack et affiche le front dans le navigateur intégré.

## Organisation

Un dossier = un service = un conteneur.

```
front/     interface web — Vue 3 + Vite      → conteneur `front`
cadrage/    besoins, exigences, processus BPMN, spécifications
.perso/    espace de travail personnel, hors git
```

`back/` et `bdd/` viendront s'ajouter au même niveau.

## Workflow d'équipe

- `main` est la branche stable, on ne pousse pas dessus directement.
- On travaille sur une branche par sujet : `git switch -c feat/ma-fonctionnalite`
- On ouvre une Pull Request vers `main` pour relecture avant merge.

## Convention de commits

```
feat: nouvelle fonctionnalité
fix: correction de bug
docs: documentation
refactor: refonte sans changement de comportement
chore: outillage, config, dépendances
```

## Licence

AGPL-3.0-or-later : voir [LICENSE](LICENSE).
