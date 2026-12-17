type Child = Node | string | number | null | undefined | false;
type Props = Record<string, unknown> | null;

/** Mini « hyperscript » : h('div', {class:'x', onclick: fn}, enfants…) */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props?: Props, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = String(v);
      else if (k === 'style') el.setAttribute('style', String(v));
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v as EventListener);
      else if (k === 'disabled' || k === 'checked') (el as unknown as Record<string, unknown>)[k] = !!v;
      else el.setAttribute(k, v === true ? '' : String(v));
    }
  }
  append(el, kids);
  return el;
}

export function append(el: Element, kids: Child[]) {
  for (const k of kids) {
    if (k == null || k === false) continue;
    el.append(typeof k === 'object' ? k : document.createTextNode(String(k)));
  }
}

export function clear(el: Element) { while (el.firstChild) el.removeChild(el.firstChild); }

export function fmt(n: number): string {
  n = Math.floor(n);
  if (n < 10000) return String(n);
  const units = ['K', 'M', 'B', 'T'];
  let u = -1; let v = n;
  while (v >= 1000 && u < units.length - 1) { v /= 1000; u++; }
  return (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)).replace(/\.?0+$/, '') + units[u];
}

export function fmtTime(sec: number): string {
  sec = Math.max(0, Math.ceil(sec));
  const hh = Math.floor(sec / 3600), mm = Math.floor((sec % 3600) / 60), ss = sec % 60;
  if (hh > 0) return `${hh}h ${String(mm).padStart(2, '0')}m`;
  if (mm > 0) return `${mm}m ${String(ss).padStart(2, '0')}s`;
  return `${ss}s`;
}
