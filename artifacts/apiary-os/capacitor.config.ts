import type { CapacitorConfig } from '@capacitor/cli';

const serverUrl = process.env.CAPACITOR_SERVER_URL?.trim();

const config: CapacitorConfig = {
  appId: 'com.apiaryos.app',
  appName: 'Apiary OS',
  webDir: 'dist',
  server: serverUrl
    ? {
        url: serverUrl,
      }
    : {
        androidScheme: 'https',
      },
};

export default config;
