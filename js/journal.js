import { $, el, link, image } from './utils.js?v=1.9.1';
export function minutes(a, local) { return Math.max(1, Math.ceil(a.content.map(b => local(b.text) ?? '').join(' ').trim().split(/\s+/).filter(Boolean).length / 220)); }
export function articleRow(a, i18n) { const { t, local } = i18n, row = el('article', 'article-row'); row.append(image(a.image, local(a.imageAlt) || t('articleAlt'))); const body = el('div'); body.append(el('div', 'mono muted', `${local(a.category)} · ${minutes(a, local)} ${t('min')}${a.date ? ' · ' + a.date : ''}${a.published ? '' : ' · ' + t('status.draft')}`), el('h3', '', local(a.title)), el('p', '', local(a.description))); row.append(body, link(a.publicPath || 'article.html?id=' + encodeURIComponent(a.id), t('read') + ' ↗')); return row; }
export function articleDetail(articles, i18n) { const root = $('#article-detail'); if (!root)
    return; const { t, local } = i18n, a = articles.find(x => x.id === (root.dataset?.contentId || new URLSearchParams(location.search).get('id'))); root.replaceChildren(link('journal.html', '← ' + t('backjournal'))); if (!a) {
    root.append(el('h1', '', t('missing')));
    return;
} document.title = local(a.title) + ' | Shaquil Brito'; root.append(el('p', 'eyebrow', local(a.category)), el('h1', '', local(a.title)), el('p', 'mono muted', `${minutes(a, local)} ${t('min')}${a.date ? ' · ' + a.date : ''}`)); if (!a.published)
    root.append(el('p', 'notice', t('draftarticle'))); root.append(image(a.image, local(a.imageAlt) || t('articleAlt'), true)); for (const b of a.content) {
    if (b.type === 'code') {
        const pre = el('pre');
        pre.append(el('code', '', local(b.text)));
        root.append(pre);
    }
    else if (b.type === 'image') {
        root.append(image(b.src, local(b.alt)));
    }
    else
        root.append(el(b.type === 'heading' ? 'h2' : 'p', '', local(b.text)));
} const btn = el('button', 'button secondary', t('copy')), status = el('p', 'tool-message'); status.setAttribute('aria-live', 'polite'); btn.addEventListener('click', async () => { try {
    await navigator.clipboard.writeText(location.href);
    status.textContent = t('copied');
}
catch {
    status.textContent = t('copyfail');
} }); root.append(btn, status); const related = articles.filter(x => x.id !== a.id).sort((x, y) => Number(y.category.en === a.category.en) - Number(x.category.en === a.category.en)).slice(0, 2); if (related.length) {
    const list = el('div', 'article-list');
    related.forEach(x => list.append(articleRow(x, i18n)));
    root.append(el('h2', '', t('related')), list);
} }
