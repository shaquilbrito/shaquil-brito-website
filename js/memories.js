import { $, el, safeLocal } from './utils.js?v=1.9.3';
export const filterMemories = (items, category) => category === 'all' ? items : items.filter(item => item.group === category);
export const adjacentMemory = (index, delta, count) => count ? (index + delta + count) % count : 0;
export function initMemories(i18n, items) {
    const root = $('#memory-grid'); if (!root) return () => {};
    const {t,local}=i18n, filters=$('#memory-filters'), dialog=$('#memory-dialog');
    let category='all', index=0, selected=null, opener=null;
    const categories=['all','visit','facim','tvm','work','portrait'];
    const visible=()=>filterMemories(items,category);
    function showPhoto(){
        const list=visible(); const item=list[index]; if(!item)return;
        selected=item.id;
        const img=$('#memory-full'); img.src=safeLocal(item.image);img.alt=local(item.title);img.width=item.width;img.height=item.height;
        $('#memory-full-title').textContent=local(item.title);
        $('#memory-full-caption').textContent=[item.date,local(item.caption)].filter(Boolean).join(' · ');
        $('#memory-count').textContent=`${index+1} / ${list.length}`;
        $('#memory-prev').disabled=$('#memory-next').disabled=list.length<2;
    }
    function open(i,button){index=i;opener=button;showPhoto();dialog.showModal();$('#memory-close').focus();}
    function move(delta){index=adjacentMemory(index,delta,visible().length);showPhoto();}
    function render(){
        filters.replaceChildren(...categories.map(c=>{const button=el('button','memory-filter',t('memories.'+c));button.type='button';button.setAttribute('aria-pressed',String(category===c));button.addEventListener('click',()=>{category=c;render();filters.children[categories.indexOf(c)]?.focus();});return button;}));
        const list=visible();root.replaceChildren(...list.map((item,i)=>{const figure=el('figure','memory-photo'),button=el('button','memory-open');button.type='button';button.setAttribute('aria-label',t('memories.open')+': '+local(item.title));const img=el('img');img.src=safeLocal(item.thumb);img.alt=local(item.title);img.loading='lazy';img.decoding='async';img.width=item.width;img.height=item.height;button.append(img);button.addEventListener('click',()=>open(i,button));const cap=el('figcaption');cap.append(el('span','mono muted',item.date||t('memories.'+item.group)),el('strong','',local(item.title)),el('p','',local(item.caption)));figure.append(button,cap);return figure;}));
        if(!list.length)root.append(el('p','empty',t('memories.empty')));
        if(dialog.open){index=Math.max(0,list.findIndex(x=>x.id===selected));showPhoto();}
    }
    $('#memory-close').addEventListener('click',()=>dialog.close());
    $('#memory-prev').addEventListener('click',()=>move(-1));$('#memory-next').addEventListener('click',()=>move(1));
    dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}});
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
    dialog.addEventListener('close',()=>{if(opener?.isConnected)opener.focus();});
    render();return render;
}
