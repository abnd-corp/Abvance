-- ===========================================================================
-- Crée un compte, ou met à jour le sien s'il existe déjà.
--
-- Le mot de passe entre en clair et ressort en empreinte bcrypt : le hachage
-- est fait ici, jamais par l'appelant. Un mot de passe déjà haché ne doit
-- donc pas être passé à cette procédure.
--
-- Coût bcrypt : 12. Assez lent pour décourager une attaque hors ligne, assez
-- rapide pour ne pas peser sur une connexion (~250 ms).
-- ===========================================================================

SET check_function_bodies = off;

CREATE OR REPLACE PROCEDURE dbo.sp_creer_utilisateur(
    p_email         citext,
    p_nom_affichage text,
    p_mot_de_passe  text,
    p_role          dbo.role_utilisateur DEFAULT 'dev'
)
LANGUAGE plpgsql
AS $$
BEGIN
    IF length(p_mot_de_passe) < 12 THEN
        RAISE EXCEPTION 'Le mot de passe doit faire au moins 12 caractères (§8.1).';
    END IF;

    INSERT INTO dbo.utilisateur (email, nom_affichage, mot_de_passe, role)
    VALUES (
        p_email,
        p_nom_affichage,
        crypt(p_mot_de_passe, gen_salt('bf', 12)),
        p_role
    )
    ON CONFLICT (email) DO UPDATE
        SET nom_affichage = EXCLUDED.nom_affichage,
            mot_de_passe  = EXCLUDED.mot_de_passe,
            role          = EXCLUDED.role;

    RAISE NOTICE 'compte % créé ou mis à jour', p_email;
END;
$$;

COMMENT ON PROCEDURE dbo.sp_creer_utilisateur(citext, text, text, dbo.role_utilisateur) IS
    'Crée un compte en hachant le mot de passe en bcrypt, ou le met à jour s''il existe.';
