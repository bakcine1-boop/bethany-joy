// 본당 화면, 휴대폰, 리모컨을 어디에 이을지 정한다.
//  본당에서 시작      로비 안내문 QR과 같은 행사 방. 본당 화면과 리모컨은 이 링크의 서버를 거치고, 휴대폰은 행사 서버에 바로 붙는다
//  연습해 보기        부모 창이 연 방(이 탭만의 방). 인터넷이 없으면 부모 창 안의 엔진(engine.js)
//  QR을 찍은 휴대폰   주소의 r 이 가리키는 방. 성도 화면만 열린다
(()=>{const SRV='wss://bethany-joy-try.bakcine1.workers.dev/ws',W=window.WebSocket;let P=null;try{if(parent!==window&&parent.BW)P=parent.BW}catch(e){}
const to=(r,k)=>{window.WebSocket=function(u){const q=new URLSearchParams(String(u).split('?')[1]||'');q.set('r',r);if(k)q.set('k',k);else q.delete('k');return new W(SRV+'?'+q)}};
if(!P){const r=new URLSearchParams(location.search).get('r')||'';if(/^t[0-9a-z]{6}$/.test(r)&&/\/phone(\.html)?$/.test(location.pathname))return to(r);location.replace('./');return}
if(P.live){if(!/\/phone(\.html)?$/.test(location.pathname))window.BW_DEMO=1;window.WebSocket=function(u){const q=new URLSearchParams(String(u).split('?')[1]||'');q.set('r','live');q.delete('k');return new W((q.get('role')==='phone'?'wss://bethany-joy.bakcine1.workers.dev/ws':'wss://bethany-joy-try.bakcine1.workers.dev/hall')+'?'+q)};return}
window.BW_DEMO=1;if(P.room)return to(P.room,P.key);const E=P;
class Link{constructor(u){const q=new URLSearchParams(u.split('?')[1]||'');this.role=q.get('role')||'phone';this.tk=q.get('t')||'';this.readyState=0;setTimeout(()=>{if(this.readyState)return;this.readyState=1;this.onopen&&this.onopen({});E.open(this)},0)}
  send(s){if(s==='ping'){setTimeout(()=>this.rx('pong'),5);return}setTimeout(()=>{if(this.readyState===1)E.msg(this,s)},0)}
  rx(s){if(this.readyState===1&&this.onmessage)this.onmessage({data:s})}
  close(){if(this.readyState>1)return;const was=this.readyState;this.readyState=3;if(was===1)E.close(this);setTimeout(()=>this.onclose&&this.onclose({}),0)}}
window.WebSocket=Link})();
