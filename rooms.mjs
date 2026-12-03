import {randomBytes,randomInt,timingSafeEqual} from 'node:crypto';
import {existsSync} from 'node:fs';
import {Engine} from './engine.mjs';
const PICK_MS=45000;
const RULES=['lock1','noCombo','noUlt','noDuo','diceTurn','turnTimer','halfHP','doubleDmg','noBeast','beastLimit','banColor','mirrors'];
const {heroes:HEROES,colors:HERO_COLORS}=new Engine().catalog();
const COSTUMES=Object.fromEntries(HEROES.map(id=>[id,
 Object.entries({chibi:'Chibi',swimwear:'Swimwear'}).filter(([,folder])=>
  ['Character','Ultimate'].every(kind=>existsSync(new URL(`./public/Assets/Images/Costume/${folder}/${kind}/${id}.webp`,import.meta.url)))
 ).map(([key])=>key)
]));
function roomCostumes(value){
 if(!value||typeof value!=='object'||Array.isArray(value))return {};
 return Object.fromEntries(HEROES.filter(id=>COSTUMES[id].includes(value[id])).map(id=>[id,value[id]]));
}
const token=()=>randomBytes(32).toString('base64url');
const code=()=>Array.from({length:6},()=> 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[randomInt(31)]).join('');
const fail=msg=>{throw Object.assign(new Error(msg),{status:400})};
export class Rooms{
 constructor({now=Date.now,max=8,rollDie=()=>randomInt(1,7)}={}){this.rollDie=rollDie;this.now=now;this.max=max;this.rooms=new Map()}
 create(name,config,visibility){this.sweep();if(this.rooms.size>=this.max)fail('ห้องเต็ม กรุณาลองใหม่ภายหลัง');let id;do{id=code()}while(this.rooms.has(id));const t=this.now();const r={code:id,listed:visibility==='public',created:t,updated:t,phase:'waiting',players:[this.player(name),null],teams:[[],[]],duos:[[],[]],turn:null,dice:[null,null],diceRound:1,lastTie:null,revision:0,deadline:t+900000,engine:null,busy:false,lastIds:new Map()};r.config=this.cfg(config);r.first=r.turn;this.rooms.set(id,r);return this.result(r,0)}
 cfg(c){c=c&&typeof c==='object'?c:{};const pick=(v,list,d)=>list.includes(Number(v))?Number(v):d;return {costumes:roomCostumes(c.costumes),mode:['normal','variety','custom'].includes(c.mode)?c.mode:'normal',level:c.mode!=='custom'?10:Math.max(1,Math.min(99,parseInt(c.level)||10)),ultLv:c.mode!=='custom'?3:pick(c.ultLv,[1,2,3,4,5],3),firstPick:['host','guest'].includes(c.firstPick)?c.firstPick:'dice',noCombo:c.noCombo===true,noUlt:c.noUlt===true,noDuo:c.noDuo===true,diceTurn:c.diceTurn===true,turnTimer:c.turnTimer===true,turnTime:pick(c.turnTime,[10,20,30,45],20),startHP:pick(c.startHP,[50,75,100],100),dmgMul:pick(c.dmgMul,[0.5,1,1.5,2],1),bannedColor:["variety","custom"].includes(c.mode)&&Number.isInteger(c.bannedColor)&&c.bannedColor>=0&&c.bannedColor<5?c.bannedColor:null,allowMirrors:["variety","custom"].includes(c.mode)&&c.allowMirrors===true,lockedHero:HEROES.includes(c.lockedHero)?c.lockedHero:null,beast:['normal','limited','off'].includes(c.beast)?c.beast:'normal',rules:Array.isArray(c.rules)?c.rules.filter(x=>RULES.includes(x)).slice(0,3):[]}}
 reset(r){const t=this.now(),fixed=r.config.firstPick!=='dice';r.engine=null;r.battle=null;r.teams=[[],[]];r.duos=[[],[]];r.dice=[null,null];r.diceRound=1;r.lastTie=null;r.winner=null;r.reason='';r.rematch=[false,false];r.game=(r.game||1)+1;r.fxAt={};delete r.disconnected;delete r.remaining;delete r.pausedBy;delete r.pauseRemaining;r.first=fixed?(r.config.firstPick==='host'?0:1):null;r.turn=r.first;r.phase=fixed?'draft':'dice';r.deadline=t+(fixed?PICK_MS:900000);r.updated=t}
 touch(r,side){r.players[side].seen=this.now()}
 turnMs(r){return r.config.turnTimer?r.config.turnTime*1000:30000}
 async begin(r){r.engine=new Engine();r.battle=await r.engine.start(r.teams,r.duos,r.first,r.config);r.phase='battle';r.turn=r.battle.turn;r.deadline=this.now()+this.turnMs(r)}
 player(name){if(typeof name!=='string'||!name.trim()||name.trim().length>24)fail('กรอกชื่อ 1–24 ตัวอักษร');return {name:name.trim(),token:token(),seen:this.now()}}
 get(id){if(typeof id!=='string'||!/^[A-Z2-9]{6}$/.test(id))fail('รหัสห้องไม่ถูกต้อง');const r=this.rooms.get(id);if(!r)fail('ไม่พบห้อง หรือห้องหมดอายุ');return r}
 publicRooms(){
  const now=this.now(),available=[];
  for(const r of this.rooms.values()){
   if(r.listed && r.phase==='waiting' && !r.players[1] && now<r.deadline && now-r.players[0].seen<10000){
    available.push({code:r.code,host:r.players[0].name,mode:r.config.mode,players:1,capacity:2});
   }
  }
  return available;
 }
 leaveBeforeBattle(r,side){
  const notice={side,name:r.players[side].name,revision:r.revision+1};
  if(side===1){
   this.reset(r);
   r.players[1]=null;r.phase='waiting';r.deadline=this.now()+900000;r.first=r.turn=null;r.lastIds.clear();
  }else{
   r.phase='ended';r.left=0;r.winner=null;
  }
  r.departure=notice;
 }
 join(id,name,fromList=false){const r=this.get(id);if(r.phase!=='waiting'||r.players[1])fail('ห้องนี้เต็มแล้ว');if(fromList&&!this.publicRooms().some(room=>room.code===id))fail('ห้องนี้ไม่เปิดรับผู้เล่นแล้ว');r.players[1]=this.player(name);r.phase='dice';if(r.config.firstPick!=='dice'){r.first=r.config.firstPick==='host'?0:1;r.turn=r.first;r.deadline=this.now()+PICK_MS;r.phase='draft'}r.revision++;r.updated=this.now();return this.result(r,1)}
 auth(r,t){if(typeof t!=='string')fail('สิทธิ์เข้าห้องไม่ถูกต้อง');const i=r.players.findIndex(p=>p&&p.token.length===t.length&&timingSafeEqual(Buffer.from(p.token),Buffer.from(t)));if(i<0)fail('สิทธิ์เข้าห้องไม่ถูกต้อง');return i}
 result(r,side){return {token:r.players[side].token,side,room:this.view(r,side)}}
 view(r,side){return {code:r.code,side,phase:r.phase,players:r.players.map(p=>p?{name:p.name,connected:this.now()-p.seen<10000}:null),teams:r.teams,duos:r.duos,first:r.first,turn:r.turn,dice:r.dice.slice(),diceRound:r.diceRound,lastTie:r.lastTie,revision:r.revision,config:r.config,pausedBy:r.phase==='battle'?(r.pausedBy||[false,false]).slice():[false,false],pauseRemaining:r.phase==='battle'&&r.pausedBy?.some(Boolean)?r.pauseRemaining:null,deadline:r.deadline,serverNow:this.now(),winner:r.winner??null,reason:r.reason||'',rematch:r.rematch||[false,false],game:r.game||1,left:r.left??null,departure:r.departure?.side!==side?r.departure:null,battle:r.battle||null}}
 async poll(id,t){const r=this.get(id),side=this.auth(r,t);r.players[side].seen=this.now();await this.tick(r);return this.view(r,side)}
 async action(id,t,body){const r=this.get(id),side=this.auth(r,t);r.players[side].seen=this.now();await this.tick(r);this.auth(r,t);if(r.busy)fail('กำลังประมวลผล กรุณารอสักครู่');if(typeof body.id!=='string'||body.id.length>80||!body.id)fail('คำสั่งไม่ถูกต้อง');const dedup=side+':'+body.id;if(r.lastIds.has(dedup))return this.view(r,side);if(body.revision!==r.revision)fail('สถานะเปลี่ยนแล้ว กรุณาลองอีกครั้ง');const a=body.action;if(!a||typeof a.type!=='string')fail('คำสั่งไม่ถูกต้อง');r.busy=true;
 try{
 if(a.type==='leave'&&!['battle','ended'].includes(r.phase)){this.leaveBeforeBattle(r,side)}
 else if(a.type==='leave'){r.left=side;if(r.phase!=='ended'){r.phase='ended';r.winner=r.players[1]?1-side:null;r.reason='ผู้เล่นออกจากห้อง';}}
 else if(r.phase==='dice'){
 if(a.type!=='roll'||r.dice[side]!==null)fail('ทอยเต๋าแล้ว กรุณารอเพื่อน');
 r.dice[side]=this.rollDie();
 if(r.dice.every(v=>v!==null)){
  if(r.dice[0]===r.dice[1]){r.lastTie=r.dice.slice();r.dice=[null,null];r.diceRound++;}
  else{r.first=r.dice[0]>r.dice[1]?0:1;r.turn=r.first;r.deadline=this.now()+PICK_MS;r.phase='draft';}
 }
 }else if(r.phase==='draft'){
 if(a.type!=='pick'||r.turn!==side||!this.available(r,side).includes(a.hero))fail('เลือกฮีโร่นี้ไม่ได้ หรือยังไม่ถึงตาคุณ');
 await this.pick(r,side,a.hero);
 }else if(r.phase==='duo'){
 if(a.type!=='duos'||r.duos[side].length||!Array.isArray(a.keys)||a.keys.length!==2)fail('เลือก Duo 2 ท่า');const ids=a.keys.flatMap(k=>typeof k==='string'?k.split('|'):[]);if(ids.length!==4||new Set(ids).size!==4||ids.some(h=>!r.teams[side].includes(h))||a.keys.some(k=>k!==k.split('|').sort().join('|')))fail('คู่ Duo ต้องอยู่ในทีมและห้ามซ้ำ');r.duos[side]=a.keys.slice();if(r.duos.every(x=>x.length===2))await this.begin(r);
 }else if(r.phase==='battle'&&['pause','resume'].includes(a.type)){
 const holds=r.pausedBy||(r.pausedBy=[false,false]);const was=holds.some(Boolean);holds[side]=a.type==='pause';const is=holds.some(Boolean);if(!was&&is)r.pauseRemaining=Math.max(0,r.deadline-this.now());if(was&&!is){r.deadline=this.now()+r.pauseRemaining;delete r.pauseRemaining;}
 }else if(r.phase==='battle'){
 if(r.pausedBy?.some(Boolean))fail('เกมหยุดชั่วคราว');if(r.players.some(p=>this.now()-p.seen>=10000))fail('รอเพื่อนกลับเข้าห้อง');if(r.turn!==side)fail('ยังไม่ถึงเทิร์นคุณ');if(!['move','ult','duo'].includes(a.type))fail('คำสั่งไม่ถูกต้อง');r.battle=await r.engine.action(a);const fxMs=this.stamp(r);r.turn=r.battle.turn;if(a.type==='move')r.deadline=this.now()+this.turnMs(r)+fxMs;else r.deadline+=fxMs;if(r.battle.ending){r.phase='ended';r.winner=r.battle.winner;r.reason='จบการแข่งขัน';}
 }else if(r.phase==='ended'){
 if(a.type!=='rematch'||r.left!=null||!r.players[1])fail('ขอเล่นอีกครั้งไม่ได้');r.rematch=r.rematch||[false,false];r.rematch[side]=true;if(r.rematch.every(Boolean))this.reset(r);
 }else fail('ห้องยังไม่พร้อม หรือจบแล้ว');
 r.revision++;r.updated=this.now();r.lastIds.set(dedup,true);if(r.lastIds.size>200)r.lastIds.delete(r.lastIds.keys().next().value);return this.view(r,side);
 }finally{r.busy=false}}
 available(r,side){
  return HEROES.filter(id=>id!==r.config.lockedHero&&HERO_COLORS[id]!==r.config.bannedColor&&!r.teams[side].includes(id)&&(r.config.allowMirrors||!r.teams[1-side].includes(id)));
 }
 async pick(r,side,id){
  r.teams[side].push(id);r.turn=1-side;r.deadline=this.now()+PICK_MS;
  if(r.teams.every(team=>team.length===4)){
   if(r.config.noDuo)await this.begin(r);
   else r.phase='duo';
  }
 }
 async tick(r){if(r.busy||r.phase==='ended')return;const now=this.now();const absent=r.players.map((p,i)=>p&&now-p.seen>=10000?i:-1).filter(i=>i>=0);
 if(absent.length){if(!r.disconnected){r.disconnected=now;r.remaining=Math.max(0,r.deadline-now)}if(absent.some(i=>now-r.players[i].seen>=90000)){if(r.phase==='battle'){r.phase='ended';r.winner=absent.length===1?1-absent[0]:null;r.reason='ขาดการเชื่อมต่อเกิน 90 วินาที'}else this.leaveBeforeBattle(r,absent.find(i=>now-r.players[i].seen>=90000));r.revision++;r.updated=now;}return}
 if(r.disconnected){r.deadline=now+(r.remaining??30000);delete r.disconnected;r.revision++}
 if(r.phase==='battle'&&r.pausedBy?.some(Boolean))return;
 if(now>=r.deadline&&(r.phase==='draft'||r.phase==='duo')){
  r.busy=true;
  try{
   if(r.phase==='draft'){
    const choices=this.available(r,r.turn);
    await this.pick(r,r.turn,choices[randomInt(choices.length)]);
   }else{
    for(const [side,team] of r.teams.entries()){
     if(r.duos[side].length)continue;
     const [first,...rest]=team;
     const partner=rest.splice(randomInt(rest.length),1)[0];
     r.duos[side]=[[first,partner],rest].map(pair=>pair.sort().join('|'));
    }
    await this.begin(r);
   }
   r.revision++;r.updated=now;
  }finally{r.busy=false}
 }
 if(r.phase==='battle'&&now>=r.deadline){r.busy=true;try{r.battle=await r.engine.action({type:'timeout'});r.turn=r.battle.turn;r.deadline=now+this.turnMs(r)+this.stamp(r);r.revision++;r.updated=now;if(r.battle.ending){r.phase='ended';r.winner=r.battle.winner;r.reason='จบการแข่งขัน';}}finally{r.busy=false}}
 }
 stamp(r){const f=r.battle&&r.battle.fx;if(!f)return 0;r.fxAt=r.fxAt||{};let fresh=0;for(const e of f.log){if(r.fxAt[e.seq]==null){r.fxAt[e.seq]=this.now();fresh+=e.ms}e.at=r.fxAt[e.seq]}return fresh}
 sweep(){for(const [k,r] of this.rooms){if(!r.busy&&((r.phase==='ended'&&this.now()-r.updated>300000)||(r.phase!=='battle'&&this.now()-r.updated>900000)||(r.players.every(p=>!p||this.now()-p.seen>120000))))this.rooms.delete(k)}}
}

