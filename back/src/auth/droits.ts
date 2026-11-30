import type { FastifyReply, FastifyRequest } from 'fastify';

import { utilisateurDeLaSession } from './routes.js';

export const ROLES = ['owner', 'admin', 'lead', 'dev', 'observateur', 'client'] as const;
export type Role = (typeof ROLES)[number];

export function estRole(valeur: unknown): valeur is Role {
  return typeof valeur === 'string' && (ROLES as readonly string[]).includes(valeur);
}

/**
 * Rôles autorisés à gérer les comptes.
 *
 * `owner` et `admin` seulement (§7). Un `lead` administre son projet, pas les
 * comptes de l'organisation.
 */
const GESTIONNAIRES: readonly Role[] = ['owner', 'admin'];

export function peutGererLesMembres(role: string): boolean {
  return (GESTIONNAIRES as readonly string[]).includes(role);
}

/**
 * Un administrateur ne peut ni créer ni promouvoir un `owner`.
 *
 * Sans cette règle, n'importe quel `admin` pourrait se hisser au rang qu'il
 * n'a pas le droit de révoquer, et rien ne distinguerait plus les deux rôles.
 * Seul un `owner` fait un `owner`.
 */
export function peutAttribuerLeRole(roleAuteur: string, roleCible: Role): boolean {
  if (roleCible === 'owner') return roleAuteur === 'owner';
  return peutGererLesMembres(roleAuteur);
}

/**
 * Garde de route : exige une session **et** le droit de gérer les comptes.
 *
 * C'est ici que se joue l'autorisation réelle, côté serveur, à chaque requête.
 * Ce que le front affiche ou masque n'a aucune valeur de protection.
 */
export async function exigerGestionMembres(requete: FastifyRequest, reponse: FastifyReply) {
  const utilisateur = await utilisateurDeLaSession(requete);

  if (!utilisateur) {
    return reponse.code(401).send({ erreur: 'Authentification requise.' });
  }

  if (!peutGererLesMembres(utilisateur.role)) {
    requete.log.warn({ id: utilisateur.id, role: utilisateur.role }, 'tentative de gestion des membres refusée');
    return reponse.code(403).send({ erreur: 'Droits insuffisants.' });
  }

  requete.utilisateur = utilisateur;
}
