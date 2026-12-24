import {Tower,C} from './tower.js?v=d8fc186a';import {Bell} from './bell.js?v=d8fc186a';import {at,ends,notes,HARM,VERSE} from './song.js?v=d8fc186a';import {LANG,short} from './lang.js?v=d8fc186a';
const $=s=>document.querySelector(s),q=new URLSearchParams(location.search),DEMO=!!window.BW_DEMO,ROOM=q.get('r')==='practice'?'practice':'live',KEY='bethany-praise-'+(DEMO?'demo':ROOM);
const LS={get(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}},set(o){try{localStorage.setItem(KEY,JSON.stringify(Object.assign(LS.get(),o)))}catch(e){}},clear(){try{const m=LS.get(),o=m.tk?{tk:m.tk,gen:m.gen}:m.old;localStorage.setItem(KEY,JSON.stringify({...(m.mute?{mute:1}:{}),...(m.lang?{lang:m.lang}:{}),...(o?{old:o}:{})}))}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let view='load',me=null,pick=0,ph={p:'lobby',homes:0,tot:0},endAt=0,run=null,out=null,res=null,want=null,editing=false,T=null,bd=[],drawn=null,bestAt=0,dr=0,dg='',spin=false;
const bell=new Bell(),A=p=>(window.BWA||{})[p.split('?')[0]]||p,who=()=>me?[me.name,...(me.fam||[])]:[],best=i=>me&&me.s&&me.s[i]||0;
const left=()=>endAt?Math.max(0,endAt-Date.now()):0,closing=()=>ph.p==='lobby'&&endAt>0;
if(ROOM==='practice')$('#prac').style.display='block';
/* ---- 언어: 처음에는 휴대폰 언어를 따르고, 화면 위에서 고르면 그대로 기억한다 ---- */
let lang=(l=>LANG[l]?l:DEMO||/^ko/i.test((navigator.languages&&navigator.languages[0])||navigator.language||'ko')?'ko':'en')(LS.get().lang||q.get('lang')),W=LANG[lang];
function words(){document.documentElement.lang=lang;document.body.classList.toggle('en',lang==='en');document.title=W.title;const g=$('#logo');g.src=A(W.logo);g.alt=W.alt;$('#lang').setAttribute('aria-label',W.lang);for(const b of $('#lang').children)b.setAttribute('aria-pressed',b.dataset.l===lang);
  $('#h1').textContent=W.h1;$('#snd').setAttribute('aria-label',W.snd);$('#prac').textContent=W.prac;$('#net').textContent=W.net;$('#who').textContent=W.who;$('#cancel').textContent=W.back;$('#nm').setAttribute('aria-label',W.aria);
  $('#wa').textContent=W.wa;$('#ws').innerHTML=W.ws;$('#fh').textContent=W.fh;$('#fb').innerHTML=W.fb;$('#fc').textContent=W.fc;$('#fd').textContent=W.fd;if(T){T.lang=lang;hudh()}}
$('#lang').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.l===lang)return;lang=b.dataset.l;W=LANG[lang];LS.set({lang});words();if(view==='join')joinText();else if(view==='res')res?resText():ready();else render();lift()};
/* ---- 화면 ---- */
const SH={join:'#join',res:'#res',msg:'#msg'};
function show(v){if(view===v){lift();return}view=v;document.body.dataset.v=v;if(v!=='play'){tip('');$('#cl').classList.remove('on')}lift()}
function lift(){if(!T)return;const e=SH[view]&&$(SH[view]);T.raise(e?Math.max(0,e.offsetHeight-34+kb*.6):0);if(!e)return;const h=innerHeight-e.offsetHeight-kb;$('#lang').classList.toggle('no',h<58);if(view==='join'){const f=h-52,w=Math.min(330,innerWidth*.80,Math.max(118,(f-46)*.86));$('#logo').style.setProperty('--lw',w+'px');$('#logo').style.setProperty('--lt',44+Math.max(0,Math.min(34,(f-w*.6)*.22))+'px')}}
const hudh=()=>{const s=innerHeight<=640;T.hudH=(s?104:138)+(lang==='en'?s?12:16:0);T.star=s?58:82};
function size(){if(!T)return;const w=innerWidth,h=innerHeight;if(w===T.W&&h===T.H)return;const od=T.W?T.d:0;T.lift=T.lift||0;T.size(w,h,od||Math.min(2.5,devicePixelRatio||1));hudh();lift()}
addEventListener('resize',size);
// 자판이 올라오면 종이도 그 위로 올린다
let kb=0;const vv=window.visualViewport;const kbd=()=>{if(!vv)return;const f=document.activeElement===$('#nm'),k=f?Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop)):0;if(k===kb)return;kb=k<60?0:k;document.body.style.setProperty('--kb',kb+'px');lift()};if(vv){vv.addEventListener('resize',kbd);vv.addEventListener('scroll',kbd)}$('#nm').addEventListener('blur',()=>setTimeout(kbd,60));
let tt=0;function toast(s,ms=1500){const e=$('#toast');e.innerHTML=s;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),ms)}
const tip=s=>{const e=$('#tip');if(s)e.textContent=s;e.classList.toggle('on',!!s)};
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
/* ---- 이름 적기 ---- */
const cid=()=>{let c=LS.get().cid;if(!c){c=Array.from(crypto.getRandomValues(new Uint8Array(9)),b=>b.toString(16).padStart(2,'0')).join('');LS.set({cid:c})}return c};
function joinText(){const o=editing;$('#jh').textContent=o?W.jh2:W.jh;$('#jl').innerHTML=o?W.jl2:W.jl;$('#nm').placeholder=o?W.ph2:W.ph;$('#ok').textContent=want?W.wait:W.go;$('#fine').textContent=W.fine(dr);$('#chips').innerHTML=o?who().map((n,i)=>`<button type="button" data-i="${i}">${esc(n)}${best(i)?`<b>${W.cnt(best(i))}</b>`:''}</button>`).join(''):''}
function join(other){editing=!!other;if(T){T.stop();T.clear()}$('#nm').value='';$('#cancel').hidden=!other;$('#fine').hidden=!!other;joinText();show('join')}
const ask=()=>{const e=$('#nm');e.focus();e.classList.remove('ask');void e.offsetWidth;e.classList.add('ask')};
$('#join').onsubmit=e=>{e.preventDefault();const name=$('#nm').value.trim();if(!name)return ask();bell.unlock();if(document.activeElement)document.activeElement.blur();awake();
  if(editing){const w=who(),i=w.indexOf(name);if(i>=0)return go(i);if(w.length>=8)return toast(W.eight,2600);want={t:'j',name:me.name,fam:[...(me.fam||[]),name],c:cid(),at:Date.now(),go:w.length}}else want={t:'j',name,fam:[],c:cid(),at:Date.now(),go:0};
  $('#ok').textContent=W.wait;if(!send(want)){tries=0;connect()}};
