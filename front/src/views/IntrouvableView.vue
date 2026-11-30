<script setup lang="ts">
import { useSession } from '@/composables/session';

const { authentifie } = useSession();
</script>

<template>
  <main class="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center font-sans">
    <p class="font-mono text-sm text-slate-400">404</p>
    <h1 class="mt-2 text-2xl font-semibold text-slate-900">Page introuvable</h1>
    <p class="mt-2 max-w-sm text-sm text-slate-600">Cette adresse ne correspond à aucune page.</p>

    <RouterLink
      :to="authentifie ? '/tableau-de-bord' : '/connexion'"
      class="bg-brand-600 hover:bg-brand-700 mt-6 rounded-md px-4 py-2 text-sm font-medium text-white transition-colors"
    >
      {{ authentifie ? 'Retour au tableau de bord' : 'Retour à la connexion' }}
    </RouterLink>
  </main>
</template>
