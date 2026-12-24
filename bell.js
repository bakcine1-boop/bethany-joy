// 휴대폰에서 나는 소리: 오르골 음과 벽돌이 내려앉는 소리. 파일 없이 그 자리에서 만든다
export class Bell{
  constructor(){this.c=null;this.off=false;this.vol=.9}
  // 소리는 사람이 단추를 누른 순간에만 켤 수 있다
  unlock(){try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!this.c){const c=this.c=new A({latencyHint:'interactive'});this.out=c.createGain();this.out.gain.value=this.off?0:this.vol;const cp=c.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.attack.value=.002;this.out.connect(cp);cp.connect(c.destination);
      // 짧은 울림
      const L=Math.floor(c.sampleRate*1.1),b=c.createBuffer(2,L,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,3.2)*(i<220?i/220:1)}const v=c.createConvolver();v.buffer=b;const w=c.createGain();w.gain.value=.20;this.wet=c.createGain();this.wet.connect(v);v.connect(w);w.connect(this.out);
      const nb=c.createBuffer(1,Math.floor(c.sampleRate*.3),c.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;this.nz=nb;
      const s=c.createBufferSource();s.buffer=c.createBuffer(1,1,c.sampleRate);s.connect(c.destination);s.start(0)}
    if(this.c.state!=='running')this.c.resume().catch(()=>{})}catch(e){}}
  wake(){if(this.c&&this.c.state!=='running')this.c.resume().catch(()=>{})}
  mute(v){this.off=!!v;if(this.out)this.out.gain.setTargetAtTime(v?0:this.vol,this.c.currentTime,.03)}
  tone(m,t,v,d=1.5){const c=this.c,f=440*Math.pow(2,(m-69)/12);for(const [k,a,q] of [[1,1,1],[2,.30,.55],[3.01,.13,.32],[5.4,.07,.10]]){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.004+d*q);o.connect(g);g.connect(this.out);if(k<3)g.connect(this.wet);o.start(t);o.stop(t+d*q+.05)}}
  ready(){return this.c&&!this.off&&this.c.state==='running'}
  thud(v=.5,t0=0){if(!this.ready())return;const c=this.c,t=c.currentTime+t0,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(58,t+.10);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.17);o.connect(g);g.connect(this.out);o.start(t);o.stop(t+.2);
    const s=c.createBufferSource(),f=c.createBiquadFilter(),h=c.createGain();s.buffer=this.nz;f.type='lowpass';f.frequency.value=1300;h.gain.setValueAtTime(v*.55,t);h.gain.exponentialRampToValueAtTime(.0001,t+.07);s.connect(f);f.connect(h);h.connect(this.out);s.start(t);s.stop(t+.1)}
  // 한 글자. 딱 맞으면 화음과 반짝임을 더한다
  note(ms,per,H){if(!this.ready())return;const t=this.c.currentTime+.004;ms.forEach((m,i)=>{const at=t+(ms.length>2?[0,.17,.27][i]:i*.16);this.tone(m,at,per?.34:.26,1.6);if(per){this.tone(H[m]||m-5,at,.15,1.3);if(!i)this.tone(m+12,at+.03,.10,.9)}})}
  line(){if(!this.ready())return;const t=this.c.currentTime+.18;[74,78,81,86].forEach((m,i)=>this.tone(m,t+i*.075,.15,1.4))}
  verse(){if(!this.ready())return;const t=this.c.currentTime+.18;[62,66,69,74,78,81,86,90].forEach((m,i)=>this.tone(m,t+i*.085,.17,2))}
  miss(){this.thud(.42,.10)}
  end(){if(!this.ready())return;this.thud(.6,.16);const t=this.c.currentTime+.34;[66,62,57].forEach((m,i)=>this.tone(m,t+i*.15,.17,1.8))}
  best(){if(!this.ready())return;const t=this.c.currentTime+.05;[74,78,81,86,90].forEach((m,i)=>this.tone(m,t+i*.10,.19,2.2));this.tone(62,t+.5,.16,2.6)}
}
