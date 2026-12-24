// 찬양 쌓기. 좌우로 움직이는 벽돌을 아래 벽돌과 딱 겹칠 때 눌러 쌓는다.
// 배경은 베다니 교회와 마을. 쌓을수록 지붕과 종탑, 구름을 지나 별 쪽으로 올라간다.
import {at,ends,VERSE} from './song.js?v=81787072';import {LANG,short} from './lang.js?v=81787072';
// 오래된 아이폰에는 둥근 네모 그리기가 없다
if(typeof CanvasRenderingContext2D!=='undefined'&&!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.min(+r||0,Math.abs(w)/2,Math.abs(h)/2);this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath();return this};
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,oc=t=>1-Math.pow(1-t,3),R=Math.random,T2=Math.PI*2;
// 가로 1000칸 기준. FREE장까지는 빗나가도 끝나지 않는다(첫 줄 「기쁘다 구주 오셨네」는 누구나)
export const C={LW:1000,B:440,TOL:15,V0:330,VK:14,VMAX:1300,LINE:60,PG:18,FREE:8,FMIN:250};
export const speed=n=>Math.min(C.VMAX,C.V0+C.VK*n);
const PX=148.94,X0=37.2,Y0=53.6,BWP=625.5; // 벽돌 그림 안에서 몸통이 놓인 자리
const hash=(a,b)=>{let h=Math.imul(a^0x9e3779b9,374761393)+Math.imul(b+0x632be5ab,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const PAL=[[0,[66,88,206],[126,130,230],[236,184,220]],[8,[56,75,194],[112,120,227],[204,166,232]],[19,[38,51,152],[76,92,212],[134,130,229]],[34,[21,28,100],[46,58,162],[84,92,200]],[62,[9,13,56],[22,29,100],[46,54,142]]];
const CLOUDS=[[11.5,.03,.66,0,.80],[14.5,1.0,.78,2,.86],[18,-.02,.60,1,.78],[20.5,.86,.52,1,.72],[24,.10,.84,2,.88],[28,1.02,.62,0,.80],[37,-.02,.50,1,.62],[45,.98,.56,2,.62],[56,.02,.46,0,.55],[70,1.0,.5,1,.5]];
export class Tower{
  constructor(cv,im,cb={}){this.cv=cv;this.x=cv.getContext('2d');this.im=im;this.cb=cb;this.st=[];this.fly=[];this.pf=[];this.tx=[];this.bd=[];this.lang='ko';this.n=0;this.best=0;this.state='idle';this.cam=0;this.by=0;this.lift=0;this.streak=0;this.t=0;this.gl=new Map();this.sky=Array.from({length:96},(_,i)=>({x:hash(i,1),y:hash(i,2),r:.5+hash(i,3)*1.25,p:hash(i,4)*6.3,v:.6+hash(i,5)*1.7}));this.fl=Array.from({length:46},()=>({x:R(),y:R(),r:.7+R()*R()*2.6,v:.03+R()*.05,p:R()*6.3}));this.mk();this.size(300,600,1)}
  mk(){const g=(r,s)=>{const c=document.createElement('canvas');c.width=c.height=r*2;const x=c.getContext('2d'),q=x.createRadialGradient(r,r,0,r,r,r);s.forEach(([p,k])=>q.addColorStop(p,k));x.fillStyle=q;x.fillRect(0,0,r*2,r*2);return c};this.G=g(128,[[0,'rgba(255,250,226,.95)'],[.10,'rgba(255,232,170,.60)'],[.34,'rgba(255,205,120,.20)'],[1,'rgba(255,190,110,0)']]);this.D=g(16,[[0,'rgba(255,255,255,1)'],[.5,'rgba(255,255,255,.8)'],[1,'rgba(255,255,255,0)']]);
    const c=document.createElement('canvas');c.width=360;c.height=460;const x=c.getContext('2d');x.translate(180,170);x.globalCompositeOperation='lighter';const ray=(a,l,w,o)=>{x.save();x.rotate(a);const q=x.createLinearGradient(0,0,0,-l);q.addColorStop(0,`rgba(255,250,228,${o})`);q.addColorStop(.35,`rgba(255,236,184,${o*.55})`);q.addColorStop(1,'rgba(255,214,140,0)');x.fillStyle=q;x.beginPath();x.moveTo(-w,0);x.quadraticCurveTo(-w*.18,-l*.35,0,-l);x.quadraticCurveTo(w*.18,-l*.35,w,0);x.fill();x.restore()};ray(0,158,10,1);ray(Math.PI,280,11,1);ray(Math.PI/2,132,9,1);ray(-Math.PI/2,132,9,1);[1,3,5,7].forEach(i=>ray(i*Math.PI/4,72,7,.85));x.drawImage(this.G,-86,-86,172,172);this.S0=c}
  size(w,h,d){this.W=w;this.H=h;this.d=d;this.cv.width=Math.round(w*d);this.cv.height=Math.round(h*d);this.gw=Math.min(w,500);this.k=this.gw/1000;this.ox=(w-this.gw)/2;this.S=this.gw*.44/4.2;this.P=this.S*1.10;this.vs=Math.max(this.gw,w)/810;this.gp=(w>h*1.05?64:210)*this.vs;this.gl.clear();this.by=this.base();this.cam=this.camGoal()}
  base(){return this.H-this.gp-this.lift}
  camGoal(){return this.state==='play'?Math.max(0,this.n*this.P-(this.base()-this.H*.52)):0}
  // 아래에 종이(이름 적기, 결과)가 올라오면 마을을 그만큼 들어 올린다
  raise(px,ms=620){this.lift=px;this.mv={a:this.by,b:this.base(),t:performance.now(),ms}}
  top(){return this.st[this.st.length-1]}
  /* ---------- 한 판 ---------- */
  start(bd,best,lead){this.state='play';this.n=0;this.st=[];this.fly=[];this.tx=[];this.streak=0;this.pers=0;this.lift=0;this.pan=null;this.t0=performance.now();this.best=best||0;this.board(bd||[],lead);const f=this.cam>1;this.mv={a:this.by,b:this.base(),t:this.t0,ms:f?380:560};if(f)this.pan={a:this.cam,b:0,t:this.t0,ms:380};this.spawn(1,C.B,this.t0+(f?420:520));this.st0={x:(C.LW-C.B)/2,w:C.B};this.gen=(this.gen||0)+1}
  board(l,lead){const m=new Map();l.forEach(([nm,n],i)=>{if(!m.has(n))m.set(n,[]);m.get(n).push([nm,lead?i:i+1])});this.bd=[...m].sort((a,b)=>a[0]-b[0]);let p=-9,k=0;this.bd.forEach((b,i)=>{const last=i===this.bd.length-1;if(b[0]-p>=2||(last&&lead)){if(b[0]-p<2&&i)for(let q=i-1;q>=0;q--)if(this.bd[q].side!=null){this.bd[q].side=null;break}b.side=k++%2;p=b[0]}})}
  spawn(n,w,t){this.cur={n,w,u:(C.B-w)*hash(n,7),v:(hash(n+this.pal0(),3)*6)|0,t0:t,x:0,dir:n%2?1:-1}}
  pal0(){return this.gen||0}
  pos(c,t){const lo=-c.w*.32,hi=C.LW-c.w*.68,R0=hi-lo,d=Math.max(0,speed(c.n)*(t-c.t0)/1000),p=d%(2*R0),o=p<=R0?p:2*R0-p;return c.dir>0?lo+o:hi-o}
  under(){return this.st.length?this.top():this.st0}
  tap(ts){const c=this.cur,now=performance.now();if(this.state!=='play'||!c||c.drop||now<c.t0+60)return false;
    // 손가락이 닿은 순간 화면에 보이던 자리로 판정한다
    const t=Math.min(ts||now,this.ft||now,now)-10,p=this.under(),x=this.pos(c,t),d=x-p.x,a=Math.abs(d),k=c.n;let w=c.w,nx=p.x,per=a<=C.TOL,u=c.u;
    if(per){this.streak++;this.pers++;if(this.streak>=3&&w<C.B){const g=Math.min(C.B-w,C.PG);w+=g;nx-=g/2;u=Math.max(0,u-g/2)}}
    else{this.streak=0;if(a>=p.w-2){this.fly.push({x,w,u:c.u,v:c.v,h:k*this.P+this.S*.62,vh:0,vx:(d>0?1:-1)*46,r:0,vr:(d>0?1:-1)*.9,a:1});
        if(k<=C.FREE){this.cb.miss&&this.cb.miss();this.spawn(k,c.w,now+260);this.cur.dir=-c.dir;return true}
        this.cur=null;this.over();return true}
      const L=Math.max(x,p.x),Q=Math.min(x+w,p.x+p.w);if(x<p.x){this.fly.push({x,w:p.x-x,u:c.u,v:c.v,h:k*this.P,vh:0,vx:-52,r:0,vr:-1.5,a:1});u+=p.x-x}else this.fly.push({x:Q,w:x+w-Q,u:c.u+(Q-x),v:c.v,h:k*this.P,vh:0,vx:52,r:0,vr:1.5,a:1});nx=L;w=Q-L;
      if(k<=C.FREE&&w<C.FMIN){const g=C.FMIN-w,l=(p.x+p.w/2)-(nx+w/2);nx-=l>0?g*.2:g*.8;w=C.FMIN;u=Math.max(0,u-g/2)}}
    c.drop=now;c.fx=x;this.place({x:nx,w,u,v:c.v,c:at(k,this.lang).c,t:now,per,n:k},now);return true}
  place(b,now){const k=b.n,e=ends(k);if(e&&b.w<C.B){const g=Math.min(C.LINE,C.B-b.w);b.w0=b.w;b.x0=b.x;b.w+=g;b.x-=g/2;b.u=Math.max(0,b.u-g/2);b.grow=now+90}b.x=cl(b.x,46,C.LW-46-b.w);b.u=Math.min(b.u,C.B-b.w);if(b.w0){b.x0=cl(b.x0,46,C.LW-46-b.w0)}
    this.st.push(b);this.n=k;this.hit=now;const y=this.yOf(k)+this.S,xl=this.ox+b.x*this.k,xr=xl+b.w*this.k;for(let i=0;i<(b.per?9:6);i++)[xl,xr].forEach((X,q)=>this.pf.push({x:X+(R()-.5)*8,y:y-2,vx:(q?1:-1)*(20+R()*90),vy:-R()*70,r:1.4+R()*3.2,l:.42+R()*.35,t:0,g:210}));
    if(b.per)for(let i=0;i<8+Math.min(10,this.streak*2);i++)this.pf.push({x:lerp(xl,xr,R()),y:y-this.S*R(),vx:(R()-.5)*170,vy:-40-R()*150,r:1.2+R()*2,l:.6+R()*.4,t:0,g:190,o:1});
    this.cb.brick&&this.cb.brick(k,b.per,this.streak,e);
    const ps=this.bd.find(q=>q[0]===k-1);if(ps)this.cb.pass&&this.cb.pass(ps[1],k);
    this.spawn(k+1,b.w,now+150)}
  over(){this.state='over';const n=this.n,g=this.gen;this.ot=performance.now();this.cb.end&&this.cb.end(n);setTimeout(()=>{if(this.gen!==g||this.state!=='over')return;this.pan={a:this.cam,b:0,t:performance.now(),ms:cl(520+n*17,600,1350)};this.cb.over&&this.cb.over(n)},720)}
  stop(){this.gen=(this.gen||0)+1;this.state='idle';this.cur=null;if(this.cam>1)this.pan={a:this.cam,b:0,t:performance.now(),ms:700}}
  clear(){this.st=[];this.n=0;this.fly=[]}
  pop(s,o={}){this.tx.push({s,t:performance.now(),l:.95,y:0,z:o.z||34,c:o.c||'#ffe6a6',w:o.w||800,x:o.x,h:o.h})}
  yOf(i){return this.by+this.cam-i*this.P}
  /* ---------- 그리기 ---------- */
  brick(X,Y,w,u,v,a=1){const x=this.x,S=this.S,s=PX/S,ws=w*s,cx=(v%2)*700,cy=((v/2)|0)*241.333,cap=Math.min(26,ws/2),m=7,sy=cy+25,sh=180,dy=Y-(Y0-25)/s,dh=sh/s,us=Math.min(Math.max(0,u*s),Math.max(0,BWP-ws));if(a<1)x.globalAlpha=a;const I=this.im.lb;
    x.drawImage(I,cx+X0-m,sy,cap+m,sh,X-m/s,dy,(cap+m)/s,dh);const mid=ws-2*cap;if(mid>.5)x.drawImage(I,cx+X0+cap+us,sy,mid,sh,X+cap/s-.3,dy,mid/s+.6,dh);x.drawImage(I,cx+X0+BWP-cap,sy,cap+m,sh,X+(ws-cap)/s,dy,(cap+m)/s,dh);if(a<1)x.globalAlpha=1}
  glyph(c,z){const k=c+z;let g=this.gl.get(k);if(g)return g;const q=this.d,cv=document.createElement('canvas'),b=Math.ceil(z*1.5*q),W=Math.ceil((this.em(c)+.5)*z*q);cv.width=W;cv.height=b;const x=cv.getContext('2d');x.font=`800 ${z*q}px SE,PV,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle='rgba(74,20,10,.55)';x.fillText(c,W/2+z*q*.045,b/2+z*q*.075);x.fillStyle='#fff3da';x.fillText(c,W/2,b/2+z*q*.03);this.gl.set(k,cv);return cv}
  // 글자 너비(글자 크기의 몇 배인지). 영어는 낱말째 벽돌에 얹히므로 벽돌이 좁아지면 글자도 따라 작아진다
  em(c){const k='w '+c;let v=this.gl.get(k);if(v==null){const x=this.x,f=x.font;x.font='800 100px SE,PV,sans-serif';v=Math.max(1,x.measureText(c).width/100);x.font=f;this.gl.set(k,v)}return v}
  put(c,X,Y,w){const S=this.S,e=this.em(c);if(w<S*.34)return;const z=Math.round(c<'\u0250'?Math.min(S*.66,(w-S*.22)/e):Math.min(S*.60,w*.82));if(z<S*.24)return;const g=this.glyph(c,z),b=g.width/this.d,h=g.height/this.d;this.x.drawImage(g,X+w/2-b/2,Y+S*.54-h/2,b,h)}
  frame(){const now=performance.now(),dt=Math.min(.05,(now-(this.ft||now))/1000),x=this.x,{W,H,S,P,k,ox}=this;this.ft=now;this.t+=dt;
    if(this.mv){const u=cl((now-this.mv.t)/this.mv.ms);this.by=lerp(this.mv.a,this.mv.b,io(u));if(u>=1)this.mv=null}
    if(this.pan){const u=cl((now-this.pan.t)/this.pan.ms);this.cam=lerp(this.pan.a,this.pan.b,io(u));if(u>=1)this.pan=null}else if(this.state==='play')this.cam+=(this.camGoal()-this.cam)*Math.min(1,dt*6.5);
    x.setTransform(this.d,0,0,this.d,0,0);const alt=this.cam/P,by=this.by;
    let i=0;while(i<PAL.length-2&&alt>PAL[i+1][0])i++;const A=PAL[i],B=PAL[i+1],q=cl((alt-A[0])/(B[0]-A[0])),col=j=>`rgb(${A[j].map((v,c)=>Math.round(lerp(v,B[j][c],q)))})`;const hz=Math.min(H,by-560*this.vs+this.cam+90*this.vs);const g=x.createLinearGradient(0,0,0,Math.max(H*.55,Math.min(H,hz)));g.addColorStop(0,col(1));g.addColorStop(.62,col(2));g.addColorStop(1,col(3));x.fillStyle=g;x.fillRect(0,0,W,H);
    const sa=cl(.30+alt/26);x.fillStyle='#fff';for(const s of this.sky){const y=(s.y*H+this.cam*.06)%H;x.globalAlpha=sa*(.45+.42*Math.sin(now/900*s.v+s.p))*(alt<6?cl(1-y/(H*.5)):1);if(x.globalAlpha<.03)continue;x.beginPath();x.arc(s.x*W,y,s.r,0,T2);x.fill()}x.globalAlpha=1;
    const foc=this.cam+by-H*.4,py=(h,f)=>H*.4-(h*P-foc)*f;
    CLOUDS.forEach(([h,cx,s,c,f],j)=>{const w=s*this.gw*1.05,ch=w*.375,y=py(h,f)-ch/2;if(y>H||y<-ch)return;x.globalAlpha=h>34?.55:.94;x.drawImage(this.im.cl,0,c*450,1200,450,ox+this.gw*cx-w/2+Math.sin(now/6200+j)*9,y,w,ch);x.globalAlpha=1});
    const vh=1150*this.vs,vy=by+this.cam+this.gp-vh;if(vy<H){x.drawImage(this.im.vil,(W-810*this.vs)/2,vy,810*this.vs,vh);if(vy+vh<H){const e=vy+vh,q=170*this.vs,g2=x.createLinearGradient(0,e-q,0,e);g2.addColorStop(0,'rgba(98,92,185,0)');g2.addColorStop(1,`rgba(98,92,185,${cl((H-e)/50)})`);x.fillStyle=g2;x.fillRect(0,e-q,W,q);x.fillStyle='#625cb9';x.fillRect(0,e-1,W,H-e+2)}}
    if(this.state!=='idle'){const h=(this.hudH||138)+36,sh=x.createLinearGradient(0,0,0,h);sh.addColorStop(0,'rgba(38,46,150,.62)');sh.addColorStop(.62,'rgba(38,46,150,.40)');sh.addColorStop(1,'rgba(38,46,150,0)');x.fillStyle=sh;x.fillRect(0,0,W,h)}
    // 별은 늘 저 위에 있고, 높이 쌓을수록 밝아진다
    const sx=ox+this.gw*.835,sy=(this.star??78),sz=(.40+.34*cl(alt/45))*(1+.04*Math.sin(now/520))*this.gw/390;x.globalCompositeOperation='lighter';x.drawImage(this.G,sx-190*sz,sy-190*sz,380*sz,380*sz);x.drawImage(this.S0,sx-180*sz*.9,sy-170*sz*.9,360*sz*.9,460*sz*.9);x.globalCompositeOperation='source-over';
    this.names(now);this.tower(now,dt);this.dust(dt,now);this.words(now)}
  // 다른 분들의 기록이 그 높이에 떠 있다. 지나칠 때마다 금빛으로 바뀐다
  names(now){if(this.state==='idle')return;const x=this.x,{W,H,ox,gw}=this,z=Math.max(13,Math.round(gw*.0385));x.textBaseline='middle';const f=c=>x.font=`${c} ${z}px SU,PV,sans-serif`;
    this.bd.forEach(b=>{if(b.side==null)return;const [n,l]=b,y=this.yOf(n)-this.S*.09;if(y<this.hudH+6||y>H+10)return;const past=this.n>n;if(past&&!b.t)b.t=now;const top=l.some(q=>q[1]===0),L=b.side===0,u=past?cl((now-b.t)/1100):0;if(u>=1)return;const vl=this.veil(y,now,b.side===1);if(vl<=.02)return;x.globalAlpha=(past?1-u*u:.9)*cl((y-this.hudH)/40)*vl;f(700);const D=LANG[this.lang],s=short(l[0][0])+(l.length>1?D.cm(l.length-1):''),t=top?D.c1+s:s,w=x.measureText(t).width;const X=(L?ox+12:ox+gw-12)+(past?(L?-1:1)*u*18:0);x.strokeStyle=past||top?'rgba(255,224,150,.9)':'rgba(255,255,255,.40)';x.lineWidth=past||top?2.2:1.2;x.beginPath();x.moveTo(L?0:W,y);x.lineTo(L?X+w+16:X-w-16,y);x.stroke();
      x.textAlign=L?'left':'right';const ink=past||top?'#ffe6a6':'#fffaf0',put=(s,Y)=>{x.fillStyle='rgba(28,32,108,.62)';x.fillText(s,X+.8,Y+1.4);x.fillStyle=ink;x.fillText(s,X,Y)};put(t,y-z*.80);f(600);x.globalAlpha*=.88;put(D.cnt(n),y+z*.82);x.globalAlpha=1});
    if(this.best>0&&this.state==='play'){const y=this.yOf(this.best)-this.S*.09;if(y>this.hudH&&y<H){x.globalAlpha=this.veil(y,now);x.setLineDash([6,7]);x.strokeStyle='rgba(255,217,136,.95)';x.lineWidth=2;x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke();x.setLineDash([]);f(700);x.textAlign='left';x.fillStyle='rgba(28,32,108,.62)';const t=LANG[this.lang].cb(this.best);x.fillText(t,ox+12.8,y-z*.80+1.4);x.fillStyle='#ffd988';x.fillText(t,ox+12,y-z*.80);x.globalAlpha=1}}}
  tower(now,dt){const x=this.x,{H,S,P,k,ox}=this,hu=this.hit?(now-this.hit-70)/1000:9;
    for(let i=0;i<this.st.length;i++){const b=this.st[i],y0=this.yOf(i+1);if(y0>H+S||y0<-S*2)continue;let w=b.w,X=b.x,y=y0;const last=i===this.st.length-1;if(b.grow){const u=cl((now-b.grow)/260);w=lerp(b.w0,b.w,oc(u));X=lerp(b.x0,b.x,oc(u))}
      const de=this.st.length-1-i;if(hu>0&&hu<.3&&de<7)y+=Math.sin(hu*21)*Math.exp(-hu*13)*3.4*(1-de/7);
      if(last&&now-b.t<72)y-=S*.62*(1-Math.pow((now-b.t)/72,2));
      this.brick(ox+X*k,y,w*k,b.u*k,b.v);this.put(b.c,ox+X*k,y,w*k);
      const age=(now-b.t-60)/1000;if((b.per||b.grow)&&age>0&&age<.75){const u=age/.75,W1=w*k;x.globalCompositeOperation='lighter';x.globalAlpha=(1-u)*(b.grow?.85:.6);x.drawImage(this.G,ox+X*k-W1*.28,y-S*1.1,W1*1.56,S*3.2);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.strokeStyle=`rgba(255,232,170,${(1-u)*.95})`;x.lineWidth=2.4;x.beginPath();x.roundRect(ox+X*k-2-u*9,y-2-u*7,W1+4+u*18,S+4+u*14,7+u*5);x.stroke()}}
    const c=this.cur;if(c&&this.state==='play'){const a=cl((now-c.t0+90)/150);if(a>0){c.x=this.pos(c,now);const y=this.yOf(c.n)-S*.62,X=ox+c.x*k;const p=this.under();
        // 첫 두 장은 어디에 맞춰야 하는지 옅은 그림자로 알려 준다
        if(c.n<=2){x.fillStyle=`rgba(255,240,200,${.16+.10*Math.sin(now/260)})`;x.beginPath();x.roundRect(ox+p.x*k,this.yOf(c.n),p.w*k,S,6);x.fill()}
        this.brick(X,y,c.w*k,c.u*k,c.v,a);x.globalAlpha=a;this.put(at(c.n,this.lang).c,X,y,c.w*k);x.globalAlpha=1}}
    for(let i=this.fly.length-1;i>=0;i--){const f=this.fly[i];f.vh-=S*34*dt;f.h+=f.vh*dt;f.x+=f.vx*dt/k;f.r+=f.vr*dt;f.a-=dt*.62;const y=this.by+this.cam-f.h;if(f.a<=0||y>H+S*3){this.fly.splice(i,1);continue}x.save();x.translate(ox+(f.x+f.w/2)*k,y+S/2);x.rotate(f.r);this.brick(-f.w*k/2,-S/2,f.w*k,f.u*k,f.v,cl(f.a*1.6));x.restore()}}
  dust(dt,now){const x=this.x,{W,H}=this;for(let i=this.pf.length-1;i>=0;i--){const p=this.pf[i];p.t+=dt;if(p.t>p.l){this.pf.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const u=p.t/p.l;x.globalAlpha=(1-u)*.95;x.fillStyle=p.o?'#ffe2a0':'#fff';x.beginPath();x.arc(p.x,p.y,p.r*(1-u*.4),0,T2);x.fill()}x.globalAlpha=1;
    for(const f of this.fl){f.y+=f.v*dt;const y=((f.y+this.cam*.0004)%1+1)%1;x.globalAlpha=.20+.5*(f.r/3.3);x.drawImage(this.D,((f.x+Math.sin(now/2600+f.p)*.018+1)%1)*W-f.r*1.6,y*H-f.r*1.6,f.r*3.2,f.r*3.2)}x.globalAlpha=1}
  veil(y,now,right){let m=1;for(const w of this.tx){if(w.h==null&&!right)continue;const u=(now-w.t)/1000/w.l;if(u<0||u>=1)continue;const g=u<.10?u/.10:u>.74?(1-u)/.26:1,d=Math.abs(y-((w.h??this.yOf(this.n)-this.S*2.1)-20));m=Math.min(m,1-g*(1-cl((d-34)/20)))}return m}
  words(now){const x=this.x;x.textAlign='center';x.textBaseline='middle';for(let i=this.tx.length-1;i>=0;i--){const w=this.tx[i],u=(now-w.t)/1000/w.l;if(u>=1){this.tx.splice(i,1);continue}const p=this.st.length?this.top():this.st0||{x:280,w:440},Y=(w.h??this.yOf(this.n)-this.S*2.1)-oc(u)*26;if(w.f==null){x.font=`${w.w} ${w.z}px SE,PV,sans-serif`;w.m=x.measureText(w.s).width;w.f=Math.min(1,(this.W-32)/w.m);w.m*=w.f/2}const X=cl(w.x??this.ox+(p.x+p.w/2)*this.k,w.m+12,this.W-w.m-12),z=w.z*w.f*(u<.12?.7+.3*oc(u/.12)+.10*Math.sin(u/.12*Math.PI):1);x.globalAlpha=u<.7?1:1-(u-.7)/.3;x.font=`${w.w} ${z}px SE,PV,sans-serif`;x.shadowColor='rgba(28,32,104,.75)';x.shadowBlur=14;x.fillStyle=w.c;x.fillText(w.s,X,Y);x.shadowBlur=0}x.globalAlpha=1}
}
