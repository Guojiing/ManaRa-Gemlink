import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');

test('avatar picker and header agree on names and the equipped party supplies power',()=>{
  const ctx={SV:{lang:'en',team:['ravena',null,'sera'],avatar:'swim:ravena',un:['ravena'],monsterWins:{owl:1},bossWins:{mirror:1},v152Costume:{unlocked:{ravena:{swimwear:1,chibi:1}}}},
    H:{ravena:['เรเวน่า'],sera:['เซร่า']},MONSTER_IM:{owl:'owl.webp'},BOSS_IM:{mirror:'mirror.webp'},IM:{},
    mana187SwimArt:{ravena:{hero:'swim.webp'}},mana154ChibiArt:{ravena:{hero:'chibi.webp'}},profileColor:()=>'#ffffff',
    lv:id=>id==='ravena'?2:1,ultLv:()=>1,heroHP114:()=>100};
  ctx.window=ctx;
  ctx.M=markup=>{ctx.modal=markup};
  vm.createContext(ctx);
  vm.runInContext(html.match(/const ENN=\{[^\n]+\nwindow.heroEnglishNames=ENN;/)[0],ctx);
  vm.runInContext(html.slice(html.indexOf('const BOSS_NAMES1961='),html.indexOf('function m1962TowerUnlock')),ctx);
  vm.runInContext(html.slice(html.indexOf('function profileImage('),html.indexOf('function selectTempAvatar(')),ctx);
  for(const [lang,names] of [['en',['Ravena(Swimwear)','Ravena(Chibi)','Arwin Goldmoon','Velmirra','Mirror Owl']],['th',['เรเวน่า(ชุดว่ายน้ำ)','เรเวน่า(Chibi)','อาร์วิน โกลด์มูน','เวลมิรา','นกฮูกกระจก']]]){
    ctx.SV.lang=lang;
    ctx.openAvatarPicker();
    assert.ok(ctx.modal.includes('</div><div class="m154-picker-actions">'));
    for(const [index,id] of ['swim:ravena','cos:ravena','arwin','boss:mirror','mob:owl'].entries()){
      ctx.SV.avatar=id;
      assert.ok(ctx.modal.includes(names[index]));
      assert.ok(ctx.topbarNew().includes('<b>'+names[index]+'</b>'));
      assert.ok(ctx.topbarNew().includes('3,410'));
    }
  }
  ctx.SV.team=[];
  assert.match(ctx.topbarNew(),/พลังปาร์ตี้ 0/);
});

test('each Swimwear registry entry has a transparent WebP portrait and Ultimate',()=>{
  const registry=vm.runInNewContext(html.match(/const SWIM=Object.fromEntries\([\s\S]*?\]\)\);/)[0]+'SWIM');
  assert.equal(Object.keys(registry).length,10);
  for(const pair of Object.values(registry))for(const path of Object.values(pair)){
    const data=readFileSync(new URL('../public/'+path,import.meta.url));
    assert.equal(data.toString('ascii',8,16),'WEBPVP8X');
    assert.ok(data[20]&16,'alpha: '+path);
  }
});

test('server room validation messages translate fully and accessibility attributes survive language changes',()=>{
  let callback;
  const ctx={SV:{lang:'en'},DI:[],document:{addEventListener(){}},MutationObserver:class{constructor(f){callback=f}}};
  ctx.window=ctx;
  vm.createContext(ctx);
  for(const id of ['lang-data','lang-patch']){
    const body=html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)</script>'))[1];
    vm.runInContext(body,ctx);
  }
  const rooms=readFileSync(new URL('../rooms.mjs',import.meta.url),'utf8');
  for(const [,msg] of rooms.matchAll(/fail\('([^']+)'\)/g))assert.doesNotMatch(ctx.tr(msg),/[ก-๙]/u,msg);
  const original='รหัสห้องไม่ถูกต้อง';
  const attrs=new Map([['alt',original]]);
  const target={getAttribute:a=>attrs.get(a),setAttribute:(a,v)=>attrs.set(a,v)};
  const mutate=()=>callback([{type:'attributes',target,attributeName:'alt'}]);
  mutate();assert.equal(attrs.get('alt'),'Invalid room code');
  ctx.SV.lang='th';mutate();assert.equal(attrs.get('alt'),original);
  ctx.SV.lang='en';attrs.set('alt','เชื่อมต่อไม่สำเร็จ');mutate();assert.equal(attrs.get('alt'),'Connection failed');
});
