import { Capacitor } from '@capacitor/core';

/** Identifiants publicitaires : par défaut les ID de TEST Google. Remplacer via .env (VITE_...) avant publication. */
export const CONFIG = {
  appName: 'Hatchlet Hollow',
  version: '0.1.0',
  admobRewardedAndroid: import.meta.env.VITE_ADMOB_REWARDED_ANDROID ?? 'ca-app-pub-3940256099942544/5224354917',
  admobRewardedIos: import.meta.env.VITE_ADMOB_REWARDED_IOS ?? 'ca-app-pub-3940256099942544/1712485313',
  /** true tant que les ID ci-dessus sont ceux de test */
  admobTesting: (import.meta.env.VITE_ADMOB_TESTING ?? 'true') === 'true',
  revenueCatAndroid: import.meta.env.VITE_RC_ANDROID_KEY ?? '',
  revenueCatIos: import.meta.env.VITE_RC_IOS_KEY ?? '',
  vipEntitlement: 'vip',
  privacyUrl: 'https://norbeo.github.io/Hatchlet-Hollow/privacy.html',
};

export const isNative = () => Capacitor.isNativePlatform();
export const platform = () => Capacitor.getPlatform();
