import vm from 'node:vm';import test from 'node:test';import assert from 'node:assert/strict';import {Rooms} from '../rooms.mjs';import {Engine} from '../engine.mjs';
const teams=[['ravena','silas','elvia','bruno'],['crocker','viper','necrova','ignis']],duos=[['ravena|silas','bruno|elvia'],['crocker|viper','ignis|necrova']];
async function ready(opts){const rooms=new Rooms(opts),p=[rooms.create('Alice')];p.push(rooms.join(p[0].room.code,'Bob'));const code=p[0].room.code;let r=p[1].room,n=0;const action=async(side,a)=>{r=await rooms.action(code,p[side].token,{id:'action-'+(++n),revision:r.revision,action:a});return r};while(r.phase==='dice'){for(let side=0;side<2&&r.phase==='dice';side++)if(r.dice[side]===null)await action(side,{type:'roll'})}while(r.phase==='draft'){const side=r.turn;await action(side,{type:'pick',hero:teams[side][r.teams[side].length]})}await action(0,{type:'duos',keys:duos[0]});await action(1,{type:'duos',keys:duos[1]});return {rooms,p,code,action,get r(){return r}}}
test('draft, ownership, stale commands, duplicate command and authoritative board',async()=>{const t=await ready();assert.equal(t.r.phase,'battle');assert.equal(t.r.battle.states[0].hm[0],423);const side=t.r.turn;await assert.rejects(t.rooms.action(t.code,t.p[1-side].token,{id:'wrong',revision:t.r.revision,action:{type:'move',cells:t.r.battle.legalMoves[0]}}),/เทิร์น/);await assert.rejects(t.rooms.poll(t.code,'invalid'),/สิทธิ์/);const body={id:'same',revision:t.r.revision,action:{type:'move',cells:t.r.battle.legalMoves[0]}};const a=await t.rooms.action(t.code,t.p[side].token,body);const b=await t.rooms.action(t.code,t.p[side].token,body);assert.equal(a.revision,b.revision);assert.deepEqual(a.battle,b.battle);await assert.rejects(t.rooms.action(t.code,t.p[side].token,{...body,id:'stale'}),/สถานะ/);assert.deepEqual((await t.rooms.poll(t.code,t.p[0].token)).battle,(await t.rooms.poll(t.code,t.p[1].token)).battle);});
test('timer auto move and reconnect grace',async()=>{let now=100000;const t=await ready({now:()=>now});const r=t.rooms.get(t.code),rev=r.revision;now+=31000;r.players.forEach(p=>p.seen=now);await t.rooms.tick(r);assert.equal(r.revision,rev+1);now+=11000;r.players[0].seen=now;await t.rooms.tick(r);assert.equal(r.phase,'battle');now+=80000;r.players[0].seen=now;await t.rooms.tick(r);assert.equal(r.phase,'ended');assert.equal(r.winner,0);});
test('duplicate heroes and overlapping Duos rejected',async()=>{const rs=new Rooms(),p=rs.create('A'),q=rs.join(p.room.code,'B');let r=q.room;const tokens=[p.token,q.token];let rollId=0;while(r.phase==='dice'){for(let side=0;side<2&&r.phase==='dice';side++)if(r.dice[side]===null)r=await rs.action(r.code,tokens[side],{id:'roll-'+(++rollId),revision:r.revision,action:{type:'roll'}})}r=await rs.action(r.code,tokens[r.turn],{id:'1',revision:r.revision,action:{type:'pick',hero:'ravena'}});await assert.rejects(rs.action(r.code,tokens[r.turn],{id:'2',revision:r.revision,action:{type:'pick',hero:'ravena'}}));const t=await ready();await assert.rejects(t.action(t.r.turn,{type:'duo',key:'crocker|silas'}));await assert.rejects(t.action(t.r.turn,{type:'move',cells:[-1,0,0,0]}));});
test('original engine finishes matches with moves, ultimates, Duo and all hero types',async()=>{const setups=[[teams,duos],[ [['grimm','goldric','neria','viper'],['ravena','necrova','bruno','elvia']], [['goldric|grimm','neria|viper'],['necrova|ravena','bruno|elvia']] ]];for(const [ts,ds] of setups){const e=new Engine();let s=await e.start(ts,ds,0);for(let turn=0;turn<500&&!s.ending;turn++){const active=s.turn,ss=s.states[active];for(let j=0;j<4&&!s.ending;j++){if(vm.runInContext('ultReady('+j+')',e.ctx)){s=await e.action({type:'ult',hero:j});}}for(const key of ds[active])if(!s.ending&&(s.states[active].duoState?.[key]?.pct||0)>=100&&!s.states[active].duoUsedPairs?.[key]&&key.split('|').every(id=>s.states[active].hh[ts[active].indexOf(id)]>0))s=await e.action({type:'duo',key});if(!s.ending)s=await e.action({type:'timeout'});assert(s.states.every(x=>x.hh.every(Number.isFinite)))}assert(s.ending,'match must end');assert([0,1].includes(s.winner));}});


