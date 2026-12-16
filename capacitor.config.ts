import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.noor.app',
  appName: 'نُور',
  webDir: 'dist',
  android: {
    backgroundColor: '#0A1220',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 600,
      launchAutoHide: true,
      backgroundColor: '#0A1220',
      showSpinner: false,
      androidScaleType: 'CENTER_INSIDE',
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_noor',
      iconColor: '#D6B56D',
    },
    StatusBar: {
      backgroundColor: '#0A1220',
      style: 'DARK',
      overlaysWebView: false,
    },
  },
};

export default config;
