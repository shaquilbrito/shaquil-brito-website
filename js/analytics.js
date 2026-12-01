// Owner opt-in; no script or requests until a valid public site token is configured.
export function initAnalytics(settings, page) {
    const token = settings.analyticsToken;
    if (typeof token !== 'string' || !/^[a-f0-9]{32}$/i.test(token) || !page || page === '404') return;
    if (document.documentElement.dataset.siteLanguage === undefined || location.protocol !== 'https:') return;
    if (navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
    const load = () => {
        if (document.querySelector('script[data-cf-beacon]')) return;
        const script = document.createElement('script');
        script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
        script.defer = true;
        script.type = 'module';
        script.dataset.cfBeacon = JSON.stringify({token});
        document.head.append(script);
    };
    if (document.readyState === 'complete') load();
    else window.addEventListener('load', load, {once:true});
}
