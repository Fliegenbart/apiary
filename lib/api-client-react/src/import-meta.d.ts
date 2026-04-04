declare global {
  interface ImportMetaEnv {
    readonly PROD: boolean;
    readonly VITE_API_BASE_URL?: string;
    readonly VITE_WEATHER_LOCATION?: string;
    readonly VITE_AI_ANALYSIS_URL?: string;
    readonly VITE_AI_ANALYSIS_KEY?: string;
    readonly VITE_DEMO_AUTOMATIC_LOGIN?: string;
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}

export {};