test('server dice: tie reroll, authentication, duplicate roll, reconnect and first pick',async()=>{
 const values=[3,3,2,6],rs=new Rooms({rollDie:()=>values.shift()});
 const p=rs.create('A'),q=rs.join(p.room.code,'B'),tokens=[p.token,q.token];let r=q.room;
 const act=(side,id,action,revision=r.revision)=>rs.action(r.code,tokens[side],{id,revision,action});
 assert.equal(r.phase,'dice');
 await assert.rejects(act(0,'early',{type:'pick',hero:'ravena'}));
 r=await act(0,'roll-a',{type:'roll',value:6});assert.equal(r.dice[0],3);
 const rev=r.revision;r=await act(0,'roll-a',{type:'roll'},rev-1);assert.equal(r.revision,rev);
 await assert.rejects(act(0,'again',{type:'roll'}));
 assert.deepEqual((await rs.poll(r.code,p.token)).dice,[3,null]);
 r=await act(1,'roll-b',{type:'roll'});assert.equal(r.phase,'dice');assert.equal(r.diceRound,2);assert.deepEqual(r.lastTie,[3,3]);
 r=await act(0,'roll-a2',{type:'roll'});r=await act(1,'roll-b2',{type:'roll'});
 assert.equal(r.phase,'draft');assert.equal(r.first,1);assert.equal(r.turn,1);assert.deepEqual(r.dice,[2,6]);
 assert.deepEqual((await rs.poll(r.code,p.token)).dice,(await rs.poll(r.code,q.token)).dice);
 await assert.rejects(act(0,'wrong-first',{type:'pick',hero:'ravena'}));
 r=await act(1,'first-pick',{type:'pick',hero:'ravena'});assert.deepEqual(r.teams[1],['ravena']);
});

