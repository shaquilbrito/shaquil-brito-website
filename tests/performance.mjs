// Instrumented Canvas/RAF lifecycle, not a real-device FPS benchmark.
import assert from 'node:assert/strict';
import {network} from '../js/motion.js';
let frames=new Map(),seq=0,draws=0,strokes=0,arcs=0,transforms=0,visibleCallback;
const callbacks={}; const ctx=new Proxy({clearRect(){draws++},stroke(){strokes++},arc(){arcs++},setTransform(){transforms++},createRadialGradient(){return {addColorStop(){}}}}, {get:(o,k)=>o[k]||(()=>{})});
const canvas={getContext:()=>ctx};
const hero={dataset:{network:'playground'},querySelector:()=>canvas,getBoundingClientRect:()=>({width:1200,height:700,left:0,top:0}),classList:{add(){}},addEventListener:(k,fn)=>callbacks[k]=fn};
const listeners={};globalThis.document={hidden:false,documentElement:{dataset:{theme:'dark'}},addEventListener:(k,fn)=>listeners[k]=fn};
globalThis.window={IntersectionObserver:true,addEventListener(){}};globalThis.devicePixelRatio=2;
globalThis.IntersectionObserver=class{constructor(cb){visibleCallback=cb}observe(){}};
globalThis.requestAnimationFrame=fn=>{frames.set(++seq,fn);return seq;};globalThis.cancelAnimationFrame=id=>frames.delete(id);
let allowed=true;const sync=network(hero,()=>allowed);sync();assert.equal(canvas.width,undefined);assert.equal(frames.size,0);visibleCallback([{isIntersecting:true}]);assert.equal(canvas.width,1500);assert.equal(transforms,1);
function tick(time){const batch=[...frames.values()];frames.clear();batch.forEach(fn=>fn(time));}
let base=draws,baseStrokes=strokes,baseArcs=arcs;
for(let i=0;i<60;i++)tick(i*1000/60);
assert.equal(draws-base,30);assert.ok(strokes-baseStrokes<=30*8);assert.equal(arcs-baseArcs,30*85);
callbacks.pointermove({pointerType:'mouse',clientX:600,clientY:300});base=draws;
for(let i=60;i<120;i++)tick(i*1000/60);
assert.equal(draws-base,60);callbacks.pointerleave();
visibleCallback([{isIntersecting:false}]);assert.equal(frames.size,0);base=draws;tick(2100);assert.equal(draws,base);
visibleCallback([{isIntersecting:true}]);assert.equal(frames.size,1);assert.equal(transforms,1);
document.hidden=true;listeners.visibilitychange();assert.equal(frames.size,0);document.hidden=false;listeners.visibilitychange();assert.equal(frames.size,1);
allowed=false;sync();assert.equal(frames.size,0);assert.equal(transforms,1);
console.log('PASS: 30 idle / 60 pointer draws per simulated 60 Hz second, 85 nodes preserved, <=8 line batches, DPR cap, offscreen/hidden/paused shutdown, no redundant canvas allocation.');

// Main hero: static when idle, active on pointer, stopped again on exit.
hero.dataset.network='hero'; allowed=true; const heroSync=network(hero,()=>allowed);heroSync();
assert.equal(frames.size,0);visibleCallback([{isIntersecting:true}]);assert.equal(frames.size,0);
base=draws;tick(2200);assert.equal(draws,base);
callbacks.pointermove({pointerType:'mouse',clientX:500,clientY:300});assert.equal(frames.size,1);
tick(2217);assert.equal(draws,base+1);callbacks.pointerleave();assert.equal(frames.size,0);
// Coarse pointer: the playground also stays still until touched.
globalThis.matchMedia=()=>({matches:false});hero.dataset.network='playground';
const touchSync=network(hero,()=>allowed);touchSync();visibleCallback([{isIntersecting:true}]);assert.equal(frames.size,0);
callbacks.pointerdown({pointerType:'touch',clientX:100,clientY:100});assert.equal(frames.size,1);
callbacks.pointerup({pointerType:'touch'});assert.equal(frames.size,0);
console.log('PASS: deferred offscreen allocation, idle hero and touch playground, pointer-triggered animation, touch release shutdown.');
