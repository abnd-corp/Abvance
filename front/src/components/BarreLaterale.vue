<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import IconeUi from './IconeUi.vue';
import type { NomIcone } from './icones';
import { useSession } from '@/composables/session';

const props = defineProps<{
  /** Repliée : la barre n'affiche plus que les icônes. */
  repliee: boolean;
  /** Ouverte en superposition sur petit écran. */
  ouverteMobile: boolean;
}>();

const emit = defineEmits<{
  basculerRepli: [];
  fermerMobile: [];
}>();

const route = useRoute();
const { utilisateur } = useSession();

interface Entree {
  nom: string;
  vers: string;
  icone: NomIcone;
}

interface Section {
  titre?: string;
  entrees: Entree[];
  /** Rôles autorisés à voir la section. Absent : visible de tous. */
  roles?: readonly string[];
}

/**
 * Navigation calquée sur le modèle des spécifications : les projets portent
 * les tickets, les clients commandent les projets, et l'administration
 * regroupe ce qui relève de l'organisation.
 */
const toutesLesSections: Section[] = [
  {
    entrees: [
      { nom: 'Tableau de bord', vers: '/tableau-de-bord', icone: 'grille' },
      { nom: 'Mes tickets', vers: '/mes-tickets', icone: 'ticket' },
      { nom: 'Projets', vers: '/projets', icone: 'dossier' },
      { nom: 'Clients', vers: '/clients', icone: 'batiment' },
    ],
  },
  {
    titre: 'Administration',
    roles: ['owner', 'admin'],
    entrees: [
      { nom: 'Membres', vers: '/membres', icone: 'membres' },
      { nom: "Journal d'audit", vers: '/audit', icone: 'bouclier' },
      { nom: 'Paramètres', vers: '/parametres', icone: 'reglages' },
    ],
  },
];

/**
 * Masquer une section relève du confort, pas de la sécurité : l'API refuse
 * de toute façon un accès non autorisé. Inutile d'afficher une entrée qui ne
 * mènerait qu'à un message d'erreur.
 */
const sections = computed(() =>
  toutesLesSections.filter((s) => !s.roles || s.roles.includes(utilisateur.value?.role ?? '')),
);

const largeur = computed(() => (props.repliee ? 'lg:w-16' : 'lg:w-64'));

/**
 * Une entrée reste active sur ses sous-routes : `/projets/abv/tickets` doit
 * garder « Projets » en surbrillance.
 */
function estActif(vers: string): boolean {
  return route.path === vers || route.path.startsWith(`${vers}/`);
}
</script>

<template>
  <!-- Voile derrière la barre, sur petit écran uniquement -->
  <div
    v-if="ouverteMobile"
    class="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
    aria-hidden="true"
    @click="emit('fermerMobile')"
  />

  <aside
    class="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-[width,transform] duration-200 lg:static lg:translate-x-0"
    :class="[largeur, ouverteMobile ? 'translate-x-0' : '-translate-x-full']"
  >
    <!-- Identité -->
    <div class="flex h-14 shrink-0 items-center gap-2.5 border-b border-slate-200 px-3">
      <img src="/favicon.svg" alt="" class="size-7 shrink-0" />
      <span v-if="!repliee" class="truncate font-semibold text-slate-900">abvance</span>

      <button
        type="button"
        class="ml-auto rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
        aria-label="Fermer le menu"
        @click="emit('fermerMobile')"
      >
        <IconeUi nom="croix" class="size-5" />
      </button>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 overflow-y-auto px-2 py-3" aria-label="Navigation principale">
      <div v-for="(section, i) in sections" :key="i" :class="i > 0 && 'mt-6'">
        <p
          v-if="section.titre && !repliee"
          class="px-2.5 pb-1.5 text-xs font-semibold tracking-wide text-slate-400 uppercase"
        >
          {{ section.titre }}
        </p>
        <!-- Repliée, un simple trait remplace le titre de section -->
        <div v-else-if="section.titre" class="mx-2 mb-2 border-t border-slate-200" />

        <ul class="space-y-0.5">
          <li v-for="entree in section.entrees" :key="entree.vers">
            <RouterLink
              :to="entree.vers"
              class="group flex items-center gap-3 rounded-md px-2.5 py-2 text-sm transition-colors"
              :class="
                estActif(entree.vers)
                  ? 'bg-brand-50 text-brand-700 font-medium'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              "
              :aria-current="estActif(entree.vers) ? 'page' : undefined"
              :title="repliee ? entree.nom : undefined"
              @click="emit('fermerMobile')"
            >
              <IconeUi
                :nom="entree.icone"
                class="size-5 shrink-0"
                :class="estActif(entree.vers) ? 'text-brand-600' : 'text-slate-400 group-hover:text-slate-600'"
              />
              <span v-if="!repliee" class="truncate">{{ entree.nom }}</span>
            </RouterLink>
          </li>
        </ul>
      </div>
    </nav>

    <!-- Pied : repli de la barre -->
    <div class="hidden shrink-0 border-t border-slate-200 p-2 lg:block">
      <button
        type="button"
        class="flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
        :title="repliee ? 'Déplier le menu' : undefined"
        @click="emit('basculerRepli')"
      >
        <IconeUi :nom="repliee ? 'chevron-droite' : 'chevron-gauche'" class="size-5 shrink-0 text-slate-400" />
        <span v-if="!repliee">Replier le menu</span>
      </button>
    </div>
  </aside>
</template>
