import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {Rooms} from './rooms.mjs';
const rooms=new Rooms({max:Number(process.env.MAX_ROOMS)||8});
const limits=new Map();
// Live room updates (server-sent events over a POST stream): the room view is pushed the moment its revision or presence changes, so clients do not have to poll.
const subs=new Map();
function pushRoom(code,force){const set=subs.get(code);if(!set)return;const r=rooms.rooms.get(code);for(const sub of [...set]){if(!r||r.players[sub.side]?.token!==sub.token){sub.res.end();set.delete(sub);continue}rooms.touch(r,sub.side);const v=rooms.view(r,sub.side),key=v.revision+':'+v.players.map(p=>p&&p.connected?1:0).join('');if(force||key!==sub.key){sub.key=key;sub.res.write('data: '+JSON.stringify(v)+'\n\n')}}if(!set.size)subs.delete(code)}
function limit(ip){const now=Date.now(),v=limits.get(ip)||{t:now,n:0};if(now-v.t>60000){v.t=now;v.n=0}v.n++;limits.set(ip,v);return v.n<=180;}
const files={'/music/tavern.ogg':'public/music/tavern.ogg','/music/battle.mp3':'public/music/battle.mp3','/music/boss0.mp3':'public/music/boss0.mp3','/music/boss1.mp3':'public/music/boss1.mp3','/music/boss2.mp3':'public/music/boss2.mp3','/music/towerN.ogg':'public/music/towerN.ogg','/music/towerB.mp3':'public/music/towerB.mp3','/':'public/index.html','/online.js':'public/online.js','/online.css':'public/online.css'};
const mime={ogg:'audio/ogg',mp3:'audio/mpeg',html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',jpg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml'};
function assetFile(path){
 // Only serve the shipped media types from the two public asset trees.
 if(!/^\/Assets\/(?:Images\/(?:[\w-]+\/)*[\w-]+\.(?:webp|jpg|svg)|Audio\/(?:[\w-]+\/)*[\w-]+\.(?:mp3|ogg))$/.test(path))return null;
 return 'public'+path;
}
const server=http.createServer(async(req,res)=>{
 const reply=(n,obj)=>{res.writeHead(n,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(obj))};
 try{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname==='/health'||(req.method==='GET'&&url.pathname==='/api/status')){return reply(200,{ok:true})}
 if(!url.pathname.startsWith('/api/')){
  if(req.method!=='GET')return reply(404,{error:'Not found'});
  const f=Object.hasOwn(files,url.pathname)?files[url.pathname]:assetFile(url.pathname);
  if(!f)return reply(404,{error:'Not found'});
  let bytes;
  try{bytes=await readFile(new URL(f,import.meta.url))}
  catch(error){if(error.code==='ENOENT'||error.code==='ENOTDIR')return reply(404,{error:'Not found'});throw error}
  res.writeHead(200,{'Content-Type':mime[f.split('.').at(-1)],'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'});
  res.end(bytes);return
 }
 if(!limit(req.socket.remoteAddress))return reply(429,{error:'ส่งคำสั่งถี่เกินไป กรุณารอสักครู่'});
 if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json'))return reply(405,{error:'JSON POST required'});
 if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return reply(403,{error:'Origin rejected'});
 let raw='';for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>4096)return reply(413,{error:'Request too large'})}const b=JSON.parse(raw||'{}');
 if(url.pathname==='/api/rooms')return reply(200,{rooms:rooms.publicRooms()});
 if(url.pathname==='/api/stream'){await rooms.poll(b.code,b.token);const r=rooms.get(b.code),sub={res,side:rooms.auth(r,b.token),token:b.token,key:''};res.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-store','X-Accel-Buffering':'no','X-Content-Type-Options':'nosniff'});res.write(': ok\n\n');if(!subs.has(b.code))subs.set(b.code,new Set());subs.get(b.code).add(sub);req.on('close',()=>{const set=subs.get(b.code);if(set){set.delete(sub);if(!set.size)subs.delete(b.code)}});pushRoom(b.code,true);return}
 let result;if(url.pathname==='/api/create')result=rooms.create(b.name,b.config,b.visibility);else if(url.pathname==='/api/join')result=rooms.join(b.code,b.name,b.fromList===true);else if(url.pathname==='/api/state')result=await rooms.poll(b.code,b.token);else if(url.pathname==='/api/action')result=await rooms.action(b.code,b.token,b);else return reply(404,{error:'Not found'});reply(200,result);pushRoom((result.room&&result.room.code)||b.code);
 }catch(e){reply(e.status||400,{error:e.status||e.name==='SyntaxError'?e.message:'ทำรายการไม่สำเร็จ กรุณาลองใหม่'});if(!e.status&&e.name!=='SyntaxError')console.error(e.stack)}
});
let ticks=0;
setInterval(()=>{rooms.sweep();let beat=false;if(++ticks%15===0)beat=true;for(const r of rooms.rooms.values())rooms.tick(r).then(()=>pushRoom(r.code)).catch(e=>console.error('Room tick failed',e));if(beat)for(const set of subs.values())for(const sub of set)sub.res.write(': ping\n\n');for(const [k,v] of limits)if(Date.now()-v.t>60000)limits.delete(k)},1000).unref();
const portArg=process.argv.indexOf('--port');const port=Number(process.env.PORT)||Number(portArg>=0?process.argv[portArg+1]:0)||3000;server.listen(port,'0.0.0.0',()=>console.log(`ManaRa Online listening on port ${port}`));