$('#ok').onclick=()=>bell.unlock();$('#chips').onclick=e=>{const b=e.target.closest('button');if(b){bell.unlock();go(+b.dataset.i)}};$('#cancel').onclick=()=>{editing=false;want=null;ready()};
setInterval(()=>{if(want&&Date.now()-want.at>3500){want.at=Date.now();if(!send(want))connect()}},500);
const go=i=>{editing=false;pick=i;start()};
/* ---- 쌓기 ---- */
function start(){if(!me||!T||ph.p!=='lobby')return render();if(closing()&&left()<4000)return ready();awake();bell.wake();res=null;const nm=who()[pick];run={i:pick,name:nm,best:best(pick),n:0,id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),taps:0};hud();show('play');const L=ph.lead;let B=bd.filter(b=>b[0]!==nm);if(L&&L[0]!==nm&&!(B[0]&&B[0][1]>=L[1]))B=[L,...B.filter(b=>b[0]!==L[0])];T.start(B,run.best,!!B[0]&&(L||bd[0])[0]!==nm);send({t:'b',i:pick});tip(W.tip)}
// 본당 화면에 내 이름이 1등으로 떠 있는 동안은 내 휴대폰에도 알려 준다
const top1=()=>{const L=ph.lead;return !!(run&&run.n&&L&&(run.n>L[1]||(L[0]===run.name&&run.n>=L[1])))};
function hud(){if(!run)return;$('#h1').classList.toggle('on',top1());const n=run.n,e=$('#hn');if(e.textContent!==String(n)){e.textContent=n;e.classList.toggle('g',run.best>0&&n>run.best);if(n&&e.animate)e.animate([{transform:'scale(1.22)'},{transform:'none'}],{duration:170,easing:'ease-out'})}$('#hu').textContent=W.unit(n);
  const a=at(n+1,lang);let h='',o=0;a.P.forEach((p,i)=>{if(!p.g){h+=(o?'</i> ':'')+'<i>';o=1}h+=`<span${i<a.i?' class="d"':i===a.i?' class="n"':''}>${p.t}</span>`});$('#ly').innerHTML=h+'</i>'}
