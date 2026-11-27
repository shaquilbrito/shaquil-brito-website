// Optional development tests: node tests/logic.mjs (Node 22+).
import assert from 'node:assert/strict';
import {convertNumber} from '../js/labs/number-converter.js';
import {initStructures} from '../js/labs/data-structures.js';
import {projectCard,projectDetail} from '../js/projects.js';
import {initListing} from '../js/search.js';
import {createLanguage} from '../js/language.js';
import {normalize,safeExternal,safeLocal} from '../js/utils.js';
import {validEmail,initContact} from '../js/contact.js';
import {minutes} from '../js/journal.js';
import fs from 'node:fs';
const getJSON=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const dictionaries={en:getJSON('locales/en.json'),pt:getJSON('locales/pt.json')};
assert.deepEqual(convertNumber('255',10),{dec:'255',bin:'11111111',hex:'FF'});
assert.deepEqual(convertNumber('101',2),{dec:'5',bin:'101',hex:'5'});
assert.equal(convertNumber('FFFFFFFFFFFFFFFF',16).dec,'18446744073709551615');
assert.equal(convertNumber('102',2),null);assert.equal(convertNumber('-1',10),null);assert.equal(convertNumber('0',10).bin,'0');assert.equal(convertNumber('1'.repeat(65),2),null);assert.equal(convertNumber('0x12',16),null);
assert.equal(normalize('  Moçambique  '),'mocambique');assert.equal(safeExternal('javascript:alert(1)'),null);assert.equal(safeLocal('assets/../private.txt'),null);assert.equal(safeLocal('assets/images/test.svg'),'assets/images/test.svg');assert.equal(validEmail('test@example.invalid'),true);assert.equal(validEmail('a@b?x=1'),false);
assert.equal(minutes({content:[{text:'word '.repeat(440)}]},x=>x),2);
console.log('PASS: number conversion, invalid inputs, URL guards, normalized search, email validation, reading time');
// Minimal DOM stand-in: verifies module behavior, not browser rendering or accessibility.
class Element {constructor(){this.value='';this.textContent='';this.children=[];this.events={};this.attrs={};this.options=[];this.dataset={}} addEventListener(k,fn){this.events[k]=fn} fire(k,event={}){this.events[k]?.(event)} replaceChildren(...children){this.children=children;this.options=children;this.textContent=''} append(...children){this.children.push(...children)} setAttribute(k,v){this.attrs[k]=v} add(x){this.options.push(x)} focus(){} }
const nodes=new Map();const node=id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id)};
const root=new Element();const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
globalThis.document={querySelector:node,querySelectorAll:()=>[],createElement:()=>new Element(),documentElement:root,body:{dataset:{page:'index'}}};globalThis.Option=class{constructor(label,value){this.label=label;this.value=value}};
const i18n=createLanguage(dictionaries);i18n.apply();assert.equal(root.lang,'en');i18n.toggle();assert.equal(root.lang,'pt-MZ');assert.equal(storage.get('sb-language'),'pt');assert.equal(i18n.t('labs.stack'),'Pilha');assert.equal(createLanguage(dictionaries).lang,'pt');
initStructures(i18n);for(const v of ['A','B']){node('#structure-input').value=v;node('#insert').fire('click')}node('#remove').fire('click');assert.equal(node('#structure-message').textContent,'Retirado: B');node('#queue-mode').fire('click');for(const v of ['X','Y']){node('#structure-input').value=v;node('#insert').fire('click')}node('#remove').fire('click');assert.equal(node('#structure-message').textContent,'Retirado: X');node('#reset').fire('click');assert.equal(node('#remove').disabled,true);
const projects=getJSON('data/projects.json');initListing(projects,p=>p,i18n,true);assert.equal(node('#listing').children.length,14);node('#search').value='history';node('#search').fire('input');assert.equal(node('#listing').children[0].id,'history-mysteries');node('#search').value='';node('#technology').value='HTML';node('#technology').fire('change');assert.ok(node('#listing').children.some(p=>p.id==='personal-website'));node('#technology').value='';node('#category').value='Databases';node('#category').fire('change');assert.equal(node('#listing').children[0].id,'hospital-tracking');
// v1.1: public projects, translated filters and safe external demo.
const settings=getJSON('data/settings.json'), publicProjects=projects.filter(p=>settings.showDrafts || p.published);
assert.equal(publicProjects.length,5);assert.deepEqual(publicProjects.filter(p=>p.featured).map(p=>p.id),['space-mission','water-management','sistema-qi']);
node('#category').value='';node('#technology').value='';node('#search').value='';initListing(publicProjects,p=>p,i18n,true);assert.equal(node('#listing').children.length,5);
node('#technology').value='Django';node('#technology').fire('change');assert.equal(node('#listing').children[0].id,'water-management');node('#technology').value='';node('#search').value='missões espaciais';node('#search').fire('input');assert.equal(node('#listing').children[0].id,'space-mission');
const space=publicProjects[0], demo='https://game.spacemission.earth/';assert.equal(space.demo,demo);
function flatten(e){return [e,...(e.children||[]).flatMap(flatten)]}
assert.ok(flatten(projectCard(space,i18n)).some(e=>e.href===demo&&e.target==='_blank'&&e.rel==='noopener noreferrer'));
globalThis.location={search:'?id=space-mission'};projectDetail(publicProjects,i18n);assert.ok(flatten(node('#project-detail')).some(e=>e.href===demo));
assert.ok(getJSON('data/profile.json').events.some(x=>x.en.includes('NASA Space Apps')));
assert.equal(i18n.t('status.hackathon'),'Projecto de hackathon');
console.log('PASS: v1.1 public projects, featured order, Django and Portuguese search, live game link, event and label');
initContact({email:''},i18n);assert.equal(node('#contact-submit').disabled,true);initContact({email:'test@example.invalid'},i18n);assert.equal(node('#contact-submit').disabled,false);
console.log('PASS: language persistence, stack LIFO, queue FIFO, reset, project search/category/technology, configured/unconfigured contact (simulated DOM)');

