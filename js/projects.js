import { $, el, link, image, tags, safeExternal, safeLocal } from './utils.js?v=1.9.3';
export function projectCard(p, i18n) { const { t, local } = i18n, card = el('article', 'project-card'); const href = p.publicPath || `project-details.html?id=${encodeURIComponent(p.id)}`; const cover = link(href, '', ''); cover.setAttribute('aria-label', p.name); cover.append(image(p.image, local(p.imageAlt) || t('projectAlt'))); const body = el('div', 'card-body'), meta = el('div', 'card-meta'); meta.append(el('span', 'mono muted', local(p.category)), el('span', 'status', t('status.' + p.status))); body.append(meta, el('h3', '', p.name), el('p', '', local(p.description))); if (p.technologies.length)
    body.append(tags(p.technologies)); if (!p.published)
    body.append(el('p', 'mono muted', t('draft'))); const actions = el('div', 'project-actions'); actions.append(link(href, t('view') + ' ↗')); const demo = safeExternal(p.demo); if (demo) actions.append(link(demo, t('demo') + ' ↗', 'text-link', true)); if (p.repositoryVisibility === 'private') body.append(el('p', 'mono muted', t('repository.private'))); body.append(actions); card.append(cover, body); return card; }
export function projectDetail(projects, i18n) { const root = $('#project-detail'); if (!root)
    return; const { t, local } = i18n, p = projects.find(x => x.id === (root.dataset?.contentId || new URLSearchParams(location.search).get('id'))); root.replaceChildren(link('projects.html', '← ' + t('backprojects'))); if (!p) {
    root.append(el('h1', '', t('missing')));
    return;
} document.title = p.name + ' | Shaquil Brito'; root.append(el('p', 'eyebrow', local(p.category)), el('h1', '', p.name), el('p', '', local(p.details)), el('span', 'status', t('status.' + p.status))); if (p.date)
    root.append(el('p', 'mono muted', p.date)); if (!p.published)
    root.append(el('p', 'notice', t('draftnotice'))); root.append(image(p.image, local(p.imageAlt) || t('projectAlt'), true)); if (p.caseStudy) root.append(el('p', 'mono muted case-caption', t('case.illustration'))); if (p.technologies.length)
    root.append(tags(p.technologies));
    if (p.caseStudy) {
        const section = el('section', 'case-evidence');
        section.append(el('p', 'eyebrow', t('case.private')), el('h2', '', t('case.flow')));
        const flow = el('ol', 'case-flow');
        p.caseStudy.steps.forEach(step => flow.append(el('li', '', local(step))));
        section.append(flow, el('h2', '', t('case.evidence')));
        const metric = el('div', 'case-metric');
        metric.append(el('strong', '', String(p.caseStudy.testCount)), el('span', '', t('case.tests')));
        section.append(metric, el('p', '', local(p.caseStudy.verification)), el('p', 'notice', local(p.caseStudy.limitations)));
        root.append(section);
    } if (p.team)
    root.append(el('p', '', t('team') + ': ' + local(p.team))); for (const key of ['origin', 'problem', 'solution', 'contribution', 'workflow', 'features', 'currentState', 'challenges', 'lessons', 'future']) {
    const value = p[key];
    if (Array.isArray(value) && value.length) {
        const ul = el('ul');
        value.forEach(x => ul.append(el('li', '', local(x))));
        root.append(el('h2', '', t(key)), ul);
    }
    else if (value && !Array.isArray(value))
        root.append(el('h2', '', t(key)), el('p', '', local(value)));
} if (p.developmentPhoto && safeLocal(p.developmentPhoto.image)) { const photo=p.developmentPhoto, figure=el('figure','case-development-photo'), img=el('img'); img.src=safeLocal(photo.image);img.alt=local(photo.title);img.width=photo.width;img.height=photo.height;img.loading='lazy';img.decoding='async';figure.append(img,el('figcaption','',local(photo.caption)));root.append(el('h2','',local(photo.title)),figure,link('about.html#memories',t('memories.link')+' ↗')); } const row = el('div', 'button-row'); for (const [key, label] of [['github', 'source'], ['demo', 'demo']]) {
    const url = key === 'github' && p.repositoryVisibility === 'private' ? null : safeExternal(p[key]);
    if (url)
        row.append(link(url, t(label) + ' ↗', 'button secondary', true));
} if (row.children.length) root.append(row); }