const CB={brick(n,per,st,e){if(!run)return;run.n=n;run.taps++;bell.thud(per?.42:.5);bell.note(notes(n),per,HARM);buzz(per?14:8);send({t:'k',i:run.i,n,p:per?1:0});if(n>=2)tip('');
    const lh=Math.max(T.H*.335,T.hudH+46);if(per&&!(e&&Math.abs(T.yOf(n)+T.camGoal()-T.cam-T.S*2.1-lh)<56)){const p=T.top();T.pop(W.per(st),{z:(lang==='en'?20:22)+Math.min(st,6)*2.4,x:T.ox+(p.x+p.w)*T.k+26})}
    if(e){const a=at(n,lang),v=n%VERSE===0;T.pop(v?W.verse(a.v+1):a.s,{z:Math.min(36,T.gw*.088),x:T.W/2,h:lh,l:v?2.1:1.35});v?bell.verse():bell.line();buzz([12,40,18])}
    if(run.best>0&&n===run.best+1){setTimeout(()=>{if(run&&run.n>=n)toast(W.pb,1200)},e?700:80)}hud()},
  miss(){bell.miss();buzz(30);toast(W.miss,1000)},
  pass(l,n){if(!run||run.n<2)return;const t=l.find(x=>x[1]===0);if(t&&ph.p==='lobby')setTimeout(()=>{const L=ph.lead;if(run&&(!L||L[0]===run.name||run.n>L[1]))toast(W.top,1700)},260)},
  end(n){if(!run)return;const r=run;bell.end();buzz([40,40,70]);tip('');out={t:'f',id:r.id,i:r.i,n};send(out);out.at=Date.now();res={id:r.id,i:r.i,n,best:r.best,name:r.name};run=null},
  over(){if(res&&ph.p==='lobby')setTimeout(()=>{if(res&&view==='play')result()},260)}};
