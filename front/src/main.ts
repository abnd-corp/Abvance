import { createApp } from 'vue';

import App from './App.vue';
import router from './router';
import { useSession } from './composables/session';
import './style.css';

/**
 * La session est relue auprès du serveur **avant** le montage.
 *
 * Rien n'est conservé côté client — le jeton vit dans un cookie HttpOnly.
 * C'est donc cet appel qui permet de rester connecté après un rechargement,
 * et il doit aboutir avant que la garde de navigation ne se prononce, sinon
 * un utilisateur connecté serait renvoyé vers la page de connexion.
 */
const { charger } = useSession();
await charger();

createApp(App).use(router).mount('#app');
