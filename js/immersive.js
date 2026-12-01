import { localizedHref, $, $$, el, json, link, safeLocal } from './utils.js?v=1.9.3';

// A small, local command interpreter. Input is never evaluated or sent anywhere.
const commandLinks = Object.freeze({about:'about.html', projects:'projects.html', skills:'about.html#skills', philosophy:'#thinking-philosophy', poetry:'#thinking-poetry', contact:'contact.html', journey:'#journey', globe:'#globe', labs:'labs.html'});
const commands = new Set(['help','whoami','about','projects','skills','philosophy','poetry','vision','contact','journey','globe','labs','clear']);
export function parseCommand(value) {
    const input = String(value).trim().slice(0,100), command = input.toLowerCase();
    return {input, command: commands.has(command) ? command : 'unknown'};
}
export function projectPoint(lon, lat, centreLon, centreLat) {
    const rad = Math.PI / 180, p = lat * rad, c = centreLat * rad, d = (lon-centreLon)*rad;
    return {x:Math.cos(p)*Math.sin(d), y:Math.sin(p)*Math.cos(c)-Math.cos(p)*Math.cos(d)*Math.sin(c), z:Math.sin(p)*Math.sin(c)+Math.cos(p)*Math.cos(d)*Math.cos(c)};
}
// Convert geographic points once; rotate them using dot products during drawing.
export function globeVector(lon,lat){const r=Math.PI/180,p=lat*r,l=lon*r;return [Math.cos(p)*Math.cos(l),Math.cos(p)*Math.sin(l),Math.sin(p)];}
export function globeProjector(lon,lat){const r=Math.PI/180,l=lon*r,p=lat*r,cl=Math.cos(l),sl=Math.sin(l),cp=Math.cos(p),sp=Math.sin(p);return ([x,y,z])=>({x:-sl*x+cl*y,y:-sp*cl*x-sp*sl*y+cp*z,z:cp*cl*x+cp*sl*y+sp*z});}
export function rotateView(lon,lat,dx,dy) {
    return {lon:((lon+dx+180)%360+360)%360-180,lat:Math.max(-85,Math.min(85,lat+dy))};
}
export function moveIndex(index, delta, count) { return Math.max(0,Math.min(Math.max(0,count-1), index+delta)); }
export function magneticOffset(x,y) { return [Math.max(-7,Math.min(7,(x-.5)*14)),Math.max(-5,Math.min(5,(y-.5)*10))]; }

function initTerminal(t) {
    const log=$('#ix-terminal-log'), field=$('#ix-command'), form=$('#ix-terminal-form');
    let records=[{command:'welcome'}], history=[], cursor=0, draft='';
    function render(scroll=false) {
        const items=records.map(r=>{
            const row=el('div','ix-term-entry');
            if(r.input)row.append(el('div','ix-term-echo','visitor@sb:~$ '+r.input));
            row.append(el('p','ix-term-response',t('immersive.terminal.'+r.command)));
            if(Object.hasOwn(commandLinks,r.command))row.append(link(commandLinks[r.command],t('immersive.terminal.open')+' ↗','ix-term-link'));
            return row;
        });
        log.replaceChildren(...items);if(scroll)log.scrollTop=log.scrollHeight;
    }
    function run(value) {
        const record=parseCommand(value);if(!record.input)return;
        history.push(record.input);history=history.slice(-50);cursor=history.length;draft='';
        if(record.command==='clear')records=[];else{records.push(record);records=records.slice(-40);}
        field.value='';render(true);
    }
    form.addEventListener('submit',event=>{event.preventDefault();run(field.value);});
    $$('[data-command]').forEach(b=>b.addEventListener('click',()=>run(b.dataset.command)));
    field.addEventListener('keydown',event=>{
        if(!['ArrowUp','ArrowDown'].includes(event.key)||!history.length)return;
        event.preventDefault();if(cursor===history.length)draft=field.value;
        cursor=moveIndex(cursor,event.key==='ArrowUp'?-1:1,history.length+1);field.value=cursor===history.length?draft:history[cursor];
    });
    render();return render;
}
function initUniverse(t) {
    const buttons=$$('[data-star]');let current=0;
    const links={engineering:'about.html',software:'projects.html',business:'about.html',ethics:'#thinking-ethics',poetry:'#thinking-poetry',philosophy:'#thinking-philosophy'};
    function render(){
        const id=buttons[current].dataset.star;
        buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
        $('#ix-star-number').textContent=String(current+1).padStart(2,'0')+' / 06';
        $('#ix-star-title').textContent=t('immersive.star.'+id);
        $('#ix-star-body').textContent=t('immersive.star.'+id+'.body');
        $('#ix-star-link').href=localizedHref(links[id]);$('#ix-star-link-text').textContent=t('immersive.star.read');
    }
    buttons.forEach((b,i)=>b.addEventListener('click',()=>{current=i;render();}));render();return render;
}

