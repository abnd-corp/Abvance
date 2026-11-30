-- ===========================================================================
-- Utilisateurs, sans le mot de passe.
--
-- Vue de confort et garde-fou : tout ce qui n'a pas besoin de l'empreinte
-- bcrypt lit ici plutôt que la table. Une requête `SELECT *` sur cette vue ne
-- peut pas laisser fuiter le hash dans un log ou une réponse d'API.
-- ===========================================================================

CREATE OR REPLACE VIEW dbo.vw_utilisateur AS
SELECT
    u.id,
    u.email,
    u.nom_affichage,
    u.role,
    u.actif,
    u.derniere_connexion,
    u.created_at,
    u.updated_at
FROM dbo.utilisateur AS u;

COMMENT ON VIEW dbo.vw_utilisateur IS
    'Utilisateurs sans l''empreinte du mot de passe. À préférer à la table pour toute lecture.';

GRANT SELECT ON dbo.vw_utilisateur TO abvance_app, abvance_lecture;
