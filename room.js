// 방 하나의 규칙. 실제 서버(Cloudflare)와 로컬 시험, 확인용 페이지가 같은 파일을 쓴다.
//
// lobby  열린 시간. 언제 오든 이름을 적고 벽돌을 한 장씩 쌓는다. 벽돌 한 장이 「기쁘다 구주 오셨네」 한 글자다.
//        몇 번이든 할 수 있고 이름마다 가장 높은 기록만 남는다. 본당 화면에는 그 집 지붕 위로 탑이 솟는다.
//        벽돌이 놓이는 즉시 기록이 되므로 본당 화면의 1등은 실시간으로 바뀐다.
//        진행자가 '마지막 1분'을 알리면 60초를 세고 다음으로 넘어간다.
// joy    기쁘다 구주 오셨네. 탑이 빛이 되어 오르고 별이 마을로 내려온다.
// best   가장 높이 쌓은 분.   draw 추첨. 이름마다 받은 세 자리 번호가 한 자리씩 멈추고, 별이 그 집에 머문다.   final 임마누엘.
export const MAXP=420,LAST=60000;
const CAPN=400;      // 한 판에 나올 수 있는 가장 높은 기록(장난 막기)
const PER=330;       // 벽돌 한 장을 쌓는 데 걸리는 가장 짧은 시간(ms)
const IDLE=75000;    // 이만큼 소식이 없는 판은 그때까지 쌓은 것으로 마친다
export const UNDO=600000; // 지운 뒤 이만큼은 되돌릴 수 있다
// 추첨 한 번의 길이와 숫자 세 개가 멈추는 때(ms). 추첨 음악의 박자(m/cues.json)에 맞춘 값이다. 첫 추첨은 길게, 다음부터는 짧게
export const DRAW=[{T:11600,cut:[4207,7207,10068]},{T:7100,cut:[1875,3909,5575]}];
// 본당 화면에 크게 뜨는 이름이라 욕설은 받지 않는다
const BAD=/씨발|시발|씨팔|시팔|ㅅㅂ|ㅆㅂ|병신|ㅂㅅ|지랄|새끼|개새|좆|존나|니애미|느금마|섹스|창녀|사탄|마귀|악마|신천지/,BADE=/\b(shit\w*|ass|dicks?|dickhead\w*|cock|penis|vagina|porn\w*|sex|sexy|slut\w*|whore\w*|fags?|fagg\w*|satan|lucifer|hitler|nazi)\b/i,BADX=/fuck|bitch|nigg|cunt|asshole|pussy/i;
const bad=s=>{const q=String(s).replace(/[\s.\-_*0-9]/g,'');return BADE.test(s)||BADX.test(q)||BAD.test(q)};
const NEXT={lobby:'joy',joy:'best',best:'draw',draw:'final',final:'final'};
const rnd=n=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n};
const tok=()=>{const a=new Uint8Array(12);crypto.getRandomValues(a);return [...a].map(b=>b.toString(16).padStart(2,'0')).join('')};
// 본당 이름표 너비에 맞춘다: 한글은 열네 자, 영문은 스물네 자까지
const fitW=(s,m=28)=>{let w=0,o='';for(const c of s){w+=c>'\u2e7f'?2:1.15;if(w>m)break;o+=c}return o.trim()};
export function cleanName(s){return String(s??'').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202f\u2060-\u206f\ufeff<>{}\[\]\\\/|`~^]/g,'').replace(/\p{Extended_Pictographic}/gu,'').replace(/\s+/g,' ').trim().slice(0,80).split(' ').reduce((a,w)=>{if(a.end)return a;const t=a.s?a.s+' '+w:w;if(fitW(t)===t)a.s=t;else{a.s=a.s||fitW(w);a.end=1}return a},{s:''}).s}
const FAM=['김하준','이서윤','박은찬','최지우','정하은','강예준','조서연','윤시온','장다은','임주원','한예린','오하람','서지안','신유진','권은호','황채원','안준서','송하율','김도윤','이수아','박시우','최예나','정이안','강지호','조은서','윤하린','장민준','임소율','한건우','오지유','서현우','신다인','권라온','황주아','안세아','송예준','김로이','이하늘','박선우','최가은','정우진','강하영','조민재','윤아인','장서준','임나은','한이든','오은채','서도현','신지율','Emma Kim','Noah Lee','Olivia Park','Ethan Choi','Chloe Yoon','Lucas Jung'];
const BOT=['김은혜','이사랑','박소망','최믿음','정기쁨','강평강','조온유','윤인내','장충성','임자비','한마리아','오요한','서요셉','신한나','권다윗','황에스더','안디모데','송드보라','전바울','홍룻','Grace Kim','Daniel Lee','Hannah Park','Joshua Choi','Esther Yoon'];

export class RoomCore{
  constructor(host,opt={}){this.h=host;this.opt=opt;this.reset0()}
  reset0(){this.phase='lobby';this.at=this.h.now();this.closeAt=0;this.players=new Map();this.byTok=new Map();this.nextNo=1;this.winners=[];this.total=0;this.runs=0;
    this.conn=new Map();this.dirty=new Set();this.lastK=0;this.busyUntil=0;this.pending=null;this.bots=0;this.botGoal=0;this.set={sound:1,rank:1,ps:1,draw:1};this.bak=null;this.freshAt=0;if(this.timer)clearInterval(this.timer);this.timer=null;this.gen=tok().slice(0,6)}
  async load(){const m=await this.h.get('meta');const ps=await this.h.list('p:');for(const p of ps){this.players.set(p.no,p);this.byTok.set(p.tk,p.no);this.nextNo=Math.max(this.nextNo,p.no+1)}for(const p of ps)if(!p.nb)this.give(p);
    this.bots=this.botGoal=[...this.players.values()].filter(p=>p.bot).length;this._bt=this.now();
    if(m){this.phase=m.phase in NEXT?m.phase:'lobby';this.at=m.at;this.closeAt=m.closeAt||0;this.winners=m.winners||[];this.total=m.total||0;this.runs=m.runs||0;this.set=Object.assign(this.set,m.set);this.gen=m.gen||this.gen;this.nextNo=Math.max(this.nextNo,m.nextNo||1)}
    this.bak=await this.h.get('bak')||null;
    if(this.closeAt)this.run()}
  save(){return this.h.put('meta',{phase:this.phase,at:this.at,closeAt:this.closeAt,winners:this.winners,total:this.total,runs:this.runs,set:this.set,gen:this.gen,nextNo:this.nextNo})}
  // 연습 인원은 순서가 넘어갈 때만 적어 둔다. 서버가 쉬었다 깨어나도 추첨까지 그대로 이어진다
  keepBots(){for(const p of this.players.values())if(p.bot)this.h.put('p:'+String(p.no).padStart(4,'0'),p)}
  keep(p){if(!p.bot)return this.h.put('p:'+String(p.no).padStart(4,'0'),p)}
  now(){return this.h.now()}
  left(){return this.phase==='lobby'&&this.closeAt?Math.max(0,this.closeAt-this.now()):0}
  counts(){let persons=0,homes=0;for(const p of this.players.values())if(!p.off){homes++;persons+=1+(p.fam?.length||0)}return {homes,persons}}
  online(){let n=0;for(const [,s] of this.conn){for(const w of s)if(!this.h.alive||this.h.alive(w)){n++;break}}return n+[...this.players.values()].filter(p=>p.bot&&!p.off).length}
  playing(){let n=0;for(const p of this.players.values())if(!p.off&&p._run)n++;return n}
  /* ---- 보내기 ---- */
  toStage(o){const s=JSON.stringify(o);for(const w of this.h.sockets('stage'))this.h.send(w,s)}
  toRemote(o){const s=JSON.stringify(o);for(const w of this.h.sockets('remote'))this.h.send(w,s)}
  toPhones(o){const s=JSON.stringify(o);for(const w of this.h.sockets('phone'))this.h.send(w,s)}
  toNo(no,o){const c=this.conn.get(no);if(!c)return 0;const s=JSON.stringify(o);for(const w of c)this.h.send(w,s);return c.size}
  tellAll(){for(const [no] of this.conn)this.toNo(no,this.phoneState(no))}
  phoneState(no){const o={t:'ph',p:this.phase,left:this.left(),...this.counts(),tot:this.total,lead:this.lead(),bd:this.bd(),set:{rank:this.set.rank,ps:this.set.ps,draw:this.set.draw}};if(this.phase==='draw'){const w=!this.pending&&this.shown();if(w)o.w={no:w.no,name:w.name,num:w.num};else if(this.pending)o.dg=this.digits()}
    const mine=no&&this.winners.find(w=>w.no===no&&!w.void&&(!this.pending||w.k!==this.pending.k));if(mine)o.won={name:mine.name,k:mine.k,num:mine.num};
    const p=no&&this.players.get(no);if(p)o.s=this.scores(p);if(this.phase==='best'){const b=this.board(1)[0];if(b)o.top={no:b[0],name:b[1],n:b[2]}}return o}
  shown(){const w=this.winners.filter(w=>!w.void&&(!this.pending||w.k!==this.pending.k));return w[w.length-1]}
  live(){const l=[];for(const p of this.players.values())if(p._run&&!p.off)l.push([p.no,this.who(p),p._run.n]);return l}
  full(){return {t:'full',p:this.phase,left:this.left(),players:[...this.players.values()].filter(p=>!p.off).map(p=>[p.no,p.name,p.fam?.length||0]),live:this.live(),tot:this.total,runs:this.runs,top:this.board(5),winners:this.winners.filter(w=>!w.void&&(!this.pending||w.k!==this.pending.k)).map(w=>({k:w.k,no:w.no,name:w.name,num:w.num})),set:this.set,...this.counts(),room:this.opt.room}}
  remoteState(){return {t:'rs',p:this.phase,left:this.left(),...this.counts(),online:this.online(),playing:this.playing(),tot:this.total,runs:this.runs,top:this.board(10),winners:this.winners.map(w=>({k:w.k,no:w.no,name:w.name,num:w.num,void:!!w.void,wait:!!(this.pending&&this.pending.k===w.k)})),set:this.set,busy:Math.max(0,this.busyUntil-this.now()),room:this.opt.room,bots:this.bots,stages:this.h.sockets('stage').length,pool:this.pool().length,undo:this.undoLeft()?{k:this.bak.kind,left:this.undoLeft(),homes:this.bak.homes}:null,list:[...this.players.values()].slice(-60).reverse().map(p=>[p.no,p.name,p.fam||[],p.off?1:0,this.nums(p)])}}
  pokeRemote(){if(this._pr)return;this._pr=setTimeout(()=>{this._pr=null;this.toRemote(this.remoteState())},180)}
  // 모인 집 수와 지금 1등: 한꺼번에 몰려도 1.2초에 한 번만, 마지막 값은 꼭 보낸다
  pokePhones(){if(this._pn)return;this._pn=setTimeout(()=>{this._pn=null;if(this.phase==='lobby')this.toPhones({t:'n',...this.counts(),tot:this.total,lead:this.lead()})},1200)}
  /* ---- 기록: 휴대폰 한 대에서도 가족마다 자기 이름으로 남는다 ---- */
  names(p){return [p.name,...(p.fam||[])]}
  /* ---- 추첨 번호: 이름마다 세 자리 하나. 이름을 고치거나 가족을 더해도 받은 번호는 그대로다 ---- */
  nums(p){return this.names(p).map(n=>p.nb&&p.nb[n]||0)}
  give(p,was){const nw=this.names(p),o=p.nb||{},k={},u=new Set();nw.forEach((x,i)=>{if(o[x])k[x]=o[x];else if(was&&was[i]&&!nw.includes(was[i])&&o[was[i]])k[x]=o[was[i]]});
    for(const q of this.players.values())if(q!==p)for(const n in q.nb||{})u.add(q.nb[n]);for(const n in k)u.add(k[n]);for(const x of nw)if(!k[x]){k[x]=this.ticket(u);u.add(k[x])}p.nb=k}
  // 둘째 자리까지 멈춰도 두세 분은 남아 있도록, 앞 두 자리를 몇 묶음에 모아서 나눠 준다. 누가 뽑히는지와는 상관이 없다
  ticket(u){for(let t=0;t<60;t++){const a=1+rnd(9),n=a*100+(a*3+rnd(u.size<60?2:3))%10*10+rnd(10);if(!u.has(n)&&n!==444)return n}for(let t=0;t<9000;t++){const n=100+rnd(900);if(!u.has(n)&&n!==666)return n}return 100+rnd(500)}
  // 연습 인원의 가족 이름은 서로 겹치지 않게 고른다
  kin(n){const u=new Set([...this.players.values()].flatMap(p=>this.names(p))),o=[];while(n-->0){const f=FAM.filter(x=>!u.has(x));if(!f.length)break;const a=f[rnd(f.length)];u.add(a);o.push(a)}return o}
  who(p){return this.names(p)[p._run?p._run.i:0]||p.name}
  scores(p){return this.names(p).map(n=>p.s&&p.s[n]?p.s[n][0]:0)}
  board(n){const l=[];for(const p of this.players.values())if(!p.off&&p.s)for(const nm of new Set(this.names(p)))if(p.s[nm])l.push([p.no,nm,p.s[nm][0],p.s[nm][1]]);l.sort((a,b)=>b[2]-a[2]||a[3]-b[3]);return (n?l.slice(0,n):l).map(x=>x.slice(0,3))}
  lead(){const b=this.set.rank&&this.board(1)[0];return b?[b[1],b[2]]:null}
  // 휴대폰에서 쌓을 때 옆으로 지나가는 다른 분들의 높이
  bd(){return this.set.rank?this.board(70).map(x=>[x[1],x[2]]):[]}
  // 벽돌 한 장이 놓일 때마다 바로 기록이 된다. 1등이 바뀌면 앞서 있던 분 휴대폰에도 그 자리에서 알린다
  mark(p,i,n){const nm=this.names(p)[i]||p.name,o=p.s&&p.s[nm]?p.s[nm][0]:0;if(n<=o)return;const was=this.board(1)[0];p.s=p.s||{};p.s[nm]=[n,this.now()];
    if(was&&(n<=was[2]||(was[0]===p.no&&was[1]===nm)))return;
    if(was&&this.set.rank&&was[0]!==p.no){const v=this.players.get(was[0]);if(v&&this.now()-(v._beat||-1e9)>9000){v._beat=this.now();this.toNo(was[0],{t:'beat',name:nm,n})}}this.pokePhones()}
  finish(p,i,n,was){const nm=this.names(p)[i]||p.name,old=was??(p.s&&p.s[nm]?p.s[nm][0]:0),nb=n>old?1:0;this.mark(p,i,n);this.runs++;const all=this.board(),rank=p.s&&p.s[nm]?all.findIndex(x=>x[0]===p.no&&x[1]===nm)+1:0,first=nb&&rank===1?1:0;
    this.toStage({t:'run',no:p.no,name:nm,n,nb,first,top:all.slice(0,5),runs:this.runs,tot:this.total});
    if(first)this.pokePhones();this.pokeRemote();
    const o={n,i,old,best:Math.max(old,n),nb,tot:this.total};if(this.set.rank)Object.assign(o,{rank,lead:this.lead(),bd:this.bd()});return o}
  can(q){return Math.min(CAPN,Math.floor((this.now()-q.at)/PER)+2)}
  grow(p,n,per){const q=p._run;if(!q||n<=q.n)return;this.total+=n-q.n;q.n=n;q.p=per?1:0;q.k=this.now();this.dirty.add(p.no);this.mark(p,q.i,n)}
  begin(p,i,at,n=0){p._run={i,at,n,k:this.now(),old:this.scores(p)[i]||0};this.toStage({t:'s',no:p.no,name:this.who(p),n});this.pokeRemote()}
  /* ---- 접속 ---- */
  open(ws,role,tk){this.h.attach(ws,{role,no:0});if(role==='stage'){if(this.pending)this.pending.late=1;this.h.send(ws,JSON.stringify(this.full()))}else if(role==='remote')this.h.send(ws,JSON.stringify(this.remoteState()));
    else{const no=tk&&this.byTok.get(tk);const p=no&&this.players.get(no);if(p&&!p.off)this.bind(ws,p);else this.h.send(ws,this.hi())}
    if(role!=='phone')this.pokeRemote()}
  hi(){return JSON.stringify({t:'hi',gen:this.gen,p:this.phase,...this.counts(),tot:this.total,dr:this.set.draw})}
  bind(ws,p){this.h.attach(ws,{role:'phone',no:p.no});if(!this.conn.has(p.no))this.conn.set(p.no,new Set());this.conn.get(p.no).add(ws);this.h.send(ws,JSON.stringify({t:'me',no:p.no,tk:p.tk,name:p.name,fam:p.fam,s:this.scores(p),nb:this.nums(p),gen:this.gen}));this.h.send(ws,JSON.stringify(this.phoneState(p.no)))}
  rebind(ws,a){if(a&&a.role==='phone'&&a.no){if(!this.conn.has(a.no))this.conn.set(a.no,new Set());this.conn.get(a.no).add(ws)}}
  close(ws){const a=this.h.att(ws);if(a&&a.no){const c=this.conn.get(a.no);if(c){c.delete(ws);if(!c.size)this.conn.delete(a.no)}}this.pokeRemote()}
  message(ws,raw){if(typeof raw!=='string'||raw.length>900)return;let m;try{m=JSON.parse(raw)}catch(e){return}if(!m||typeof m!=='object')return;const a=this.h.att(ws)||{};if(a.role==='phone')return this.phone(ws,a,m);if(a.role==='remote'||(a.role==='stage'&&(m.c==='next'||m.c==='draw')))return this.remote(ws,m)}
  /* ---- 휴대폰 ---- */
  phone(ws,a,m){const t=m.t,now=this.now(),I=Math.max(0,Math.min(7,m.i|0));
    if(t==='j'){const name=cleanName(m.name);if(!name)return this.h.send(ws,'{"t":"er","c":"name"}');const fam=[...new Set((Array.isArray(m.fam)?m.fam:[]).map(x=>cleanName(x)))].filter(x=>x&&x!==name).slice(0,7);if([name,...fam].some(bad))return this.h.send(ws,'{"t":"er","c":"bad"}');
      let p=a.no&&this.players.get(a.no);const cid=typeof m.c==='string'&&/^[0-9a-f]{12,32}$/.test(m.c)?m.c:'';
      if(!p&&cid)p=[...this.players.values()].find(q=>q.cid===cid); // 답을 못 받고 다시 보낸 같은 휴대폰
      if(p){// 이름을 고쳐도 기록은 따라간다
        if(p.s){const o=this.names(p),nw=[name,...fam],s={};nw.forEach((x,i)=>{if(p.s[x])s[x]=p.s[x];else if(o[i]&&!nw.includes(o[i])&&p.s[o[i]])s[x]=p.s[o[i]]});p.s=s}
        const was=this.names(p);p.name=name;p.fam=fam;this.give(p,was);if(p.off){p.off=0;this.toStage({t:'join',no:p.no,name,fam:fam.length,...this.counts()})}else this.toStage({t:'ren',no:p.no,name,fam:fam.length,top:this.board(5),...this.counts()});this.pokePhones()}
      else{if(this.players.size>=MAXP)return this.h.send(ws,'{"t":"er","c":"full"}');p=this.add(name,fam);p.cid=cid}
      this.keep(p);this.bind(ws,p);this.pokeRemote();this.h.touch();return}
    const p=a.no&&this.players.get(a.no);if(!p||p.off)return;
    if(t==='b'){if(this.phase!=='lobby')return;this.begin(p,I,now);return this.run()}
    if(t==='k'){if(this.phase!=='lobby')return;const n=Math.floor(+m.n||0);if(!(n>0))return;
      // 서버가 잠깐 쉬었다 깨어난 경우: 쌓던 판을 이어 준다
      if(!p._run){if(n>60||now-this.freshAt<15000)return;this.begin(p,I,now-n*700,n-1)}
      this.grow(p,Math.min(n,this.can(p._run)),m.p);return this.run()}
    if(t==='f'){const id=String(m.id||'').slice(0,20);if(id&&p._fid===id)return this.h.send(ws,JSON.stringify(p._fr));const q=p._run;if(!q&&now-this.freshAt<15000){p._fid=id;p._fr={t:'r',id,n:0,i:I,old:0,best:0,nb:0,tot:this.total,late:1};return this.h.send(ws,JSON.stringify(p._fr))}let n=Math.max(0,Math.floor(+m.n||0));n=q?Math.min(n,this.can(q)):Math.min(n,60);if(q&&n>q.n)this.total+=n-q.n;else if(!q)this.total+=n;p._run=null;this.dirty.delete(p.no);
      // 시상이 시작된 뒤에 늦게 도착한 기록은 순위를 바꾸지 않는다
      const o={t:'r',id,...(['best','draw','final'].includes(this.phase)?{n,i:I,old:this.scores(p)[I]||0,best:this.scores(p)[I]||0,nb:0,tot:this.total,late:1}:this.finish(p,I,n,q?q.old:undefined))};p._fid=id;p._fr=o;this.keep(p);this.save();return this.h.send(ws,JSON.stringify(o))}}
  add(name,fam,bot){const no=this.nextNo++;const p={no,name,fam:fam||[],tk:tok()};if(bot)p.bot=1;this.give(p);this.players.set(no,p);this.byTok.set(p.tk,no);this.toStage({t:'join',no,name,fam:p.fam.length,...this.counts()});this.pokePhones();return p}
  /* ---- 진행자 ---- */
  remote(ws,m){const c=m.c;
    if(c==='next'){if(m.from&&m.from!==this.phase)return this.pokeRemote();
      if(this.phase==='lobby'&&!this.closeAt)return this.lastCall();
      if(this.phase==='best'||(this.phase==='joy'&&!(this.set.rank&&this.board(1).length)))return this.set.draw?this.draw():this.go('final');if(this.phase==='draw'&&this.now()<this.busyUntil)return;return this.go(NEXT[this.phase])}
    if(c==='go'&&(m.p in NEXT)){if(m.p==='draw')return this.draw();return this.go(m.p)}
    if(c==='last'&&this.phase==='lobby')return this.lastCall();
    if(c==='draw')return this.draw();
    if(c==='void'){const w=this.winners.find(w=>w.k===m.k);if(w&&!(this.pending&&this.pending.k===w.k)){w.void=1;this.save();this.toStage({t:'void',k:w.k});this.toNo(w.no,this.phoneState(w.no))}return this.pokeRemote()}
    if(c==='add'){const name=cleanName(m.name);if(name){const p=this.add(name,[...new Set((Array.isArray(m.fam)?m.fam:[]).map(x=>cleanName(x)))].filter(x=>x&&x!==name).slice(0,7));this.keep(p);this.h.touch()}return this.pokeRemote()}
    if(c==='off'){const p=this.players.get(m.no);if(p){p.off=m.v?1:0;p._run=null;this.keep(p);if(p.off)this.toNo(p.no,{t:'out'});this.toStage(this.full());this.pokePhones()}return this.pokeRemote()}
    if(c==='zero'){const p=this.players.get(m.no);if(p&&p.s&&p.s[m.name]){delete p.s[m.name];this.keep(p);this.toStage(this.full());this.toNo(p.no,this.phoneState(p.no));this.pokePhones()}return this.pokeRemote()}
    if(c==='set'&&(m.k in this.set)){this.set[m.k]=m.v?1:0;this.save();this.toStage({t:'set',set:this.set,top:this.board(5)});if(m.k!=='sound')this.tellAll();return this.pokeRemote()}
    if(c==='bots'&&this.opt.room!=='live'){this._bt=this.now();this.botGoal=Math.min(140,Math.max(0,m.n|0));this.run();return}
    if(c==='fresh')return this.fresh();
    if(c==='reset'&&m.ok==='초기화')return this.wipe();
    if(c==='undo')return this.undo();
    if(c==='sync')return this.h.send(ws,JSON.stringify(this.remoteState()))}
  /* ---- 새로 시작하기와 되돌리기 ---- */
  undoLeft(){return this.bak?Math.max(0,this.bak.at+UNDO-this.now()):0}
  // 지우기 전에 그대로 떠 둔다
  snap(kind){return JSON.parse(JSON.stringify({kind,at:this.now(),homes:this.counts().homes,phase:this.phase,gen:this.gen,nextNo:this.nextNo,winners:this.winners.filter(w=>!this.pending||w.k!==this.pending.k),total:this.total,runs:this.runs,ps:[...this.players.values()].map(p=>({no:p.no,name:p.name,fam:p.fam,tk:p.tk,cid:p.cid,s:p.s,nb:p.nb,off:p.off,bot:p.bot}))}))}
  // 이름과 집은 그대로 두고 기록만 새로 시작한다(둘째 판을 겨룰 때)
  fresh(){if(this.phase!=='lobby'||this.closeAt)return this.pokeRemote();this.bak=this.snap('rec');this.h.put('bak',this.bak);this.freshAt=this.now();for(const p of this.players.values()){p._run=null;p._w=undefined;if(p.s){p.s={};this.keep(p)}}this.dirty.clear();this.total=0;this.runs=0;this.save();
    this.toPhones({t:'fresh'});this.toStage({...this.full(),fresh:1});this.tellAll();this.toRemote(this.remoteState());this.run()}
  // 모두 지운다. 진행자가 정해 둔 설정은 남긴다. old=1 은 사흘 뒤 저절로 지우는 경우라 되돌릴 것도 남기지 않는다
  async wipe(old){const set=this.set,b=!old&&this.players.size?this.snap('all'):null;this.stop();this.toPhones({t:'reset'});await this.h.clear();this.reset0();this.set=set;this.bak=b;await this.save();if(b){await this.h.put('bak',b);this.h.touch()}this.hello()}
  async undo(){const b=this.bak;if(!this.undoLeft())return this.pokeRemote();
    if(b.kind==='rec'){// 그사이 새로 쌓은 기록과 견주어 높은 쪽을 남긴다
      this.bak=null;this.h.put('bak',null);for(const q of b.ps){const p=this.players.get(q.no);if(!p||!q.s)continue;p.s=p.s||{};for(const k in q.s)if(!p.s[k]||q.s[k][0]>=p.s[k][0])p.s[k]=q.s[k];this.keep(p)}this.total+=b.total;this.runs+=b.runs;this.save();this.toStage(this.full());this.tellAll();return this.toRemote(this.remoteState())}
    // 모두 지운 경우: 지우기 직전으로 돌아간다. 휴대폰은 예전 자리표를 기억하고 있다가 스스로 다시 들어온다
    const set=this.set;this.stop();await this.h.clear();this.reset0();Object.assign(this,{set,phase:b.phase in NEXT?b.phase:'lobby',gen:b.gen,nextNo:b.nextNo,winners:b.winners,total:b.total,runs:b.runs});
    for(const p of b.ps){this.players.set(p.no,p);this.byTok.set(p.tk,p.no);this.h.put('p:'+String(p.no).padStart(4,'0'),p)}this.bots=this.botGoal=b.ps.filter(p=>p.bot).length;this._bt=this.now();await this.save();this.h.touch();this.hello();this.run()}
  hello(){for(const w of this.h.sockets('phone')){this.h.attach(w,{role:'phone',no:0});this.h.send(w,this.hi())}this.toStage(this.full());this.toRemote(this.remoteState())}
  /* ---- 진행 ---- */
  lastCall(){this.closeAt=this.now()+LAST;this.save();this.toStage({t:'close',left:LAST});this.tellAll();this.toRemote(this.remoteState());this.run()}
  go(p){if(!p)return;if(this.bots&&this.phase!=='draw')this.keepBots();if(this.phase==='lobby')for(const q of this.players.values())if(q._run)this.keep(q);this.phase=p;this.at=this.now();this.closeAt=0;this.pending=null;this.busyUntil=0;
    this.save();this.toStage({t:'ph',p,left:this.left(),tot:this.total,...this.counts(),top:this.board(5),runs:this.runs});this.tellAll();this.toRemote(this.remoteState());this.run()}
  run(){if(!this.timer)this.timer=setInterval(()=>{try{this.tick()}catch(e){console.log('tick',e&&e.message)}},200)}
  stop(){if(this.timer){clearInterval(this.timer);this.timer=null}}
  tick(){const now=this.now();let need=false;
    if(this.bots<this.botGoal){need=true;if(now-(this._b||0)>(170+rnd(260))){this._b=now;const i=this.bots++;this.add(BOT[i%BOT.length]+(i>=BOT.length?i:''),this.kin([0,1,1,2,3][rnd(5)]),1);this.pokeRemote()}}
    if(this.dirty.size&&now-this.lastK>180){this.lastK=now;const l=[];for(const no of this.dirty){const p=this.players.get(no);if(p&&p._run)l.push([no,p._run.n,p._run.p||0])}this.dirty.clear();if(l.length)this.toStage({t:'k',l,tot:this.total,...(this.set.rank?{top:this.board(5)}:{})})}
    if(this.phase==='lobby'){if(this.closeAt){need=true;if(now>=this.closeAt)return this.go('joy')}if(this.botRuns(now))need=true}
    for(const p of this.players.values())if(p._run){if(p.bot&&this.phase!=='lobby'){const q=p._run;p._run=null;if(q.n)this.finish(p,q.i,q.n,q.old);continue}
      if(now-p._run.k>IDLE){const q=p._run;p._run=null;if(q.n&&this.phase==='lobby')this.finish(p,q.i,q.n,q.old);else this.toStage({t:'stop',no:p.no});this.keep(p)}else need=true}
    if(this.pending){need=true;const q=this.pending;while(q.ci<3&&now>=q.at+q.cut[q.ci]+250){q.ci++;this.toPhones({t:'dg',d:this.digits()})}if(now>=q.until){const w=this.winners.find(w=>w.k===q.k);this.pending=null;if(w){for(const [no] of this.conn)this.toNo(no,{t:'dw',no:w.no,name:w.name,num:w.num,you:no===w.no?1:0,k:w.k});this.toRemote(this.remoteState());if(q.late)this.toStage(this.full())}}}
    if(!need)this.stop()}
  // 연습용 가짜 손님도 똑같이 쌓는다
  botRuns(now){let any=false;if(this._bt&&now-this._bt>25*6e4)return false; // 연습 방을 켜 둔 채 잊어도 서버가 계속 돌지 않게
    const F=(this.opt.fast||1)>1?1.5:1;for(const p of this.players.values()){if(!p.bot||p.off)continue;any=true;const q=p._run;
      if(q){if(now>=q.nx){const n=q.n+1;if(n>=q.goal&&n>1){this.grow(p,n,0);p._run=null;this.finish(p,q.i,n,q.old);p._w=now+(this.closeAt?1e9:(4000+rnd(15000))/F);continue}this.grow(p,n,Math.random()<.35);q.nx=now+(620+rnd(900))/F}}
      else if(this.closeAt&&p._w-now>20000&&p._w-now<9e8)p._w=now+rnd(8000);
      else if(now>=(p._w??(p._w=now+900+rnd(F>1?9000:20000)))){if(this.closeAt&&this.closeAt-now<9000){p._w=now+2e9;continue}
        const i=rnd(this.names(p).length),sk=p._k??(p._k=.5+Math.random()*.85);this.begin(p,i,now-1e6);p._run.goal=Math.max(4,Math.round((7+Math.pow(Math.random(),1.45)*46)*sk*(this.opt.room==='demo'?.62:1)));p._run.nx=now+900}}return any}
  /* ---- 추첨: 가족 한 사람마다 기회 하나, 이미 뽑힌 집은 빠진다. 기록과는 상관이 없다 ---- */
  pool(){const wonHouse=new Set(this.winners.filter(w=>!w.void).map(w=>w.no)),voided=new Set(this.winners.filter(w=>w.void).map(w=>w.no+'/'+w.i)),own=new Map(),out=[];for(const p of this.players.values())if(!p.off)own.set(p.name,(own.get(p.name)||[]).concat(p));
    for(const p of this.players.values()){if(p.off||wonHouse.has(p.no))continue;this.names(p).forEach((nm,i)=>{if(voided.has(p.no+'/'+i)||this.names(p).indexOf(nm)<i)return;if(i&&(own.get(nm)||[]).some(o=>o.no!==p.no&&(o.fam||[]).includes(p.name)))return;out.push({no:p.no,i,name:nm,home:p.name,num:p.nb&&p.nb[nm]||0})})}return out}
  choose(pool){return pool[rnd(pool.length)]}
  digits(){const q=this.pending;return q?String(q.num).padStart(3,'0').slice(0,q.ci):''}
  draw(){const now=this.now();if(now<this.busyUntil)return;const pool=this.pool();
    if(!pool.length){this.toStage({t:'er',c:'nopool'});return this.toRemote({t:'er',c:'nopool'})}
    const w={...this.choose(pool),k:this.winners.length+1},{T,cut}=DRAW[this.winners.some(x=>!x.void)?1:0];this.winners.push(w);const was=this.phase;if(this.bots&&was!=='draw')this.keepBots();if(was==='lobby')for(const q of this.players.values())if(q._run)this.keep(q);this.phase='draw';this.at=now;this.closeAt=0;this.pending={k:w.k,num:w.num,at:now,cut,ci:0,until:now+T+500};this.busyUntil=now+T+2500;this.save();
    this.toStage({t:'draw',k:w.k,no:w.no,name:w.name,num:w.num,home:w.home,T,cut,n:this.winners.filter(x=>!x.void).length,pool:pool.length,pl:pool.map(x=>[x.no,x.num,x.name])});if(was==='lobby')this.tellAll();this.toPhones({t:'dr',T});this.toRemote(this.remoteState());this.run()}
}
