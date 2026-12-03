import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {Engine} from '../engine.mjs';
import {Rooms} from '../rooms.mjs';

const additions=['sera','niamh','jin','mira','nora','akane','mano','vex','aurum','ryu'];

test('each V82 hero can cast their ultimate on the server',async()=>{
  for(const hero of additions){
    const engine=new Engine();
    const teams=[[hero,'ravena','silas','necrova'],['ignis','bruno','elvia','crocker']];
    await engine.start(teams,[[],[]],0);
    vm.runInContext('ManaArena.states[0].ch[0]=9999;ManaArena.states[0].L.coins=500',engine.ctx);
    const result=await engine.action({type:'ult',hero:0,target:0});
    assert(result.states.every(s=>s.hh.every(Number.isFinite)),hero);
    assert(result.states[0].ch[0]<9999,hero);
  }
});
test('mirror drafts respect color bans and prohibit repeats within one team',async()=>{
  const rooms=new Rooms();
  const host=rooms.create('A',{mode:'custom',allowMirrors:true,bannedColor:1,firstPick:'host'});
  const guest=rooms.join(host.room.code,'B');
  let rev=guest.room.revision, seq=0;
  const pick=async(token,hero)=>{
    const r=await rooms.action(host.room.code,token,{id:'pick-'+(++seq),revision:rev,action:{type:'pick',hero}});
    rev=r.revision;
  };
  await assert.rejects(pick(host.token,'mano'));
  await pick(host.token,'akane');
  await pick(guest.token,'akane');
  await assert.rejects(pick(host.token,'akane'));
});

test('shared Sparring casts use the room tier and cooldown for the entire roster',async()=>{
  const ids=new Engine().catalog().heroes;
  for(const level of [1,2,3,4,5]){
    for(const [i,id] of ids.entries()){
      if(id==='grimm')continue;
      const side=(i+level)%2, engine=new Engine();
      const roster=[id,...ids.filter(other=>other!==id&&other!=='grimm').slice(0,3)];
      const rival=ids.filter(other=>!roster.includes(other)&&other!=='grimm').slice(0,4);
      await engine.start(side?[rival,roster]:[roster,rival],[[],[]],side,{ultLv:level});
      vm.runInContext('st.ch[0]=9999;st.L.coins=500',engine.ctx);
      const result=await engine.action({type:'ult',hero:0,target:0});
      const label=id+' Lv.'+level;
      assert(result.logs.some(line=>line.includes('Sparring Lv.'+level)),label);
      assert(!result.logs.some(line=>line.includes('⚠️')),label+' '+result.logs.join(' '));
      assert.equal(result.states[side].m170.cd[0].base,engine.ctx.Mana172.spec[id].cd_pvp,label);
      assert(result.states.every(state=>state.hh.every(Number.isFinite)),label);
      vm.runInContext('st.ch[0]=9999',engine.ctx);
      if(result.states[side].m170.cd[0].base>0)await assert.rejects(engine.action({type:'ult',hero:0}),/not ready/);
    }
  }
});

test('a qualifying gem match triggers each living elemental passive on either side',async()=>{
  const catalog=new Engine().catalog();
  for(const id of catalog.heroes.filter(id=>id!=='grimm')){
    for(const side of [0,1]){
      const e=new Engine(),rest=catalog.heroes.filter(other=>other!==id);
      const team=[id,...rest.slice(0,3)],rival=rest.slice(3,7);
      await e.start(side?[rival,team]:[team,rival],[[],[]],side);
      e.ctx.color=catalog.colors[id];
      vm.runInContext('const counts=[0,0,0,0,0],cells=[[],[],[],[],[]];counts[color]=5;eff(counts,cells,1)',e.ctx);
      const state=e.snapshot().states[side];
      assert.equal(state.m172.passive[id+':pvp'],state.turn,id);
    }
  }
});

test('Sparring Sera resists 60% Burn damage, not full immunity, on both sides',async()=>{
  for(const side of [0,1]){
    for(const target of [0,1]){
      const engine=new Engine(),team=['sera','mira','viper','vex'],rival=['sera','mano','jin','elvia'];
      await engine.start(side?[rival,team]:[team,rival],[[],[]],side,{ultLv:3});
      vm.runInContext('st.ch[0]=9999;const random=Math.random;Math.random=()=>Math.min(.80,random())',engine.ctx);
      const result=await engine.action({type:'ult',hero:0,target});
      assert.equal(Boolean(result.states[1-side].m172?.hero[target]?.burn),true);
      assert.equal(vm.runInContext("ManaImmunity908.rate('sera','burn','pvp')",engine.ctx),.6);
      assert.equal(vm.runInContext("ManaImmunity908.rate('mano','burn','pvp')",engine.ctx),0);
    }
  }
});
