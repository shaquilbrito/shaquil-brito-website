import { $ } from './utils.js?v=1.9.3';
export const validEmail = value => typeof value === 'string' && /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(value);
export const validEndpoint = value => typeof value === 'string' && /^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(value) ? value : '';

export function initContact(social, i18n, settings = {}) {
    const form = $('#contact-form');
    if (!form) return () => {};
    const status = $('#contact-status'), button = $('#contact-submit');
    const label = $('#contact-submit-label'), note = $('#contact-note');
    const email = validEmail(social.email) ? social.email : '';
    const endpoint = validEndpoint(settings.contactFormEndpoint);
    let state = endpoint ? 'contact.directReady' : email ? 'contact.ready' : 'contact.notready';
    let busy = false;
    function update() {
        button.disabled = busy || !(email || endpoint);
        status.textContent = i18n.t(state);
        if (label) label.textContent = i18n.t(busy ? 'contact.sending' : endpoint ? 'contact.send' : 'contact.open');
        if (note) note.textContent = i18n.t(endpoint ? 'contact.directNote' : 'contact.note');
    }
    form.addEventListener('submit', async e => {
        e.preventDefault();
        if (busy || !(endpoint || email) || !form.reportValidity()) return;
        const data = new FormData(form);
        if (data.get('_gotcha')) return;
        if (!endpoint) {
            const subject = String(data.get('subject')).trim();
            const body = `${data.get('name')} <${data.get('email')}>\n\n${data.get('message')}`;
            state = 'contact.opened'; update();
            location.href = `mailto:${encodeURIComponent(email).replace('%40', '@')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            return;
        }
        busy = true; state = 'contact.sending'; update();
        try {
            const response = await fetch(endpoint, {method:'POST', body:data, headers:{Accept:'application/json'}, credentials:'omit', redirect:'error', signal:AbortSignal.timeout(15000)});
            const result = await response.json();
            if (!response.ok || result.ok !== true) throw Error('Submission not confirmed');
            form.reset(); state = 'contact.sent';
        } catch { state = 'contact.failed'; }
        finally { busy = false; update(); }
    });
    update(); return update;
}
