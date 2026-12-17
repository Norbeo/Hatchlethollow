/**
 * Pubs récompensées + consentement RGPD (Google UMP).
 * Dans le navigateur, une pub SIMULÉE est jouée (utile pour tester le jeu et GitHub Pages).
 */
import { AdMob, AdmobConsentStatus, RewardAdPluginEvents } from '@capacitor-community/admob';
import { CONFIG, isNative, platform } from '../config';

export interface AdsService {
  init(): Promise<void>;
  /** true si la récompense doit être accordée */
  showRewarded(): Promise<boolean>;
  privacyOptionsRequired(): boolean;
  showPrivacyOptions(): Promise<void>;
  readonly simulated: boolean;
}

let canRequest = false;
let privacyRequired = false;
let ready = false;

const native: AdsService = {
  simulated: false,
  async init() {
    try {
      await AdMob.initialize({ initializeForTesting: CONFIG.admobTesting });
      let info = await AdMob.requestConsentInfo({});
      if (info.isConsentFormAvailable && info.status === AdmobConsentStatus.REQUIRED) info = await AdMob.showConsentForm();
      canRequest = info.canRequestAds;
      privacyRequired = String(info.privacyOptionsRequirementStatus) === 'REQUIRED';
      ready = true;
    } catch (e) { console.warn('AdMob init failed', e); }
  },
  async showRewarded() {
    if (!ready || !canRequest) return false;
    const adId = platform() === 'ios' ? CONFIG.admobRewardedIos : CONFIG.admobRewardedAndroid;
    return new Promise<boolean>((resolve) => {
      let rewarded = false;
      const handles: { remove: () => Promise<void> }[] = [];
      const done = async (v: boolean) => { for (const h of handles) await h.remove().catch(() => undefined); resolve(v); };
      (async () => {
        handles.push(await AdMob.addListener(RewardAdPluginEvents.Rewarded, () => { rewarded = true; }));
        handles.push(await AdMob.addListener(RewardAdPluginEvents.Dismissed, () => { void done(rewarded); }));
        handles.push(await AdMob.addListener(RewardAdPluginEvents.FailedToShow, () => { void done(false); }));
        handles.push(await AdMob.addListener(RewardAdPluginEvents.FailedToLoad, () => { void done(false); }));
        await AdMob.prepareRewardVideoAd({ adId, isTesting: CONFIG.admobTesting });
        await AdMob.showRewardVideoAd();
      })().catch(() => { void done(false); });
    });
  },
  privacyOptionsRequired: () => privacyRequired,
  async showPrivacyOptions() { try { await AdMob.showPrivacyOptionsForm(); } catch (e) { console.warn(e); } },
};

/** Pub simulée : une boîte de dialogue avec compte à rebours. */
const web: AdsService = {
  simulated: true,
  async init() { ready = true; },
  showRewarded() {
    return new Promise<boolean>((resolve) => {
      const wrap = document.createElement('div');
      wrap.className = 'ad-sim';
      wrap.innerHTML = '<div class="ad-box"><b>Reward video (simulated)</b><p>In the Android app a real ad plays here.</p><div class="ad-count">3</div><button class="btn ghost">Skip (no reward)</button></div>';
      document.body.appendChild(wrap);
      let n = 3; const cnt = wrap.querySelector('.ad-count')!;
      const end = (v: boolean) => { clearInterval(iv); wrap.remove(); resolve(v); };
      const iv = setInterval(() => { n--; cnt.textContent = String(Math.max(0, n)); if (n <= 0) end(true); }, 1000);
      wrap.querySelector('button')!.addEventListener('click', () => end(false));
    });
  },
  privacyOptionsRequired: () => false,
  async showPrivacyOptions() { /* rien dans le navigateur */ },
};

export const ads: AdsService = isNative() ? native : web;
