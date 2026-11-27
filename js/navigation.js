import { $, $$ } from './utils.js?v=1.9.1';
export function initNavigation() { const nav = $('#main-nav'), menu = $('#menu'); function close() { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); } menu.addEventListener('click', () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); }); $$('a', nav).forEach(a => a.addEventListener('click', close)); document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) {
    close();
    menu.focus();
} }); document.addEventListener('click', e => { if (!nav.contains(e.target) && !menu.contains(e.target))
    close(); }); matchMedia('(min-width:1001px)').addEventListener('change', close); }

// Best-effort warming of deliberate navigation targets; never intercept a click.
export function prefetchTarget(href, current) {
    try {
        const here=new URL(current), url=new URL(href,here);
        if(!['http:','https:'].includes(url.protocol)||url.origin!==here.origin||url.username||url.password||url.search||url.hash||url.pathname===here.pathname||!url.pathname.endsWith('.html'))return null;
        return url.href;
    } catch { return null; }
}
export function initNavigationPrefetch() {
    const fine=matchMedia('(hover: hover) and (pointer: fine)'), seen=new Set();
    let timer=0;
    const connection=navigator.connection;
    const canWarm=()=>fine.matches&&!document.hidden&&!connection?.saveData&&!/^(slow-2g|2g|3g)$/.test(connection?.effectiveType||'');
    const cancel=()=>{clearTimeout(timer);timer=0;};
    const warm=(a)=>{
        cancel();if(!canWarm()||seen.size>=2)return;
        const url=prefetchTarget(a.href,location.href);if(!url||seen.has(url))return;
        timer=setTimeout(()=>{timer=0;if(!canWarm()||seen.has(url)||seen.size>=2)return;
            const hint=document.createElement('link');hint.rel='prefetch';hint.href=url;seen.add(url);document.head.append(hint);
        },120);
    };
    for(const a of $$('a', $('#main-nav'))){
        a.addEventListener('pointerenter',()=>warm(a),{passive:true});a.addEventListener('pointerleave',cancel,{passive:true});
        a.addEventListener('focus',()=>warm(a));a.addEventListener('blur',cancel);
    }
}
