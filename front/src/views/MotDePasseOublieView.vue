<script setup lang="ts">
import { ref } from 'vue';

const email = ref('');
const envoye = ref(false);
const erreur = ref('');

/**
 * La confirmation est **toujours** la même, que l'adresse existe ou non.
 * Répondre « compte inconnu » transformerait ce formulaire en outil de
 * vérification d'adresses.
 */
function soumettre() {
  erreur.value = '';

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    erreur.value = "Cette adresse e-mail n'est pas valide.";
    return;
  }

  // TODO : appeler POST /api/v1/auth/mot-de-passe-oublie quand le back existera.
  envoye.value = true;
}
</script>

<template>
  <main class="flex min-h-screen flex-col items-center justify-center bg-slate-100 px-4 py-12 font-sans">
    <div class="mb-6 flex flex-col items-center">
      <img src="/favicon.svg" alt="" class="size-12" />
      <h1 class="mt-3 text-2xl font-semibold tracking-tight text-slate-900">abvance</h1>
    </div>

    <div class="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <template v-if="!envoye">
        <h2 class="text-lg font-semibold text-slate-900">Mot de passe oublié</h2>
        <p class="mt-2 text-sm text-slate-600">
          Indiquez votre e-mail : vous recevrez un lien pour choisir un nouveau mot de passe.
        </p>

        <form class="mt-5 space-y-4" novalidate @submit.prevent="soumettre">
          <div>
            <label for="email" class="block text-sm font-medium text-slate-700">E-mail</label>
            <input
              id="email"
              v-model="email"
              type="email"
              autocomplete="email"
              required
              :aria-invalid="Boolean(erreur)"
              class="focus:border-brand-500 focus:ring-brand-500/30 mt-1.5 block w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:ring-3 focus:outline-none"
              :class="erreur && 'border-red-400'"
              placeholder="vous@exemple.fr"
            />
            <p v-if="erreur" class="mt-1.5 text-sm text-red-700">{{ erreur }}</p>
          </div>

          <button
            type="submit"
            class="bg-brand-600 hover:bg-brand-700 focus-visible:outline-brand-600 w-full rounded-md px-4 py-2.5 font-medium text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            Envoyer le lien
          </button>
        </form>
      </template>

      <template v-else>
        <h2 class="text-lg font-semibold text-slate-900">Vérifiez votre boîte mail</h2>
        <p class="mt-2 text-sm text-slate-600">
          Si un compte est associé à <span class="font-medium text-slate-900">{{ email }}</span
          >, un lien de réinitialisation vient d'être envoyé.
        </p>
      </template>

      <RouterLink
        :to="{ name: 'connexion' }"
        class="text-brand-600 hover:text-brand-700 mt-5 block text-center text-sm hover:underline"
      >
        Retour à la connexion
      </RouterLink>
    </div>
  </main>
</template>
