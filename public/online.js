/* ManaRa Online: server-authoritative room client. Local Sparring remains unchanged. */
(()=>{
const N=window.ManaOnline={session:null,room:null,pending:false,rendered:-1,battle:false,target:0,selected:[],polling:false,stopped:false};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const name=id=>H[id]?.[0]||id;
const color=id=>profileColor(id);
const tr=(th,en)=>SV.lang==='en'?en:th;
let pollTimer;
async function api(path,data){const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);try{const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:c.signal});const j=await r.json();if(!r.ok)throw Error(j.error||'เชื่อมต่อไม่สำเร็จ');return j}finally{clearTimeout(t)}}
function toast(msg){const e=document.getElementById('onlineNotice');if(e)e.textContent=msg;else log('🌐 '+msg)}
function install(){
 const previous=document.getElementById('onlineEntry');
 if(previous&&!previous.closest('#arenaLobby'))previous.remove();
 const anchor=document.querySelector('#arenaLobby button[onclick="arenaPickMode(\'custom\')"]');
 if(!anchor||document.getElementById('onlineEntry'))return;
 const en=typeof SV!=='undefined'&&SV.lang==='en';
 const b=anchor.cloneNode(false);
 b.id='onlineEntry';b.removeAttribute('onclick');
 b.innerHTML='<div style="font-size:26px">🌐</div><b style="font-size:15px">'+(en?'Play with friends online':'เล่นกับเพื่อนออนไลน์')+'</b><div class="sm" style="color:#c6b9d7;margin-top:2px">'+(en?'Create a room or enter a code to spar with a friend, 1 vs 1.':'สร้างห้องหรือใส่รหัส เพื่อประลองกับเพื่อนแบบ 1 ต่อ 1')+'</div>';
 b.onclick=()=>{window.arenaClose();window.onlineOpen()};
 anchor.after(b);
}
// Install as soon as Sparring renders, including after returning from a mode.
new MutationObserver(install).observe(document.body,{childList:true,subtree:true});