// v1.2: preserve public visibility and distinguish learning from practice.
assert.equal(projects.length,14);
for(const id of ['android-security','tuktuk-cash','website-builder','affiliate-commerce','offline-learning']){const p=projects.find(x=>x.id===id);assert.ok(p&&!p.published&&!p.featured&&p.status==='draft');}
const updatedSkills=getJSON('data/skills.json');assert.ok(updatedSkills.some(s=>s.status==='learning'&&s.items.includes('Kotlin')));assert.ok(updatedSkills.some(s=>s.status==='learning'&&s.items.includes('Docker')));assert.ok(updatedSkills.some(s=>s.status==='academic'&&s.items.some(x=>x.en==='Transactions and ACID')));
assert.ok(projects.find(p=>p.id==='sistema-qi').features.some(x=>x.en.includes('Tests with real participants')));
console.log('PASS: v1.2 draft visibility, skill classifications and QI beta');

for (const [id,count] of [['water-management',33],['sistema-qi',77]]) {
 const p=projects.find(x=>x.id===id);assert.equal(p.caseStudy.testCount,count);assert.equal(p.caseStudy.steps.length,4);assert.ok(p.technologies.includes('Django'));assert.equal(p.github,'');
 globalThis.location={search:'?id='+id};projectDetail(publicProjects,i18n);assert.ok(flatten(node('#project-detail')).some(e=>e.className==='case-evidence'));assert.ok(flatten(node('#project-detail')).some(e=>e.textContent===String(count)));
}
console.log('PASS: v1.4 case studies, source test counts, private repositories and rendered evidence');

// v1.5: author-confirmed project history and transparent development state.
for (const id of ['water-management','sistema-qi']) {
 const p=projects.find(x=>x.id===id);assert.equal(p.date,'2026');assert.equal(p.status,'in-progress');assert.equal(p.team.en,'Individual project');
 for(const field of ['origin','workflow','currentState']) {assert.ok(p[field].en&&p[field].pt);}
 globalThis.location={search:'?id='+id};projectDetail(publicProjects,i18n);
 for(const field of ['origin','workflow','currentState']) assert.ok(flatten(node('#project-detail')).some(e=>e.textContent===p[field].pt));
}
console.log('PASS: v1.5 bilingual project history, authorship and current state');

// v1.7.4: private source stays hidden even if accidentally configured.
assert.equal(safeExternal('https://user:secret@example.com'),null);
for (const id of ['water-management','sistema-qi']) {
 const p=projects.find(x=>x.id===id);assert.equal(p.repositoryVisibility,'private');
 assert.ok(flatten(projectCard(p,i18n)).some(e=>e.textContent===i18n.t('repository.private')));
 const fixture={...p,github:'https://example.com/private'};globalThis.location={search:'?id='+id};projectDetail([fixture],i18n);
 assert.ok(!flatten(node('#project-detail')).some(e=>e.href===fixture.github));
}
console.log('PASS: private source links suppressed and credential-bearing URL rejected');
