import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { isNative } from '../config';

let on = true;
export function setHaptics(v: boolean) { on = v; }
export function buzz(strong = false) {
  if (!on) return;
  if (isNative()) void Haptics.impact({ style: strong ? ImpactStyle.Medium : ImpactStyle.Light }).catch(() => undefined);
  else if ('vibrate' in navigator) navigator.vibrate(strong ? 25 : 10);
}
