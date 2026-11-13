import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {Rooms} from './rooms.mjs';
const rooms=new Rooms({max:Number(process.env.MAX_ROOMS)||8});
const limits=new Map();
function limit(ip){const now=Date.now(),v=limits.get(ip)||{t:now,n:0};if(now-v.t>60000){v.t=now;v.n=0}v.n++;limits.set(ip,v);return v.n<=180;}
const files={'/':'public/index.html','/online.js':'public/online.js','/online.css':'public/online.css'};
const server=http.createServer(async(req,res)=>{
 const reply=(n,obj)=>{res.writeHead(n,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(obj))};
 try{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname==='/health'){return reply(200,{ok:true})}
 if(!url.pathname.startsWith('/api/')){const f=files[url.pathname];if(!f||req.method!=='GET')return reply(404,{error:'Not found'});const bytes=await readFile(new URL(f,import.meta.url));res.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.css')?'text/css':'text/javascript','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'});res.end(bytes);return}
 if(!limit(req.socket.remoteAddress))return reply(429,{error:'ส่งคำสั่งถี่เกินไป กรุณารอสักครู่'});
 if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json'))return reply(405,{error:'JSON POST required'});
 if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return reply(403,{error:'Origin rejected'});
 let raw='';for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>4096)return reply(413,{error:'Request too large'})}const b=JSON.parse(raw||'{}');
 let result;if(url.pathname==='/api/create')result=rooms.create(b.name,b.config);else if(url.pathname==='/api/join')result=rooms.join(b.code,b.name);else if(url.pathname==='/api/state')result=await rooms.poll(b.code,b.token);else if(url.pathname==='/api/action')result=await rooms.action(b.code,b.token,b);else return reply(404,{error:'Not found'});reply(200,result);
 }catch(e){reply(e.status||400,{error:e.status||e.name==='SyntaxError'?e.message:'ทำรายการไม่สำเร็จ กรุณาลองใหม่'});if(!e.status&&e.name!=='SyntaxError')console.error(e.stack)}
});
setInterval(()=>{rooms.sweep();for(const r of rooms.rooms.values())rooms.tick(r).catch(e=>console.error('Room tick failed',e));for(const [k,v] of limits)if(Date.now()-v.t>60000)limits.delete(k)},1000).unref();
const portArg=process.argv.indexOf('--port');const port=Number(process.env.PORT)||Number(portArg>=0?process.argv[portArg+1]:0)||3000;server.listen(port,'0.0.0.0',()=>console.log(`ManaRa Online listening on port ${port}`));
