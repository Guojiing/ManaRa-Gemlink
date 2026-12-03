import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const source=html.slice(html.indexOf('const bossRules ='),html.indexOf('function matches(){'));
function board(df){
 const grid=()=>Array.from({length:8},()=>Array(8).fill(0));
 const queen={k:'mirror',hp:80,skillCd:3};
 const ctx={st:{df,Es:[queen]},SV:{lang:'en',bossLessons:{mirror:true}},R:8,C:8,K:(r,c)=>8*r+c,G:grid(),P:grid(),LK:grid(),MU:grid(),BT:grid(),S:grid(),addSh(){},rnd:()=>0,draw(){},statusGemEffect(r,c){ctx.P[r][c]=ctx.LK[r][c]=0}};
 vm.runInNewContext(source,ctx);return {ctx,queen};
}
for(let df=0;df<4;df++){
 test('Mirror map, movement and single removal at difficulty '+df,()=>{
 const {ctx,queen}=board(df);ctx.startMirrors(queen);assert.equal(queen.cast.gems.length,4+df);
 ctx.moveMarks(0,63,true);ctx.breakMirror(7,7);ctx.breakMirror(7,7);
 assert.equal(queen.cast.broken,1);assert.equal(queen.cast.gems.length,3+df);
 assert.equal(ctx.bossRule('cancel'),3+df);
 });
}
test('Three separate three-matches reduce a level 3 hole to zero without duplicate hits',()=>{
 const {ctx}=board(2);ctx.G[1][1]=-1;for(const hp of [2,1,0]){const cells=new Set([0,1,2]),power=new Map();ctx.counterRuns([[0,1,2],[0,1,2]],cells,power);ctx.m1931Apply(cells,power,false);if(hp){assert.equal(ctx.st.holeHealth[9],hp);assert.ok(!cells.has(9));}else{assert.equal(ctx.G[1][1],-2);assert.ok(cells.has(9));}}
});
test('Four-match damages adjacent poison and void by two durability',()=>{const {ctx}=board(3);ctx.G[1][1]=-1;ctx.P[1][0]=ctx.P[1][2]=1;const cells=new Set([0,1,2,3]),power=new Map();ctx.counterRuns([[0,1,2,3]],cells,power);ctx.m1931Apply(cells,power,false);assert.equal(ctx.st.holeHealth[9],1);assert.ok(!cells.has(9));assert.equal(ctx.P[1][0]+ctx.P[1][2],1);});
test('Poison bonus is credited only once and only for the current cast',()=>{
 const {ctx}=board(1);const worm={k:'worm',hp:10,skillCd:2,poisonBatch:[3,4]};ctx.st.Es=[worm];
 ctx.consumePoisonMark(0,0);ctx.consumePoisonMark(0,3);assert.equal(worm.skillCd,2);
 ctx.consumePoisonMark(0,4);ctx.consumePoisonMark(0,4);assert.equal(worm.skillCd,3);
});
test('A five-match through a chain frees one extra chain',()=>{
 const {ctx}=board(1);const cells=new Set([0,1,2,3,4]);
 ctx.LK[0][2]=3;ctx.LK[1][0]=3;ctx.LK[1][1]=3;
 ctx.counterRuns([[0,1,2,3,4]],cells);assert.equal(ctx.LK[1][0]+ctx.LK[1][1],3);
});
test('Queen resolves using current HP and exact break thresholds in each difficulty',async()=>{
 const start=html.indexOf('const cast=E.cast;',html.indexOf('// Mirror Queen uses the same large'));
 const code='(function(E){'+html.slice(start,html.indexOf('draw();})();',html.indexOf('else s2Confuse(full?',start))+12)+'})';
 for(let df=0;df<4;df++)for(const hp of [41,40])for(let broken=0;broken<=7;broken++){
  const {ctx,queen}=board(df);let event=null,shuffled=false;
  Object.assign(ctx,{window:{},s2Stun:(n,who,d)=>event=['stun',n,d],s2Confuse:(n,who,d)=>event=['confuse',n,d],s2Swap:()=>shuffled=true,bcut(){},log(){}});
  Object.assign(queen,{hp,mx:100,cast:{broken,gems:[]}});
  await vm.runInNewContext(code,ctx)(queen);
  const full=broken<2,cancel=broken>=df+3;
  assert.deepEqual(event,cancel?null:[hp>40?'stun':'confuse',hp>40||!full?1:2,full?2:1]);
  assert.equal(shuffled,!cancel&&full&&hp>40);assert.equal(queen.cast,undefined);
 }
});
