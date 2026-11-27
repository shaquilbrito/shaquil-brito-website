import { $, el } from '../utils.js?v=1.9.1';
export function initStructures(i18n) { const input = $('#structure-input'); if (!input)
    return () => { }; const structures = { stack: [], queue: [] }; let mode = 'stack', message = '', vars = {}; const visual = $('#structure-visual'); function render() { const items = structures[mode]; $('#stack-mode').setAttribute('aria-pressed', String(mode === 'stack')); $('#queue-mode').setAttribute('aria-pressed', String(mode === 'queue')); $('#structure-caption').textContent = i18n.t('labs.' + mode + 'caption'); visual.replaceChildren(); if (!items.length)
    visual.append(el('span', 'muted', i18n.t('labs.empty'))); items.forEach((value, i) => { const next = mode === 'stack' ? i === items.length - 1 : i === 0; const cell = el('div', 'structure-cell' + (next ? ' next' : ''), value); if (next)
    cell.append(el('small', '', i18n.t('labs.next'))); visual.append(cell); }); $('#remove').disabled = !items.length; $('#structure-message').textContent = message ? i18n.t('labs.' + message, vars) : ''; } function setMessage(key, v = {}) { message = key; vars = v; render(); } function insert() { const value = input.value.trim(); if (!value) {
    setMessage('needvalue');
    return;
} if (structures[mode].length >= 8) {
    setMessage('full');
    return;
} structures[mode].push(value); input.value = ''; setMessage('inserted', { value }); input.focus(); } $('#insert').addEventListener('click', insert); input.addEventListener('keydown', e => { if (e.key === 'Enter')
    insert(); }); $('#remove').addEventListener('click', () => { const items = structures[mode]; if (!items.length)
    return; const value = mode === 'stack' ? items.pop() : items.shift(); setMessage('removed', { value }); }); $('#reset').addEventListener('click', () => { structures[mode] = []; setMessage('cleared'); }); for (const m of ['stack', 'queue'])
    $('#' + m + '-mode').addEventListener('click', () => { mode = m; message = ''; render(); }); render(); return render; }
