import { $, read, save } from './utils.js?v=1.9.2';
export function initTheme() { const root = document.documentElement, button = $('#theme'), media = matchMedia('(prefers-color-scheme: dark)'); function set(theme) { root.dataset.theme = theme; button.setAttribute('aria-pressed', String(theme === 'dark')); } set(root.dataset.theme); button.addEventListener('click', () => { const theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; save('sb-theme', theme); set(theme); }); media.addEventListener('change', e => { if (!read('sb-theme'))
    set(e.matches ? 'dark' : 'light'); }); }
