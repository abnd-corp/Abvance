<script setup lang="ts">
import { ref, useTemplateRef, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { connexion, ErreurAuth } from '@/api/auth';
import { useSession } from '@/composables/session';

const route = useRoute();
const router = useRouter();
const { definir } = useSession();

const email = ref('');
const motDePasse = ref('');
const seSouvenir = ref(false);

const enCours = ref(false);
const erreurGlobale = ref('');
const erreurs = ref<{ email?: string; motDePasse?: string }>({});

const champEmail = useTemplateRef<HTMLInputElement>('champEmail');
onMounted(() => champEmail.value?.focus());

/**
 * Validation volontairement souple sur l'e-mail : un seul `@` entouré de
 * caractères suffit. Vouloir valider une adresse par expression régulière
 * finit toujours par rejeter des adresses valides — c'est le serveur qui
 * tranche réellement.
 */
function valider(): boolean {
  erreurs.value = {};

  if (!email.value.trim()) {
    erreurs.value.email = 'Renseignez votre e-mail.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    erreurs.value.email = "Cette adresse e-mail n'est pas valide.";
  }

  if (!motDePasse.value) {
    erreurs.value.motDePasse = 'Renseignez votre mot de passe.';
  }

  return Object.keys(erreurs.value).length === 0;
}

async function soumettre() {
  erreurGlobale.value = '';
  if (!valider() || enCours.value) return;

  enCours.value = true;

  try {
    const utilisateur = await connexion(email.value.trim(), motDePasse.value, seSouvenir.value);
    definir(utilisateur);

    // Retour à la page demandée avant la redirection, si elle existe.
    const suite = (route.query.suite as string | undefined) ?? '/tableau-de-bord';
    await router.push(suite);
  } catch (err) {
    erreurGlobale.value =
      err instanceof ErreurAuth ? err.message : 'La connexion a échoué. Réessayez dans un instant.';
    // Le mot de passe n'a aucune raison de rester dans le champ après un échec.
    motDePasse.value = '';
  } finally {
    enCours.value = false;
  }
}
</script>

<template>
  <main class="flex min-h-screen flex-col items-center justify-center bg-slate-100 px-4 py-12 font-sans">
    <!-- En-tête : logo et nom du produit -->
    <div class="mb-6 flex flex-col items-center">
      <img src="/favicon.svg" alt="" class="size-12" />
      <h1 class="mt-3 text-2xl font-semibold tracking-tight text-slate-900">abvance</h1>
      <p class="mt-1 text-sm text-slate-500">Gestion de tickets</p>
    </div>

    <!-- Carte de connexion -->
    <div class="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <h2 class="text-lg font-semibold text-slate-900">Connexion</h2>

      <!-- Erreur renvoyée par le serveur -->
      <p
        v-if="erreurGlobale"
        class="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
        role="alert"
        aria-live="polite"
      >
        {{ erreurGlobale }}
      </p>

      <form class="mt-5 space-y-4" novalidate @submit.prevent="soumettre">
        <!-- E-mail -->
        <div>
          <label for="email" class="block text-sm font-medium text-slate-700">E-mail</label>
          <input
            id="email"
            ref="champEmail"
            v-model="email"
            type="email"
            name="email"
            autocomplete="email"
            required
            :aria-invalid="Boolean(erreurs.email)"
            :aria-describedby="erreurs.email ? 'erreur-email' : undefined"
            class="focus:border-brand-500 focus:ring-brand-500/30 mt-1.5 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:ring-3 focus:outline-none"
            :class="erreurs.email && 'border-red-400'"
            placeholder="vous@exemple.fr"
          />
          <p v-if="erreurs.email" id="erreur-email" class="mt-1.5 text-sm text-red-700">
            {{ erreurs.email }}
          </p>
        </div>

        <!-- Mot de passe -->
        <div>
          <label for="motdepasse" class="block text-sm font-medium text-slate-700">Mot de passe</label>
          <input
            id="motdepasse"
            v-model="motDePasse"
            type="password"
            name="password"
            autocomplete="current-password"
            required
            :aria-invalid="Boolean(erreurs.motDePasse)"
            :aria-describedby="erreurs.motDePasse ? 'erreur-motdepasse' : undefined"
            class="focus:border-brand-500 focus:ring-brand-500/30 mt-1.5 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:ring-3 focus:outline-none"
            :class="erreurs.motDePasse && 'border-red-400'"
          />
          <p v-if="erreurs.motDePasse" id="erreur-motdepasse" class="mt-1.5 text-sm text-red-700">
            {{ erreurs.motDePasse }}
          </p>
        </div>

        <!-- Options -->
        <div class="flex items-center justify-between pt-1">
          <label class="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
            <input
              v-model="seSouvenir"
              type="checkbox"
              class="text-brand-600 focus:ring-brand-500/30 size-4 rounded border-slate-300 focus:ring-3"
            />
            Se souvenir de moi
          </label>

          <RouterLink
            :to="{ name: 'mot-de-passe-oublie' }"
            class="text-brand-600 hover:text-brand-700 text-sm hover:underline"
          >
            Mot de passe oublié ?
          </RouterLink>
        </div>

        <button
          type="submit"
          :disabled="enCours"
          class="bg-brand-600 hover:bg-brand-700 focus-visible:outline-brand-600 flex w-full items-center justify-center gap-2 rounded-md px-4 py-2.5 font-medium text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <svg v-if="enCours" class="size-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
          {{ enCours ? 'Connexion…' : 'Se connecter' }}
        </button>
      </form>
    </div>

    <!--
      Pas d'inscription publique : les comptes sont créés par
      l'administrateur de l'organisation.
    -->
    <p class="mt-6 max-w-sm text-center text-sm text-slate-500">
      L'accès à abvance se fait sur invitation. Contactez l'administrateur de votre organisation si vous n'avez pas
      encore de compte.
    </p>
  </main>
</template>
