import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const html=fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const extract=n=>html.match(new RegExp('function '+n+'\\([^\\n]+'))[0];
const ctx=vm.createContext({});vm.runInContext(['buildRouteSector','buildLinks','difficultyScale','rerollCost'].map(extract).join('\n'),ctx);
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
test('links cover every node and every outgoing path but are not all-to-all between branch rows',()=>{for(let i=1;i<=500;i++){let r=rng(i),p=ctx.buildRouteSector(5,r),edges=ctx.buildLinks(p,5,r);for(let f=7;f<=10;f++){const row=edges[f];for(const k of p[f-1])assert.ok(row[k].length>0&&row[k].every(n=>p[f].includes(n)));for(const k of p[f])assert.ok(Object.values(row).some(a=>a.includes(k)));if(p[f].length>1&&p[f-1].length>1)assert.ok(Object.values(row).some(a=>a.length<p[f].length));}}});
test('difficulty increases with every floor and level',()=>{for(let l=1;l<=5;l++)for(let f=1;f<=70;f++){assert.ok(ctx.difficultyScale(f+1,l)>ctx.difficultyScale(f,l));assert.ok(ctx.difficultyScale(f,l+1)>ctx.difficultyScale(f,l));}});
test('reroll costs one free then 1, 2, 4, 8, 16, hard cap',()=>{assert.equal(ctx.rerollCost({rerolls:1}),0);for(let n=0;n<5;n++)assert.equal(ctx.rerollCost({rerolls:0,paidRerolls:n}),2**n);assert.equal(ctx.rerollCost({rerolls:0,paidRerolls:5}),null)});
