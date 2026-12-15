/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  // No database credentials or admin secrets are exposed in the frontend.
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
