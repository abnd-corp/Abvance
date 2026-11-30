# bdd — base de données

PostgreSQL 18 (Alpine). Toute la structure est en SQL versionné : ce dossier
est la source de vérité du schéma, pas la base elle-même.

## Organisation

```
bdd/
├── users/                    rôles PostgreSQL (utilisateurs *de la base*)
│   └── 01-roles.sql
├── abvance/                  la base « abvance »
│   ├── schema.sql            schémas, extensions, types
│   ├── seed.sql              compte d'amorçage
│   └── dbo/                  un dossier = un schéma
│       ├── tables/
│       ├── views/
│       ├── function/
│       └── procedure/
└── scripts/
    ├── remonter.sh           remonte toute la base
    └── 00-init.sh            appelé au premier démarrage du conteneur
```

**Un dossier par schéma.** `dbo` porte le métier. Le jour où un schéma `audit`
ou `referentiel` apparaît, il prend son propre dossier à côté, avec les mêmes
sous-dossiers — `remonter.sh` les découvre tout seul, aucune modification à
prévoir.

À ne pas confondre : `users/` contient les **rôles PostgreSQL** (les comptes
qui se connectent au serveur, dont celui du service `back`), tandis que les
comptes applicatifs — ceux qui se connectent à abvance — vivent dans la table
`dbo.utilisateur`.

## Remonter la base

```bash
make db-remonter     # rejoue tous les scripts (idempotent)
make db-reset        # détruit le volume et repart de zéro
make psql            # session psql
```

L'ordre d'exécution suit les dépendances, pas l'alphabet : rôles → schéma →
fonctions → tables → vues → procédures → seed. Les fonctions passent avant les
tables parce que celles-ci s'en servent pour leurs triggers.

Tout est écrit en `CREATE ... IF NOT EXISTS` ou `CREATE OR REPLACE` : rejouer
le script ne casse rien et ne perd aucune donnée.

## Le compte d'amorçage

La base part vide : personne ne peut se connecter, donc personne ne peut créer
le premier compte. `seed.sql` crée ce compte avec le rôle `owner`, à partir
des variables du `.env` :

```bash
ABVANCE_ADMIN_EMAIL=admin@abvance.local
ABVANCE_ADMIN_MOTDEPASSE=<votre mot de passe>
```

Sans `ABVANCE_ADMIN_MOTDEPASSE`, la remontée s'arrête. C'est voulu : un mot de
passe par défaut connu d'avance serait exploitable sur toute instance déployée.

## Mots de passe

Les empreintes sont en **bcrypt**, coût 12, produites par `pgcrypto` côté
base : le mot de passe en clair ne sort jamais de PostgreSQL, et
`fn_verifier_identifiants` compare sans jamais renvoyer l'empreinte à l'API.

Deux garde-fous dans la table :

- une contrainte `CHECK` refuse toute valeur qui ne ressemble pas à un hash
  bcrypt — un mot de passe inséré en clair par erreur est rejeté sur-le-champ ;
- la vue `dbo.vw_utilisateur` expose tout **sauf** l'empreinte, et c'est elle
  qu'on lit partout où le hash n'est pas nécessaire.

> Note : les spécifications (§8.1) mentionnent Argon2id. C'est bcrypt qui est
> utilisé ici, sur demande. Les deux sont des fonctions de dérivation lentes et
> salées, adaptées au stockage de mots de passe.
