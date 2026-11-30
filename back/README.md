# back — API REST

Fastify sur Node 22 (Alpine). Périmètre actuel : l'authentification.

## Routes

| Méthode | Chemin | Rôle |
|---|---|---|
| `POST` | `/api/auth/connexion` | Vérifie les identifiants, pose le cookie de session |
| `GET` | `/api/auth/moi` | Renvoie le compte de la session en cours |
| `POST` | `/api/auth/deconnexion` | Efface le cookie |
| `GET` | `/health` | Le service répond |
| `GET` | `/ready` | Le service **et** la base répondent |

```bash
curl -i -X POST http://localhost:3000/api/auth/connexion \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@abvance.local","mot_de_passe":"..."}'
```

## Comment la session fonctionne

Un JWT signé, déposé dans un cookie **`HttpOnly`**. Le jeton n'est donc jamais
accessible au JavaScript de la page : une faille XSS ne permet pas de le lire
ni de l'exfiltrer. `SameSite=Lax` empêche un site tiers de déclencher une
requête authentifiée, ce qui couvre le CSRF.

À chaque appel authentifié, le compte est **rechargé depuis la base**, jamais
reconstruit à partir du contenu du jeton. Un compte désactivé perd l'accès
immédiatement, sans attendre l'expiration de sa session.

## Mots de passe

Vérification en **bcrypt** (`bcryptjs`), contre l'empreinte produite par
`pgcrypto` côté base — les deux formats sont compatibles, c'est le même
algorithme.

Deux précautions dans [`src/auth/utilisateurs.ts`](src/auth/utilisateurs.ts) :

- **Comparaison systématique.** Quand l'e-mail est inconnu, le code compare
  quand même le mot de passe à une empreinte leurre. Sans cela, une adresse
  inexistante répondrait plus vite qu'une adresse connue, et cet écart de
  durée suffirait à énumérer les comptes.
- **Message d'échec unique.** Mot de passe faux, e-mail inconnu ou compte
  désactivé renvoient exactement la même réponse.

La route de connexion a sa propre limite de débit — 10 tentatives par tranche
de 5 minutes — bien plus basse que le plafond général de l'application.

> Note : les spécifications (§8.1) mentionnent Argon2id ; c'est bcrypt qui est
> utilisé ici, sur demande.

## Variables d'environnement

| Variable | Rôle |
|---|---|
| `DATABASE_URL` | Connexion PostgreSQL |
| `JWT_SECRET` | Signature des jetons, 32 caractères minimum |
| `CORS_ORIGINS` | Origines autorisées, séparées par des virgules |
| `SESSION_DUREE` | Durée de session, défaut `12h` |
| `SESSION_DUREE_LONGUE` | Avec « se souvenir de moi », défaut `30d` |

Le service refuse de démarrer si `DATABASE_URL` ou `JWT_SECRET` manque, ou si
la base est injoignable.
