/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_ADMOB_REWARDED_ANDROID?: string;
  readonly VITE_ADMOB_REWARDED_IOS?: string;
  readonly VITE_ADMOB_TESTING?: string;
  readonly VITE_RC_ANDROID_KEY?: string;
  readonly VITE_RC_IOS_KEY?: string;
}

declare const __BUILD_ID__: string;
declare const __ART_HASH__: Record<string, string>;
