-- ===========================================================================
-- Note la date de dernière connexion d'un compte.
--
-- Appelée par l'API après une authentification réussie. Volontairement
-- séparée de la vérification des identifiants : celle-ci est déclarée STABLE
-- et ne doit donc rien écrire.
-- ===========================================================================

SET check_function_bodies = off;

CREATE OR REPLACE PROCEDURE dbo.sp_enregistrer_connexion(p_id uuid)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE dbo.utilisateur
    SET derniere_connexion = now()
    WHERE id = p_id;
END;
$$;

COMMENT ON PROCEDURE dbo.sp_enregistrer_connexion(uuid) IS
    'Positionne derniere_connexion à l''instant courant.';
