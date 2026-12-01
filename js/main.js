import { initAnalytics } from './analytics.js?v=1.9.3';
import { $, $$, el, json, link, tags, safeExternal, safeLocal } from './utils.js?v=1.9.3';
import { initMemories } from './memories.js?v=1.9.3';
import { createLanguage } from './language.js?v=1.9.3';
import { initMotion } from './motion.js?v=1.9.3';
import { initImmersive, initMagnetic } from './immersive.js?v=1.9.3';
import { initTheme } from './theme.js?v=1.9.3';
import { initNavigation, initNavigationPrefetch } from './navigation.js?v=1.9.3';
import { projectCard, projectDetail } from './projects.js?v=1.9.3';
import { articleRow, articleDetail } from './journal.js?v=1.9.3';
import { initListing } from './search.js?v=1.9.3';
import { initContact, validEmail } from './contact.js?v=1.9.3';
import { initConverter } from './labs/number-converter.js?v=1.9.3';
import { initStructures } from './labs/data-structures.js?v=1.9.3';
initTheme();
initNavigation();
initNavigationPrefetch();
$$('[data-year]').forEach(x => x.textContent = new Date().getFullYear());
const page = document.body.dataset.page;
async function boot() {
    let refreshListing = () => { };
    const failed = [];
    const common = Promise.all(['locales/en.json', 'locales/pt.json', 'data/profile.json', 'data/social-links.json', 'data/settings.json'].map(json));
    const optional = async path => { try { return await json(path); } catch (error) { console.error(error); failed.push(path); return []; } };
    const needsProjects = ['index', 'projects', 'project-details', 'resume'].includes(page), needsArticles = ['index', 'journal', 'article'].includes(page), needsSkills = ['about', 'resume'].includes(page);
    const [[en, pt, profile, social, settings], projectData, articleData, skills, timeline, memories] = await Promise.all([common, needsProjects ? optional('data/projects.json') : [], needsArticles ? optional('data/articles.json') : [], needsSkills ? optional('data/skills.json') : [], ['about', 'immersive'].includes(page) ? optional('data/timeline.json') : [], page === 'about' ? optional('data/memories.json') : []]);
    const i18n = createLanguage({ en, pt }, settings.defaultLanguage), { t, local } = i18n;
    const refreshMemories = page === 'about' ? initMemories(i18n, memories) : () => {};
    const projects = projectData.filter(p => settings.showDrafts || p.published), articles = articleData.filter(p => (settings.showArticleDrafts ?? settings.showDrafts) || p.published);
    function profileContent() { $$('[data-profile]').forEach(n => { const value = local(profile[n.dataset.profile]); if (value)
        n.textContent = value; }); const hero = $('.hero h1'); if (hero && !hero.querySelector('.accent')) {
        hero.append(el('span', 'accent', '.'));
    } $$('[data-profile-image]').forEach(img => { const src = safeLocal(profile.portrait); if (src && img.getAttribute('src') !== src) { img.removeAttribute('srcset'); img.removeAttribute('sizes'); img.src = src; } img.alt = profile.portraitIsPlaceholder ? t('profileAlt') : profile.name; img.onerror = () => { img.onerror = null; img.removeAttribute('srcset'); img.removeAttribute('sizes'); img.src = 'assets/images/profile/portrait.svg'; img.alt = t('profileAlt'); }; }); const socials = []; for (const [key, label] of Object.entries({ github: 'GitHub', linkedin: 'LinkedIn', instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube', email: 'Email' })) {
        const href = key === 'email' ? (validEmail(social.email) ? 'mailto:' + social.email : null) : safeExternal(social[key]);
        if (href)
            socials.push([href, label, key !== 'email']);
    } $$('[data-social]').forEach(n => n.replaceChildren(...socials.map(([url, label, external]) => link(url, label + ' ↗', '', external)))); if ($('#no-contact'))
        $('#no-contact').hidden = socials.length > 0; const whatsapp = $('#whatsapp-link'); if (whatsapp) { const url = safeExternal(social.whatsapp); $('#whatsapp-section').hidden = !url; if (url) whatsapp.href = url; else whatsapp.removeAttribute('href'); } const cv = $('#download-cv'); if (cv) {
        const src = safeLocal(local(profile.resumePdf));
        cv.hidden = !src;
        $('#cv-unavailable').hidden = !!src;
        if (src) cv.href = src; else cv.removeAttribute('href');
    } }
    function displaySkills(id) { const root = $(id); if (!root)
        return; root.replaceChildren(...skills.map(s => { const card = el('article', 'skill-item'); card.append(el('h3', '', local(s.category)), el('p', '', t(s.status || 'learning')), tags(s.items.map(local))); return card; })); }
    function displayInterests(id) { const root = $(id); if (root)
        root.replaceChildren(...profile.interests.map(x => el('span', 'tag', local(x)))); }
    function profileList(id, key, asList = false) {
        const root = $(id); if (!root) return;
        root.replaceChildren(...(profile[key] || []).map(x => el(asList ? 'li' : 'span', asList ? '' : 'tag', local(x))));
    }
    function projectHighlights() {
        const band = $('#hackathon-highlight'), demo = $('#hackathon-demo');
        if (band) {
            const project = projects.find(p => p.id === 'space-mission' && p.published);
            band.hidden = !project;
            const url = safeExternal(project?.demo);
            demo.hidden = !url;
            if (url) demo.href = url; else demo.removeAttribute('href');
        }
        const root = $('#resume-projects');
        if (root) root.replaceChildren(...projects.filter(p => p.published && p.featured).map(p => {
            const item = el('article', 'resume-project');
            item.append(el('h3', '', p.name), el('p', '', local(p.description)), link(p.publicPath || 'project-details.html?id=' + encodeURIComponent(p.id), t('view') + ' ↗'));
            return item;
        }));
    }
    function featured(id, items, render) { const root = $(id); if (!root)
        return; const rows = items.filter(x => x.featured).slice(0, 3); root.replaceChildren(...rows.map(x => render(x, i18n))); if (!rows.length)
        root.append(el('p', 'empty', t('coming'))); }
    function render(applyLanguage = true) { if (applyLanguage) i18n.apply(); profileContent(); featured('#featured-projects', projects, projectCard); featured('#featured-articles', articles, articleRow); displaySkills('#skills'); displaySkills('#resume-skills'); displayInterests('#interests'); displayInterests('#resume-interests'); profileList('#strengths', 'strengths'); profileList('#resume-strengths', 'strengths'); profileList('#goals', 'goals', true); profileList('#resume-goals', 'goals', true); projectHighlights(); const time = $('#timeline'); if (time)
        time.replaceChildren(...timeline.map((x, i) => { const row = el('article', 'timeline-item'), body = el('div'); body.append(el('h3', '', local(x.title)), el('p', '', local(x.description)));
            // Historical photographs are displayed in the About timeline as well as Explore.
            if (['school2020','visit2023','facim2025','tvm2026','qiDevelopment'].includes(x.caption) && safeLocal(x.image)) {
                const figure = el('figure', 'timeline-memory'), photo = el('img');
                photo.src = safeLocal(x.image); photo.alt = t('immersive.journey.' + x.caption);
                photo.width = x.imageWidth; photo.height = x.imageHeight; photo.loading = 'lazy'; photo.decoding = 'async';
                figure.append(photo, el('figcaption', '', t('immersive.journey.' + x.caption))); body.append(figure);
            }
            row.append(el('span', 'mono accent', x.date || String(i + 1).padStart(2, '0')), body); return row; })); const extra = $('#resume-extra'); if (extra) {
        extra.replaceChildren();
        for (const key of ['certifications', 'experience', 'languages', 'events'])
            if (profile[key]?.length) {
                const ul = el('ul');
                profile[key].forEach(x => ul.append(el('li', '', local(x))));
                extra.append(el('hr'), el('h2', '', t(key)), ul);
            }
    } refreshListing(); refreshMemories(); projectDetail(projects, i18n); articleDetail(articles, i18n); }
    if (page === 'projects')
        refreshListing = initListing(projects, projectCard, i18n, true);
    if (page === 'journal')
        refreshListing = initListing(articles, articleRow, i18n);
    const updateContact = initContact(social, i18n, settings), updateConverter = initConverter(i18n), updateStructures = initStructures(i18n);
    $('#print-cv')?.addEventListener('click', () => print());
    render();
    initAnalytics(settings, page);
    if (failed.length) { const notice = el('p', 'notice wrap'); notice.setAttribute('role', 'status'); notice.textContent = 'Some content could not load. / Alguns conteúdos não puderam ser carregados.'; $('#main')?.prepend(notice); }
    const updateMotion = initMotion(i18n);
    initMagnetic();
    const updateImmersive = page === 'immersive' ? initImmersive(i18n, timeline) : () => {};
    $('#language').addEventListener('click', () => { if (document.documentElement.dataset.siteLanguage) return; i18n.toggle(); render(false); updateContact(); updateConverter(); updateStructures(); updateMotion(); updateImmersive(); });
}
boot().catch(error => { console.error(error); const msg = 'Content could not load. Use a local HTTP server; see README.md. / Não foi possível carregar o conteúdo. Consulta o README.md.'; $$('[data-load]').forEach(n => n.replaceChildren(el('p', 'empty', msg))); if (!$$('[data-load]').length)
    $('#main').prepend(el('p', 'notice', msg)); });
