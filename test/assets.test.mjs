import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
test('kitchen pictures match the recipes: HP +30 is Slime Jelly Tea (jelly cup), Shield +40 is Worm Cake (cake)',()=>{
 assert.match(html,/\['Slime Jelly Tea','[^']*','slime',3,'hp'\]/);assert.match(html,/\['Worm Cake','[^']*','worm',1,'sh'\]/);
 for(const key of ['hp','sh']){
  const path='Assets/Images/FoodDrink/'+key+'.webp';
  assert.ok(html.includes(path),path);
  const bytes=readFileSync(new URL('../public/'+path,import.meta.url));
  assert.equal(bytes.toString('ascii',8,12),'WEBP',path);
 }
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
