const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export const ROLES = ['owner', 'admin', 'lead', 'dev', 'observateur', 'client'] as const;
export type Role = (typeof ROLES)[number];

/** Ce que chaque rôle donne le droit de faire, affiché à la création. */
export const DESCRIPTION_ROLE: Record<Role, string> = {
  owner: "Tout, y compris la suppression de l'organisation. Non révocable par un admin.",
  admin: "Gère projets, membres, clients et rôles. Ne peut pas supprimer l'organisation.",
  lead: 'Configure les tableaux, colonnes, étiquettes et jalons de son projet.',
  dev: 'Crée, modifie, déplace, commente et ferme les tickets.',
  observateur: 'Lecture seule sur le périmètre interne.',
  client: 'Crée des issues et suit leur avancement. Aucun accès interne.',
};

export interface Membre {
  id: string;
  email: string;
  nom_affichage: string;
  role: Role;
  actif: boolean;
  derniere_connexion: string | null;
  created_at: string;
}

export class ErreurApi extends Error {
  constructor(
    message: string,
    readonly statut: number,
  ) {
    super(message);
    this.name = 'ErreurApi';
  }
}

async function appeler<T>(chemin: string, options: RequestInit = {}): Promise<T> {
  let reponse: Response;

  try {
    reponse = await fetch(`${BASE}${chemin}`, {
      ...options,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...options.headers },
    });
  } catch {
    throw new ErreurApi("L'API est injoignable.", 0);
  }

  if (!reponse.ok) {
    const corps = (await reponse.json().catch(() => ({}))) as { erreur?: string };
    throw new ErreurApi(corps.erreur ?? `Erreur ${reponse.status}.`, reponse.status);
  }

  return reponse.json() as Promise<T>;
}

export async function listerMembres(): Promise<Membre[]> {
  const { membres } = await appeler<{ membres: Membre[] }>('/api/membres');
  return membres;
}

export interface NouveauMembre {
  email: string;
  nom_affichage: string;
  mot_de_passe: string;
  role: Role;
}

export async function creerMembre(donnees: NouveauMembre): Promise<Membre> {
  const { membre } = await appeler<{ membre: Membre }>('/api/membres', {
    method: 'POST',
    body: JSON.stringify(donnees),
  });

  return membre;
}

export async function modifierMembre(id: string, champs: { role?: Role; actif?: boolean }): Promise<Membre> {
  const { membre } = await appeler<{ membre: Membre }>(`/api/membres/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(champs),
  });

  return membre;
}

/**
 * Génère un mot de passe à donner au nouveau membre.
 *
 * `crypto.getRandomValues` et non `Math.random` : ce dernier est prévisible
 * et n'a rien à faire dans la production d'un secret.
 */
export function genererMotDePasse(longueur = 20): string {
  // Alphabet sans caractères ambigus (0/O, 1/l/I) : ce mot de passe sera
  // relu et retapé par un humain.
  const ALPHABET = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789-_';
  const octets = crypto.getRandomValues(new Uint8Array(longueur));

  return Array.from(octets, (o) => ALPHABET[o % ALPHABET.length]).join('');
}
