import { read, save } from './utils.js?v=1.9.2';

// Decorative network: deterministic positions, limited density and DPR, no dependencies.
export function makeNodes(width, height) {
    const count = Math.min(85, Math.max(24, Math.round(width * height / 8500)));
    const fract = n => n - Math.floor(n);
    return Array.from({ length: count }, (_, i) => ({
        x: fract((i + 1) * .61803398875) * width,
        y: fract((i + 1) * .754877666) * height,
        phase: i * 1.73, r: i % 5 === 0 ? 3 : 1.9
    }));
}
export function pointOffset(x, y, px, py, radius = 205) {
    const dx = x - px, dy = y - py, distance = Math.hypot(dx, dy);
    if (!distance || distance >= radius) return [0, 0];
    const push = (1 - distance / radius) * 72;
    return [dx / distance * push, dy / distance * push];
}
export function scrollRatio(top, height, viewport) {
    return height <= viewport ? 0 : Math.max(0, Math.min(1, top / (height - viewport)));
}
export function previewNumber(value) {
    const n = Math.max(0, Math.min(255, Math.round(Number(value) || 0)));
    return { decimal: String(n), binary: n.toString(2).padStart(8, '0'), hex: n.toString(16).toUpperCase().padStart(2, '0') };
}
function initLabPreview() {
    const slider = document.getElementById('preview-number');
    if (!slider) return;
    const bits = [...document.querySelectorAll('#preview-bits span')];
    function update() {
        const value = previewNumber(slider.value);
        document.getElementById('preview-value').textContent = value.decimal;
        document.getElementById('preview-binary').textContent = value.binary;
        document.getElementById('preview-hex').textContent = value.hex;
        bits.forEach((bit, i) => { bit.textContent = value.binary[i]; bit.classList.toggle('bit-on', value.binary[i] === '1'); });
    }
    slider.addEventListener('input', update); update();
}
export function network(hero, allowed) {
    const canvas = hero?.querySelector('.hero-field');
    const ctx = canvas?.getContext('2d');
    if (!ctx) return () => {};
    let width = 0, height = 0, nodes = [], frame = 0, visible = !('IntersectionObserver' in window), pointer = null, time = 0;
    const fine = typeof matchMedia === 'function' ? matchMedia('(hover: hover) and (pointer: fine)') : {matches:true};
    let last = null, lastDraw = null, dpr = 0;
    function resize() {
        const box = hero.getBoundingClientRect();
        const nextWidth = box.width, nextHeight = box.height;
        if (!nextWidth || !nextHeight) return;
        const nextDpr = Math.min(devicePixelRatio || 1, 1.25);
        if (width === nextWidth && height === nextHeight && dpr === nextDpr) return;
        width = nextWidth; height = nextHeight; dpr = nextDpr;
        canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); nodes = makeNodes(width, height);
    }
    function stop() { if (frame) cancelAnimationFrame(frame); frame = 0; last = null; lastDraw = null; }
    const playground = hero.dataset.network === 'playground';
    const animated = () => !!pointer || (playground && fine.matches);
    function draw() {
        if (!width || !height) return;
        ctx.clearRect(0, 0, width, height);
        const dark = playground || document.documentElement.dataset.theme === 'dark';
        const color = dark ? '145,181,255' : '49,89,198';
        const points = nodes.map(n => {
            const x = n.x + Math.sin(time * .7 + n.phase) * 18;
            const y = n.y + Math.cos(time * .57 + n.phase) * 18;
            const [ox, oy] = pointer ? pointOffset(x, y, pointer.x, pointer.y) : [0, 0];
            return {x: x + ox, y: y + oy, r: n.r};
        });
        // Batch similar line opacities: at most eight strokes instead of one per pair.
        const reach = 175, reach2 = reach * reach, bands = Array.from({length:8},()=>[]);
        for (let i=0;i<points.length;i++) {
            const a=points[i];
            for (let j=i+1;j<points.length;j++) {
                const b=points[j], dx=a.x-b.x, dy=a.y-b.y, d2=dx*dx+dy*dy;
                if(d2>=reach2) continue;
                const band=Math.min(7,Math.floor((1-Math.sqrt(d2)/reach)*8));
                bands[band].push(a,b);
            }
        }
        ctx.lineWidth=1.2;
        bands.forEach((pairs,band)=>{
            if(!pairs.length)return;
            ctx.strokeStyle=`rgba(${color},${((band+.5)/8)*(dark?.76:.48)})`;
            ctx.beginPath();for(let i=0;i<pairs.length;i+=2){ctx.moveTo(pairs[i].x,pairs[i].y);ctx.lineTo(pairs[i+1].x,pairs[i+1].y);}ctx.stroke();
        });
        ctx.fillStyle=`rgba(${color},${dark?.96:.8})`;
        ctx.beginPath();for(const a of points){ctx.moveTo(a.x+a.r,a.y);ctx.arc(a.x,a.y,a.r,0,Math.PI*2);}ctx.fill();
        if(pointer){
            const glow=ctx.createRadialGradient(pointer.x,pointer.y,0,pointer.x,pointer.y,110);
            glow.addColorStop(0,`rgba(${color},.20)`);glow.addColorStop(1,`rgba(${color},0)`);
            ctx.fillStyle=glow;ctx.fillRect(pointer.x-110,pointer.y-110,220,220);
            ctx.strokeStyle=`rgba(${color},.85)`;ctx.lineWidth=1.5;
            ctx.beginPath();ctx.arc(pointer.x,pointer.y,38,0,Math.PI*2);ctx.stroke();
            ctx.beginPath();for(const p of points){const dx=p.x-pointer.x,dy=p.y-pointer.y;if(dx*dx+dy*dy<205*205){ctx.moveTo(pointer.x,pointer.y);ctx.lineTo(p.x,p.y);}}ctx.stroke();
        }
        hero.classList.add('network-ready');
    }
    function render(now) {
        frame=0;
        if(!allowed()||!visible||document.hidden||!animated()){last=null;return;}
        // Idle networks draw at 30 fps; pointer interaction stays responsive at up to 60.
        const interval = pointer ? 1000/60 : 1000/30;
        if(lastDraw===null || now-lastDraw>=interval-0.75){
            time+=last===null?0:Math.min(100,now-last)/1000;last=now;
            lastDraw=now;draw();
        }
        frame=requestAnimationFrame(render);
    }
    function sync() {
        if(!visible||document.hidden){stop();pointer=null;return;}
        resize();
        if(!allowed()||!animated()){stop();pointer=null;draw();return;}
        if(!frame){draw();frame=requestAnimationFrame(render);}
    }
    function track(e) {
        if(!allowed() || !visible || document.hidden || (e.pointerType==='touch'&&!playground))return;
        const box=hero.getBoundingClientRect();pointer={x:e.clientX-box.left,y:e.clientY-box.top};
        if(!frame){last=null;lastDraw=null;frame=requestAnimationFrame(render);}
    }
    hero.addEventListener('pointermove',track,{passive:true});
    hero.addEventListener('pointerdown',track,{passive:true});
    const release=()=>{pointer=null;if(!animated()){stop();draw();}};
    hero.addEventListener('pointerleave',release);
    hero.addEventListener('pointercancel',release);
    hero.addEventListener('pointerup',e=>{if(e.pointerType==='touch')release();});
    const reflow=()=>{if(visible&&!document.hidden){resize();draw();}};
    if('ResizeObserver' in window)new ResizeObserver(reflow).observe(hero);
    else window.addEventListener('resize',reflow,{passive:true});
    if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(hero);
    document.addEventListener('visibilitychange',sync);
    if('MutationObserver' in window)new MutationObserver(()=>{if(visible&&!document.hidden&&!frame)draw();}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    if(visible){resize();draw();}
    fine.addEventListener?.('change',()=>{pointer=null;sync();});
    return sync;
}

