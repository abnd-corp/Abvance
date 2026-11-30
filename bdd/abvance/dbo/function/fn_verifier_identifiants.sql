-- ===========================================================================
-- Vérifie un couple e-mail / mot de passe.
--
-- La comparaison se fait dans la base via pgcrypto : le hash bcrypt ne
-- ressort jamais de PostgreSQL. L'API reçoit l'utilisateur ou rien.
--
-- Un compte inactif est traité comme un échec d'authentification, sans
-- distinction : dire « ce compte est désactivé » confirmerait son existence.
-- ===========================================================================

-- Les fonctions sont chargées avant les tables, puisque la table utilisateur
-- a besoin de fn_maj_updated_at pour son trigger. Cette fonction-ci dépend en
-- retour de la table : on diffère donc la vérification de son corps, comme le
-- fait pg_dump au rechargement d'une sauvegarde.
SET check_function_bodies = off;

CREATE OR REPLACE FUNCTION dbo.fn_verifier_identifiants(
    p_email        citext,
    p_mot_de_passe text
)
RETURNS TABLE (
    id            uuid,
    email         citext,
    nom_affichage text,
    role          dbo.role_utilisateur
)
LANGUAGE sql
STABLE
AS $$
    SELECT u.id, u.email, u.nom_affichage, u.role
    FROM dbo.utilisateur AS u
    WHERE u.email = p_email
      AND u.actif IS TRUE
      AND u.mot_de_passe = crypt(p_mot_de_passe, u.mot_de_passe);
$$;

COMMENT ON FUNCTION dbo.fn_verifier_identifiants(citext, text) IS
    'Renvoie l''utilisateur si les identifiants sont valides et le compte actif, sinon aucune ligne.';