// Orthographic projection of a unit sphere. Land dots are local, simplified Natural Earth data.
// Rendering is event-driven, not a continuous animation loop. Pointer capture supports touch dragging.
function initGlobe(t) {
    const canvas=$('#ix-globe-canvas'), state=$('#ix-globe-state'), ctx=canvas.getContext('2d');
    const origin={lon:32.58,lat:-25.97};
    const marker=globeVector(origin.lon,origin.lat), grid=[];
    for(let lon=-180;lon<180;lon+=30)grid.push(Array.from({length:91},(_,i)=>globeVector(lon,-90+i*2)));
    for(let lat=-60;lat<=60;lat+=30)grid.push(Array.from({length:181},(_,i)=>globeVector(-180+i*2,lat)));
    let view={...origin}, land=[], ready=false, failed=!ctx, pending=0, width=0, backingDpr=0, drag=null;
    function status(){const p=projectPoint(origin.lon,origin.lat,view.lon,view.lat);const text=t('immersive.globe.'+(failed?'error':p.z>0?'visible':'hidden'));if(state.textContent!==text)state.textContent=text;}
    function draw(){
        pending=0;if(!ctx||!width)return;
        const c=width/2,r=width*.43;
        const project=globeProjector(view.lon,view.lat);
        const xy=p=>[c+p.x*r,c-p.y*r];
        ctx.clearRect(0,0,width,width);
        const ocean=ctx.createRadialGradient(c-r*.35,c-r*.42,r*.03,c,c,r*1.2);ocean.addColorStop(0,'#233e64');ocean.addColorStop(.7,'#101f37');ocean.addColorStop(1,'#09121f');
        ctx.fillStyle=ocean;ctx.beginPath();ctx.arc(c,c,r,0,Math.PI*2);ctx.fill();
        ctx.save();ctx.beginPath();ctx.arc(c,c,r,0,Math.PI*2);ctx.clip();
        function gridLine(coords){ctx.beginPath();let on=false;for(const vector of coords){const p=project(vector);if(p.z<0){on=false;continue;}const [x,y]=xy(p);if(on)ctx.lineTo(x,y);else ctx.moveTo(x,y);on=true;}ctx.stroke();}
        ctx.lineWidth=.65;ctx.strokeStyle='#7295c53d';
        for(const line of grid)gridLine(line);
        ctx.fillStyle='#8ebcf4';ctx.beginPath();for(const vector of land){const p=project(vector);if(p.z<=0)continue;const [x,y]=xy(p),size=Math.max(.45,r*.006)*(.55+.45*p.z);ctx.moveTo(x+size,y);ctx.arc(x,y,size,0,Math.PI*2);}ctx.fill();
        ctx.restore();ctx.strokeStyle='#7ca9ef99';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(c,c,r,0,Math.PI*2);ctx.stroke();
        const m=project(marker);
        if(m.z>0){const [x,y]=xy(m),direction=x>c+ r*.35?-1:1;ctx.strokeStyle='#f5c680';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#ffcf83';ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(x+direction*10,y);ctx.lineTo(x+direction*25,y-22);ctx.lineTo(x+direction*62,y-22);ctx.stroke();ctx.font='600 12px system-ui';ctx.textAlign=direction>0?'left':'right';ctx.fillText('MAPUTO',x+direction*28,y-27);}
        status();
    }
    function schedule(){if(!pending)pending=requestAnimationFrame(draw);}
    function resize(){if(!ctx)return;const nextWidth=canvas.getBoundingClientRect().width;if(!nextWidth)return;const dpr=Math.min(window.devicePixelRatio||1,1.25);if(nextWidth===width&&dpr===backingDpr)return;width=nextWidth;backingDpr=dpr;canvas.width=Math.round(width*dpr);canvas.height=canvas.width;ctx.setTransform(dpr,0,0,dpr,0,0);schedule();}
    function rotate(dx,dy){view=rotateView(view.lon,view.lat,dx,dy);schedule();}
    function reset(){view={...origin};schedule();}
    const directions={left:[-18,0],right:[18,0],up:[0,12],down:[0,-12]};
    $$('[data-rotate]').forEach(b=>{b.disabled=failed;b.addEventListener('click',()=>rotate(...directions[b.dataset.rotate]));});
    $('#ix-globe-reset').disabled=failed;$('#ix-globe-reset').addEventListener('click',reset);
    if(!ctx){status();return status;}
    canvas.addEventListener('pointerdown',e=>{if(e.button!==0||drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);canvas.classList.add('ix-dragging');});
    canvas.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;rotate((drag.x-e.clientX)*.43,(e.clientY-drag.y)*.43);drag.x=e.clientX;drag.y=e.clientY;});
    function release(e){if(drag?.id!==e.pointerId)return;drag=null;canvas.classList.remove('ix-dragging');}
    ['pointerup','pointercancel','lostpointercapture'].forEach(name=>canvas.addEventListener(name,release));
    canvas.addEventListener('keydown',e=>{const key=e.key.replace('Arrow','').toLowerCase();if(key==='home'){e.preventDefault();reset();}else if(Object.hasOwn(directions,key)){e.preventDefault();rotate(...directions[key]);}});
    if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize,{passive:true});
    function load(){if(ready)return;ready=true;json('data/globe-land.json').then(points=>{land=points.map(([lon,lat])=>globeVector(lon,lat));schedule();}).catch(()=>{failed=true;status();});}
    if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){load();observer.disconnect();}},{rootMargin:'300px'});observer.observe(canvas);}else load();
    resize();status();return status;
}
function initJourney(i18n,timeline) {
    const {t,local}=i18n;let index=0;
    const steps=$('#ix-journey-steps');
    function render(){
        if(!timeline.length)return;const item=timeline[index];
        steps.replaceChildren(...timeline.map((x,i)=>{const b=el('button','ix-year');b.type='button';b.setAttribute('aria-pressed',String(i===index));b.append(el('span','mono',x.date),el('span','',local(x.title)));b.addEventListener('click',()=>{index=i;render();steps.children[i]?.focus({preventScroll:true});steps.children[i]?.scrollIntoView({block:'nearest',inline:'nearest'});});return b;}));
        $('#ix-journey-date').textContent=item.date;$('#ix-journey-title').textContent=local(item.title);$('#ix-journey-body').textContent=local(item.description);
        const target=$('#ix-journey-image');target.replaceChildren();const photo=safeLocal(item.image), captionKey=photo?(item.caption||'projectArt'):'noPhoto';
        if(photo){const img=el('img');img.src=photo;img.alt=t('immersive.journey.'+captionKey);img.loading='lazy';img.decoding='async';if(item.imageWidth && item.imageHeight){img.width=item.imageWidth;img.height=item.imageHeight;}target.append(img);}else{const art=el('div','ix-journey-art');art.setAttribute('aria-hidden','true');art.append(el('span','mono','CH / '+String(index+1).padStart(2,'0')),el('strong','',item.date),el('span','','SB.'));target.append(art);}
        target.append(el('small','ix-photo-caption',t('immersive.journey.'+captionKey)));
        const related=$('#ix-journey-link');const href=['projects.html','about.html#memories'].includes(item.related)?item.related:safeLocal(item.related)||'about.html',key=item.relatedLabel||'openAbout';related.replaceChildren(link(href,t('immersive.journey.'+key)+' ↗','text-link',href.endsWith('.pdf')));
        $('#ix-journey-prev').disabled=index===0;$('#ix-journey-next').disabled=index===timeline.length-1;$('#ix-journey-count').textContent=String(index+1).padStart(2,'0')+' / '+String(timeline.length).padStart(2,'0');
    }
    $('#ix-journey-prev').addEventListener('click',()=>{index=moveIndex(index,-1,timeline.length);render();if(index===0)$('#ix-journey-next').focus({preventScroll:true});});
    $('#ix-journey-next').addEventListener('click',()=>{index=moveIndex(index,1,timeline.length);render();if(index===timeline.length-1)$('#ix-journey-prev').focus({preventScroll:true});});
    render();return render;
}
function initThinking(t) {
    const buttons=$$('[data-room]');let current='philosophy';
    function render(){
        buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.room===current)));
        $('#ix-room-kicker').textContent=t('immersive.room.'+current);$('#ix-room-title').textContent=t('immersive.room.'+current+'.title');$('#ix-room-body').textContent=t('immersive.room.'+current+'.body');
        const items=$('#ix-room-items');items.replaceChildren();
        if(current==='philosophy'){
            const list=el('div','ix-thinkers');for(let i=0;i<7;i++){const details=el('details','ix-thinker'),summary=el('summary');summary.append(el('span','mono',String(i+1).padStart(2,'0')),el('span','',t('immersive.thinker.'+i+'.name')));details.append(summary,el('p','',t('immersive.thinker.'+i+'.body')));list.append(details);}items.append(list);
        }else{const note=el('div','ix-reflection');note.append(el('p','',t('immersive.room.'+current+(current==='poetry'?'.empty':'.prompt'))),link('journal.html',t('immersive.room.journal')+' ↗'));items.append(note);}
    }
    buttons.forEach(b=>b.addEventListener('click',()=>{current=b.dataset.room;render();}));
    function fromHash(){const id=window.location.hash.replace('#thinking-','');if(['philosophy','poetry','ethics'].includes(id)){current=id;render();}}
    window.addEventListener('hashchange',fromHash);render();fromHash();return render;
}
export function initImmersive(i18n,timeline) {
    const t=i18n.t;
    const refresh=[initTerminal(t),initUniverse(t),initGlobe(t),initJourney(i18n,timeline),initThinking(t)];
    return ()=>refresh.forEach(fn=>fn());
}
// The interactive surface remains stationary; only its inner text/arrow moves.
export function initMagnetic(){
    const root=document.documentElement, fine=matchMedia('(hover: hover) and (pointer: fine)');let active=null, frame=0, coords=null;
    function clear(){if(active){active.style.removeProperty('--ix-x');active.style.removeProperty('--ix-y');}active=null;coords=null;}
    function paint(){frame=0;if(!active||!coords||root.dataset.motion!=='on'||!fine.matches){clear();return;}const box=active.getBoundingClientRect();if(!box.width||!box.height)return;const [x,y]=magneticOffset((coords.x-box.left)/box.width,(coords.y-box.top)/box.height);active.style.setProperty('--ix-x',x+'px');active.style.setProperty('--ix-y',y+'px');}
    document.addEventListener('pointermove',e=>{if(root.dataset.motion!=='on'||!fine.matches||e.pointerType==='touch'){clear();return;}const target=e.target.closest?.('.ix-magnetic, .ix-magnet-base');if(target!==active){clear();active=target;}if(active){coords={x:e.clientX,y:e.clientY};if(!frame)frame=requestAnimationFrame(paint);}},{passive:true});
    document.addEventListener('pointerout',e=>{if(active&&(!(e.relatedTarget instanceof Node)||!active.contains(e.relatedTarget)))clear();},{passive:true});window.addEventListener('blur',clear);fine.addEventListener('change',clear);
    if('MutationObserver' in window)new MutationObserver(()=>{if(root.dataset.motion!=='on')clear();}).observe(root,{attributes:true,attributeFilter:['data-motion']});
}
