import { isNative } from '../config';
import type { GameState } from '../core/types';
import { t } from '../i18n';

/** Notifications locales (natif uniquement) : prévient quand un œuf est prêt à éclore. */
export async function scheduleHatchNotifications(s: GameState, now: number) {
  if (!isNative()) return;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') {
      if (perm.display !== 'prompt' && perm.display !== 'prompt-with-rationale') return;
      const r = await LocalNotifications.requestPermissions();
      if (r.display !== 'granted') return;
    }
    await LocalNotifications.cancel({ notifications: [1, 2, 3, 4].map((id) => ({ id })) });
    const list = s.incubators.flatMap((inc, i) => (inc && inc.readyAt > now ? [{
      id: i + 1, title: t('Hatchlet Hollow'), body: t('An egg is ready to hatch!'), schedule: { at: new Date(inc.readyAt) },
    }] : []));
    if (list.length) await LocalNotifications.schedule({ notifications: list });
  } catch { /* plugin indisponible : on ignore */ }
}

export async function cancelHatchNotifications() {
  if (!isNative()) return;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    await LocalNotifications.cancel({ notifications: [1, 2, 3, 4].map((id) => ({ id })) });
  } catch { /* ignore */ }
}
