// 확인용: 서버 대신 부모 창 안의 엔진(engine.js)에 잇는다.
(()=>{let E=null;try{if(parent!==window&&parent.BW)E=parent.BW}catch(e){}if(!E){location.replace('./');return}window.BW_DEMO=1;
class Link{constructor(u){const q=new URLSearchParams(u.split('?')[1]||'');this.role=q.get('role')||'phone';this.tk=q.get('t')||'';this.readyState=0;setTimeout(()=>{if(this.readyState)return;this.readyState=1;this.onopen&&this.onopen({});E.open(this)},0)}
  send(s){if(s==='ping'){setTimeout(()=>this.rx('pong'),5);return}setTimeout(()=>{if(this.readyState===1)E.msg(this,s)},0)}
  rx(s){if(this.readyState===1&&this.onmessage)this.onmessage({data:s})}
  close(){if(this.readyState>1)return;const was=this.readyState;this.readyState=3;if(was===1)E.close(this);setTimeout(()=>this.onclose&&this.onclose({}),0)}}
window.WebSocket=Link})();