window.onlineOpen=()=>{if(N.session){N.stopped=false;poll();return}const code=new URL(location.href).searchParams.get('room')||'';M(`<div class="online-box"><small>MANARA · ONLINE BETA</small><h2>⚔ เล่นกับเพื่อน</h2><p class="sm">สร้างห้องแล้วส่งรหัสให้เพื่อน • ทีมละ 4 คน<br>Lv10 / อัลติ Lv3 • เทิร์นละ 30 วินาที</p><label>ชื่อผู้เล่น<input id="onlineName" maxlength="24" placeholder="ชื่อของคุณ" autocomplete="nickname"></label><label>รหัสห้อง<input id="onlineCode" maxlength="6" placeholder="เช่น ABC234" value="${esc(code)}" autocapitalize="characters"></label><div class="online-actions"><button class="btn" onclick="onlineConnect(false)">สร้างห้อง</button><button class="btn2" onclick="onlineConnect(true)">เข้าห้อง</button></div><p id="onlineNotice" role="status"></p></div>`)};
window.onlineConnect=async join=>{if(N.pending)return;N.pending=true;try{const result=await api(join?'join':'create',{name:document.getElementById('onlineName').value,code:document.getElementById('onlineCode').value.trim().toUpperCase()});N.session={code:result.room.code,token:result.token,side:result.side};sessionStorage.setItem('manara-online',JSON.stringify(N.session));N.selected=[];N.stopped=false;cm();await update(result.room);poll()}catch(e){toast(e.message)}finally{N.pending=false}};
window.onlineOptions=()=>{document.getElementById('onlineOptions')?.remove();const o=document.createElement('div');o.id='onlineOptions';o.innerHTML=`<div class="online-options-box"><b>⚙ Option</b><button class="btn2" data-fullscreen-button aria-pressed="${fullScreenActive()}" onclick="toggleOptionFullscreen()">${fullScreenLabel()}</button><button class="btn2" onclick="document.getElementById('onlineOptions').remove()">${tr('ปิด','Close')}</button></div>`;document.body.append(o)};
window.onlineCopy=async()=>{const link=new URL(location.href);link.searchParams.set('room',N.session.code);try{await navigator.clipboard.writeText(link.href);toast('คัดลอกลิงก์แล้ว')}catch{toast('รหัสห้อง: '+N.session.code)}};
window.onlineLeave=async()=>{if(!N.session)return;if(N.room?.phase!=='ended'&&!confirm('ออกจากห้อง? หากเริ่มแข่งแล้วจะนับว่าแพ้'))return;try{await send({type:'leave'})}catch{}N.stopped=true;clearTimeout(pollTimer);sessionStorage.removeItem('manara-online');N.session=null;N.room=null;N.rendered=-1;document.getElementById('onlineLobby')?.remove();document.getElementById('onlineOptions')?.remove();if(N.battle){ManaArena.ending=true;busy=false;ManaArena.turn=0;N.battle=false;originalLeave(false)}cm();install()};
async function send(action){if(!N.session||N.pending)return;N.pending=true;try{const body={...N.session,id:Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join(''),revision:N.room.revision,action};const room=await api('action',body);await update(room)}catch(e){toast(e.message);await poll()}finally{N.pending=false}}
window.onlineRoll=()=>send({type:'roll'});
window.onlinePick=id=>send({type:'pick',hero:id});
window.onlineDuo=k=>{const i=N.selected.indexOf(k);if(i>=0)N.selected.splice(i,1);else if(N.selected.length<2&&!N.selected.some(x=>x.split('|').some(h=>k.split('|').includes(h))))N.selected.push(k);renderLobby()};
window.onlineConfirmDuo=()=>send({type:'duos',keys:N.selected});
function duo(k,choose){const picked=choose&&N.selected.includes(k),blocked=choose&&!picked&&(N.selected.length>=2||N.selected.some(x=>x.split('|').some(h=>k.split('|').includes(h))));const p=k.split('|'),prev={...SV.ultLv};let d;try{p.forEach(id=>SV.ultLv[id]=3);d=duoFor(...p)}finally{SV.ultLv=prev}return `<button class="online-duo ${picked?'picked':''} ${blocked?'unavailable':''}" style="background:linear-gradient(120deg,${color(p[0])}99,${color(p[1])}99)" ${choose&&!blocked?`onclick="onlineDuo('${k}')"`: 'disabled'} aria-pressed="${!!picked}"><b>${picked?'✓ ':''}${esc(d.name)}</b><span>${p.map(name).map(esc).join(' + ')}</span><small>${esc(d.desc)}</small>${blocked?`<span class="online-duo-reason">${tr('มีฮีโร่ซ้ำกับท่าที่เลือก','Shares a hero with a selected Duo')}</span>`:''}</button>`}
function renderLobby(){let root=document.getElementById('onlineLobby');if(!root){root=document.createElement('section');root.id='onlineLobby';document.body.append(root)}const r=N.room,me=N.session.side,own=r.teams[me];
let h=`<div class="online-wrap"><header><small>MANARA · ONLINE BETA</small><h2>⚔ ห้อง ${esc(r.code)}</h2><div class="online-actions"><button class="btn2" onclick="onlineCopy()">คัดลอกลิงก์เชิญ</button><button class="btn2" onclick="onlineOptions()">⚙ Option</button><button class="btn2" onclick="onlineLeave()">ออกจากห้อง</button></div></header><p id="onlineNotice" role="status"></p>`;
r.players.forEach((p,i)=>{h+=`<section class="online-team"><b>${i===me?'คุณ':'เพื่อน'} · ${esc(p?.name||'รอเพื่อนเข้าห้อง…')}</b><div class="online-slots">${Array.from({length:4},(_,j)=>{const id=r.teams[i][j];return `<div>${id?`<img src="${IM[id]}"><span>${esc(name(id))}</span>`:'＋'}</div>`}).join('')}</div></section>`});
if(r.phase==='waiting')h+='<p class="online-status">ส่งรหัส 6 ตัวหรือลิงก์ให้เพื่อน เมื่อเพื่อนเข้าห้องจะทอยเต๋าเลือกว่าใครเริ่ม</p>';
if(r.phase==='dice'){
 const faces=['','⚀','⚁','⚂','⚃','⚄','⚅'];
 h+=`<section class="online-dice" aria-live="polite"><h3>🎲 ${tr('ทอยเต๋าเลือกผู้เริ่ม','Roll for first pick')}</h3><p>${tr('แต้มสูงกว่าเลือกฮีโร่และเดินก่อน • เสมอทอยใหม่','Higher roll picks and moves first • Ties reroll')}</p><div class="online-dice-pair">${r.players.map((p,i)=>`<div><b>${esc(p.name)}</b><span class="online-die" aria-label="${r.dice[i]??tr('ยังไม่ทอย','Not rolled')}">${faces[r.dice[i]]||'?'}</span><span>${r.dice[i]??'—'}</span></div>`).join('')}</div>`;
 if(r.phase==='dice'){
 if(r.lastTie)h+=`<p>${tr('รอบก่อนเสมอ','Previous round tied')} ${r.lastTie[0]} : ${r.lastTie[1]} · ${tr('รอบ','Round')} ${r.diceRound}</p>`;
 h+=`<button class="btn" onclick="onlineRoll()" ${r.dice[me]!==null?'disabled':''}>${r.dice[me]!==null?tr('รอเพื่อนทอย…','Waiting for friend…'):tr('🎲 ทอยลูกเต๋า','🎲 Roll dice')}</button>`;
 }
 h+='</section>';
}
if(r.phase==='draft'&&r.first!=null)h+=`<p class="online-dice-winner online-winner-banner" role="status">🎲 ${esc(r.players[r.first].name)} ${tr('ชนะเต๋า ได้เลือกก่อน','wins the roll and picks first')}${r.dice[0]!=null&&r.dice[1]!=null?` (${r.dice[0]} : ${r.dice[1]})`:''}</p>`;
if(r.phase==='draft'){h+=`<p class="online-status">${r.turn===me?'ถึงตาคุณเลือกฮีโร่':'รอ '+esc(r.players[r.turn].name)+' เลือกฮีโร่'} · ฝ่ายที่สุ่มได้เริ่มจะเดินก่อนด้วย</p><div class="online-heroes">${Object.keys(H).map(id=>`<button onclick="onlinePick('${id}')" ${r.turn!==me||r.teams.flat().includes(id)?'disabled':''} style="border-color:${color(id)}"><img src="${IM[id]}"><b>${esc(name(id))}</b><small>${esc(H[id][3])}</small></button>`).join('')}</div>`}
if(r.phase==='duo'){h+='<h3>เลือก Duo 2 ท่า ไม่ใช้ฮีโร่ซ้ำ</h3>';if(r.duos[me].length)h+='<p class="online-status">ยืนยันแล้ว รอเพื่อนเลือก Duo…</p>';else{const pairs=own.flatMap((a,i)=>own.slice(i+1).map(b=>[a,b].sort().join('|')));h+='<div class="online-duos">'+pairs.map(k=>duo(k,true)).join('')+'</div><button class="btn" onclick="onlineConfirmDuo()" '+(N.selected.length!==2?'disabled':'')+'>ยืนยัน '+N.selected.length+'/2 ท่า</button>'}}
if(r.phase==='ended')h+=`<div class="online-result"><h2>${r.winner===null?'จบการแข่งขัน':r.winner===me?'🏆 คุณชนะ!':'⚔ เพื่อนชนะ'}</h2><p>${esc(r.reason)}</p><button class="btn" onclick="onlineLeave()">กลับปาร์ตี้</button></div>`;
h+='</div>';root.innerHTML=h;}
async function poll(){if(N.polling||N.stopped||!N.session)return;clearTimeout(pollTimer);N.polling=true;try{await update(await api('state',N.session))}catch(e){toast('การเชื่อมต่อขัดข้อง กำลังลองใหม่… '+e.message)}finally{N.polling=false;if(!N.stopped&&N.session)pollTimer=setTimeout(poll,1200)}}
async function update(r){N.room=r;N.clockOffset=r.serverNow-Date.now();if(r.phase==='battle'||(r.phase==='ended'&&N.battle)){if(!N.battle)await startView(r);if(N.rendered!==r.revision){applyBattle(r);N.rendered=r.revision}status();if(r.phase==='ended')renderLobby()}else if(N.rendered!==r.revision||!document.getElementById('onlineLobby')){renderLobby();N.rendered=r.revision}}
const originalStart=window.arenaStartBattle,originalLeave=window.arenaLeave,originalMove=ManaArena.move,originalUlt=window.ult,originalDuo=window.duoFire,originalTapDuo=window.duoTap,originalTarget=window.tgt,originalPause=window.pause,originalInfo=window.showBattleInfo,originalAi=ManaArena.aiTurn;
async function startView(r){const A=ManaArena,me=N.session.side;N.battle=true;A.phase='ready';A.teams=[r.teams[me],r.teams[1-me]];A.duos=[r.duos[me],r.duos[1-me]];A.diceFirst=0;A.mode='normal';A.modeConfig={level:10,ultLv:3,startHP:100,dmgMul:1};await originalStart();document.getElementById('onlineLobby')?.remove();}
function applyBattle(r){if(!r.battle)return;const x=r.battle,A=ManaArena,me=N.session.side;if(x.states[1-me].hh[N.target]<=0)N.target=Math.max(0,x.states[1-me].hh.findIndex(h=>h>0));G=x.G.map(a=>a.slice());S=x.S.map(a=>a.slice());P=x.P.map(a=>a.slice());LK=x.LK.map(a=>a.slice());A.teams=[x.teams[me],x.teams[1-me]];A.duos=[x.duos[me],x.duos[1-me]];
A.states=[x.states[me],x.states[1-me]].map(s=>Object.fromEntries(Object.entries(s).map(([k,v])=>[k,v&&v.__set?new Set(v.__set):structuredClone(v)])));
A.states.forEach((s,i)=>{s.Es=A.teams[1-i].map((id,j)=>{const other=A.states[1-i];return {k:id,arenaHero:true,boss:false,sc:1,n:name(id),img:IM[id],mx:other.hm[j],hp:other.hh[j],sh:other.sh,shMax:100,crit:0}});s.E=s.Es[i===0?N.target:0]||s.Es[0]});A.turn=x.turn===me?0:1;A.round=x.round;A.ending=x.ending;A.winner=x.winner===me?0:1;st=A.states[A.turn];SV.team=A.teams[A.turn].slice();busy=false;sel=null;hint=null;draw();const logEl=document.getElementById('log');if(logEl)logEl.textContent=x.logs.slice(-3).join(' • ');status();}
function status(){if(!N.battle||!N.room)return;const r=N.room,me=N.session.side,sec=Math.max(0,Math.ceil((r.deadline-Date.now()-N.clockOffset)/1000)),absent=r.players.some(p=>!p.connected);const bar=document.getElementById('arenaTurnBar');if(bar)bar.innerHTML=`<b>${r.phase==='ended'?'จบการแข่งขัน':absent?'รอเชื่อมต่อกลับ · สูงสุด 90 วินาที':r.turn===me?'⚔ เทิร์นของคุณ':'⌛ เทิร์นของ '+esc(r.players[r.turn].name)}</b><span>🌐 ${esc(r.code)} · ${sec}s <button class="btn2" onclick="pause()">☰</button></span>`;const hud=document.getElementById('arenaEnemyHud');if(hud){const label=hud.firstChild;if(label?.nodeType===3)label.textContent=(r.players[1-me]?.name||'เพื่อน')+' ';else if(hud.innerHTML.includes('Sparring Pals'))hud.innerHTML=hud.innerHTML.replace('Sparring Pals',esc(r.players[1-me]?.name||'เพื่อน'));}const f=document.querySelector('#eh')?.lastElementChild;if(f)f.textContent=(r.players[1-me]?.name||'เพื่อน')+' · Lv10 · แตะเพื่อล็อกเป้า';}
const canAct=()=>N.room?.phase==='battle'&&N.room.turn===N.session.side&&!N.pending&&N.room.players.every(p=>p.connected);
ManaArena.aiTurn=async function(){if(N.battle){busy=false;return}return originalAi.apply(this,arguments)};
ManaArena.move=async function(...cells){if(!N.battle)return originalMove.apply(this,cells);if(canAct())await send({type:'move',cells,target:N.target})};
window.ult=async function(hero){if(!N.battle)return originalUlt.apply(this,arguments);if(canAct())await send({type:'ult',hero,target:N.target})};
window.duoFire=async function(a,b){if(!N.battle)return originalDuo.apply(this,arguments);if(canAct())await send({type:'duo',key:[a,b].sort().join('|'),target:N.target})};
window.duoTap=function(id){if(!N.battle)return originalTapDuo.apply(this,arguments);const k=ManaArena.duos[0].find(k=>k.split('|').includes(id));if(k&&canAct())send({type:'duo',key:k,target:N.target})};
window.tgt=function(i){if(!N.battle)return originalTarget.apply(this,arguments);if(!canAct()||ManaArena.states[0].Es[i]?.hp<=0)return;N.target=i;ManaArena.states[0].E=ManaArena.states[0].Es[i];draw();status()};
window.pause=function(){if(!N.battle)return originalPause.apply(this,arguments);M('<b>🌐 Online Sparring</b><p class="sm">เกมออนไลน์ไม่หยุดเวลาเมื่อเปิดเมนู</p><button class="btn2" onclick="onlineCopy()">คัดลอกลิงก์</button> <button class="btn2" onclick="showBattleInfo()">ข้อมูล Duo</button> <button class="btn2" data-fullscreen-button aria-pressed="'+fullScreenActive()+'" onclick="toggleOptionFullscreen()">'+fullScreenLabel()+'</button> <button class="btn2" onclick="onlineLeave()">ยอมแพ้ / ออก</button>');};
window.showBattleInfo=function(){if(!N.battle)return originalInfo.apply(this,arguments);M('<b>🌐 Online Sparring · Lv10 / Ult Lv3</b>'+ManaArena.teams.map((_,i)=>'<h3>'+esc(N.room.players[i===0?N.session.side:1-N.session.side].name)+'</h3><div class="online-duos">'+ManaArena.duos[i].map(k=>duo(k,false)).join('')+'</div>').join(''))};
// Block inputs until the previous server command completes; the existing AI gate handles the remote turn.
['click','pointerdown','pointermove','pointerup'].forEach(type=>document.getElementById('battle').addEventListener(type,e=>{if(N.battle&&(!canAct())&&(e.target.closest('#board')||e.target.closest('#party')||e.target.closest('#eh'))){e.preventDefault();e.stopImmediatePropagation()}},true));
const oldTv=window.tv;window.tv=function(){if(N.battle)return;const v=oldTv.apply(this,arguments);install();return v};
setInterval(()=>{install();status()},1000);
try{const s=JSON.parse(sessionStorage.getItem('manara-online'));if(s?.token&&s?.code){N.session=s;poll()}}catch{}
if(new URL(location.href).searchParams.has('room'))setTimeout(window.onlineOpen,1000);
})();