const hit=e=>{if(view!=='play')return;if(e.cancelable)e.preventDefault();bell.wake();const n=performance.now(),s=e.timeStamp;T.tap(s>0&&n-s>=0&&n-s<250?s:n)};
$('#cv').addEventListener('pointerdown',hit,{passive:false});document.addEventListener('touchmove',e=>{if(e.cancelable&&e.target.tagName!=='INPUT')e.preventDefault()},{passive:false});document.addEventListener('contextmenu',e=>{if(e.target.tagName!=='INPUT')e.preventDefault()});
addEventListener('keydown',e=>{if(view==='play'&&(e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();bell.wake();T.tap(performance.now())}});
/* ---- 결과 ---- */
// 추첨 번호는 이름마다 하나다. 추첨을 하지 않기로 했으면 보이지 않는다
function tag(i){const n=me&&me.nb&&me.nb[i],e=$('#no');e.hidden=!(dr&&n);if(dr&&n)e.innerHTML=`${W.no}<b>${n}</b>`}
const cntH=n=>`${n}<small>${W.unit(n)}</small>`;
function resText(){const r=res,nb=r.n>r.best;$('#rw').textContent=who().length>1?W.mr(r.name):W.now;$('#rn').innerHTML=cntH(r.n);$('#rm').textContent=!r.n?W.retry:nb?(r.best?W.newb:W.first):W.best(r.best);$('#rm').classList.toggle('hot',nb&&r.n>0);tag(r.i);rank();again()}
function result(){const r=res;if(!r)return ready();$('#res').classList.remove('rd');resText();show('res');if(r.n>r.best&&r.best)bell.best();
  const e=$('#rn'),t0=performance.now(),D=Math.min(800,220+r.n*9);const f=()=>{if(res!==r)return;const u=Math.min(1,(performance.now()-t0)/D);e.innerHTML=cntH(Math.round(r.n*(1-Math.pow(1-u,3))));if(u<1)requestAnimationFrame(f)};f()}
const L2=l=>l&&[esc(l[0]),l[1]];
function rank(){const r=res&&res.r,e=$('#rk');if(!res)return;if(!r){e.textContent=W.up;return}const up=res.n>res.best&&res.best;e.innerHTML=r.rank===1?(res.n>=r.best?W.r1:W.r1b):r.rank&&r.rank<=10?W.rk(r.rank,L2(r.lead)):up?W.rise(res.best,res.n):W.sum(r.tot)}
function ready(){res=null;$('#res').classList.add('rd');const w=who(),b=best(pick);$('#rw').textContent=W.mr(w[pick]||me.name);$('#rk').innerHTML=b?W.mine(b,ph.lead&&ph.lead[1]>b?L2(ph.lead):null):W.house;tag(pick);again();show('res')}
function again(){const l=left(),late=closing()&&l<4000,e=$('#again');e.disabled=late;e.textContent=late?W.soon:closing()?W.last(Math.ceil(l/1000)):res?W.again:W.play}
$('#again').onclick=()=>{bell.unlock();if(res)pick=res.i;start()};$('#who').onclick=()=>{bell.unlock();join(true)};
$('#snd').onclick=()=>{bell.unlock();bell.mute(!bell.off);LS.set({mute:bell.off?1:0});$('#snd').classList.toggle('off',bell.off)};
setInterval(()=>{if(closing()){const s=Math.ceil(left()/1000);if(view==='play'){$('#cl').textContent=W.left(s);$('#cl').classList.add('on')}if(view==='res')again()}else $('#cl').classList.remove('on');if(out&&Date.now()-out.at>2500&&send(out))out.at=Date.now()},200);
/* ---- 다른 순서 ---- */
function msg(h,b){show('msg');$('#mt').innerHTML=h;$('#mb').innerHTML=b||'';lift()}
const lead=s=>`<p class="lead">${s}</p>`;
// 추첨: 우리 집 번호를 크게 띄우고, 본당 화면의 숫자가 하나 멈출 때마다 맞는 번호만 밝게 남긴다
const mine=()=>{const nb=(me&&me.nb)||[];return who().map((n,i)=>[n,String(nb[i]||'')]).filter(x=>x[1])};
const tiles=l=>`<div class="nb${l.length>1?' m':''}">${l.map(([n,k])=>`<p${k.startsWith(dg)?'':' class="x"'}><b>${[...k].map((c,i)=>`<i${i<dg.length&&k.startsWith(dg.slice(0,i+1))?' class="on"':''}>${c}</i>`).join('')}</b>${l.length>1?`<span>${esc(short(n))}</span>`:''}</p>`).join('')}</div>`;
function nums(){const l=mine(),live=l.filter(x=>x[1].startsWith(dg));msg(!dg?W.dh:!live.length?W.dout:dg.length>2?W.dhit:W.din,tiles(l)+lead(live.length&&dg.length<3?W.dl:W.look));return live.length}
function render(){if(!T)return;if(!me)return view==='join'?0:join(false);if(editing&&ph.p==='lobby')return;const p=ph.p;
  if(p!=='lobby'){editing=false;if(run){const r=run;out={t:'f',id:r.id,i:r.i,n:r.n};send(out);out.at=Date.now();run=null}res=null;T.stop()}
  if(p==='lobby'){if(run||res||view==='play')return;return ready()}
  if(p==='joy')return msg(W.joy,lead(W.look));
  if(p==='best')return msg(W.top0,(Date.now()>=bestAt&&ph.top?lead(`<b>${W.topn(esc(ph.top.name),ph.top.n)}</b>`)+(dr&&mine().length?lead(W.dsoon)+tiles(mine()):lead(W.look)):lead(W.look)));
  if(p==='draw'){if(ph.won)return win(ph.won);if(spin)return void nums();if(drawn)return msg(W.dw(esc(drawn.name)),lead(W.look));return msg(W.dn,lead(W.look))}
  if(p==='final'){show('fin');$('#fwon').textContent=ph.won?W.fw(ph.won.name):''}}
function win(w){show('win');$('#wn').innerHTML=esc(w.name)+W.san;$('#wk').textContent=w.num||'';$('#wk').hidden=!w.num}
let wk=null;async function awake(){try{if('wakeLock'in navigator&&!wk){wk=await navigator.wakeLock.request('screen');wk.addEventListener('release',()=>{wk=null})}}catch(e){}}
/* ---- 서버 ---- */
let ws=null,tries=0,last=0,rt=0;function send(o){if(ws&&ws.readyState===1){ws.send(JSON.stringify(o));return true}return false}
function connect(){clearTimeout(rt);if(ws&&ws.readyState<2)return;const s=LS.get();let w;try{w=new WebSocket(`${location.protocol==='https:'?'wss':'ws'}://${location.host}/ws?r=${ROOM}&role=phone&t=${encodeURIComponent(s.tk||'')}`)}catch(e){return retry()}ws=w;const to=setTimeout(()=>{if(w.readyState===0)w.close()},7000);
  w.onopen=()=>{clearTimeout(to);tries=0;last=Date.now();$('#net').style.display='none'};w.onmessage=e=>{last=Date.now();if(e.data==='pong')return;let m;try{m=JSON.parse(e.data)}catch(x){return}on(m)};w.onclose=()=>{clearTimeout(to);if(ws===w){ws=null;retry()}}}
function retry(){clearTimeout(rt);if(tries>1&&view!=='play')$('#net').style.display='block';rt=setTimeout(connect,Math.min(5000,300*1.7**tries++)+Math.random()*500)}
setInterval(()=>{if(ws&&ws.readyState===1){if(Date.now()-last>32000)return ws.close();ws.send('ping')}},12000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){if(me)awake();bell.wake();if(!ws||ws.readyState>1){tries=0;connect()}else{ws.send('ping');const l=last;setTimeout(()=>{if(last===l&&ws)ws.close()},2500)}}else if(run&&T.cur){T.held=performance.now()}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&T&&T.held){const d=performance.now()-T.held;T.held=0;if(T.cur)T.cur.t0+=d}});addEventListener('online',()=>{tries=0;connect()});addEventListener('pageshow',e=>{if(e.persisted)connect()});
function on(m){const k=m.t;if(m.homes!=null)ph.homes=m.homes;if(m.tot!=null)ph.tot=m.tot;if(m.bd)bd=m.bd;
  if(k==='hi'){const o=LS.get();if(m.dr!=null)dr=m.dr;if(o.old&&o.old.tk&&o.old.gen===m.gen&&o.old.tk!==o.tk){LS.set({tk:o.old.tk,gen:m.gen,old:null});me=null;run=res=out=want=null;editing=false;T&&T.stop();tries=0;ws.close();return}if(o.tk)LS.clear();me=null;run=res=out=null;T&&T.stop();ph.p=m.p;join(false);if(want)send(want);return}
  if(k==='me'){const g=want?want.go:-1,had=!!me;me={no:m.no,name:m.name,fam:m.fam||[],s:m.s||[],nb:m.nb||[]};LS.set({tk:m.tk,gen:m.gen});want=null;if(!had)pick=0;if(g>=0){editing=false;pick=g;wantGo=1}return}
  if(k==='ph'){const old=ph.p;ph=Object.assign({homes:ph.homes},m);if(m.s&&me)me.s=m.s;if(m.set&&m.set.draw!=null)dr=m.set.draw;endAt=m.left?Date.now()+m.left:0;drawn=m.p==='draw'&&m.w?m.w:null;spin=m.p==='draw'&&m.dg!=null;dg=m.dg||'';if(m.set&&m.set.ps===0&&!bell.off){bell.mute(true);$('#snd').classList.add('off')}else if(m.set&&m.set.ps&&bell.off&&!LS.get().mute){bell.mute(false);$('#snd').classList.remove('off')}
    if(old!==m.p&&m.p==='lobby'){run=res=null;if(view!=='load')view='x'}if(old!==m.p&&m.p==='best'){dg='';bestAt=Date.now()+4200;setTimeout(()=>{if(ph.p==='best')render()},4300)}
    if(wantGo){wantGo=0;if(ph.p==='lobby'&&!run)return start()}return render()}
  if(k==='n'){ph.lead=m.lead;if(run)$('#h1').classList.toggle('on',top1());if(view==='res'&&me){if(!res)ready();else if(res.r&&m.lead&&res.r.rank>1){res.r.lead=m.lead;rank()}}return}
  if(k==='fresh'){if(!me)return;me.s=[];bd=[];ph.lead=null;run=res=out=null;if(ph.p!=='lobby')return;T.stop();T.clear();if(!editing){view='x';ready()}toast(W.fresh,2600);return}
  if(k==='r'){if(out&&out.id===m.id)out=null;if(me&&me.s)me.s[m.i]=Math.max(me.s[m.i]||0,m.best);if(m.lead)ph.lead=m.lead;if(res&&res.id===m.id){res.r=m;rank()}return}
  if(k==='beat'){ph.lead=[m.name,m.n];if(res&&res.r&&res.r.rank===1&&res.r.best<m.n){res.r.rank=2;res.r.lead=ph.lead;rank()}if(ph.p!=='lobby'||view==='play'||view==='join')return;buzz([40,60,40]);return toast(W.beat(esc(m.name),m.n),3600)}
  if(k==='dr'){ph.p='draw';endAt=0;drawn=null;spin=true;dg='';delete ph.w;if(!me||ph.won)return;return render()}
  if(k==='dg'){dg=m.d;spin=true;if(!me||ph.won||ph.p!=='draw')return;if(nums()){buzz(dg.length>2?[60,50,60,50,160]:40);bell.wake();bell.note([[74],[78],[81,86]][dg.length-1]||[74],true,HARM)}return}
  if(k==='dw'){ph.p='draw';spin=false;drawn={no:m.no,name:m.name,num:m.num};if(m.you){ph.won={name:m.name,k:m.k,num:m.num};buzz([80,60,80,60,240]);bell.best()}return render()}
  if(k==='reset'||k==='out'){LS.clear();me=null;run=res=out=null;T&&T.stop();drawn=null;if(k==='out'){LS.set({old:null});join(false);toast(W.out,2600)}return}
  if(k==='er'){want=null;$('#ok').textContent=W.go;if(m.c==='full')toast(W.full,4000);else{if(m.c==='bad')toast(W.bad,2600);ask()}return}}
