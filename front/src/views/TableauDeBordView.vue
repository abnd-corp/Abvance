<script setup lang="ts">
import type { NatureTicket, Priorite } from '@/types/tickets';

/**
 * Données de démonstration, en dur.
 *
 * Elles servent uniquement à juger la mise en page tant que le back n'existe
 * pas. Le bandeau au-dessus le dit explicitement : rien ici ne doit passer
 * pour un chiffre réel.
 */
const statistiques = [
  { libelle: 'Tickets ouverts', valeur: 24, detail: 'toutes natures' },
  { libelle: 'En cours', valeur: 8, detail: 'assignés à un dev' },
  { libelle: 'En revue', valeur: 3, detail: 'en attente de relecture' },
  { libelle: 'Fermés cette semaine', valeur: 12, detail: 'validés par le client' },
];

interface TicketDemo {
  ref: string;
  titre: string;
  nature: NatureTicket;
  priorite: Priorite;
  assigne: string;
  colonne: string;
}

const tickets: TicketDemo[] = [
  {
    ref: 'ABV-42',
    titre: 'Ajouter le filtre par jalon',
    nature: 'developpement',
    priorite: 'haute',
    assigne: 'RA',
    colonne: 'En cours',
  },
  {
    ref: 'ABV-41',
    titre: 'Export CSV de la vue Liste',
    nature: 'developpement',
    priorite: 'normale',
    assigne: 'ML',
    colonne: 'En revue',
  },
  {
    ref: 'SITE-7',
    titre: 'Le formulaire de contact renvoie une erreur 500',
    nature: 'maintenance',
    priorite: 'critique',
    assigne: 'RA',
    colonne: 'En cours',
  },
  {
    ref: 'SITE-6',
    titre: 'Mettre à jour les mentions légales',
    nature: 'maintenance',
    priorite: 'basse',
    assigne: 'ML',
    colonne: 'Qualifié',
  },
];

const couleursPriorite: Record<Priorite, string> = {
  basse: 'bg-slate-100 text-slate-600',
  normale: 'bg-sky-50 text-sky-700',
  haute: 'bg-amber-50 text-amber-700',
  critique: 'bg-red-50 text-red-700',
};
</script>

<template>
  <div>
    <!-- Le lecteur doit savoir immédiatement que rien n'est réel -->
    <p class="mb-5 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
      Données de démonstration : le service <code class="font-mono">back</code> n'existe pas encore.
    </p>

    <div class="mb-6">
      <h2 class="text-xl font-semibold tracking-tight text-slate-900">Tableau de bord</h2>
      <p class="mt-1 text-sm text-slate-600">Vue d'ensemble de l'activité sur vos projets.</p>
    </div>

    <!-- Indicateurs -->
    <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <div
        v-for="stat in statistiques"
        :key="stat.libelle"
        class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
      >
        <p class="text-sm text-slate-600">{{ stat.libelle }}</p>
        <p class="mt-1.5 text-2xl font-semibold tabular-nums text-slate-900">{{ stat.valeur }}</p>
        <p class="mt-0.5 text-xs text-slate-400">{{ stat.detail }}</p>
      </div>
    </div>

    <!-- Tickets récents -->
    <section class="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <header class="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <h3 class="font-medium text-slate-900">Activité récente</h3>
        <RouterLink to="/mes-tickets" class="text-brand-600 hover:text-brand-700 text-sm hover:underline">
          Tout voir
        </RouterLink>
      </header>

      <!-- Le tableau défile seul plutôt que de pousser la page en largeur -->
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 text-left text-xs tracking-wide text-slate-500 uppercase">
            <tr>
              <th scope="col" class="px-4 py-2.5 font-medium">Référence</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Titre</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Nature</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Priorité</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Statut</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Assigné</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="ticket in tickets" :key="ticket.ref" class="hover:bg-slate-50">
              <td class="px-4 py-3 font-mono text-xs whitespace-nowrap text-slate-500">
                {{ ticket.ref }}
              </td>
              <td class="px-4 py-3 font-medium text-slate-900">{{ ticket.titre }}</td>
              <td class="px-4 py-3 whitespace-nowrap">
                <span
                  class="rounded px-1.5 py-0.5 text-xs font-medium"
                  :class="
                    ticket.nature === 'maintenance' ? 'bg-purple-50 text-purple-700' : 'bg-slate-100 text-slate-600'
                  "
                >
                  {{ ticket.nature === 'maintenance' ? 'maintenance' : 'développement' }}
                </span>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <span class="rounded px-1.5 py-0.5 text-xs font-medium" :class="couleursPriorite[ticket.priorite]">
                  {{ ticket.priorite }}
                </span>
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-slate-600">{{ ticket.colonne }}</td>
              <td class="px-4 py-3">
                <span
                  class="flex size-7 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-600"
                  :title="ticket.assigne"
                >
                  {{ ticket.assigne }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
