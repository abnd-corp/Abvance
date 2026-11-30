/**
 * Appels d'authentification vers le service `back`.
 *
 * Le jeton de session vit dans un cookie HttpOnly posé par le serveur : il
 * n'est jamais manipulé ici, et reste invisible au JavaScript de la page.
 * D'où `credentials: 'include'` sur chaque appel — sans lui, le navigateur
 * n'enverrait pas le cookie vers une origine différente.
 */

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export interface Utilisateur {
  id: string;
  email: string;
  nom_affichage: string;
  role: string;
}

export type CodeErreurAuth =
  /** E-mail ou mot de passe incorrect. */
  | 'identifiants'
  /** Trop de tentatives. */
  | 'verrouille'
  /** L'API ne répond pas. */
  | 'indisponible'
  | 'inconnue';

export class ErreurAuth extends Error {
  constructor(
    message: string,
    readonly code: CodeErreurAuth,
  ) {
    super(message);
    this.name = 'ErreurAuth';
  }
}

async function appeler(chemin: string, options: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(`${BASE}${chemin}`, {
      ...options,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...options.headers },
    });
  } catch {
    throw new ErreurAuth("Le service d'authentification est injoignable.", 'indisponible');
  }
}

export async function connexion(email: string, motDePasse: string, seSouvenir: boolean): Promise<Utilisateur> {
  const reponse = await appeler('/api/auth/connexion', {
    method: 'POST',
    body: JSON.stringify({ email, mot_de_passe: motDePasse, se_souvenir: seSouvenir }),
  });

  if (reponse.ok) {
    const corps = (await reponse.json()) as { utilisateur: Utilisateur };
    return corps.utilisateur;
  }

  if (reponse.status === 401) {
    throw new ErreurAuth('E-mail ou mot de passe incorrect.', 'identifiants');
  }

  if (reponse.status === 429) {
    throw new ErreurAuth('Trop de tentatives. Réessayez dans quelques minutes.', 'verrouille');
  }

  const corps = (await reponse.json().catch(() => ({}))) as { erreur?: string };
  throw new ErreurAuth(corps.erreur ?? 'La connexion a échoué. Réessayez.', 'inconnue');
}

/** Relit la session en cours. Renvoie `null` si elle est absente ou expirée. */
export async function moi(): Promise<Utilisateur | null> {
  const reponse = await appeler('/api/auth/moi');
  if (!reponse.ok) return null;

  const corps = (await reponse.json()) as { utilisateur: Utilisateur };
  return corps.utilisateur;
}

export async function deconnexion(): Promise<void> {
  await appeler('/api/auth/deconnexion', { method: 'POST' }).catch(() => {
    // Même si l'appel échoue, le front doit repartir sur un état déconnecté.
  });
}
