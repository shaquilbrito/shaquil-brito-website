export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];
export function el(tag, cls = '', text = '') { const node = document.createElement(tag); if (cls)
    node.className = cls; if (text !== '' && text != null)
    node.textContent = text; return node; }
export async function json(path) { const r = await fetch(path); if (!r.ok)
    throw Error(`${path}: ${r.status}`); return r.json(); }
export function read(key) { try {
    return localStorage.getItem(key);
}
catch {
    return null;
} }
export function save(key, value) { try {
    localStorage.setItem(key, value);
}
catch { /* storage disabled */ } }
export function safeExternal(value) { try {
    const u = new URL(value);
    return ['https:', 'http:'].includes(u.protocol) && !u.username && !u.password ? u.href : null;
}
catch {
    return null;
} }
export function safeLocal(value) { if (typeof value !== 'string' || !value || !/^assets\/[\w./ -]+$/.test(value) || value.split('/').includes('..'))
    return null; return value; }
export function localizedHref(href) {
    if (document.documentElement?.dataset?.siteLanguage !== 'pt' || typeof href !== 'string') return href;
    return /^(?:index|about|projects|journal|labs|resume|contact|immersive|(?:project|article)-(?!details\.html)[a-z0-9-]+)\.html(?:#.*)?$/.test(href) ? 'pt-' + href : href;
}
export function link(href, label, cls = 'text-link', external = false) { const a = el('a', cls, label); a.href = localizedHref(href); if (external) {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
} return a; }
export function image(path, alt, detail = false) { const img = el('img', detail ? 'detail-hero' : ''); img.src = safeLocal(path) || 'assets/images/placeholders/project.svg'; img.alt = alt; img.loading = 'lazy'; img.decoding = 'async'; img.width = 800; img.height = 480; img.addEventListener('error', () => { img.src = 'assets/images/placeholders/project.svg'; }, { once: true }); return img; }
export function tags(values) { const row = el('div', 'tag-row'); for (const v of values)
    row.append(el('span', 'tag', v)); return row; }
export function normalize(s) { return String(s).normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim(); }
