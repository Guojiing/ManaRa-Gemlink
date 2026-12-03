import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
function board(){const G=Array.from({length:8},(_,r)=>Array.from({length:8},(_,c)=>(r*2+c)%5));const c={R:8,C:8,K:(r,c)=>r*8+c,G};vm.createContext(c);vm.runInContext(html.slice(html.indexOf('function matches(){'),html.indexOf('function hasMove(){',html.indexOf('function matches(){'))),c);return c;}
const keys=s=>Array.from(s).sort((a,b)=>a-b);
test('all four horizontal or vertical gems get Flame Sword, independent of hero',()=>{for(const vertical of [false,true]){const c=board();for(let j=0;j<4;j++)c.G[vertical?j:0][vertical?0:j]=4; // prevent extension to five
c.G[vertical?4:0][vertical?0:4]=1;const m=c.matches(),a=c.m1923MatchArt(m);assert.deepEqual(keys(a.swords),vertical?[0,8,16,24]:[0,1,2,3]);assert.equal(a.hammers.size,0);assert.equal(m.sp.filter(x=>x.s===1).length,1);}});
test('T/L hammer covers all five participating gems, leaves other matches alone',()=>{for(const tail of [1,0]){const c=board();for(let x=0;x<3;x++)c.G[0][x]=4;c.G[0][3]=1;c.G[1][tail]=4;c.G[2][tail]=4;c.G[3][tail]=1;const a=c.m1923MatchArt(c.matches());assert.deepEqual(keys(a.hammers),[0,1,2,8+tail,16+tail]);assert.equal(a.swords.size,0);}});
test('five-run retains gold-aura rule without incorrect sword overlay',()=>{const c=board();for(let x=0;x<5;x++)c.G[0][x]=4;c.G[0][5]=1;const m=c.matches();assert.equal(c.m1923MatchArt(m).swords.size,0);assert.equal(m.sp[0].s,3);});
test('normal specials use centered art and legacy loot aliases match new files',()=>{assert.match(html,/m1931Sword\(S\[r\]\[c\]\)\|\|matchArt.swords/);assert.match(html,/S\[r\]\[c\]===2\|\|matchArt.hammers/);assert.match(html,/m1923-gem-art\{[^}]+opacity:\.68!important/);for(const k of ['bat','goblin']){const dir=new URL('../public/Assets/Images/Item/MonsterDrops/',import.meta.url);assert.deepEqual(fs.readFileSync(new URL(k+'.webp',dir)),fs.readFileSync(new URL(k+'_big.webp',dir)));assert.match(html,new RegExp('"'+k+'_big":.*?MonsterDrops/'+k+'\\.webp'));}});
test('enemy skill badge uses bounded background art and numeric text, including Blood Trap',()=>{assert.match(html,/bat:'Skill\/bat',worm:'Skill\/poison'/);assert.match(html,/m1923-counter-art[^\n]+m1923-counter-num/);assert.match(html,/m1923-counter-art\{[^}]+width:15px!important;height:15px!important/);assert.match(html,/const map=\{'🩸':'bat'/);});
