import bcrypt from 'bcryptjs';
import type { FastifyInstance } from 'fastify';

import { requete } from '../db.js';
import { estRole, exigerGestionMembres, peutAttribuerLeRole, type Role } from '../auth/droits.js';

/**
 * Coût bcrypt. 12 est le même que celui du seed SQL : assez lent pour
 * décourager une attaque hors ligne, assez rapide pour ne pas peser sur une
 * connexion (~250 ms).
 */
const COUT_BCRYPT = 12;

/** §8.1 des spécifications : 12 caractères minimum. */
const LONGUEUR_MIN_MOT_DE_PASSE = 12;

interface Membre {
  id: string;
  email: string;
  nom_affichage: string;
  role: string;
  actif: boolean;
  derniere_connexion: string | null;
  created_at: string;
}

interface CorpsCreation {
  email?: unknown;
  nom_affichage?: unknown;
  mot_de_passe?: unknown;
  role?: unknown;
}

interface CorpsModification {
  role?: unknown;
  actif?: unknown;
}

const MOTIF_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function routesMembres(app: FastifyInstance) {
  /**
   * GET /api/membres
   * Liste les comptes.
   */
  app.get('/api/membres', { preHandler: exigerGestionMembres }, async () => {
    // Lecture par la vue : l'empreinte du mot de passe n'est pas exposée,
    // même par accident.
    const membres = await requete<Membre>(
      `SELECT id, email, nom_affichage, role, actif, derniere_connexion, created_at
         FROM dbo.vw_utilisateur
        ORDER BY created_at`,
    );

    return { membres };
  });

  /**
   * POST /api/membres
   * Crée un compte.
   */
  app.post('/api/membres', { preHandler: exigerGestionMembres }, async (req, reponse) => {
    const auteur = req.utilisateur!;
    const { email, nom_affichage, mot_de_passe, role } = (req.body ?? {}) as CorpsCreation;

    // --- Validation ---------------------------------------------------------
    if (typeof email !== 'string' || !MOTIF_EMAIL.test(email.trim())) {
      return reponse.code(400).send({ erreur: "L'adresse e-mail n'est pas valide." });
    }

    if (typeof nom_affichage !== 'string' || !nom_affichage.trim()) {
      return reponse.code(400).send({ erreur: 'Le nom affiché est requis.' });
    }

    if (typeof mot_de_passe !== 'string' || mot_de_passe.length < LONGUEUR_MIN_MOT_DE_PASSE) {
      return reponse
        .code(400)
        .send({ erreur: `Le mot de passe doit faire au moins ${LONGUEUR_MIN_MOT_DE_PASSE} caractères.` });
    }

    const roleDemande: Role = estRole(role) ? role : 'dev';

    if (!peutAttribuerLeRole(auteur.role, roleDemande)) {
      return reponse.code(403).send({ erreur: `Vous ne pouvez pas attribuer le rôle « ${roleDemande} ».` });
    }

    // --- Création -----------------------------------------------------------
    // Le hachage se fait ici, pas en base : le mot de passe en clair ne quitte
    // jamais ce processus et ne peut donc pas se retrouver dans les journaux
    // de requêtes de PostgreSQL.
    const empreinte = await bcrypt.hash(mot_de_passe, COUT_BCRYPT);

    try {
      const lignes = await requete<Membre>(
        `INSERT INTO dbo.utilisateur (email, nom_affichage, mot_de_passe, role)
              VALUES ($1, $2, $3, $4)
           RETURNING id, email, nom_affichage, role, actif, derniere_connexion, created_at`,
        [email.trim(), nom_affichage.trim(), empreinte, roleDemande],
      );

      req.log.info({ auteur: auteur.id, cree: lignes[0]?.id, role: roleDemande }, 'membre créé');

      return reponse.code(201).send({ membre: lignes[0] });
    } catch (err) {
      // 23505 = violation de contrainte d'unicité, ici forcément l'e-mail.
      if ((err as { code?: string }).code === '23505') {
        return reponse.code(409).send({ erreur: 'Un compte existe déjà avec cette adresse e-mail.' });
      }

      throw err;
    }
  });

  /**
   * PATCH /api/membres/:id
   * Change le rôle ou l'état actif d'un compte.
   */
  app.patch<{ Params: { id: string } }>(
    '/api/membres/:id',
    { preHandler: exigerGestionMembres },
    async (req, reponse) => {
      const auteur = req.utilisateur!;
      const { id } = req.params;
      const { role, actif } = (req.body ?? {}) as CorpsModification;

      // Se désactiver soi-même, ou se retirer ses propres droits, revient à
      // s'enfermer dehors — et potentiellement à laisser l'instance sans
      // aucun administrateur.
      if (id === auteur.id && (actif === false || (estRole(role) && role !== auteur.role))) {
        return reponse.code(400).send({ erreur: 'Vous ne pouvez pas modifier votre propre accès.' });
      }

      const cibles = await requete<{ role: string }>('SELECT role FROM dbo.vw_utilisateur WHERE id = $1', [id]);
      const cible = cibles[0];

      if (!cible) {
        return reponse.code(404).send({ erreur: 'Compte introuvable.' });
      }

      // Un admin ne touche pas à un owner : sinon il pourrait désactiver
      // celui-là même qui a autorité sur lui.
      if (cible.role === 'owner' && auteur.role !== 'owner') {
        return reponse.code(403).send({ erreur: 'Seul un owner peut modifier un compte owner.' });
      }

      if (role !== undefined) {
        if (!estRole(role)) {
          return reponse.code(400).send({ erreur: 'Rôle inconnu.' });
        }

        if (!peutAttribuerLeRole(auteur.role, role)) {
          return reponse.code(403).send({ erreur: `Vous ne pouvez pas attribuer le rôle « ${role} ».` });
        }
      }

      const lignes = await requete<Membre>(
        `UPDATE dbo.utilisateur
            SET role  = COALESCE($2, role),
                actif = COALESCE($3, actif)
          WHERE id = $1
      RETURNING id, email, nom_affichage, role, actif, derniere_connexion, created_at`,
        [id, estRole(role) ? role : null, typeof actif === 'boolean' ? actif : null],
      );

      req.log.info({ auteur: auteur.id, modifie: id, role, actif }, 'membre modifié');

      return { membre: lignes[0] };
    },
  );
}
