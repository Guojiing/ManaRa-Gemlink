import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const source=html.match(/<script id="mana1929-telegraph-runtime">([\s\S]*?)<\/script>/)[1];
const combat=html.slice(html.indexOf('function m1928PlaceHoles'),html.indexOf('\n\nfunction fin(',html.indexOf('function m1928PlaceHoles')));
const helper=html.slice(html.indexOf('// v1.93.1: special geometry'),html.indexOf('function matches(){'));
function setup(){const grid=()=>Array.from({length:8},()=>Array(8).fill(0));const e=(k,extra={})=>({k,hp:100,mx:100,sc:1,skillCd:1,atkCd:99,boss:['frog','worm','lizard','mirror'].includes(k),...extra});
 const node=()=>({children:[],dataset:{},className:'g',classList:{contains:()=>true},style:{setProperty(){}},querySelector(q){return this.children.find(x=>x.className==='m1929-warning')||null},append(...x){for(const n of x){n.parent=this;this.children.push(n)}},replaceChildren(...x){this.children=[];this.append(...x)},remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this)}});
 const board=node();board.children=Array.from({length:64},node);const events=[];const c={G:grid(),S:grid(),P:grid(),LK:grid(),MU:grid(),BT:grid(),R:8,C:8,K:(r,c)=>r*8+c,SV:{team:['ravena'],lang:'en'},st:{df:1,hh:[100],hm:[100],holeHealth:{},tp:new Set(),Es:[]},PN:[],document:{getElementById:id=>id==='board'?board:node(),createElement:node},rnd:()=>0,hasMove:()=>true,trapHit(){},counterHint(){},bossRule:k=>({holes:2,cap:12,durability:1,poison:5,chains:6,mirrors:5,cancel:4})[k],holeN:()=>c.G.flat().filter(x=>x===-1).length,log(){},v68Remember(){},bcut:async()=>{events.push('cut')},BSK:{frog:'hole',worm:'poison',lizard:'chain'},v71InitEnemy(){},v71SkillPeriod:()=>4,v71AtkPeriod:()=>3,v131Play(){},triggerImmunityForTeam(){},draw(){},sl:async()=>{events.push('shatter')},resolve:async()=>{},m1911AttackRate:()=>1,dieChk:async()=>false,effectsEnabled:()=>true,ManaInnate1910:{board:()=>()=>false}};c.window=c;vm.createContext(c);vm.runInContext(helper+'\n'+combat+'\n'+source,c);return {c,e,board,events};}
