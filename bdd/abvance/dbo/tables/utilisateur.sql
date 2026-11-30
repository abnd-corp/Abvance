-- ===========================================================================
-- Comptes applicatifs.
--
-- Point d'entrée de l'authentification : l'e-mail est l'identifiant de
-- connexion (§4.2 des spécifications), le mot de passe n'est jamais stocké
-- qu'en empreinte bcrypt.
-- ===========================================================================

CREATE TABLE IF NOT EXISTS dbo.utilisateur (
    -- UUIDv7 : trié chronologiquement, contrairement à v4, ce qui évite la
    -- fragmentation des index sur les insertions. Natif en PostgreSQL 18.
    id                 uuid                    NOT NULL DEFAULT uuidv7(),

    -- citext : la casse ne crée pas de doublon. L'unicité porte donc bien sur
    -- l'adresse réelle, pas sur son orthographe.
    email              citext                  NOT NULL,

    nom_affichage      text                    NOT NULL,

    -- Empreinte bcrypt, jamais le mot de passe. Le format `$2a$…` fait 60
    -- caractères ; la contrainte refuse tout ce qui n'y ressemble pas, ce qui
    -- attrape immédiatement un mot de passe inséré en clair par erreur.
    mot_de_passe       text                    NOT NULL,

    role               dbo.role_utilisateur    NOT NULL DEFAULT 'dev',

    -- Un compte désactivé conserve son historique : on ne supprime pas un
    -- utilisateur qui a créé des tickets.
    actif              boolean                 NOT NULL DEFAULT true,

    derniere_connexion timestamptz,
    created_at         timestamptz             NOT NULL DEFAULT now(),
    updated_at         timestamptz             NOT NULL DEFAULT now(),

    CONSTRAINT pk_utilisateur
        PRIMARY KEY (id),

    CONSTRAINT uq_utilisateur_email
        UNIQUE (email),

    CONSTRAINT ck_utilisateur_email_forme
        CHECK (email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),

    CONSTRAINT ck_utilisateur_nom_non_vide
        CHECK (length(btrim(nom_affichage)) > 0),

    CONSTRAINT ck_utilisateur_mot_de_passe_hache
        CHECK (mot_de_passe ~ '^\$2[aby]\$\d{2}\$.{53}$')
);

COMMENT ON TABLE  dbo.utilisateur                    IS 'Comptes pouvant se connecter à abvance.';
COMMENT ON COLUMN dbo.utilisateur.email              IS 'Identifiant de connexion, insensible à la casse.';
COMMENT ON COLUMN dbo.utilisateur.mot_de_passe       IS 'Empreinte bcrypt (60 caractères). Jamais de mot de passe en clair.';
COMMENT ON COLUMN dbo.utilisateur.actif              IS 'Faux : le compte ne peut plus se connecter mais garde son historique.';
COMMENT ON COLUMN dbo.utilisateur.derniere_connexion IS 'Renseigné à chaque authentification réussie.';

-- Index partiel : les recherches de connexion ne portent que sur les comptes
-- actifs, inutile d'indexer les autres.
CREATE INDEX IF NOT EXISTS ix_utilisateur_actif
    ON dbo.utilisateur (email)
    WHERE actif IS TRUE;

-- Horodatage de modification confié à la base (voir fn_maj_updated_at).
DROP TRIGGER IF EXISTS tr_utilisateur_maj_updated_at ON dbo.utilisateur;

CREATE TRIGGER tr_utilisateur_maj_updated_at
    BEFORE UPDATE ON dbo.utilisateur
    FOR EACH ROW
    EXECUTE FUNCTION dbo.fn_maj_updated_at();
