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