const array=x=>Array.from(x);
test('reserved warning cells are stable, match actual board placements and are removed after cast',async()=>{for(const [k,key,n] of [['slime','MU',4],['bat','BT',4],['worm','P',5],['frog','G',2],['lizard','LK',6]]){const {c,e,board,events}=setup(),enemy=e(k);c.st.Es=[enemy];c.draw();const a=array(c.ManaTelegraph1929.inspect(enemy));assert.equal(a.length,n);c.draw();assert.deepEqual(array(c.ManaTelegraph1929.inspect(enemy)),a);assert.deepEqual(board.children.flatMap((x,i)=>x.querySelector('warning')?[i]:[]),a.slice().sort((a,b)=>a-b));await c.act1(enemy);const result=c[key].flat().flatMap((x,i)=>(k==='frog'?x===-1:!!x)?[i]:[]);assert.deepEqual(result,a.slice().sort((a,b)=>a-b));assert.equal(board.children.filter(x=>x.querySelector('warning')).length,0);if(enemy.boss)assert.equal(events[0],'cut');}});
test('normal, elite and boss warnings reuse Tartarus art; multiple casts reserve separately',()=>{const {c,e,board}=setup();c.st.Es=[e('slime'),e('bat',{berserk:true,campaignBerserk:true}),e('worm')];c.draw();const a=c.st.Es.map(x=>array(c.ManaTelegraph1929.inspect(x)));assert.equal(new Set(a.flat()).size,13);for(const [i,kind] of ['normal','elite','boss'].entries()){const icon=board.children[a[i][0]].querySelector('warning').children[0];assert.equal(icon.src,'Assets/Images/UI/Tartarus/monster_'+kind+'.webp');}});
test('freeze, death and delayed countdown clear warnings without choosing unannounced replacements',async()=>{const {c,e,board}=setup(),enemy=e('worm');c.st.Es=[enemy];c.draw();const a=array(c.ManaTelegraph1929.inspect(enemy));enemy.m170Freeze=1;c.draw();assert.equal(board.children.filter(x=>x.querySelector('warning')).length,0);enemy.m170Freeze=0;c.draw();assert.deepEqual(array(c.ManaTelegraph1929.inspect(enemy)),a);c.P[0][0]=1;await c.act1(enemy);assert.equal(c.P.flat().filter(Boolean).length,5);assert.ok(!c.P[0][5]);enemy.skillCd=1;c.draw();enemy.hp=0;c.draw();assert.equal(board.children.filter(x=>x.querySelector('warning')).length,0);});
test('owl uses the reserved pool and the Queen awaits cut-in before shattering and applying effects',()=>{assert.match(html,/restrictActive\('owl',available\)/);assert.match(html,/if\(E.k==='owl'\)await window.ManaTelegraph1929\?\.shatter\(E\);\s*await window.v101Skill\(E\)/);assert.match(html,/await bcut\(E,SV.lang==='en'\?'Shattered Reflection'[^;]+;\s*if\(E.hp>E.mx\*\.4\)\{if\(full\)await window.ManaTelegraph1929\?\.shatter\(E\);s2Stun/);});

test('v1.93.0 Queen warning follows only live mirror gems, not all 64 cells',()=>{
 const {c,e,board}=setup();const q=e('mirror',{cast:{gems:[2,9,16,35,50],broken:0}});c.st.Es=[q];c.draw();
 const warnings=()=>board.children.flatMap((x,i)=>x.querySelector('warning')?[i]:[]);
 assert.deepEqual(warnings(),[2,9,16,35,50]);q.cast.gems=[3,16,35,50];q.cast.broken=1;c.draw();assert.deepEqual(warnings(),[3,16,35,50]);
 q.cast.broken=2;c.draw();assert.deepEqual(warnings(),[]);assert.equal(c.ManaTelegraph1929.inspect(q).length,0);
 q.cast={gems:[3,16,35,50],broken:0};q.hp=40;c.draw();assert.deepEqual(warnings(),[]);
});
test('v1.93.0 frog does not cache an empty plan while gems are falling; warns after board settles',async()=>{
 const {c,e}=setup(),frog=e('frog');c.st.Es=[frog];c.G[0][0]=-2;c.draw();assert.equal(c.ManaTelegraph1929.inspect(frog).length,0);
 c.G[0][0]=0;c.draw();assert.equal(c.ManaTelegraph1929.inspect(frog).length,2);await c.act1(frog);assert.equal(c.holeN(),2);
});
test('v1.93.0 frog invalidated warning defers, warns fresh cells, and casts next turn',async()=>{
 const {c,e,board}=setup(),frog=e('frog');c.st.Es=[frog];c.draw();const original=array(c.ManaTelegraph1929.inspect(frog));
 for(const x of original)c.G[Math.floor(x/8)][x%8]=-1;
 await c.act1(frog);assert.equal(c.holeN(),2);assert.equal(frog.skillCd,1);
 const retry=array(c.ManaTelegraph1929.inspect(frog));assert.equal(retry.length,2);assert.ok(retry.every(x=>!original.includes(x)));assert.equal(board.children.filter(x=>x.querySelector('warning')).length,2);
 await c.act1(frog);assert.equal(c.holeN(),4);assert.equal(frog.skillCd,4);for(const x of retry)assert.equal(c.G[Math.floor(x/8)][x%8],-1);
});
test('v1.93.0 frog applies durability ward rather than blocking Hard holes',async()=>{
 const {c,e}=setup(),frog=e('frog');c.st.Es=[frog];c.SV.team=['necrova'];c.draw();await c.act1(frog);assert.equal(c.holeN(),2);assert.deepEqual(Object.values(c.st.holeHealth),[1,1]);assert.equal(frog.skillCd,4);
});
test('v1.93.0 frog plans and casts using actual match and legal move functions on a non-matched board',async()=>{
 const {c,e}=setup(),frog=e('frog');c.st.Es=[frog];const start=html.indexOf('function matches(){'),end=html.indexOf('function settle(){',start);vm.runInContext(html.slice(start,end),c);
 // Pattern contains a legal swap at top left and no already-matched runs.
 for(let r=0;r<8;r++)for(let col=0;col<8;col++)c.G[r][col]=(r*2+col)%5;
 c.G[0][0]=0;c.G[0][1]=1;c.G[0][2]=0;c.G[1][1]=0;
 assert.equal(c.matches().cells.size,0);assert.equal(c.hasMove(),true);c.draw();const warned=array(c.ManaTelegraph1929.inspect(frog));assert.equal(warned.length,2);await c.act1(frog);assert.equal(c.holeN(),2);assert.equal(c.hasMove(),true);for(const x of warned)assert.equal(c.G[Math.floor(x/8)][x%8],-1);
});
