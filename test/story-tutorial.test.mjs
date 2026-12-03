import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const code=html.slice(html.indexOf('function palette(){'),html.indexOf('const lines=',html.indexOf('function palette(){')));
const match=html.slice(html.indexOf('function matches(){'),html.indexOf('function settle(){'));
const ctx=vm.createContext({console});
vm.runInContext(`const R=8,C=8,K=(r,c)=>r*C+c;let seed=42;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};const H={ravena:[0,0,0],sera:[0,0,0],silas:[0,0,1],elvia:[0,0,2],goldric:[0,0,3],necrova:[0,0,4]};let c=0,session,st,G,S,P,LK,MU,BT,sel,hint,last;const active=()=>true;const target=()=>session.col;${match}\n${code}\n`,ctx);
test('actual story generator: guided moves are valid, varied and use all five colors',()=>{
 const result=vm.runInContext(`(()=>{let tested=0;for(const [chapter,team,col,n,step] of [[0,['ravena','sera'],0,3,'match'],[0,['ravena','sera'],0,4,'duo'],[1,['ravena','silas','elvia'],0,4,'special'],[1,['ravena','silas','goldric'],3,3,'yellow'],[1,['necrova','elvia'],4,5,'purple']]){c=chapter;session={x:{team},step,col};st={cz:{},E:{}};const zero=()=>Array.from({length:R},()=>Array(C).fill(0));G=zero();S=zero();P=zero();LK=zero();MU=zero();BT=zero();fillBoard();if(palette().join()!=="0,1,2,3,4")throw Error("wrong palette");for(let i=0;i<60;i++){const old=session.previousHint;const mv=resetBoard(col,n);if(matches().cells.size||samePair(mv.pair,old)||G.flat().some(x=>!palette().includes(x)))throw Error('invalid board');session.previousHint=mv.pair;const [a,b]=mv.pair;[G[a/C|0][a%C],G[b/C|0][b%C]]=[G[b/C|0][b%C],G[a/C|0][a%C]];if(mv.run.length<n||!mv.run.every(k=>matches().cells.has(k)&&G[k/C|0][k%C]===col))throw Error('invalid move');tested++;} }return tested})()`,ctx);assert.equal(result,300);
});
test('actual story DUO wrapper recognizes consumed pair even when engine wrapper returns undefined',async()=>{
 const body=html.slice(html.indexOf('window.duoFire=async function(a,b){if(!active()'),html.indexOf('async function bossCut(){',html.indexOf('window.duoFire=async function(a,b){if(!active()')));
 const v=vm.createContext({});vm.runInContext(`let window={},session={x:{enemy:'BS01'},done:false},st={E:{hp:1800,mx:1800},pause:0},busy=false,used=false,cuts=0,completed=[];const learned=k=>completed.push(k);const active=()=>true,isTrainingDuo=()=>true,duoUseStatus=()=>({ok:!used}),duoPairUsed=()=>used,baseDuo=async()=>{used=true;},bossCut=()=>cuts++;${body}`,v);
 assert.equal(await vm.runInContext("window.duoFire('ravena','sera')",v),true);assert.equal(await vm.runInContext("window.duoFire('ravena','sera')",v),false);assert.equal(vm.runInContext('cuts',v),1);assert.equal(vm.runInContext('completed.join()',v),'duo');assert.equal(vm.runInContext('session.done',v),true);
});
