import { createRouter, createWebHistory } from 'vue-router';

import LayoutPrincipal from '@/layouts/LayoutPrincipal.vue';
import PageAVenir from '@/components/PageAVenir.vue';
import ConnexionView from '@/views/ConnexionView.vue';
import { useSession } from '@/composables/session';

/**
 * Routes de l'application.
 *
 * Deux familles : les pages publiques (connexion, mot de passe oublié), sans
 * ossature, et les pages connectées, rendues à l'intérieur de
 * `LayoutPrincipal` — barre latérale, en-tête, zone de contenu.
 *
 * Les pages dont le contenu reste à écrire pointent sur `PageAVenir` avec
 * leurs propres libellés : la navigation est complète et parcourable, sans
 * laisser croire qu'une fonctionnalité existe déjà.
 */
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/connexion',
      name: 'connexion',
      component: ConnexionView,
      meta: { public: true, titre: 'Connexion' },
    },
    {
      path: '/mot-de-passe-oublie',
      name: 'mot-de-passe-oublie',
      component: () => import('@/views/MotDePasseOublieView.vue'),
      meta: { public: true, titre: 'Mot de passe oublié' },
    },

    {
      path: '/',
      component: LayoutPrincipal,
      children: [
        { path: '', redirect: { name: 'tableau-de-bord' } },
        {
          path: 'tableau-de-bord',
          name: 'tableau-de-bord',
          component: () => import('@/views/TableauDeBordView.vue'),
          meta: { titre: 'Tableau de bord' },
        },
        {
          path: 'mes-tickets',
          name: 'mes-tickets',
          component: PageAVenir,
          props: {
            titre: 'Mes tickets',
            description:
              'Les tickets qui vous sont assignés, dans les trois vues : Kanban, Liste et Nœuds. Le même jeu de filtres partout.',
            icone: 'ticket',
            reference: 'Spécifications §6',
          },
          meta: { titre: 'Mes tickets' },
        },
        {
          path: 'projets',
          name: 'projets',
          component: PageAVenir,
          props: {
            titre: 'Projets',
            description: 'Les projets de votre organisation, chacun rattaché à un client et portant ses tickets.',
            icone: 'dossier',
            reference: 'Spécifications §4.2',
          },
          meta: { titre: 'Projets' },
        },
        {
          path: 'clients',
          name: 'clients',
          component: PageAVenir,
          props: {
            titre: 'Clients',
            description:
              'Les entités pour lesquelles vous réalisez des projets, et leurs contacts autorisés à créer des issues.',
            icone: 'batiment',
            reference: 'Spécifications §4.2',
          },
          meta: { titre: 'Clients' },
        },
        {
          path: 'membres',
          name: 'membres',
          component: () => import('@/views/MembresView.vue'),
          meta: { titre: 'Membres' },
        },
        {
          path: 'audit',
          name: 'audit',
          component: PageAVenir,
          props: {
            titre: "Journal d'audit",
            description:
              "Journal en ajout seul : qui, quoi, quand, depuis quelle IP, par quel moyen. Non modifiable depuis l'application.",
            icone: 'bouclier',
            reference: 'Spécifications §8.5',
          },
          meta: { titre: "Journal d'audit" },
        },
        {
          path: 'parametres',
          name: 'parametres',
          component: PageAVenir,
          props: {
            titre: 'Paramètres',
            description: "Configuration de l'organisation, des projets et de la sécurité.",
            icone: 'reglages',
          },
          meta: { titre: 'Paramètres' },
        },
        {
          path: 'profil',
          name: 'profil',
          component: PageAVenir,
          props: {
            titre: 'Mon profil',
            description:
              "Vos informations, votre double authentification, vos sessions actives et vos jetons d'accès personnels.",
            icone: 'utilisateur',
            reference: 'Spécifications §8.2 et §9.2',
          },
          meta: { titre: 'Mon profil' },
        },
      ],
    },

    {
      path: '/:pathMatch(.*)*',
      name: 'introuvable',
      component: () => import('@/views/IntrouvableView.vue'),
      meta: { public: true, titre: 'Page introuvable' },
    },
  ],
});

/**
 * Garde de navigation : les pages connectées exigent une session.
 *
 * Rappel : cette garde relève de l'ergonomie, pas de la sécurité. Elle évite
 * d'afficher une coquille vide à quelqu'un qui n'est pas identifié ; c'est le
 * serveur qui refuse réellement l'accès aux données.
 */
router.beforeEach((to) => {
  const { authentifie } = useSession();

  if (!to.meta.public && !authentifie.value) {
    return { name: 'connexion', query: { suite: to.fullPath } };
  }

  if (to.name === 'connexion' && authentifie.value) {
    return { name: 'tableau-de-bord' };
  }

  return true;
});

router.afterEach((to) => {
  const titre = to.meta.titre as string | undefined;
  document.title = titre ? `${titre} · abvance` : 'abvance';
});

export default router;