test('Ultimate, Duo and board animations are recorded for both clients and do not spend the turn timer',async()=>{
 let now=500000;const t=await ready({now:()=>now}),room=t.rooms.get(t.code),side=t.r.turn,vm=await import('node:vm');
 assert.deepEqual(t.r.battle.fx,{seq:0,log:[]});const tg=x=>x.battle.states[1-side].hh.findIndex(h=>h>0);
 vm.runInContext(`ManaArena.states[0].ch=[9999,9999,9999,9999];ManaArena.states[1].ch=[9999,9999,9999,9999]`,room.engine.ctx);
 const before=room.deadline;now+=1000;
 let r=await t.action(side,{type:'ult',hero:0,target:0});
 assert.equal(r.turn,side);assert.equal(r.battle.fx.seq,1);
 const ultEv=r.battle.fx.log[0].ev.find(e=>e.k==='ult');assert.ok(ultEv&&teams[side].includes(ultEv.id));const say=r.battle.fx.log[0].ev.find(e=>e.k==='chat');assert.ok(say&&say.e==='ult'&&say.id===ultEv.id&&teams[1-side].includes(say.t),'the speaker and target are chosen once by the server');
 assert.equal(r.battle.fx.log[0].at,now);assert.ok(r.battle.fx.log[0].ms>=3000);
 assert.equal(room.deadline,before+r.battle.fx.log[0].ms,'ult animation time is added to the running turn timer');
 const key=duos[side][0];vm.runInContext(`(()=>{const q=ManaArena.states[${side}],k=q.duoState;k['${key}']=Object.assign(k['${key}']||{primed:false},{pct:100});q.hh=q.hm.slice()})()`,room.engine.ctx);
 vm.runInContext('chatLast[0]=0;chatLast[1]=0',room.engine.ctx);const dl=room.deadline;r=await t.action(side,{type:'duo',key,target:tg(r)});
 const ev=r.battle.fx.log.at(-1);assert.equal(r.battle.fx.seq,2);assert.deepEqual(ev.ev.filter(e=>e.k==='duo'),[{k:'duo',a:key.split('|')[0],b:key.split('|')[1]}]);assert.ok(ev.ev.some(e=>e.k==='chat'&&e.e==='duo'&&e.id===key.split('|')[0]&&e.t===key.split('|')[1]),'duo chat names the partner');assert.ok(ev.ev.findIndex(e=>e.k==='duo')<ev.ev.findIndex(e=>e.k==='f'),'the cut-in is replayed before the board effects');assert.equal(room.deadline,dl+ev.ms);
 assert.equal(r.battle.fx.log.length,2);assert.equal((await t.rooms.poll(t.code,t.p[1-side].token)).battle.fx.seq,2,'opponent receives the same timeline');
 const rev=r.revision,at=now;const mv=r.battle.legalMoves[0];now+=5000;r=await t.action(side,{type:'move',cells:mv,target:tg(r)});
 const mvFx=r.battle.fx.log.at(-1);assert.equal(r.battle.fx.seq,3,'a move records its board animation');
 const kinds=new Set(mvFx.ev.map(e=>e.k));for(const k of ['swap','f','clr','pop'])assert.ok(kinds.has(k),'board event '+k);
 const fr=mvFx.ev.find(e=>e.k==='f');assert.equal(fr.g.length,64);assert.equal(fr.s.length,64);assert.match(fr.g,/^[0-4h.]+$/);
 assert.ok(mvFx.ev.filter(e=>e.k==='pop').every(e=>e.x>=0&&e.x<64&&e.t>=0&&e.t<5));assert.ok(mvFx.ms>0&&mvFx.ms<=12000);
 assert.equal(room.deadline,now+30000+mvFx.ms,'a move restarts a full 30s turn plus its animation time');assert.ok(r.revision>rev&&at<now);
});

test('room rules: sanitised config, fixed first pick, banned hero, no-Duo start, per-room turn time and disabled Ult/Duo',async()=>{
 let now=700000;const rooms=new Rooms({now:()=>now}),made=rooms.create('Alice',{mode:'custom',level:9999,ultLv:'x',firstPick:'host',noDuo:true,noUlt:true,startHP:50,dmgMul:2,turnTimer:true,turnTime:10,lockedHero:'goldric',rules:['noDuo','hax','halfHP'],evil:true}),code=made.room.code;
 const cfg=made.room.config;assert.deepEqual([cfg.level,cfg.ultLv,cfg.firstPick,cfg.noDuo,cfg.noUlt,cfg.startHP,cfg.dmgMul,cfg.turnTime,cfg.lockedHero,cfg.mode],[99,3,'host',true,true,50,2,10,'goldric','custom']);assert.deepEqual(cfg.rules,['noDuo','halfHP']);assert.equal('evil' in cfg,false);
 assert.equal(rooms.create('X',{level:'abc',startHP:7,dmgMul:100,lockedHero:'nobody'}).room.config.startHP,100,'invalid values fall back to the defaults');
 const joined=rooms.join(code,'Bob');assert.equal(joined.room.phase,'draft','a fixed first pick skips the dice');assert.equal(joined.room.first,0);assert.equal(joined.room.turn,0);
 let r=joined.room,n=0;const act=async(side,a)=>{r=await rooms.action(code,[made,joined][side].token,{id:'r'+(++n),revision:r.revision,action:a});return r};
 await assert.rejects(()=>act(0,{type:'pick',hero:'goldric'}),/./,'the banned hero cannot be picked');
 while(r.phase==='draft'){const side=r.turn;await act(side,{type:'pick',hero:teams[side][r.teams[side].length]})}
 assert.equal(r.phase,'battle','no Duo phase when Duo is disabled');assert.equal(r.deadline-now,10000,'the room turn time is used');
 assert.ok(r.battle.states[0].hh.every(h=>h>0));
 const vm=await import('node:vm');vm.runInContext('ManaArena.states[0].ch=[9999,9999,9999,9999];ManaArena.states[1].ch=[9999,9999,9999,9999]',rooms.get(code).engine.ctx);
 await assert.rejects(()=>act(r.turn,{type:'ult',hero:0,target:0}),/./,'Ult is refused when disabled');
 const mv=r.battle.legalMoves[0];now+=3000;await act(r.turn,{type:'move',cells:mv,target:r.battle.states[1-r.turn].hh.findIndex(h=>h>0)});assert.ok(rooms.get(code).deadline-now>=10000,'a move restarts the 10s turn');
});

