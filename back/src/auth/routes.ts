import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

import { COOKIE_SESSION, lireJeton, optionsCookie, signerJeton } from './jetons.js';
import { enregistrerConnexion, parId, verifierIdentifiants } from './utilisateurs.js';

interface CorpsConnexion {
  email?: unknown;
  mot_de_passe?: unknown;
  se_souvenir?: unknown;
}

/**
 * Message unique pour tout échec d'authentification.
 *
 * Ne jamais préciser si c'est l'e-mail ou le mot de passe qui est en cause :
 * la différence transformerait le formulaire en outil de vérification
 * d'adresses.
 */
const ECHEC = 'E-mail ou mot de passe incorrect.';

export async function routesAuth(app: FastifyInstance) {
  /**
   * POST /api/auth/connexion
   * Vérifie les identifiants et pose le cookie de session.
   */
  app.post(
    '/api/auth/connexion',
    {
      // Limite basse et spécifique : c'est la route qu'on attaque en force
      // brute. Le plafond global de l'application serait bien trop permissif.
      config: {
        rateLimit: { max: 10, timeWindow: '5 minutes' },
      },
    },
    async (requete, reponse) => {
      const { email, mot_de_passe, se_souvenir } = (requete.body ?? {}) as CorpsConnexion;

      if (typeof email !== 'string' || typeof mot_de_passe !== 'string' || !email.trim() || !mot_de_passe) {
        return reponse.code(400).send({ erreur: 'E-mail et mot de passe sont requis.' });
      }

      const utilisateur = await verifierIdentifiants(email.trim(), mot_de_passe);

      if (!utilisateur) {
        requete.log.warn({ email: email.trim() }, 'échec de connexion');
        return reponse.code(401).send({ erreur: ECHEC });
      }

      const longue = se_souvenir === true;
      const jeton = signerJeton(utilisateur, longue);

      await enregistrerConnexion(utilisateur.id);
      requete.log.info({ id: utilisateur.id }, 'connexion réussie');

      return reponse.setCookie(COOKIE_SESSION, jeton, optionsCookie(longue)).send({
        utilisateur: {
          id: utilisateur.id,
          email: utilisateur.email,
          nom_affichage: utilisateur.nom_affichage,
          role: utilisateur.role,
        },
      });
    },
  );

  /**
   * GET /api/auth/moi
   * Renvoie le compte de la session en cours.
   */
  app.get('/api/auth/moi', async (requete, reponse) => {
    const utilisateur = await utilisateurDeLaSession(requete);

    if (!utilisateur) {
      return reponse.code(401).send({ erreur: 'Session absente ou expirée.' });
    }

    return reponse.send({ utilisateur });
  });

  /**
   * POST /api/auth/deconnexion
   * Efface le cookie de session.
   */
  app.post('/api/auth/deconnexion', async (_requete, reponse) => {
    return reponse.clearCookie(COOKIE_SESSION, { path: '/' }).send({ ok: true });
  });
}

/**
 * Relit l'utilisateur de la session à partir du cookie.
 *
 * Le compte est **rechargé depuis la base** à chaque appel, jamais reconstruit
 * depuis le contenu du jeton : un compte désactivé ou dont le rôle a changé
 * doit en subir l'effet immédiatement, sans attendre l'expiration du jeton.
 */
export async function utilisateurDeLaSession(requete: FastifyRequest) {
  const jeton = requete.cookies[COOKIE_SESSION];
  if (!jeton) return null;

  const contenu = lireJeton(jeton);
  if (!contenu) return null;

  return parId(contenu.sub);
}

/** Refuse la requête si aucune session valide n'est présente. */
export async function exigerSession(requete: FastifyRequest, reponse: FastifyReply) {
  const utilisateur = await utilisateurDeLaSession(requete);

  if (!utilisateur) {
    return reponse.code(401).send({ erreur: 'Authentification requise.' });
  }

  requete.utilisateur = utilisateur;
}
