/**
 * Achats intégrés via RevenueCat. Dans le navigateur : achat SIMULÉ (pour tester le flux).
 * Les consommables sont crédités côté client après succès ; l'abonnement VIP lit l'« entitlement ».
 */
import { Purchases, PRODUCT_CATEGORY, type PurchasesStoreProduct } from '@revenuecat/purchases-capacitor';
import { CONFIG, isNative, platform } from '../config';
import { PRODUCTS } from '../core/data';

export interface IapService {
  init(): Promise<void>;
  priceOf(id: string): string;
  purchase(id: string): Promise<'ok' | 'cancelled' | 'error'>;
  restore(): Promise<boolean>; // renvoie vip actif
  isVip(): Promise<boolean>;
  readonly simulated: boolean;
}

const products = new Map<string, PurchasesStoreProduct>();
let configured = false;

const fallback = (id: string) => PRODUCTS.find((p) => p.id === id)?.fallbackPrice ?? '';

const native: IapService = {
  simulated: false,
  async init() {
    const apiKey = platform() === 'ios' ? CONFIG.revenueCatIos : CONFIG.revenueCatAndroid;
    if (!apiKey) { console.warn('RevenueCat: clé API absente (VITE_RC_*_KEY)'); return; }
    try {
      await Purchases.configure({ apiKey });
      configured = true;
      const subs = PRODUCTS.filter((p) => p.kind === 'subscription').map((p) => p.id);
      const ones = PRODUCTS.filter((p) => p.kind !== 'subscription').map((p) => p.id);
      const a = await Purchases.getProducts({ productIdentifiers: subs, type: PRODUCT_CATEGORY.SUBSCRIPTION });
      const b = await Purchases.getProducts({ productIdentifiers: ones, type: PRODUCT_CATEGORY.NON_SUBSCRIPTION });
      for (const p of [...a.products, ...b.products]) products.set(p.identifier.split(':')[0], p);
    } catch (e) { console.warn('RevenueCat init failed', e); }
  },
  priceOf: (id) => products.get(id)?.priceString ?? fallback(id),
  async purchase(id) {
    const product = products.get(id);
    if (!configured || !product) return 'error';
    try { await Purchases.purchaseStoreProduct({ product }); return 'ok'; }
    catch (e) { return (e as { userCancelled?: boolean }).userCancelled ? 'cancelled' : 'error'; }
  },
  async restore() {
    if (!configured) return false;
    try { const r = await Purchases.restorePurchases(); return !!r.customerInfo.entitlements.active[CONFIG.vipEntitlement]; } catch { return false; }
  },
  async isVip() {
    if (!configured) return false;
    try { const r = await Purchases.getCustomerInfo(); return !!r.customerInfo.entitlements.active[CONFIG.vipEntitlement]; } catch { return false; }
  },
};

const web: IapService = {
  simulated: true,
  async init() { /* rien */ },
  priceOf: fallback,
  async purchase(id) {
    const p = PRODUCTS.find((x) => x.id === id);
    return window.confirm(`[Preview build] Simulate purchase of "${p?.name}" for ${fallback(id)}?\nNo real payment is made.`) ? 'ok' : 'cancelled';
  },
  async restore() { return false; },
  async isVip() { return false; },
};

export const iap: IapService = isNative() ? native : web;
