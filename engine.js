// 확인용: 행사 날 서버가 하는 일을 이 브라우저 안에서 대신한다. 규칙은 room.js 그대로 쓴다.
import {RoomCore} from './room.js?v=b69abe99';
// 가상 손님은 이 수를 넘지 않는다. 가족을 붙이지 않아 화면에도 10명, 10집으로 나온다
export const GUEST=10;
export function engine(){
  const S=new Set(),mem=new Map();
  const host={now:()=>Date.now(),send:(w,s)=>{w.rx&&setTimeout(()=>w.rx(s),0)},sockets:t=>[...S].filter(w=>w.a&&w.a.role===t),attach:(w,a)=>{w.a=a},att:w=>w.a,get:async k=>mem.get(k),put:async(k,v)=>{mem.set(k,v)},list:async p=>[...mem].filter(([k])=>k.startsWith(p)).map(x=>x[1]),clear:async()=>mem.clear(),touch(){}};
  const core=new RoomCore(host,{room:'demo',fast:2});core.kin=()=>[];
  const E={core,open(w){S.add(w);core.open(w,w.role,w.tk||'')},close(w){S.delete(w);core.close(w)},msg(w,s){core.message(w,s)},say(o){core.message({a:{role:'remote'}},JSON.stringify(o))},
    on:0,crowd(){E.on=1;core.botGoal=GUEST;core.run()},
    // 가상 손님이 다 들어오기 전에 추첨을 누르면 남은 자리를 마저 채운다. 빈 마을에서는 아무도 넣지 않는다
    fill(){for(let i=0;E.on&&i<40&&core.bots<GUEST;i++){core._b=0;const p=core.phase;core.tick();if(core.phase!==p)break}},
    async again(){E.on=0;await core.wipe()},
    mine(){return [...core.players.values()].find(p=>!p.bot&&!p.off&&!core.winners.some(w=>w.no===p.no&&!w.void))||null},
    // 두 번째 추첨은 당첨된 휴대폰이 어떻게 보이는지 알 수 있게 적은 이름을 뽑는다. 행사 서버에는 없는 기능이다.
    draw(){const p=core.winners.length?E.mine():null;if(!p){E.say({c:'draw'});return false}if(core.now()<core.busyUntil)return false;core.choose=l=>l.find(x=>x.no===p.no)||l[0];try{core.draw()}finally{delete core.choose}return true}};
  return E}
