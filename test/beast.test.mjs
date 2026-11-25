import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {Engine} from '../engine.mjs';
import {Rooms} from '../rooms.mjs';

// Our turns only: each one has a ready 5-in-a-row of purple gems so every move is a Divine Beast candidate.
async function play(teamA,config,ourMoves){
 const e=new Engine(),teamB=['ravena','silas','elvia','bruno'];
 let s=await e.start([teamA,teamB],[[teamA.slice(0,2).sort().join('|'),teamA.slice(2,4).sort().join('|')],['ravena|silas','bruno|elvia']],0,config);
 vm.runInContext('(()=>{let x=20241114;Math.random=()=>{x=(Math.imul(x,1103515245)+12345)&0x7fffffff;return x/0x7fffffff}})()',e.ctx);
 vm.runInContext("window.__bbs=[];(()=>{const o=window.beastCut;window.beastCut=async function(bb){window.__bbs.push(JSON.parse(JSON.stringify(bb)));return o.apply(this,arguments)}})()",e.ctx);
 const rows=[];
 while(rows.length<ourMoves){
  if(s.turn===0){
   vm.runInContext("window.__bbs.length=0;(()=>{for(let r=0;r<R;r++)for(let c=0;c<C;c++){G[r][c]=(r*3+c*2+(r>>1))%4;S[r][c]=0;P[r][c]=0;LK[r][c]=0}for(let c=0;c<4;c++)G[0][c]=4;G[0][4]=1;G[1][4]=4;G[1][3]=2;G[1][2]=3;G[1][1]=2;G[1][0]=3})()",e.ctx);
   s=await e.action({type:'move',cells:[0,4,1,4],target:s.states[1].hh.findIndex(h=>h>0)});
   const bbs=JSON.parse(vm.runInContext('JSON.stringify(window.__bbs)',e.ctx));
   rows.push({caster:bbs.length?teamA[bbs[0].by]:null,cd:s.states[0].beastCd.slice(),events:s.fx.log.flatMap(b=>b.ev).filter(x=>x.k==='blog').map(x=>x.id+':'+(x.again?'again':'summon'))});
  }else s=await e.action({type:'move',cells:s.legalMoves[0],target:s.states[0].hh.findIndex(h=>h>0)});
 }
 return rows;
}

test('Divine Beast: each purple hero has its own 2-turn cooldown, counted only on its own side turns',async()=>{
 const rows=await play(['crocker','necrova','ravena','silas'],undefined,5);
 assert.deepEqual(rows.map(r=>r.caster),['crocker','necrova',null,'crocker','necrova'],'first ready purple hero in team order; both on cooldown means no beast');
 assert.deepEqual(rows.map(r=>r.cd.slice(0,2)),[[2,0],[1,2],[0,1],[2,0],[2,2]].map(x=>x),'the badge counts 2 after the smash, 1 after the next turn, then clears');
 assert.ok(rows[2].events.includes('crocker:again'),'a log event announces that the hero can summon again');
 assert.ok(rows[0].events.includes('crocker:summon'),'the caster is named');
});
test('Divine Beast: one purple hero is blocked for two own turns; Limited waits 4 turns; Off never summons',async()=>{
 assert.deepEqual((await play(['crocker','silas','elvia','bruno'],undefined,4)).map(r=>r.caster),['crocker',null,null,'crocker']);
 assert.deepEqual((await play(['crocker','silas','elvia','bruno'],{beast:'limited'},6)).map(r=>r.caster),['crocker',null,null,null,null,'crocker']);
 assert.deepEqual((await play(['crocker','necrova','ravena','silas'],{beast:'off'},3)).map(r=>r.caster),[null,null,null]);
});
test('Divine Beast damage multiplier is +25% per living purple hero',async()=>{
 const grab=async team=>{const e=new Engine();let s=await e.start([team,['ravena','silas','elvia','bruno']],[[team.slice(0,2).sort().join('|'),team.slice(2,4).sort().join('|')],['ravena|silas','bruno|elvia']],0);
  vm.runInContext('(()=>{let x=20241114;Math.random=()=>{x=(Math.imul(x,1103515245)+12345)&0x7fffffff;return x/0x7fffffff}})()',e.ctx);
 vm.runInContext("window.__m=null;(()=>{const o=window.beastCut;window.beastCut=async function(bb){window.__m=bb.m;return o.apply(this,arguments)}})();(()=>{for(let r=0;r<R;r++)for(let c=0;c<C;c++){G[r][c]=(r*3+c*2+(r>>1))%4;S[r][c]=0;P[r][c]=0;LK[r][c]=0}for(let c=0;c<4;c++)G[0][c]=4;G[0][4]=1;G[1][4]=4;G[1][3]=2;G[1][2]=3;G[1][1]=2;G[1][0]=3})()",e.ctx);
  await e.action({type:'move',cells:[0,4,1,4],target:0});return vm.runInContext('window.__m',e.ctx)};
 const one=await grab(['crocker','silas','elvia','bruno']),two=await grab(['crocker','necrova','ravena','silas']);
 assert.ok(one>0&&two>0);
 const src=await import('node:fs').then(f=>f.readFileSync(new URL('../public/index.html',import.meta.url),'utf8'));
 assert.ok(src.includes('m:m*(1+0.25*alivePurple())'),'the formula is +25% per living purple hero, not x2');
});
test('room rules accept the Divine Beast setting and reject anything else',()=>{
 const rooms=new Rooms(),c=v=>rooms.create('A',{beast:v}).room.config.beast;
 assert.deepEqual([c('limited'),c('off'),c('normal'),c('weird'),c(undefined)],['limited','off','normal','normal','normal']);
 assert.deepEqual(rooms.create('A',{rules:['noBeast','beastLimit','nope']}).room.config.rules,['noBeast','beastLimit']);
});
