<script setup lang="ts">
import { ref, watch } from 'vue';
import { RouterView } from 'vue-router';

import BarreLaterale from '@/components/BarreLaterale.vue';
import EnTete from '@/components/EnTete.vue';

/**
 * Ossature de l'application connectée : barre latérale à gauche, en-tête en
 * haut, contenu au centre.
 *
 * Le repli de la barre est conservé d'une visite à l'autre : c'est une
 * préférence d'affichage, la redemander à chaque chargement serait pénible.
 */
const CLE_REPLI = 'abvance.menu.replie';

const repliee = ref(localStorage.getItem(CLE_REPLI) === 'true');
const ouverteMobile = ref(false);

watch(repliee, (valeur) => localStorage.setItem(CLE_REPLI, String(valeur)));
</script>

<template>
  <div class="flex h-screen overflow-hidden bg-slate-50 font-sans">
    <BarreLaterale
      :repliee="repliee"
      :ouverte-mobile="ouverteMobile"
      @basculer-repli="repliee = !repliee"
      @fermer-mobile="ouverteMobile = false"
    />

    <div class="flex min-w-0 flex-1 flex-col">
      <EnTete :repliee="repliee" @ouvrir-mobile="ouverteMobile = true" />

      <!-- Zone de contenu : seule cette partie défile -->
      <main class="flex-1 overflow-y-auto">
        <div class="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <RouterView />
        </div>
      </main>
    </div>
  </div>
</template>
