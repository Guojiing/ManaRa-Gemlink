import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
const html=readFileSync(new URL('./public/index.html',import.meta.url),'utf8');
// Only tagged shared scripts run in the server VM. UI additions cannot shift this list.
const delay = 'sl=ms=>window.ManaPause1949?window.ManaPause1949.delay(effectsEnabled()?ms:Math.min(ms,40)):new Promise(r=>setTimeout(r,effectsEnabled()?ms:Math.min(ms,40)))';
const scripts = [...html.matchAll(/<script\b[^>]*data-manara-engine="([^"]+)"[^>]*>([\s\S]*?)<\/script>/gi)]
 .map(([,name,code]) => ({name, code:code.replace(/data:[^\s"']+/g,'')}));
const core = scripts.filter(script => script.code.includes(delay));
if (core.length !== 1) throw new Error('Expected one shared combat delay');
core[0].code = core[0].code.replace(delay,'sl=ms=>Promise.resolve()');
function element(){const e={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return true}},children:[],dataset:{},innerHTML:'',textContent:'',appendChild(){},append(){},remove(){},before(){},after(){},addEventListener(){},removeEventListener(){},setAttribute(){},getAttribute(){return ''},getBoundingClientRect(){return {left:0,top:0,width:1,height:1}},querySelectorAll(){return []},closest(){return null},getContext(){return new Proxy({},{get:()=>()=>{}})}};e.querySelector=()=>e;e.lastElementChild=e;e.parentElement=e;e.children=Array.from({length:64},()=>Object.create(e));return e;}
export class Engine{
 constructor(){
  const el=element(),nodes=new Map();const document={getElementById:id=>{if(!nodes.has(id))nodes.set(id,element());return nodes.get(id)},querySelector:()=>el,querySelectorAll:()=>[],createElement:()=>element(),documentElement:el,body:el,addEventListener(){},createTreeWalker:()=>({nextNode:()=>null})};
  const seed=randomBytes(4).readUInt32LE();let rng=seed;
  const math=Object.create(Math);math.random=()=>{rng|=0;rng=rng+0x6D2B79F5|0;let t=Math.imul(rng^rng>>>15,1|rng);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
  const sandbox={manaraCombatServer:true,document,console:{log(){},warn(){},error(){}},Math:math,localStorage:{getItem:()=>null,setItem(){}},setInterval:()=>0,clearInterval(){},setTimeout:()=>0,clearTimeout(){},requestAnimationFrame:()=>0,cancelAnimationFrame(){},innerWidth:400,innerHeight:800,devicePixelRatio:1,navigator:{},screen:{},location:{},performance:{now:()=>0},Audio:class{pause(){}play(){return Promise.resolve()}addEventListener(){}},Image:class{},MutationObserver:class{observe(){}disconnect(){}},ResizeObserver:class{observe(){}},NodeFilter:{SHOW_TEXT:4},addEventListener(){},alert(){},confirm:()=>false};sandbox.window=sandbox;sandbox.globalThis=sandbox;
  this.ctx=vm.createContext(sandbox);
  for(const {name,code} of scripts) vm.runInContext(code,this.ctx,{timeout:3000,filename:name+'.js'});
  vm.runInContext(readFileSync(new URL('./engine-adapter.js',import.meta.url),'utf8'),this.ctx,{timeout:3000});
 }
 async start(teams,duos,first,config){this.ctx.input=JSON.parse(JSON.stringify({teams,duos,first,config}));await vm.runInContext('serverStart(input)',this.ctx,{timeout:3000});return this.snapshot();}
 async action(action){this.ctx.input=JSON.parse(JSON.stringify(action));await vm.runInContext('serverAction(input)',this.ctx,{timeout:3000});return this.snapshot();}
 snapshot(){return JSON.parse(vm.runInContext('JSON.stringify(serverSnapshot())',this.ctx,{timeout:3000}));}
 catalog(){return JSON.parse(vm.runInContext('JSON.stringify({heroes:Object.keys(H),colors:Object.fromEntries(Object.entries(H).map(([id,hero])=>[id,hero[2]])),duos:Object.keys(H).flatMap((a,i)=>Object.keys(H).slice(i+1).map(b=>({key:[a,b].sort().join("|"),...duoFor(a,b)})))})',this.ctx));}
}
