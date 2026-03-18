import type { CapacitorConfig } from '@capacitor/cli';

const remoteServerUrl = process.env.CAP_SERVER_URL;

const config: CapacitorConfig = {
  appId: 'com.apiaryos.app',
  appName: 'Apiary OS',
  webDir: 'dist',
  server: {
    // Use CAP_SERVER_URL=https://apia-full-stack.replit.app as a temporary
    // fallback until the backend cookie fix is deployed.
    ...(remoteServerUrl ? { url: remoteServerUrl } : {}),
    androidScheme: 'https',
  },
};

export default config;
