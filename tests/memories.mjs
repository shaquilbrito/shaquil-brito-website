import assert from 'node:assert/strict';
import fs from 'node:fs';
import {filterMemories,adjacentMemory} from '../js/memories.js';
const get=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const items=get('data/memories.json');assert.equal(items.length,12);assert.equal(filterMemories(items,'tvm').length,5);assert.equal(filterMemories(items,'facim').length,3);assert.equal(filterMemories(items,'work').length,2);assert.equal(filterMemories(items,'all').length,12);assert.equal(adjacentMemory(0,-1,5),4);assert.equal(adjacentMemory(4,1,5),0);assert.equal(adjacentMemory(0,1,0),0);
for(const item of items){assert.ok(item.title.en&&item.title.pt&&item.caption.en&&item.caption.pt);for(const p of [item.image,item.thumb])assert.ok(fs.existsSync(new URL('../'+p,import.meta.url)));}
console.log('PASS: gallery filters, wrap-around navigation, bilingual metadata and assets.');
