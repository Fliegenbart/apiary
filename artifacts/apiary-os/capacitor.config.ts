import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.apiaryos.app',
  appName: 'Apiary OS',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
