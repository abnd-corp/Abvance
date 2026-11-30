/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Racine de l'API, ex. http://localhost:3000 */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue';

  const composant: DefineComponent<Record<string, never>, Record<string, never>, unknown>;
  export default composant;
}
