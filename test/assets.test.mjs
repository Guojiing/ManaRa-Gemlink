import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const md5=k=>createHash('md5').update(html.match(new RegExp('"'+k+'":\\s*(?:\\([^"\\n]*=)?"(data:image/[^"]+)"'))[1]).digest('hex').slice(0,8);
test('kitchen pictures match the recipes: HP +30 is Slime Jelly Tea (jelly cup), Shield +40 is Worm Cake (cake)',()=>{
 assert.match(html,/\['Slime Jelly Tea','[^']*','slime',3,'hp'\]/);assert.match(html,/\['Worm Cake','[^']*','worm',1,'sh'\]/);
 assert.equal(md5('hp'),'60aa0d07','the hp entry is the jelly cup picture');assert.equal(md5('sh'),'364d5c7b','the sh entry is the cake picture');
 const names=html.match(/const foodMap = \{([^}]+)\}/)[1];
 assert.match(names,/\bhp:'Slime Jelly Tea'/);
 assert.match(names,/\bsh:'Worm Cake'/);
});
test('freeze and burn are drawn on the target side (caster state fields)',()=>{
 assert.match(html,/if\(A\.states\[0\]\.fr>0\)sIcons\.push\(/,'enemy cards show the freeze we cast');
 assert.match(html,/_o\.fr>0\)sIcons\.push\(/,'our cards show the freeze cast on us');
 assert.match(html,/add\('[^']*',\(en\?'Freezing enemy ':/,'the caster sees a buff');
 assert.match(html,/enemy\.fr>0\)add\([^)]*\(en\?'Frozen ':'ถูกแช่แข็ง '\)\+enemy\.fr,true\)/,'the target sees a debuff');
});