let wantGo=0;
/* ---- 시작 ---- */
const pic=s=>new Promise((r,j)=>{const i=new Image();i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>r(i));i.onerror=()=>j(new Error(s));i.src=A(s)});
if(LS.get().mute){bell.off=true;$('#snd').classList.add('off')}words();
(async()=>{const [vil,lb,cl]=await Promise.all(['a/vil.webp?v=d8fc186a','a/lb.webp?v=d8fc186a','a/cl.webp?v=d8fc186a'].map(pic));T=new Tower($('#cv'),{vil,lb,cl},CB);T.W=0;T.lang=lang;size();try{await Promise.race([Promise.all([document.fonts.load('800 30px SE','기쁘다 Joy'),document.fonts.load('700 20px SU','가나다 abc')]),new Promise(r=>setTimeout(r,1500))])}catch(e){}T.gl.clear();
  // 느린 휴대폰은 화면을 조금 거칠게 그려 움직임을 지킨다
  let lt=0,av=16,nf=0,q0=0,a0=0;const loop=()=>{const n=performance.now(),d=n-lt;lt=n;if(d<120&&q0>=0){av+=(d-av)*.05;if(++nf>80){if(!q0&&av>23&&T.d>1.15){q0=T.d;a0=av;T.size(T.W,T.H,Math.max(1.1,T.d*.68));lift();nf=0}else if(q0){if(av>a0*.86){T.size(T.W,T.H,q0);lift()}q0=-1}}}T.frame();(window.BW_TICK||requestAnimationFrame)(loop)};loop();window.__T=T;window.__p={start,bell,get ph(){return ph},get me(){return me},get view(){return view},get lang(){return lang}};connect()})();
