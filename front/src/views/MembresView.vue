<script setup lang="ts">
import { ref, onMounted } from 'vue';

import IconeUi from '@/components/IconeUi.vue';
import ModaleNouveauMembre from '@/components/ModaleNouveauMembre.vue';
import { listerMembres, modifierMembre, type Membre } from '@/api/membres';
import { useSession } from '@/composables/session';

const { utilisateur } = useSession();

const membres = ref<Membre[]>([]);
const chargement = ref(true);
const erreur = ref('');
const modaleOuverte = ref(false);
/** Identifiant du membre dont l'état est en cours de modification. */
const enCours = ref<string | null>(null);

async function charger() {
  chargement.value = true;
  erreur.value = '';

  try {
    membres.value = await listerMembres();
  } catch (err) {
    erreur.value = err instanceof Error ? err.message : 'Chargement impossible.';
  } finally {
    chargement.value = false;
  }
}

onMounted(charger);

function ajouter(membre: Membre) {
  membres.value.push(membre);
  modaleOuverte.value = false;
}

async function basculerActif(membre: Membre) {
  enCours.value = membre.id;
  erreur.value = '';

  try {
    const maj = await modifierMembre(membre.id, { actif: !membre.actif });
    const index = membres.value.findIndex((m) => m.id === maj.id);
    if (index !== -1) membres.value[index] = maj;
  } catch (err) {
    erreur.value = err instanceof Error ? err.message : 'Modification impossible.';
  } finally {
    enCours.value = null;
  }
}

const COULEURS_ROLE: Record<string, string> = {
  owner: 'bg-purple-50 text-purple-700',
  admin: 'bg-brand-50 text-brand-700',
  lead: 'bg-sky-50 text-sky-700',
  dev: 'bg-slate-100 text-slate-700',
  observateur: 'bg-slate-100 text-slate-500',
  client: 'bg-amber-50 text-amber-700',
};

function formaterDate(valeur: string | null): string {
  if (!valeur) return 'jamais';

  return new Date(valeur).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
</script>

<template>
  <div>
    <div class="mb-6 flex items-start justify-between gap-4">
      <div>
        <h2 class="text-xl font-semibold tracking-tight text-slate-900">Membres</h2>
        <p class="mt-1 text-sm text-slate-600">
          Les comptes autorisés à se connecter. Il n'y a pas d'inscription publique : les comptes sont créés ici.
        </p>
      </div>

      <button
        type="button"
        class="bg-brand-600 hover:bg-brand-700 focus-visible:outline-brand-600 flex shrink-0 items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
        @click="modaleOuverte = true"
      >
        <IconeUi nom="plus" class="size-4" />
        Nouveau membre
      </button>
    </div>

    <p v-if="erreur" class="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
      {{ erreur }}
    </p>

    <div class="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <p v-if="chargement" class="px-4 py-8 text-center text-sm text-slate-500">Chargement…</p>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 text-left text-xs tracking-wide text-slate-500 uppercase">
            <tr>
              <th scope="col" class="px-4 py-2.5 font-medium">Membre</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Rôle</th>
              <th scope="col" class="px-4 py-2.5 font-medium">État</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Dernière connexion</th>
              <th scope="col" class="px-4 py-2.5 text-right font-medium">Actions</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-100">
            <tr v-for="membre in membres" :key="membre.id" class="hover:bg-slate-50">
              <td class="px-4 py-3">
                <div class="flex items-center gap-3">
                  <span
                    class="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-600"
                  >
                    {{ membre.nom_affichage.slice(0, 2).toUpperCase() }}
                  </span>
                  <div class="min-w-0">
                    <p class="truncate font-medium text-slate-900">
                      {{ membre.nom_affichage }}
                      <span v-if="membre.id === utilisateur?.id" class="ml-1 text-xs font-normal text-slate-400">
                        (vous)
                      </span>
                    </p>
                    <p class="truncate text-xs text-slate-500">{{ membre.email }}</p>
                  </div>
                </div>
              </td>

              <td class="px-4 py-3">
                <span
                  class="rounded px-1.5 py-0.5 text-xs font-medium"
                  :class="COULEURS_ROLE[membre.role] ?? 'bg-slate-100 text-slate-700'"
                >
                  {{ membre.role }}
                </span>
              </td>

              <td class="px-4 py-3">
                <span
                  class="inline-flex items-center gap-1.5 text-xs"
                  :class="membre.actif ? 'text-emerald-700' : 'text-slate-400'"
                >
                  <span class="size-1.5 rounded-full" :class="membre.actif ? 'bg-emerald-500' : 'bg-slate-300'" />
                  {{ membre.actif ? 'actif' : 'désactivé' }}
                </span>
              </td>

              <td class="px-4 py-3 whitespace-nowrap text-slate-600">
                {{ formaterDate(membre.derniere_connexion) }}
              </td>

              <td class="px-4 py-3 text-right">
                <!--
                  Modifier son propre accès est refusé par le serveur : on ne
                  propose donc pas l'action, plutôt que de la laisser échouer.
                -->
                <button
                  v-if="membre.id !== utilisateur?.id"
                  type="button"
                  :disabled="enCours === membre.id"
                  class="rounded px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
                  @click="basculerActif(membre)"
                >
                  {{ membre.actif ? 'Désactiver' : 'Réactiver' }}
                </button>
                <span v-else class="text-xs text-slate-300">—</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <ModaleNouveauMembre v-if="modaleOuverte" @cree="ajouter" @fermer="modaleOuverte = false" />
  </div>
</template>