// One delegated pointer listener also handles project cards recreated by filters or language changes.
export function initMotion(i18n) {
    const root=document.documentElement, button=document.getElementById('motion-toggle');
    const reduce=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(hover: hover) and (pointer: fine)');
    let paused=read('sb-motion')==='off', active=null, pending=0, coords=null;
    const allowed=()=>!paused&&!reduce.matches;
    const clear=()=>{if(active){active.classList.remove('is-pointed');for(const key of ['--rx','--ry','--mx','--my'])active.style.removeProperty(key);}active=null;coords=null;};
    const syncNetworks=[...document.querySelectorAll('.hero, [data-network]')].map(hero=>network(hero,allowed));
    function refresh() {
        root.dataset.motion=allowed()?'on':'off';
        if(button){button.hidden=false;button.disabled=reduce.matches;button.setAttribute('aria-pressed',String(!allowed()));
            const key=reduce.matches?'motion.system':paused?'motion.resume':'motion.pause';
            button.dataset.i18nAria=key;button.setAttribute('aria-label',i18n.t(key));button.title=i18n.t(key);}
        if(!allowed())clear();syncNetworks.forEach(sync=>sync());
        const status=document.getElementById('network-status');if(status){const key=allowed()?'network.live':'network.static';status.dataset.i18n=key;status.textContent=i18n.t(key);}
    }
    button?.addEventListener('click',()=>{paused=!paused;save('sb-motion',paused?'off':'on');refresh();});
    reduce.addEventListener('change',refresh);
    fine.addEventListener('change',clear);
    const targetSelector='[data-depth], [data-spotlight], .project-card';
    function paint() {
        pending=0;if(!allowed()||!fine.matches||!coords||!active||!active.isConnected){clear();return;}
        const box=active.getBoundingClientRect();if(!box.width||!box.height)return;
        const x=Math.max(0,Math.min(1,(coords.x-box.left)/box.width)),y=Math.max(0,Math.min(1,(coords.y-box.top)/box.height));
        active.style.setProperty('--mx',`${x*100}%`);active.style.setProperty('--my',`${y*100}%`);
        if(active.hasAttribute('data-depth')){active.style.setProperty('--rx',`${(0.5-y)*9}deg`);active.style.setProperty('--ry',`${(x-0.5)*12}deg`);}
    }
    document.addEventListener('pointermove',e=>{
        if(!allowed()||!fine.matches||e.pointerType==='touch')return;
        const target=e.target.closest?.(targetSelector);if(target!==active){clear();active=target;if(active)active.classList.add('is-pointed');}
        if(!active)return;coords={x:e.clientX,y:e.clientY};if(!pending)pending=requestAnimationFrame(paint);
    },{passive:true});
    document.addEventListener('pointerout',e=>{if(active&&(!(e.relatedTarget instanceof Node)||!active.contains(e.relatedTarget)))clear();},{passive:true});
    window.addEventListener('blur',clear);
    // Reading progress: no accessibility announcements on every scroll event.
    const progress=document.querySelector('.reading-progress span');let scrollFrame=0;
    function updateProgress(){scrollFrame=0;const scroller=document.scrollingElement||root;progress?.style.setProperty('transform',`scaleX(${scrollRatio(scroller.scrollTop,scroller.scrollHeight,window.innerHeight)})`);}
    function scheduleProgress(){if(!scrollFrame)scrollFrame=requestAnimationFrame(updateProgress);}
    window.addEventListener('scroll',scheduleProgress,{passive:true});window.addEventListener('resize',scheduleProgress,{passive:true});
    if('ResizeObserver' in window)new ResizeObserver(scheduleProgress).observe(document.body);
    // Content stays visible even if observers are unavailable or motion is paused.
    if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){if(allowed())entry.target.classList.add('motion-enter');observer.unobserve(entry.target);}}, {threshold:.12});
        document.querySelectorAll('.section-head,.discovery-heading,.hackathon-band,.personal-editorial,.page-heading,.timeline-item,.lab-band,.cta,.ix-heading').forEach(el=>observer.observe(el));}
    const paths=[...document.querySelectorAll('[data-path]')];
    function select(path,animate){for(const b of paths){const selected=b.dataset.path===path;b.setAttribute('aria-pressed',String(selected));const panel=document.getElementById(b.getAttribute('aria-controls'));if(panel){panel.hidden=!selected;panel.classList.remove('is-new');if(selected&&animate&&allowed()){panel.classList.add('is-new');}}}scheduleProgress();}
    if(paths.length){select(paths[0].dataset.path,false);for(const b of paths)b.addEventListener('click',()=>select(b.dataset.path,true));}
    initLabPreview();refresh();scheduleProgress();return refresh;
}
