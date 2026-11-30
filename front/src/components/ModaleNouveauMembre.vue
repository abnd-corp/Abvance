<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, useTemplateRef } from 'vue';

import IconeUi from './IconeUi.vue';
import { creerMembre, genererMotDePasse, DESCRIPTION_ROLE, ROLES, type Membre, type Role } from '@/api/membres';
import { useSession } from '@/composables/session';

const emit = defineEmits<{ cree: [membre: Membre]; fermer: [] }>();

const { utilisateur } = useSession();

const email = ref('');
const nom = ref('');
const motDePasse = ref(genererMotDePasse());
const role = ref<Role>('dev');

const enCours = ref(false);
const erreur = ref('');
const copie = ref(false);

const champNom = useTemplateRef<HTMLInputElement>('champNom');
onMounted(() => champNom.value?.focus());

/**
 * Seul un owner peut créer un owner : proposer le choix à un admin ne ferait
 * que provoquer un refus du serveur.
 */
const rolesDisponibles = computed(() => ROLES.filter((r) => r !== 'owner' || utilisateur.value?.role === 'owner'));

function fermerSiEchap(evenement: KeyboardEvent) {
  if (evenement.key === 'Escape') emit('fermer');
}

onMounted(() => document.addEventListener('keydown', fermerSiEchap));
onBeforeUnmount(() => document.removeEventListener('keydown', fermerSiEchap));

async function copier() {
  await navigator.clipboard.writeText(motDePasse.value).catch(() => {});
  copie.value = true;
  setTimeout(() => (copie.value = false), 2000);
}

async function soumettre() {
  if (enCours.value) return;
  erreur.value = '';
  enCours.value = true;

  try {
    const membre = await creerMembre({
      email: email.value.trim(),
      nom_affichage: nom.value.trim(),
      mot_de_passe: motDePasse.value,
      role: role.value,
    });

    emit('cree', membre);
  } catch (err) {
    erreur.value = err instanceof Error ? err.message : 'Création impossible.';
  } finally {
    enCours.value = false;
  }
}
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" @click.self="emit('fermer')">
    <div
      class="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-xl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titre-modale"
    >
      <header class="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
        <h2 id="titre-modale" class="font-semibold text-slate-900">Nouveau membre</h2>
        <button
          type="button"
          class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          aria-label="Fermer"
          @click="emit('fermer')"
        >
          <IconeUi nom="croix" class="size-5" />
        </button>
      </header>

      <form class="space-y-4 px-5 py-4" novalidate @submit.prevent="soumettre">
        <p v-if="erreur" class="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          {{ erreur }}
        </p>

        <div>
          <label for="nom" class="block text-sm font-medium text-slate-700">Nom affiché</label>
          <input
            id="nom"
            ref="champNom"
            v-model="nom"
            type="text"
            required
            class="focus:border-brand-500 focus:ring-brand-500/30 mt-1.5 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:ring-3 focus:outline-none"
            placeholder="Marie Lambert"
          />
        </div>

        <div>
          <label for="email-membre" class="block text-sm font-medium text-slate-700">E-mail</label>
          <input
            id="email-membre"
            v-model="email"
            type="email"
            autocomplete="off"
            required
            class="focus:border-brand-500 focus:ring-brand-500/30 mt-1.5 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:ring-3 focus:outline-none"
            placeholder="marie@exemple.fr"
          />
          <p class="mt-1 text-xs text-slate-500">Servira d'identifiant de connexion.</p>
        </div>

        <div>
          <label for="role" class="block text-sm font-medium text-slate-700">Rôle</label>
          <select
            id="role"
            v-model="role"
            class="focus:border-brand-500 focus:ring-brand-500/30 mt-1.5 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:ring-3 focus:outline-none"
          >
            <option v-for="r in rolesDisponibles" :key="r" :value="r">{{ r }}</option>
          </select>
          <p class="mt-1 text-xs text-slate-500">{{ DESCRIPTION_ROLE[role] }}</p>
        </div>

        <div>
          <label for="mdp-membre" class="block text-sm font-medium text-slate-700">Mot de passe initial</label>
          <div class="mt-1.5 flex gap-1.5">
            <input
              id="mdp-membre"
              v-model="motDePasse"
              type="text"
              autocomplete="off"
              spellcheck="false"
              required
              class="focus:border-brand-500 focus:ring-brand-500/30 block w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:ring-3 focus:outline-none"
            />
            <button
              type="button"
              class="shrink-0 rounded-md border border-slate-300 px-2.5 text-xs text-slate-600 transition-colors hover:bg-slate-50"
              title="Générer un nouveau mot de passe"
              @click="motDePasse = genererMotDePasse()"
            >
              Générer
            </button>
            <button
              type="button"
              class="shrink-0 rounded-md border border-slate-300 px-2.5 text-xs text-slate-600 transition-colors hover:bg-slate-50"
              @click="copier"
            >
              {{ copie ? 'Copié' : 'Copier' }}
            </button>
          </div>
          <!--
            Il n'y a pas d'envoi d'e-mail : le mot de passe doit être
            transmis de la main à la main, et ne sera plus affiché ensuite.
          -->
          <p class="mt-1 text-xs text-slate-500">
            12 caractères minimum. À transmettre au membre&nbsp;: il ne sera plus affiché.
          </p>
        </div>

        <div class="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            class="rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100"
            @click="emit('fermer')"
          >
            Annuler
          </button>
          <button
            type="submit"
            :disabled="enCours"
            class="bg-brand-600 hover:bg-brand-700 rounded-md px-3 py-2 text-sm font-medium text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60"
          >
            {{ enCours ? 'Création…' : 'Créer le membre' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
