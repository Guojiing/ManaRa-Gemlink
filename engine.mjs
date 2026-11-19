import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
const html=readFileSync(new URL('./public/index.html',import.meta.url),'utf8');
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(x=>x[1].replace(/data:[^\s"']+/g,'').replace('sl=ms=>new Promise(r=>setTimeout(r,effectsEnabled()?ms:Math.min(ms,40)))','sl=ms=>Promise.resolve()'));
// Browser-only patches can be inserted between shared scripts.
const sharedMarkers = [
  'const SKULL_CHAIN_URI =',
  '// ManaRA Immunity System v9',
  'if(window.__DUO_PATCH2) return;',
  'function arenaMakeState(T)',
  '/* Arena adapter: one shared original',
  'function effectsEnabled()',
];
const sharedScripts = sharedMarkers.map(marker => {
  const matches = scripts.filter(source => source.includes(marker));
  if (matches.length !== 1) throw new Error(`Expected one shared script containing ${marker}, found ${matches.length}`);
  return {marker, source: matches[0]};
});
function element(){const e={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return true}},children:[],dataset:{},innerHTML:'',textContent:'',appendChild(){},append(){},remove(){},before(){},after(){},addEventListener(){},removeEventListener(){},setAttribute(){},getAttribute(){return ''},getBoundingClientRect(){return {left:0,top:0,width:1,height:1}},querySelectorAll(){return []},closest(){return null},getContext(){return new Proxy({},{get:()=>()=>{}})}};e.querySelector=()=>e;e.lastElementChild=e;e.parentElement=e;e.children=Array.from({length:64},()=>Object.create(e));return e;}
export class Engine{
 constructor(){
  const el=element(),nodes=new Map();const document={getElementById:id=>{if(!nodes.has(id))nodes.set(id,element());return nodes.get(id)},querySelector:()=>el,querySelectorAll:()=>[],createElement:()=>element(),documentElement:el,body:el,addEventListener(){},createTreeWalker:()=>({nextNode:()=>null})};
  const seed=randomBytes(4).readUInt32LE();let rng=seed;
  const math=Object.create(Math);math.random=()=>{rng|=0;rng=rng+0x6D2B79F5|0;let t=Math.imul(rng^rng>>>15,1|rng);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
  const sandbox={document,console:{log(){},warn(){},error(){}},Math:math,localStorage:{getItem:()=>null,setItem(){}},setInterval:()=>0,clearInterval(){},setTimeout:()=>0,clearTimeout(){},requestAnimationFrame:()=>0,cancelAnimationFrame(){},innerWidth:400,innerHeight:800,devicePixelRatio:1,navigator:{},screen:{},location:{},performance:{now:()=>0},Audio:class{pause(){}play(){return Promise.resolve()}addEventListener(){}},Image:class{},MutationObserver:class{observe(){}disconnect(){}},ResizeObserver:class{observe(){}},NodeFilter:{SHOW_TEXT:4},addEventListener(){},alert(){},confirm:()=>false};sandbox.window=sandbox;sandbox.globalThis=sandbox;
  this.ctx=vm.createContext(sandbox);
  for (const {marker, source} of sharedScripts) {
    vm.runInContext(source, this.ctx, {timeout:3000, filename:marker});
  }
  vm.runInContext(readFileSync(new URL('./engine-adapter.js',import.meta.url),'utf8'),this.ctx,{timeout:3000});
 }
 async start(teams,duos,first,config){this.ctx.input=JSON.parse(JSON.stringify({teams,duos,first,config}));await vm.runInContext('serverStart(input)',this.ctx,{timeout:3000});return this.snapshot();}
 async action(action){this.ctx.input=JSON.parse(JSON.stringify(action));await vm.runInContext('serverAction(input)',this.ctx,{timeout:3000});return this.snapshot();}
 snapshot(){return JSON.parse(vm.runInContext('JSON.stringify(serverSnapshot())',this.ctx,{timeout:3000}));}
 catalog(){return JSON.parse(vm.runInContext('JSON.stringify({heroes:Object.keys(H),duos:Object.keys(H).flatMap((a,i)=>Object.keys(H).slice(i+1).map(b=>({key:[a,b].sort().join("|"),...duoFor(a,b)})))})',this.ctx));}
}
