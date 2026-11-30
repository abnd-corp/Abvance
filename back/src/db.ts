import pg from 'pg';

import { config } from './config.js';

/**
 * Pool de connexions PostgreSQL.
 *
 * Toutes les requêtes passent par des requêtes paramétrées ($1, $2…) : la
 * valeur ne rejoint jamais le texte de la requête, ce qui ferme la porte à
 * l'injection SQL.
 */
export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

pool.on('error', (err) => {
  console.error('Erreur inattendue du pool PostgreSQL :', err);
});

export async function requete<T extends pg.QueryResultRow>(texte: string, valeurs: unknown[] = []): Promise<T[]> {
  const resultat = await pool.query<T>(texte, valeurs);
  return resultat.rows;
}

/** Vérifie que la base répond. Appelé au démarrage et par /health. */
export async function verifierConnexion(): Promise<boolean> {
  try {
    await pool.query('SELECT 1');
    return true;
  } catch {
    return false;
  }
}
