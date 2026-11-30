import { ref, computed } from 'vue';

import { deconnexion as apiDeconnexion, moi, type Utilisateur } from '@/api/auth';

/**
 * Session courante, côté affichage.
 *
 * ⚠️ Cet état ne protège rien : il décide seulement de ce que l'interface
 * montre. L'autorisation réelle est tranchée par le serveur à chaque requête
 * — forcer cet état ne donnerait accès à aucune donnée supplémentaire.
 *
 * Le jeton lui-même n'est pas ici : il vit dans un cookie HttpOnly, hors de
 * portée du JavaScript. C'est ce qui le rend invulnérable au vol par XSS.
 */
const utilisateur = ref<Utilisateur | null>(null);
const chargee = ref(false);

export function useSession() {
  /**
   * Relit la session auprès du serveur.
   *
   * Appelée une fois au démarrage : c'est ce qui permet de rester connecté
   * après un rechargement de page, puisque rien n'est conservé côté client.
   */
  async function charger(): Promise<void> {
    utilisateur.value = await moi().catch(() => null);
    chargee.value = true;
  }

  function definir(compte: Utilisateur): void {
    utilisateur.value = compte;
    chargee.value = true;
  }

  async function fermer(): Promise<void> {
    await apiDeconnexion();
    utilisateur.value = null;
  }

  return {
    utilisateur: computed(() => utilisateur.value),
    authentifie: computed(() => utilisateur.value !== null),
    chargee: computed(() => chargee.value),
    charger,
    definir,
    fermer,
  };
}
