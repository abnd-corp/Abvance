/**
 * Configuration lue au démarrage.
 *
 * Le processus refuse de démarrer si un secret manque : mieux vaut un échec
 * immédiat et lisible qu'une authentification qui se comporte mal en silence.
 */
function requis(nom: string): string {
  const valeur = process.env[nom];

  if (!valeur) {
    console.error(`✗ Variable d'environnement manquante : ${nom}`);
    process.exit(2);
  }

  return valeur;
}

const JWT_SECRET = requis('JWT_SECRET');

if (JWT_SECRET.length < 32) {
  console.error('✗ JWT_SECRET doit faire au moins 32 caractères.');
  process.exit(2);
}

export const config = {
  env: process.env.NODE_ENV ?? 'development',
  host: process.env.API_HOST ?? '0.0.0.0',
  port: Number(process.env.API_PORT ?? 3000),

  databaseUrl: requis('DATABASE_URL'),

  jwtSecret: JWT_SECRET,
  /** Durée de vie de la session. */
  sessionDuree: process.env.SESSION_DUREE ?? '12h',
  /** Version longue, quand « se souvenir de moi » est coché. */
  sessionDureeLongue: process.env.SESSION_DUREE_LONGUE ?? '30d',

  corsOrigines: (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
} as const;

export const enDeveloppement = config.env === 'development';
