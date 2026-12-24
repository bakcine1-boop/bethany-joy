// 확인용: 행사 날 서버가 하는 일을 이 브라우저 안에서 대신한다. 규칙은 room.js 그대로 쓴다.
import {RoomCore} from './room.js?v=d8fc186a';
export function engine(){
  const S=new Set(),mem=new Map();
  const host={now:()=>Date.now(),send:(w,s)=>{w.rx&&setTimeout(()=>w.rx(s),0)},sockets:t=>[...S].filter(w=>w.a&&w.a.role===t),attach:(w,a)=>{w.a=a},att:w=>w.a,get:async k=>mem.get(k),put:async(k,v)=>{mem.set(k,v)},list:async p=>[...mem].filter(([k])=>k.startsWith(p)).map(x=>x[1]),clear:async()=>mem.clear(),touch(){}};
  const core=new RoomCore(host,{room:'demo',fast:2});let ct=0;
  const E={core,open(w){S.add(w);core.open(w,w.role,w.tk||'')},close(w){S.delete(w);core.close(w)},msg(w,s){core.message(w,s)},say(o){core.message({a:{role:'remote'}},JSON.stringify(o))},
    // 가상의 성도: 처음 열댓 명은 금방, 그 뒤는 띄엄띄엄
    crowd(){clearInterval(ct);core.botGoal=16;core.run();ct=setInterval(()=>{if(core.phase==='lobby'&&core.bots>=core.botGoal&&core.botGoal<34){core.botGoal++;core.run()}},2600)},
    fill(n){for(let i=0;i<60&&core.bots<n;i++){core.botGoal=Math.max(core.botGoal,n);core._b=0;const p=core.phase;core.tick();if(core.phase!==p)break}},
    async again(){clearInterval(ct);await core.wipe();E.crowd()},
    mine(){return [...core.players.values()].find(p=>!p.bot&&!p.off&&!core.winners.some(w=>w.no===p.no&&!w.void))||null},
    // 두 번째 추첨은 당첨된 휴대폰이 어떻게 보이는지 알 수 있게 적은 이름을 뽑는다. 행사 서버에는 없는 기능이다.
    draw(){const p=core.winners.length?E.mine():null;if(!p){E.say({c:'draw'});return false}if(core.now()<core.busyUntil)return false;core.choose=l=>l.find(x=>x.no===p.no)||l[0];try{core.draw()}finally{delete core.choose}return true}};
  return E}
