import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
function client(){
 const root={innerHTML:'',addEventListener(){}};
 const context={document:{body:{},addEventListener(){},getElementById:()=>root},window:null,ManaArena:{},SV:{lang:'th',ultLv:{}},H:{a:['A'],b:['B'],c:['C'],d:['D']},IM:{},profileColor:()=>'#112233',duoFor:()=>({name:'Duo',desc:'Damage'}),MutationObserver:class{observe(){}},setInterval(){},setTimeout(){},sessionStorage:{getItem:()=>null},URL,location:{href:'http://localhost/'}};
 context.window=context;vm.createContext(context);vm.runInContext(readFileSync(new URL('../public/online.js',import.meta.url),'utf8'),context);
 context.ManaOnline.session={side:0};context.ManaOnline.room={code:'ABC234',phase:'duo',players:[{name:'A'},{name:'B'}],teams:[['a','b','c','d'],[]],duos:[[],[]]};return {context,root};
}
test('Duo selection disables conflicts, keeps selected cards removable, restores choices and localizes reasons',()=>{
 const {context:c,root}=client();c.onlineDuo('a|b');
 assert.equal((root.innerHTML.match(/unavailable/g)||[]).length,4);
 assert.equal((root.innerHTML.match(/disabled aria-pressed="false"/g)||[]).length,4);
 assert.match(root.innerHTML,/onclick="onlineDuo\('a\|b'\)" aria-pressed="true"/);
 c.onlineDuo('a|c');assert.equal(c.ManaOnline.selected.length,1);
 c.onlineDuo('c|d');assert.equal(c.ManaOnline.selected.length,2);
 c.onlineDuo('a|b');c.onlineDuo('c|d');assert.equal((root.innerHTML.match(/unavailable/g)||[]).length,0);
 c.SV.lang='en';c.onlineDuo('a|b');assert.match(root.innerHTML,/Shares a hero/);
 const css=readFileSync(new URL('../public/online.css',import.meta.url),'utf8');assert.match(css,/\.online-duo\.unavailable:disabled\{opacity:\.35/);
});
test('Draft phase hides the dice panel, shows the roll winner banner and an Option button',()=>{
 const {context:c,root}=client();
 c.ManaOnline.room={code:'ABC234',phase:'draft',players:[{name:'A'},{name:'B'}],teams:[[],[]],duos:[[],[]],dice:[3,5],first:1,turn:1};
 c.onlineDuo('a|b');
 assert.doesNotMatch(root.innerHTML,/online-dice-pair/);
 assert.match(root.innerHTML,/online-winner-banner/);
 assert.match(root.innerHTML,/onlineOptions\(\)/);
});


test('the inline client clears Duo choices for both players only when the room game changes',async()=>{
 const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 const update=html.match(/async function update\(r\)\{[\s\S]*?(?=\n\/\/ Shared Ultimate\/Duo)/)[0];
 const select=html.slice(html.indexOf('function onlineDuoEligible'),html.indexOf('window.onlineConfirmDuo=',html.indexOf('function onlineDuoEligible')));
 const c=new (await import('../engine.mjs')).Engine().ctx;
 vm.runInContext(html.split('<script id="mana1965-v7-ui">')[1].split('</script>')[0],c);
 for(const side of [0,1]){
  const room={code:'ABC234',game:1,revision:10,phase:'duo',teams:Array(2).fill(['ravena','sera','bruno','elvia'])};
  const context={ManaV7Duo:c.ManaV7Duo,N:{room,session:{side},selected:['a|b','c|d'],target:3},document:{getElementById:()=>({})},renderLobby(){},window:null};
  context.window=context;
  vm.createContext(context);
  vm.runInContext(update+'\n'+select,context);
  await context.update({...room,revision:11});
  assert.equal(context.N.selected.length,2);
  await context.update({...room,revision:12,game:2});
  assert.equal(context.N.selected.length,0);
  assert.equal(context.N.target,0);
  context.onlineDuo('ravena|sera');
  context.onlineDuo('bruno|elvia');
  assert.equal(context.N.selected.join(','),'ravena|sera,bruno|elvia');
 }
});

test('the online status compositor paints and clears buffs and debuffs for either player perspective',()=>{
 const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 const compositor=html.match(/<script id="mana173-render-morph">([\s\S]*?)<\/script>/)[1];
 function card(){
  return {badges:new Map(),classList:{toggle(){},add(){}},querySelector(sel){return this.badges.get(sel.slice(10))},querySelectorAll:()=>[],
   appendChild(el){this.badges.set(el.className,el);el.remove=()=>this.badges.delete(el.className)}};
 }
 const cards=[card(),card()];
 const states=[{hh:[100],ws:2,fr:1},{hh:[100],rage:3,stun:[1]}];
 const ids=[['silas'],['ignis']];
 for(const side of [0,1]){
  const context={document:{body:{classList:{contains:()=>true}},getElementById:()=>({classList:{contains:()=>true}}),
   querySelectorAll:sel=>[cards[sel.includes('#party')?0:1]],createElement:()=>({})},setInterval(){},
   SV:{lang:'en'},console,st:states[side],ManaArena:{active:true,states:[states[side],states[1-side]],teams:[ids[side],ids[1-side]]}};
  context.window=context;
  vm.createContext(context);
  vm.runInContext(compositor,context);
  context.Mana173.sync();
  const badges=cards.map(c=>c.badges.get('m1940-dock').innerHTML);
  assert.match(badges[side],/shield\.webp/);assert.doesNotMatch(badges[side],/🏔️/);
  assert.match(badges[1-side],/freeze\.webp.*stun\.webp|stun\.webp.*freeze\.webp/);
  assert.match(badges[1-side],/rage\.webp/);
  assert.ok(badges[1-side].indexOf('m1940-chip neg')<badges[1-side].indexOf('rage.webp'));
  states[0].ws=0;states[0].fr=0;states[1].stun[0]=0;
  context.Mana173.sync();
  assert.equal(cards[side].badges.has('m1940-dock'),false);
  assert.doesNotMatch(cards[1-side].badges.get('m1940-dock').innerHTML,/m1940-chip neg/);
  states[0].ws=2;states[0].fr=1;states[1].stun[0]=1;
 }
});

test('directory opens on a normal entry, while invite links open the code form',async()=>{
 const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 const code=html.slice(html.indexOf('let directoryTimer;'),html.indexOf('window.onlineConnect=async'));
 for(const invite of [false,true]){
  let markup='',joined;
  const list={dataset:{},isConnected:true,getClientRects:()=>[{}]},form={};
  const context={URL,location:{href:'https://example.test/'+(invite?'?room=ABC234':'')},N:{},clearTimeout(){},setTimeout(){},
   M:h=>{markup=h},tr:(th,en)=>en,MODE_NAME:()=> 'Normal',ruleChips:()=>'',esc:s=>String(s).replaceAll('<','&lt;'),
   document:{getElementById:id=>id==='onlineDirectory'?list:form,querySelectorAll:()=>[]},
   api:async()=>({rooms:[{host:'<host>',mode:'normal',code:'ABC234',players:1,capacity:2}]}),
   onlineConnect:(join,code)=>{joined=[join,code]}};
  context.window=context;
  vm.runInNewContext(code,context);
  context.onlineOpen();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(form.hidden,!invite);assert.equal(list.hidden,invite);
  if(invite)assert.match(markup,/value="ABC234"/);
  else{
   assert.match(list.innerHTML,/&lt;host>/);
   list.onclick({target:{closest:()=>({dataset:{roomCode:'ABC234'}})}});
   assert.deepEqual(joined,[true,'ABC234']);
  }
 }
});

test('Sparring chooses opponent first and only a confirmed host opens the room',async()=>{
 const {Engine}=await import('../engine.mjs');
 const engine=new Engine(),c=engine.ctx,arena=c.ManaArena;
 const nodes=new Map();
 c.document.getElementById=id=>nodes.get(id);
 c.document.body.appendChild=node=>{nodes.set(node.id,node);node.remove=()=>nodes.delete(node.id)};
 const calls=[];
 c.onlineOpen=(...args)=>calls.push(args);
 c.onlineConnect=(...args)=>calls.push(args);
 const page=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 vm.runInContext(page.split('<script id="mana19616-active-art">')[1].split('</script>')[0],c);
 c.arenaOpen();
 assert.equal(arena.phase,'playmode');
 c.arenaPickPlayMode('friend');
 assert.equal(arena.phase,'mode');
 c.arenaPickMode('normal');
 assert.equal(arena.phase,'dice');
 assert.equal(arena.playMode,'friend');
 c.arenaClose();
 c.arenaOpen();c.arenaOpenRoom();
 assert.deepEqual(calls.pop(),[null,true]);
 for(const mode of ['normal','variety','custom']){
  c.arenaOpen();arena.hostSetup={name:'Host',visibility:'public'};c.arenaBackToMode();
  c.arenaPickMode(mode);
  if(mode==='variety')c.arenaConfirmVariety();
  if(mode==='custom'){arena.customSel={first:'pals',noDuo:true};c.arenaSaveCustom()}
  assert.equal(arena.phase,'confirmRoom');
  assert.equal(calls.length,0);
  c.arenaConfirmRoom();
  const [, ,host]=calls.pop();
  assert.equal(host.config.mode,mode);
  assert.equal(host.visibility,'public');
  if(mode==='custom'){assert.equal(host.config.firstPick,'guest');assert.equal(host.config.noDuo,true)}
  if(mode==='variety')assert.equal(host.config.rules.length,3);
  c.arenaSetupBack();c.arenaSetupBack();
  assert.equal(calls.pop()[0].name,'Host');
 }
});

test('Sparring cards share the role registry and five-color draft controls',()=>{
 const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 const roleMap=html.match(/const M176_ROLES=([^;]+);/)[0];
 const context=vm.createContext({SV:{lang:'th'},HX:['red','blue','green','yellow','purple']});
 vm.runInContext(roleMap+'\n'+html.match(/function m176Role\(id\).*$/m)[0]+'\n'+html.slice(html.indexOf('function sparringRole'),html.indexOf('function profileColor')),context);
 for(const [role,ids] of Object.entries({Attacker:'ravena silas vex goldric necrova',Supporter:'ignis neria niamh viper nora',Tanker:'sera mano bruno aurum ryu',Healer:'akane mira elvia jin crocker','–':'grimm'})){
  for(const id of ids.split(' '))assert.equal(context.sparringRole(id),role);
 }
 const filters=context.sparringFilterButtons(2,'onlineFilter');
 assert.equal((filters.match(/<button/g)||[]).length,6);
 assert.match(filters,/aria-label="เขียว" aria-pressed="true"/);
});

test('online hero preview sends only an explicit confirmation for the current draft revision',()=>{
 const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 const sent=[],N={room:{phase:'draft',revision:4,turn:1},session:{side:1}};
 const c={window:null,N,document:{getElementById:()=>null},renderLobby(){},send:a=>sent.push(a)};c.window=c;
 vm.runInNewContext(html.slice(html.indexOf('window.onlinePick=id=>'),html.indexOf('function pickClock()')),c);
 c.onlinePick('jin');
 assert.equal(sent.length,0);
 N.room.revision++;c.onlineConfirmHero();
 assert.equal(sent.length,0);
 c.onlinePick('mira');c.onlineConfirmHero();
 assert.equal(sent[0].hero,'mira');
});

test('skipping during the first Duo portrait suppresses the second portrait and combined cut-in',async()=>{
 const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 const nodes=[],controller=new AbortController(),pending=[];
 const cut={style:{setProperty(){}},classList:{add(){},remove(){}}};
 const c={effectsEnabled:()=>true,hexOf:()=>'#fff',document:{getElementById:id=>{nodes.push(id);return cut}},
   IM:{},dsleep:()=>new Promise(resolve=>pending.push(resolve)),v131Play(){},console};
 vm.runInNewContext(html.slice(html.indexOf('async function duoArt('),html.indexOf('function duoUseStatus(')),c);
 const playing=c.duoCutin('jin','mira',{},controller.signal);
 controller.abort();pending.shift()();await playing;
 assert.deepEqual(nodes,['battle','cut']);
});
