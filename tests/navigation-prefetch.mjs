import assert from 'node:assert/strict';
import {prefetchTarget} from '../js/navigation.js';
const here='https://example.invalid/site/index.html';
assert.equal(prefetchTarget('projects.html',here),'https://example.invalid/site/projects.html');
for(const href of ['index.html','#main','projects.html#test','https://other.invalid/projects.html','assets/cv.pdf','mailto:test@example.invalid','javascript:alert(1)','projects.html?draft=true'])assert.equal(prefetchTarget(href,here),null,href);
console.log('PASS: prefetch confined to same-origin HTML without query or fragment; skips current page and external destinations.');
