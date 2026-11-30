import jwt from 'jsonwebtoken';

import { config, enDeveloppement } from '../config.js';
import type { Utilisateur } from './utilisateurs.js';

/** Nom du cookie de session. */
export const COOKIE_SESSION = 'abv_session';

export interface ContenuJeton {
  sub: string;
  email: string;
  role: string;
}

export function signerJeton(utilisateur: Utilisateur, longue: boolean): string {
  const contenu: ContenuJeton = {
    sub: utilisateur.id,
    email: utilisateur.email,
    role: utilisateur.role,
  };

  return jwt.sign(contenu, config.jwtSecret, {
    expiresIn: longue ? config.sessionDureeLongue : config.sessionDuree,
  } as jwt.SignOptions);
}

export function lireJeton(jeton: string): ContenuJeton | null {
  try {
    return jwt.verify(jeton, config.jwtSecret) as ContenuJeton;
  } catch {
    // Signature invalide, jeton expiré ou malformé : dans tous les cas,
    // pas de session.
    return null;
  }
}

/**
 * Réglages du cookie de session.
 *
 * `httpOnly` le rend invisible au JavaScript de la page : même en cas de
 * faille XSS, le jeton ne peut pas être lu ni exfiltré. `sameSite: 'lax'`
 * bloque l'envoi du cookie depuis un site tiers, ce qui coupe le CSRF.
 *
 * `secure` est désactivé en développement parce que localhost est en HTTP ;
 * en production le cookie ne doit voyager qu'en HTTPS.
 */
export function optionsCookie(longue: boolean) {
  return {
    httpOnly: true,
    secure: !enDeveloppement,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: longue ? 30 * 24 * 3600 : 12 * 3600,
  };
}
