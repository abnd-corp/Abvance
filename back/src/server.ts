import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';

import { config, enDeveloppement } from './config.js';
import { verifierConnexion, pool } from './db.js';
import { routesAuth } from './auth/routes.js';
import { routesMembres } from './membres/routes.js';
import type { Utilisateur } from './auth/utilisateurs.js';

const app = Fastify({
  logger: {
    level: process.env.LOG_LEVEL ?? 'info',
    ...(enDeveloppement ? { transport: { target: 'pino-pretty', options: { translateTime: 'HH:MM:ss' } } } : {}),
    // Un cookie de session dans un fichier de log est un compte compromis.
    redact: ['req.headers.cookie', 'req.headers.authorization', 'res.headers["set-cookie"]'],
  },
});

await app.register(helmet);

await app.register(cors, {
  origin: config.corsOrigines,
  // Indispensable pour que le navigateur accepte de poser et renvoyer
  // le cookie de session sur une origine différente.
  credentials: true,
});

await app.register(cookie);

await app.register(rateLimit, {
  max: 300,
  timeWindow: '1 minute',
});

// --- Sondes ---------------------------------------------------------------

app.get('/health', async () => ({ statut: 'ok', service: 'abvance-back' }));

app.get('/ready', async (_requete, reponse) => {
  const bdd = await verifierConnexion();

  if (!bdd) return reponse.code(503).send({ statut: 'degrade', checks: { bdd: false } });

  return { statut: 'pret', checks: { bdd: true } };
});

// --- Routes ---------------------------------------------------------------

await app.register(routesAuth);
await app.register(routesMembres);

// --- Démarrage ------------------------------------------------------------

// Échouer maintenant plutôt qu'à la première tentative de connexion d'un
// utilisateur : le message est bien plus clair au démarrage.
if (!(await verifierConnexion())) {
  app.log.error('PostgreSQL est injoignable. Vérifiez DATABASE_URL et le service bdd.');
  process.exit(1);
}

app.log.info('PostgreSQL connecté');

// Arrêt propre : on laisse les requêtes en cours se terminer.
for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.on(signal, async () => {
    app.log.info({ signal }, 'arrêt demandé');
    await app.close();
    await pool.end();
    process.exit(0);
  });
}

try {
  await app.listen({ host: config.host, port: config.port });
} catch (err) {
  app.log.error({ err }, "impossible de démarrer l'API");
  process.exit(1);
}

declare module 'fastify' {
  interface FastifyRequest {
    utilisateur?: Utilisateur;
  }
}
