import bcrypt from 'bcryptjs';

import { requete } from '../db.js';

export interface Utilisateur {
  id: string;
  email: string;
  nom_affichage: string;
  role: string;
}

interface LigneAvecEmpreinte extends Utilisateur {
  mot_de_passe: string;
  actif: boolean;
}

/**
 * Empreinte utilisée quand aucun compte ne correspond à l'e-mail.
 *
 * Sans elle, une adresse inconnue répondrait immédiatement tandis qu'une
 * adresse connue prendrait le temps d'un calcul bcrypt. Cet écart de durée
 * suffit à énumérer les comptes existants : on compare donc toujours, même
 * dans le vide.
 */
const EMPREINTE_LEURRE = '$2b$12$C6UzMDM.H6dfI/f/IKcEe.pkiBUFTBHYHYQvSGaGWMlPBTZUPfL9C';

/**
 * Vérifie un couple e-mail / mot de passe.
 *
 * Renvoie `null` dans tous les cas d'échec — mot de passe faux, e-mail
 * inconnu, compte désactivé — sans jamais dire lequel. Distinguer ces cas
 * permettrait de savoir quelles adresses possèdent un compte.
 */
export async function verifierIdentifiants(email: string, motDePasse: string): Promise<Utilisateur | null> {
  const lignes = await requete<LigneAvecEmpreinte>(
    `SELECT id, email, nom_affichage, role, mot_de_passe, actif
       FROM dbo.utilisateur
      WHERE email = $1`,
    [email],
  );

  const compte = lignes[0];
  const correspond = await bcrypt.compare(motDePasse, compte?.mot_de_passe ?? EMPREINTE_LEURRE);

  if (!compte || !compte.actif || !correspond) return null;

  return {
    id: compte.id,
    email: compte.email,
    nom_affichage: compte.nom_affichage,
    role: compte.role,
  };
}

export async function enregistrerConnexion(id: string): Promise<void> {
  await requete('CALL dbo.sp_enregistrer_connexion($1)', [id]);
}

/** Lit un compte par son identifiant, sans jamais remonter l'empreinte. */
export async function parId(id: string): Promise<Utilisateur | null> {
  const lignes = await requete<Utilisateur>(
    `SELECT id, email, nom_affichage, role
       FROM dbo.vw_utilisateur
      WHERE id = $1 AND actif IS TRUE`,
    [id],
  );

  return lignes[0] ?? null;
}
