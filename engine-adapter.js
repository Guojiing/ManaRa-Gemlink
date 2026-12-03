// Presentation is disabled only in the server's isolated copy of the original engine.
for(const name of ['draw','bg','music','sfx','swapS','badS','clearS','healS','coinS','hitS','hurtS','deadFx','hurtFx','fxDraw','burst','fl','showCombo','ultS','readyS','show','M','cm','fitBoard','applyLang','trA','showCharBubble','showBubbleOnReady','showImmunityBubble'])window[name]=()=>{};
window.sl=async()=>{};window.banner=async t=>{const m=/(?:Dice|เต๋า) (\d) vs (\d)/.exec(String(t));if(m)fxRec({k:'dice',d:[+m[1],+m[2]]})};window.cutin=async()=>{};window.bcut=async()=>{};
// Presentation timeline: cut-ins are not drawn on the server, but each cast is recorded so both clients can replay the same animation.
const FX_MS={break1924:1000,ult:3200,duo:3700,beast:3900,jinDie:1440,dice:1570,frame:150,pop:220,swap:120,cap:12000},fxLog=[];let fxSeq=0,fxCur=null;
const fxRec=ev=>{if(fxCur)fxCur.push(ev)};
window.recordBreak1924=(ids,indices)=>fxRec({k:'break1924',ids,indices});
window.hitEvent1924=(s,j,enemy,d,ab)=>{const side=ManaArena.states.indexOf(s);if(side>=0&&j>=0)fxRec({k:'hit1924',side:enemy?1-side:side,j,d,ab})};
window.recordTurnDice1911=(d,w)=>fxRec({k:'dice',d,w});
window.recordInnate1910=(side,j,kind,value)=>fxRec({k:"innate1910",side,j,kind,value});
window.m1950Own=(s,j,kind)=>{const side=ManaArena.states.indexOf(s);if(side>=0&&j>=0)fxRec({k:'motion1950',side,j,kind})};
window.recordResistance908=(side,j,rate)=>fxRec({k:"resist908",side,j,rate});
window.recordSparringDie=(roll,reroll,again,result)=>fxRec({k:'jinDie',roll,reroll,again,result:result?(result.includes('8')?'coins':'shield'):''});
window.sparringAttackOrb=(side,source,target,color)=>fxRec({k:'orb',side,source,target,color});
window.cutin=async id=>{fxRec({k:'ult',id})};
// Board effects: every board redraw becomes a compact frame (G/S/P/LK as strings); swap, clear, combo and pop calls are recorded in order.
const fxGrid=(M,f)=>M.map(r=>r.map(f).join('')).join('');
window.draw=()=>{if(!fxCur)return;const f={k:'f',g:fxGrid(G,t=>t>=0?String(t):t===-1?'h':'.'),s:fxGrid(S,v=>String(v||0))};if(P.some(r=>r.some(v=>v)))f.p=fxGrid(P,v=>v?'1':'0');if(LK.some(r=>r.some(v=>v>0)))f.l=fxGrid(LK,v=>String(Math.min(9,v|0)));const l=fxCur.findLast(e=>e.k==='f');if(l&&l.g===f.g&&l.s===f.s&&l.p===f.p&&l.l===f.l)return;fxCur.push(f)};
window.__fxBeastLog=(id,again)=>fxRec({k:'blog',id,again});window.swapS=()=>fxRec({k:'swap'});window.clearS=ch=>fxRec({k:'clr',ch});window.showCombo=(ch,mult)=>fxRec({k:'combo',ch,mult});
for(let i=0;i<R*C;i++)bd.children[i].classList={add:c=>{if(c==='pop')fxRec({k:'pop',x:i,t:G[i/C|0][i%C],s:S[i/C|0][i%C]})},remove(){},toggle(){},contains:()=>true};
// Divine Beast summon: the cut-in is replayed by the clients; the 4x4 smash itself arrives as the usual pop events and board frames.
const beastReal=window.beastCut;window.beastCut=async function(bb){fxRec({k:'beast'});return beastReal.apply(this,arguments)};
// Character chat: the server picks speaker and target once (same rules as Sparring) so both players see the same line.
const chatLast=[0,0];
ManaArena.chat=(event,id,partner)=>{const A=ManaArena;if(!fxCur||A.ending)return;const now=Date.now(),side=!id||A.teams[A.turn].includes(id)?A.turn:A.teams.findIndex(t=>t.includes(id));if(side<0||(now-chatLast[side]<(event==='ult'||event==='duo'?3500:6500)&&event!=='start'))return;const living=A.teams[side].filter((x,j)=>A.states[side].hh[j]>0),rivals=A.teams[1-side].filter((x,j)=>A.states[1-side].hh[j]>0);if(!living.length||!rivals.length)return;id=id||living[Math.floor(Math.random()*living.length)];chatLast[side]=now;fxRec({k:'chat',e:event,id,p:partner||null,t:partner||rivals[Math.floor(Math.random()*rivals.length)]})};
function fxMs(ev){let t=0,pop=false;for(const e of ev){if(e.k==='pop'){if(!pop)t+=FX_MS.pop;pop=true;continue}pop=false;t+=FX_MS[e.k==='f'?'frame':e.k]||0}return Math.min(FX_MS.cap,t)}
window.GChat=null;window.relGet=()=>10;
SV.effects=false;SV.lang='th';
const serverLogs=[];window.log=text=>{serverLogs.push(String(text));if(serverLogs.length>60)serverLogs.shift()};
ManaArena.aiTurn=async()=>{busy=false};
ManaArena.finish=winner=>{ManaArena.ending=true;ManaArena.winner=winner;busy=false};
async function serverStart({teams,duos,first,config}){
 const A=ManaArena;A.phase='ready';A.teams=teams;A.duos=duos;A.diceFirst=first;A.mode=(config&&config.mode)||'normal';A.modeConfig=Object.assign({level:10,ultLv:3,startHP:100,dmgMul:1},config||{},{turnTimer:false,firstPick:'dice'});A.lockedHero=(config&&config.lockedHero)||null;
 await arenaStartBattle();busy=false;
}
async function serverAction(a){
 fxCur=[];try{await serverActionInner(a)}finally{const ev=fxCur;fxCur=null;if(ev.length){fxSeq++;fxLog.push({seq:fxSeq,ev,ms:fxMs(ev)});while(fxLog.length>6)fxLog.shift()}}
}
async function serverActionInner(a){
 const A=ManaArena;if(A.ending)throw Error('Match finished');if(busy)throw Error('Busy');
 if(a.type==='forfeit'){A.finish(1-A.turn);return}
 if(a.type==='timeout'){const mv=A.debug.bestMove();if(!mv)throw Error('No legal move');a={type:'move',cells:mv}}
 if(a.target!==undefined){
  const target=Number.isInteger(a.target)&&st.Es[a.target];
  if(!target||target.hp<=0||!targetAllowed42(target))throw Error('Invalid target');
  st.E=target;
 }
 legalTarget42();
 if(a.type==='move'){
 const v=a.cells;if(!Array.isArray(v)||v.length!==4||!v.every(x=>Number.isInteger(x)&&x>=0&&x<8)||Math.abs(v[0]-v[2])+Math.abs(v[1]-v[3])!==1)throw Error('Invalid move');
 if(LK[v[0]][v[1]]||LK[v[2]][v[3]]||G[v[0]][v[1]]<0||G[v[2]][v[3]]<0)throw Error('Blocked cell');
 sw(...v);const valid=matches().cells.size>0;sw(...v);if(!valid)throw Error('No match');A.aiMoving=true;try{await A.move(...v)}finally{A.aiMoving=false}
 }else if(a.type==='ult'){
 if(A.modeConfig.noUlt)throw Error('Ult is disabled');if(!Number.isInteger(a.hero)||a.hero<0||a.hero>3||m185UltEligibility(a.hero))throw Error('Ultimate not ready');A.aiCasting=true;try{A.chat('ult',SV.team[a.hero]);await ult(a.hero);await A.check()}finally{A.aiCasting=false}
 }else if(a.type==='duo'){
 if(A.modeConfig.noDuo)throw Error('Duo is disabled');if(typeof a.key!=='string'||!A.duos[A.turn].includes(a.key))throw Error('Invalid duo');const pair=a.key.split('|');if(!duoUseStatus(...pair).ok)throw Error('Duo not ready');fxRec({k:'duo',a:pair[0],b:pair[1]});A.aiCasting=true;try{await duoFire(...pair)}finally{A.aiCasting=false}
 }else throw Error('Unknown action');busy=false;
}
function serverSnapshot(){
 const A=ManaArena;return {fx:{seq:fxSeq,log:fxLog.map(e=>({seq:e.seq,ev:e.ev,ms:e.ms}))},teams:A.teams,duos:A.duos,turn:A.turn,round:A.round,ending:A.ending,winner:A.winner??null,G,S,P,LK,states:A.states.map(s=>{const o={};for(const k of Object.keys(s)){if(['Es','E'].includes(k))continue;const v=s[k];o[k]=v instanceof Set?{__set:[...v]}:v}return o}),logs:serverLogs.slice(),legalMoves:findMoves().map(([a,b])=>[a/8|0,a%8,b/8|0,b%8])};
}