test('rematch: both players must accept, then the same room restarts with the same rules and a fresh game',async()=>{
 const t=await ready({}),room=t.rooms.get(t.code),vm=await import('node:vm');
 vm.runInContext('ManaArena.states[0].hh=ManaArena.states[0].hh.map(()=>0.5);ManaArena.states[1].hh=ManaArena.states[1].hh.map(()=>0.5)',room.engine.ctx);
 for(let i=0;i<30&&t.r.phase==='battle';i++){const x=t.r,tg=x.battle.states[1-x.turn].hh.findIndex(h=>h>0);await t.action(x.turn,{type:'move',cells:x.battle.legalMoves[0],target:tg})}
 assert.equal(t.r.phase,'ended');assert.deepEqual(t.r.rematch,[false,false]);assert.equal(t.r.game,1);
 await t.action(0,{type:'rematch'});assert.deepEqual(t.r.rematch,[true,false],'one request does not restart the room');assert.equal(t.r.phase,'ended');
 const cfg=JSON.stringify(t.r.config),rev=t.r.revision;await t.action(1,{type:'rematch'});
 assert.equal(t.r.phase,'dice');assert.equal(t.r.game,2);assert.deepEqual(t.r.rematch,[false,false]);assert.deepEqual(t.r.teams,[[],[]]);assert.deepEqual(t.r.duos,[[],[]]);assert.equal(t.r.battle,null);assert.equal(t.r.winner,null);assert.equal(JSON.stringify(t.r.config),cfg);assert.ok(t.r.revision>rev);
 await t.action(0,{type:'roll'});await t.action(1,{type:'roll'});assert.ok(['draft','dice'].includes(t.r.phase),'the dice start again');
 await assert.rejects(()=>t.action(0,{type:'rematch'}),/./,'no rematch outside a finished match');
});


test('online Grimm is protected on both sides until his revive and inactive heroes confer no immunity',async()=>{
 const vm=await import('node:vm');
 for(const side of [0,1]){
  const e=new Engine();
  const teams=[['ravena','silas','elvia','bruno'],['ignis','neria','niamh','viper']];
  teams[1-side][0]='grimm';
  let state=await e.start(teams,[[],[]],side);
  const cells=state.legalMoves[0];
  await assert.rejects(e.action({type:'move',cells,target:0}),/Invalid target/);
  assert.equal(vm.runInContext('targetAllowed42(st.Es[0])',e.ctx),false);
  const hp=state.states[1-side].hh[0];
  vm.runInContext('st.Es[0].hp=1',e.ctx);
  assert.equal(e.snapshot().states[1-side].hh[0],hp,'area damage cannot bypass protection');
  vm.runInContext('st.Es.slice(1).forEach(e=>e.hp=0);st.Es[0].hp=1',e.ctx);
  assert.equal(e.snapshot().states[1-side].hh[0],hp,'same cascade cannot hit Grimm before revive');
  await vm.runInContext('ManaArena.check()',e.ctx);
  state=e.snapshot();
  assert.equal(state.states[1-side].ripCount,1);
  assert.ok(state.states[1-side].hh.slice(1).some(h=>h>0));
  assert.equal(vm.runInContext('targetAllowed42(st.Es[0])',e.ctx),true);
  await e.action({type:'move',cells:state.legalMoves[0],target:0});
 }
 const e=new Engine();
 await e.start([['bruno','silas','elvia','ravena'],['ignis','neria','niamh','viper']],[[],[]],0);
 assert.equal(vm.runInContext("hasResist('poison',2)?.resist",e.ctx),0.60);
 assert.equal(vm.runInContext("hasImmunity('freeze',1)",e.ctx),null);
 vm.runInContext('st.hh[2]=0;st.hh[1]=0',e.ctx);
 assert.equal(vm.runInContext("hasResist('poison',2)",e.ctx),null);
 assert.equal(vm.runInContext("hasImmunity('freeze',1)",e.ctx),null);
});

