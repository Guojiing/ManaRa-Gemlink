import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const post=async(base,path,body)=>{const r=await fetch(base+'/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});return {status:r.status,j:await r.json()}};
async function server(){const port=3400+Math.floor(Math.random()*400),p=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','inherit']});await new Promise((res,rej)=>{p.stdout.on('data',d=>String(d).includes('listening')&&res());p.once('exit',rej)});return {p,base:'http://127.0.0.1:'+port}}
function reader(res){const dec=new TextDecoder(),rd=res.body.getReader();let buf='';const queue=[],waiters=[];(async()=>{for(;;){const {value,done}=await rd.read().catch(()=>({done:true}));if(done)break;buf+=dec.decode(value,{stream:true});let i;while((i=buf.indexOf('\n\n'))>=0){const ev=buf.slice(0,i);buf=buf.slice(i+2);const line=ev.split('\n').find(l=>l.startsWith('data: '));if(line){const v=JSON.parse(line.slice(6));waiters.length?waiters.shift()(v):queue.push(v)}}}})();return {next:(ms=1500)=>queue.length?Promise.resolve(queue.shift()):new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('no push within '+ms+'ms')),ms);waiters.push(v=>{clearTimeout(t);res(v)})}),close:()=>rd.cancel().catch(()=>{})}}
test('live stream pushes room changes without polling and rematch restarts the same room',async()=>{
 const {p,base}=await server();
 try{
  const invite=await fetch(base+'/?room=ABC234');
  const game=await invite.text();
  for(const path of ['Assets/Audio/BGM/field.mp3','Assets/Audio/SFX/Custom/26_start_battle.mp3','Assets/Audio/SFX/Elemental/red_attack.mp3']){
   assert.ok(game.includes(path));
   const clip=await fetch(new URL(path,invite.url));
   assert.equal(clip.status,200);
   assert.equal(clip.headers.get('content-type'),'audio/mpeg');
   assert.ok((await clip.arrayBuffer()).byteLength>0);
  }
  const health=await fetch(base+'/api/status');
  assert.equal(health.status,200);
  assert.deepEqual(await health.json(),{ok:true});
  const costumes={ravena:'swimwear',bruno:'chibi'};
  const a=(await post(base,'create',{name:'Alice',config:{firstPick:'host',costumes:{...costumes,ignis:'swimwear',silas:'https://example.com/image',unknown:'chibi'}}})).j,code=a.room.code;
  assert.deepEqual(a.room.config.costumes,costumes);
  const res=await fetch(base+'/api/stream',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,token:a.token,side:0})});assert.equal(res.status,200);assert.match(res.headers.get('content-type'),/text\/event-stream/);
  const s=reader(res);let v=await s.next();assert.equal(v.phase,'waiting');
  const t0=Date.now();const b=(await post(base,'join',{name:'Bob',code})).j;v=await s.next();assert.equal(v.phase,'draft','join is pushed to the host');assert.ok(Date.now()-t0<800,'pushed immediately, not on a poll cycle');
  assert.deepEqual(b.room.config.costumes,costumes);
  assert.deepEqual(v.config.costumes,costumes);
  const reconnect=await post(base,'state',{code,token:b.token});
  assert.equal(reconnect.status,200);
  assert.deepEqual(reconnect.j.config.costumes,costumes);
  // Pre-battle departures keep the host's room and rules.
  assert.equal((await post(base,'action',{code,token:b.token,id:'l1',revision:v.revision,action:{type:'rematch'}})).status,400,'rematch is only offered after a match');
  const lv=await post(base,'action',{code,token:b.token,id:'l2',revision:v.revision,action:{type:'leave'}});assert.equal(lv.j.phase,'waiting');assert.equal(lv.j.winner,null);
  v=await s.next();assert.equal(v.phase,'waiting');assert.equal(v.departure.name,'Bob');assert.equal(v.players[1],null);
  assert.equal((await post(base,'state',{code,token:b.token})).status,400);
  const replacement=(await post(base,'join',{code,name:'New guest'})).j;
  assert.equal(replacement.room.phase,'draft');
  assert.deepEqual(replacement.room.config.costumes,costumes);
  const closed=await post(base,'action',{code,token:a.token,id:'host-leaves',revision:replacement.room.revision,action:{type:'leave'}});
  assert.equal(closed.j.winner,null);
  const last=(await post(base,'state',{code,token:replacement.token})).j;
  assert.equal(last.departure.name,'Alice');assert.equal(last.left,0);
  const again=await post(base,'action',{code,token:a.token,id:'r1',revision:v.revision,action:{type:'rematch'}});assert.equal(again.status,400,'no rematch once someone left the room');
  s.close();
 }finally{p.kill()}
});

test('public directory respects invite-only rooms and admits one racing guest',async()=>{
 const {p,base}=await server();
 try{
  const create=async(name,visibility)=>(await post(base,'create',{name,visibility,config:{mode:'variety'}})).j.room.code;
  const privateCode=await create('Private'),publicCode=await create('Public','public');
  const directory=async()=>(await post(base,'rooms',{})).j.rooms;
  assert.deepEqual(await directory(),[{host:'Public',code:publicCode,mode:'variety',players:1,capacity:2}]);
  assert.equal((await post(base,'join',{name:'guest',code:privateCode,fromList:true})).status,400);
  assert.equal((await post(base,'join',{name:'friend',code:privateCode})).status,200);
  const attempts=await Promise.all(['one','two'].map(name=>post(base,'join',{name,code:publicCode,fromList:true})));
  assert.deepEqual(attempts.map(x=>x.status).sort(),[200,400]);
  assert.deepEqual(await directory(),[]);
 }finally{p.kill()}
});
