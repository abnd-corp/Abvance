<script setup lang="ts">
import IconeUi from './IconeUi.vue';
import type { NomIcone } from './icones';

/**
 * État vide des pages dont la route existe mais dont le contenu reste à
 * écrire. Les avoir dès maintenant permet d'éprouver la navigation complète
 * sans laisser croire qu'une fonctionnalité est disponible.
 */
defineProps<{
  titre: string;
  description: string;
  icone: NomIcone;
  /** Section des spécifications qui décrit cette page. */
  reference?: string;
}>();
</script>

<template>
  <div class="flex min-h-[60vh] flex-col items-center justify-center text-center">
    <div class="flex size-14 items-center justify-center rounded-xl bg-slate-100">
      <IconeUi :nom="icone" class="size-7 text-slate-400" />
    </div>

    <h2 class="mt-4 text-lg font-semibold text-slate-900">{{ titre }}</h2>
    <p class="mt-1.5 max-w-md text-sm text-slate-600">{{ description }}</p>

    <p v-if="reference" class="mt-4 rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs text-slate-500">
      {{ reference }}
    </p>
  </div>
</template>