test('public rooms hide while host is absent and after leaving',async()=>{
 let now=1;
 const rooms=new Rooms({now:()=>now}),host=rooms.create('Host',{},'public'),code=host.room.code;
 now+=10001;
 assert.deepEqual(rooms.publicRooms(),[]);
 assert.throws(()=>rooms.join(code,'Guest',true));
 await rooms.poll(code,host.token);
 assert.equal(rooms.publicRooms().length,1);
 await rooms.action(code,host.token,{id:'leave',revision:0,action:{type:'leave'}});
 assert.deepEqual(rooms.publicRooms(),[]);
});

test('45-second picks enforce bans and preserve a confirmed Duo across the deadline',async()=>{
 let now=100000;
 const rooms=new Rooms({now:()=>now});
 const host=rooms.create('Host',{mode:'custom',firstPick:'guest',bannedColor:0,lockedHero:'jin'});
 const guest=rooms.join(host.room.code,'Guest');
 const room=rooms.get(guest.room.code);
 assert.equal(room.turn,1);
 for(let i=0;i<8;i++){
  assert.equal(room.deadline-now,45000);
  now+=44999;room.players.forEach(p=>p.seen=now);
  await rooms.tick(room);
  assert.equal(room.teams.flat().length,i);
  now++;await Promise.all([rooms.tick(room),rooms.tick(room)]);
  assert.equal(room.teams.flat().length,i+1);
 }
 assert.equal(room.phase,'duo');
 const all=room.teams.flat();
 assert.equal(new Set(all).size,8);
 assert.ok(all.every(id=>!['ravena','sera','ignis','akane','jin'].includes(id)));
 const keys=[room.teams[1].slice(0,2),room.teams[1].slice(2)].map(pair=>pair.sort().join('|'));
 now+=30000;room.players.forEach(p=>p.seen=now);
 await rooms.action(room.code,guest.token,{revision:room.revision,id:'confirm',action:{type:'duos',keys}});
 assert.equal(room.deadline-now,15000);
 now+=15000;room.players.forEach(p=>p.seen=now);
 await rooms.tick(room);
 assert.deepEqual(room.duos[1],keys);
 assert.deepEqual(room.duos[0].flatMap(k=>k.split('|')).sort(),room.teams[0].slice().sort());
 assert.equal(room.phase,'battle');
});

test('Jin publishes the authoritative Ultimate die, including a level-five reroll',async()=>{
 const e=new Engine();
 await e.start([['jin','sera','mira','bruno'],['viper','ignis','elvia','silas']],[[],[]],0,{mode:'custom',ultLv:5});
 vm.runInContext('ManaArena.states[0].ch[0]=9999;ManaArena.states[0].L.coins=500;Math.random=()=>0',e.ctx);
 const result=await e.action({type:'ult',hero:0,target:0});
 const dice=result.fx.log.at(-1).ev.filter(ev=>ev.k==='jinDie');
 assert.deepEqual(dice.map(ev=>[ev.roll,ev.again,ev.reroll]),[[1,true,false],[1,false,true]]);
});

test('online pause freezes server deadline, denies gameplay and resumes only after both players release',async()=>{let now=100000;const t=await ready({now:()=>now}),r=t.rooms.get(t.code);now+=3000;await t.action(0,{type:'pause'});assert.deepEqual(t.r.pausedBy,[true,false]);const remaining=t.r.pauseRemaining;assert.equal(remaining,27000);const state=JSON.stringify(t.r.battle);for(let i=0;i<7;i++){now+=7000;r.players.forEach(p=>p.seen=now);await t.rooms.tick(r)}assert.equal(JSON.stringify(r.battle),state);await assert.rejects(t.action(r.turn,{type:'move',cells:r.battle.legalMoves[0]}),/หยุด/);await t.action(1,{type:'pause'});await t.action(0,{type:'resume'});assert.deepEqual(t.r.pausedBy,[false,true]);now+=6000;r.players.forEach(p=>p.seen=now);await t.action(1,{type:'resume'});assert.deepEqual(t.r.pausedBy,[false,false]);assert.equal(r.deadline,now+remaining);assert.equal(t.r.pauseRemaining,null)});
