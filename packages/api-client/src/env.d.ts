interface ImportMetaEnv {
  readonly VITE_API_MODE?: string;
  readonly VITE_MOCK_TRANSPORT?: string;
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
