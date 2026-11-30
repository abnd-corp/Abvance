-- ===========================================================================
-- Met à jour updated_at à chaque modification de ligne.
--
-- Confier cet horodatage à la base plutôt qu'à l'application garantit qu'il
-- est juste quel que soit l'auteur de l'écriture : API, script de migration
-- ou psql à la main.
-- ===========================================================================

CREATE OR REPLACE FUNCTION dbo.fn_maj_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at := now();
    RETURN NEW;
END;
$$;

COMMENT ON FUNCTION dbo.fn_maj_updated_at() IS
    'Trigger BEFORE UPDATE : positionne updated_at à l''instant courant.';
