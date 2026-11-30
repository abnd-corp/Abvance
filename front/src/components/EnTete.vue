<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import IconeUi from './IconeUi.vue';
import { useSession } from '@/composables/session';

defineProps<{ repliee: boolean }>();
const emit = defineEmits<{ ouvrirMobile: [] }>();

const route = useRoute();
const router = useRouter();
const { utilisateur, fermer } = useSession();

const initiales = computed(() =>
  (utilisateur.value?.nom_affichage ?? '')
    .split(' ')
    .slice(0, 2)
    .map((mot) => mot[0]?.toUpperCase() ?? '')
    .join(''),
);

/** Fil d'Ariane construit depuis le titre de la route courante. */
const fil = computed(() => (route.meta.titre as string | undefined) ?? '');

const menuOuvert = ref(false);
const conteneurMenu = ref<HTMLElement | null>(null);

function fermerSiDehors(evenement: MouseEvent) {
  if (!conteneurMenu.value?.contains(evenement.target as Node)) menuOuvert.value = false;
}

function fermerSiEchap(evenement: KeyboardEvent) {
  if (evenement.key === 'Escape') menuOuvert.value = false;
}

onMounted(() => {
  document.addEventListener('click', fermerSiDehors);
  document.addEventListener('keydown', fermerSiEchap);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', fermerSiDehors);
  document.removeEventListener('keydown', fermerSiEchap);
});

async function deconnexion() {
  menuOuvert.value = false;
  // Le serveur efface le cookie de session : vider l'état local ne suffirait
  // pas, la session resterait valide côté API.
  await fermer();
  await router.push({ name: 'connexion' });
}
</script>

<template>
  <header class="flex h-14 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4">
    <!-- Ouverture du menu, petit écran -->
    <button
      type="button"
      class="rounded p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
      aria-label="Ouvrir le menu"
      @click="emit('ouvrirMobile')"
    >
      <IconeUi nom="menu" class="size-5" />
    </button>

    <!-- Fil d'Ariane -->
    <nav aria-label="Fil d'Ariane" class="min-w-0">
      <h1 class="truncate font-medium text-slate-900">{{ fil }}</h1>
    </nav>

    <div class="ml-auto flex items-center gap-1.5">
      <!-- Recherche -->
      <div class="relative hidden md:block">
        <IconeUi nom="recherche" class="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          placeholder="Rechercher…"
          aria-label="Rechercher"
          class="focus:border-brand-500 focus:ring-brand-500/30 w-56 rounded-md border border-slate-300 py-1.5 pr-3 pl-8 text-sm placeholder:text-slate-400 focus:ring-3 focus:outline-none"
        />
      </div>

      <!-- Création rapide -->
      <button
        type="button"
        class="bg-brand-600 hover:bg-brand-700 focus-visible:outline-brand-600 flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <IconeUi nom="plus" class="size-4" />
        <span class="hidden sm:inline">Nouveau</span>
      </button>

      <!-- Notifications -->
      <button
        type="button"
        class="relative rounded p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        aria-label="Notifications"
      >
        <IconeUi nom="cloche" class="size-5" />
        <span class="absolute top-1.5 right-1.5 size-2 rounded-full bg-red-500 ring-2 ring-white" />
      </button>

      <!-- Menu utilisateur -->
      <div ref="conteneurMenu" class="relative">
        <button
          type="button"
          class="flex items-center gap-1.5 rounded-full p-0.5 hover:bg-slate-100"
          :aria-expanded="menuOuvert"
          aria-haspopup="menu"
          aria-label="Menu du compte"
          @click="menuOuvert = !menuOuvert"
        >
          <span
            class="bg-brand-600 flex size-8 items-center justify-center rounded-full text-xs font-semibold text-white"
          >
            {{ initiales }}
          </span>
          <IconeUi nom="chevron-bas" class="size-4 text-slate-400" />
        </button>

        <div
          v-if="menuOuvert"
          role="menu"
          class="absolute right-0 z-50 mt-1.5 w-60 rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
        >
          <div class="border-b border-slate-100 px-3 py-2.5">
            <p class="truncate text-sm font-medium text-slate-900">{{ utilisateur?.nom_affichage }}</p>
            <p class="truncate text-xs text-slate-500">{{ utilisateur?.email }}</p>
            <span
              class="bg-brand-50 text-brand-700 mt-1.5 inline-block rounded px-1.5 py-0.5 text-xs font-medium capitalize"
            >
              {{ utilisateur?.role }}
            </span>
          </div>

          <RouterLink
            to="/profil"
            role="menuitem"
            class="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
            @click="menuOuvert = false"
          >
            <IconeUi nom="utilisateur" class="size-4 text-slate-400" />
            Mon profil
          </RouterLink>

          <RouterLink
            to="/parametres"
            role="menuitem"
            class="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
            @click="menuOuvert = false"
          >
            <IconeUi nom="reglages" class="size-4 text-slate-400" />
            Paramètres
          </RouterLink>

          <button
            type="button"
            role="menuitem"
            class="flex w-full items-center gap-2.5 border-t border-slate-100 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
            @click="deconnexion"
          >
            <IconeUi nom="deconnexion" class="size-4 text-slate-400" />
            Se déconnecter
          </button>
        </div>
      </div>
    </div>
  </header>
</template>
