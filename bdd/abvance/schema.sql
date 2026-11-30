-- ===========================================================================
-- Base `abvance` — création des schémas, extensions et types.
--
-- Joué après bdd/users/, avant tout objet de dbo/.
-- Un schéma = un dossier sous bdd/abvance/. `dbo` porte le métier ; d'autres
-- schémas viendront à côté (audit, référentiel…) avec leur propre dossier.
-- ===========================================================================

-- --- Extensions ------------------------------------------------------------

-- Comparaisons insensibles à la casse : indispensable pour les e-mails, où
-- Rudy@exemple.fr et rudy@exemple.fr désignent la même personne.
CREATE EXTENSION IF NOT EXISTS citext;

-- Fournit crypt() et gen_salt('bf'), qui produisent des empreintes bcrypt
-- directement en SQL — le seed peut ainsi créer un compte sans passer par
-- l'application.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- --- Schémas ---------------------------------------------------------------

CREATE SCHEMA IF NOT EXISTS dbo;

COMMENT ON SCHEMA dbo IS 'Objets métier de l''application abvance.';

-- --- Types -----------------------------------------------------------------

-- Rôles applicatifs (§3.2 des spécifications). Un type énuméré plutôt qu'un
-- texte libre : une valeur erronée est refusée par la base, pas seulement par
-- le code, et la liste reste lisible dans le schéma.
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'role_utilisateur') THEN
        CREATE TYPE dbo.role_utilisateur AS ENUM (
            'owner',
            'admin',
            'lead',
            'dev',
            'observateur',
            'client'
        );
    END IF;
END
$$;

-- --- Droits ----------------------------------------------------------------

GRANT USAGE ON SCHEMA dbo TO abvance_app, abvance_lecture;

-- Droits sur les objets créés *ensuite* : sans cela, chaque nouvelle table
-- devrait faire l'objet d'un GRANT manuel, et l'oubli se remarquerait en
-- production.
ALTER DEFAULT PRIVILEGES IN SCHEMA dbo
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO abvance_app;

ALTER DEFAULT PRIVILEGES IN SCHEMA dbo
    GRANT SELECT ON TABLES TO abvance_lecture;

ALTER DEFAULT PRIVILEGES IN SCHEMA dbo
    GRANT USAGE, SELECT ON SEQUENCES TO abvance_app;
