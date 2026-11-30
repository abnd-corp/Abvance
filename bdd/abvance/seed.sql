-- ===========================================================================
-- Compte administrateur initial.
--
-- Amorçage : la base est vide au premier démarrage, donc personne ne peut se
-- connecter, donc personne ne peut créer le premier compte. Ce fichier tranche
-- ce nœud.
--
-- L'e-mail et le mot de passe viennent de variables passées par
-- bdd/scripts/remonter.sh — rien n'est écrit en dur ici.
-- ===========================================================================

\set ON_ERROR_STOP on

CALL dbo.sp_creer_utilisateur(
    :'admin_email'::citext,
    :'admin_nom',
    :'admin_mot_de_passe',
    'owner'
);

-- `owner` et non `admin` : c'est le seul rôle qu'un administrateur ne peut pas
-- révoquer (§3.2). Le compte d'amorçage ne doit pas pouvoir être neutralisé
-- par un compte qu'il a lui-même créé.

SELECT
    email,
    nom_affichage,
    role,
    actif
FROM dbo.vw_utilisateur
ORDER BY created_at;
