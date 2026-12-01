import { $, $$, read, save } from './utils.js?v=1.9.3';
export function createLanguage(dictionaries, defaultLanguage = 'en') {
    const fixed = document.documentElement.dataset?.siteLanguage;
    let lang = ['en', 'pt'].includes(fixed) ? fixed : ['en', 'pt'].includes(read('sb-language')) ? read('sb-language') : defaultLanguage;
    if (!dictionaries[lang])
        lang = 'en';
    const t = (key, vars = {}) => Object.entries(vars).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, () => String(v)), dictionaries[lang][key] ?? dictionaries.en[key] ?? key);
    const local = value => typeof value === 'object' && value !== null ? (value[lang] ?? value.en ?? '') : value ?? '';
    function apply() { document.documentElement.lang = lang === 'pt' ? 'pt-MZ' : 'en'; $$('[data-i18n]').forEach(n => n.textContent = t(n.dataset.i18n)); for (const [selector, attr, key] of [['[data-i18n-aria]', 'aria-label', 'i18nAria'], ['[data-i18n-alt]', 'alt', 'i18nAlt'], ['[data-i18n-placeholder]', 'placeholder', 'i18nPlaceholder']])
        $$(selector).forEach(n => n.setAttribute(attr, t(n.dataset[key]))); $('#language-value').textContent = lang.toUpperCase(); $('#language-other').textContent = lang === 'en' ? 'PT' : 'EN'; document.title = t(`meta.${document.body.dataset.page}.title`); }
    function toggle() { lang = lang === 'en' ? 'pt' : 'en'; save('sb-language', lang); apply(); }
    return { t, local, apply, toggle, get lang() { return lang; } };
}
