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
