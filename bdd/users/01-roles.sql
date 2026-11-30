-- ===========================================================================
-- Rôles PostgreSQL — utilisateurs *de la base*, à ne pas confondre avec les
-- comptes applicatifs, qui vivent dans la table dbo.utilisateur.
--
-- Joué en premier par bdd/scripts/remonter.sh.
-- ===========================================================================

-- Rôle applicatif : celui que le service `back` utilise pour se connecter.
-- Il n'est pas propriétaire des objets et n'est pas superutilisateur : une
-- faille dans l'API ne doit pas donner les droits de modifier le schéma.
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'abvance_app') THEN
        CREATE ROLE abvance_app WITH LOGIN PASSWORD 'abvance_app_dev_only';
        RAISE NOTICE 'rôle abvance_app créé';
    ELSE
        RAISE NOTICE 'rôle abvance_app déjà présent';
    END IF;
END
$$;

-- Rôle de lecture seule : rapports, exports, sauvegardes logiques.
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'abvance_lecture') THEN
        CREATE ROLE abvance_lecture WITH LOGIN PASSWORD 'abvance_lecture_dev_only';
        RAISE NOTICE 'rôle abvance_lecture créé';
    END IF;
END
$$;

-- Les mots de passe ci-dessus ne valent que pour le développement local.
-- En production, ils viennent du gestionnaire de secrets et ne sont jamais
-- écrits dans un fichier versionné.
