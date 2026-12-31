// 규칙과 물리(3D). 그림·소리·시계를 쓰지 않아서, 같은 입력이면 항상 같은 결과가 나온다(온라인에서 되감기 가능)
import {PL,HOOK,SPIKE,WIND,COIN,FLAG,PLATE,LIFT,BALL,LOWY} from './level.js';
// 단추: 왼쪽 오른쪽 점프 (8은 비움) 깃발로 앞 뒤. 가만히 서 있으면 br=1, 저절로 단단히 버틴다
export const H=1.1,DT=1/60,ROPE=6,HEAD=-2,L=1,R=2,U=4,RE=16,F=32,B=64,BITS=7,MASK=127,CRK=105,HOLD=240; // HOLD: 줄 없이 혼자일 때 단추가 눌려 있는 시간(4초)
export const YARD={x:11,z0:-7,z1:17};
const RAD=.25,LIP=.3,SQ=Math.sqrt(.5),cl=(v,a,b)=>v<a?a:v>b?b:v;
// 0→1→0 으로 부드럽게 오가는 물결 (sin 은 브라우저마다 끝자리가 달라서 쓰지 않는다)
const tri=t=>{t-=Math.floor(t);const u=t<.5?t*2:2-t*2;return u*u*(3-2*u)};
const off=(o,t)=>tri(t/o.mv[3])*2-1;
export const plX=(o,t)=>o.mv?o.x+o.mv[0]*off(o,t):o.x,plZ=(o,t)=>o.z;
export const plY=(o,s,t=s.t)=>o.mv?o.y+o.mv[1]*off(o,t):o.lift>=0?o.y+o.s*s.lf[o.lift]:o.y;
// 움직이는 고리는 처음 자리에서 앞으로 갔다가 돌아온다
export const hkAt=(h,t)=>{if(!h.mv)return[h.x,h.y,h.z];const k=tri(t/h.mv[3]);return[h.x+h.mv[0]*k,h.y+h.mv[1]*k,h.z+h.mv[2]*k]};
export const ballAt=(b,t)=>{const k=(tri(t/b.per)*2-1)*b.a;return[b.x+k,b.y-Math.sqrt(b.len*b.len-k*k),b.z]};
export const windOn=(w,t)=>{const k=t%w.per;return k<w.on?Math.min(1,k/20,(w.on-k)/20):0};
export const zapOn=(o,t)=>{const k=(t+o.zap[2])%o.zap[0],on=o.zap[0]-o.zap[1];return k>=on?2:k>on-45?1:0}; // 1 = 곧 번개, 2 = 번개
export const solid=(o,s)=>!(o.cr&&s.cr[o.i]>CRK)&&!(o.link>=0&&!s.pl[o.link]);
const mk=(x,y,z)=>({x,y,z,vx:0,vy:0,vz:0,on:-1,br:0,hk:-1,f:0,coy:0,buf:0,pb:0,ju:0,pop:0,cd:0,dg:0,rl:0,ht:0,gy:y,sl:0,px:x,py:y,pz:z});
// 줄 없이 혼자(s.one): 둘째 사람은 첫째와 늘 같은 자리에 겹쳐 두고 아무 일도 하지 않게 한다
const twin=s=>{Object.assign(s.p[1],s.p[0]);s.p[1].hk=-1};
const spawn=(s,f,h)=>{if(s.one){s.p=[mk(f.x,f.y+h,f.z),mk(f.x,f.y+h,f.z)];return}s.p=[mk(f.x-.75,f.y+h,f.z),mk(f.x+.75,f.y+h,f.z)]};
export function newState(hard,cp=0,one=0){const s={...(one?{one:1}:{}),t:0,L:ROPE,dead:0,cp,win:0,hard:hard?1:0,falls:0,rk:0,p:null,c:new Uint8Array(COIN.length),cr:new Int16Array(PL.length),lf:new Float64Array(LIFT.length),lw:new Int8Array(LIFT.length),pl:new Uint8Array(PLATE.length)};spawn(s,FLAG[cp],0);return s}
export const clone=s=>({...s,p:[{...s.p[0]},{...s.p[1]}],c:s.c.slice(),cr:s.cr.slice(),lf:s.lf.slice(),lw:s.lw.slice(),pl:s.pl.slice()});
export const pack=s=>JSON.stringify({...s,c:[...s.c],cr:[...s.cr],lf:[...s.lf],lw:[...s.lw],pl:[...s.pl]});
export const unpack=j=>{const s=typeof j==='string'?JSON.parse(j):j;return{...s,c:Uint8Array.from(s.c),cr:Int16Array.from(s.cr),lf:Float64Array.from(s.lf),lw:Int8Array.from(s.lw),pl:Uint8Array.from(s.pl)}};
const kill=s=>{if(!s.dead){s.dead=60;s.falls++}},held=p=>p.br||p.hk>=0;
// 장애물은 많으니 높이별로 나눠 둔다
const ROW=[];for(const o of PL)if(!o.ground){const a=Math.floor((o.y-3)/4),b=Math.floor((o.y+4)/4);for(let r=a;r<=b;r++)(ROW[r+2]||=[]).push(o)}
const NONE=[],row=y=>ROW[Math.floor(y/4)+2]||NONE;
// 뛰는 앞쪽에서 가장 가까운 장애물
export function ahead(p,s){let b=null,bz=6.5;for(const o of row(p.y)){const z=o.z+o.d/2-p.z,x=plX(o,s.t)-p.x,y=o.y-p.y;if(z>.9&&o.z-o.d/2-p.z<bz&&y<2.7&&y>-4&&x<3.6&&x>-3.6&&solid(o,s)){const k=Math.max(0,o.z-o.d/2-p.z);if(!b||k<bz){b=o;bz=k}}}return b}
// 여덟 방향 번호(0 = 앞, 시계 방향)
const DIRN=(x,z)=>x?z?(x>0?z>0?1:3:z>0?7:5):x>0?2:6:z<0?4:0;

export function step(s,i0,i1){
  s.t++;if(s.dead){if(--s.dead===24){spawn(s,FLAG[s.cp],.6);s.L=ROPE;s.cr.fill(0);s.lf.fill(0);s.lw.fill(0)}if(s.dead>24)return}
  const P0=s.p[0],P1=s.p[1],t=s.t,inp=s.dead?[0,0]:[i0,i1];
  if((i0|i1)&RE){if(++s.rk>40){s.rk=0;kill(s);return}}else s.rk=0;
  // 저울 승강기: 혼자 타면 가만히 있고, 양쪽에 하나씩 타면 나중에 탄 쪽이 올라간다. 줄 없이 혼자일 때는 탄 쪽이 올라간다
  for(let l=0;l<LIFT.length;l++){let a=0,b=0;for(const p of s.p)if(p.on>=0&&PL[p.on].lift===l){if(PL[p.on].s>0)a=1;else b=1}if(!(a&&b))s.lw[l]=a-b;const w=s.one?b-a:a&&b?s.lw[l]:0,r=LIFT[l].r,d=(w>0?-r:w<0?r:0)-s.lf[l],v=(w?2:1)*DT;s.lf[l]+=cl(d,-v,v)}
  // 발판 단추
  for(const q of PLATE){let on=0;for(const p of s.p)if(p.on===q.on&&Math.abs(p.x-q.x)<.85&&Math.abs(p.z-q.z)<.85)on=1;s.pl[q.i]=on?s.one?HOLD:24:Math.max(0,s.pl[q.i]-1)}
  for(const o of PL)if(o.cr){const k=s.cr[o.i];if(k)s.cr[o.i]=k>=CRK+170?0:k+1;else if(P0.on===o.i||P1.on===o.i)s.cr[o.i]=1}
  const dx0=P1.x-P0.x,dy0=P1.y-P0.y,dz0=P1.z-P0.z,d0=Math.sqrt(dx0*dx0+dy0*dy0+dz0*dz0);
  for(let i=0;i<2;i++){const p=s.p[i],m=s.p[1-i];p.dg=p.on===-1&&p.hk<0&&d0>=s.L-.07&&p.y<m.y-.2&&(m.on!==-1||m.hk>=0)?1:0;p.px=p.x;p.py=p.y;p.pz=p.z;p.rl=0}
  // 서 있던 곳(gy)보다 아래로 떨어져 줄이 팽팽해지면, 서 있던 친구도 끌려 함께 떨어진다. 아래에서 올라오는 친구나 고리에 매달린 친구는 괜찮다
  for(let i=0;i<2;i++){const p=s.p[i],m=s.p[1-i];if(p.on!==-1||p.hk>=0)p.gy=p.y;else if(m.hk>=0)p.gy=Math.min(p.gy,p.y-1.5);if(p.on!==-1&&!m.dg)p.sl=0}
  for(let i=0;i<2;i++){const p=s.p[i],m=s.p[1-i];if(p.dg&&p.y<p.gy-.25&&m.on!==-1&&!m.sl)m.sl=1}
  let dl=0;const order=s.one?[0]:P0.on===HEAD?[1,0]:[0,1];
  for(const i of order){const p=s.p[i],m=s.p[1-i],b=p.sl?0:inp[i],press=b&~p.pb;p.pb=b;let ax=(b&R?1:0)-(b&L?1:0),az=(b&F?1:0)-(b&B?1:0);const go=ax||az;if(go)p.f=DIRN(ax,az);if(ax&&az){ax*=SQ;az*=SQ}const dyM=p.y-m.y;
    if(p.cd)p.cd--;if(p.ht)p.ht--;if(p.pop)p.pop--;if(p.coy)p.coy--;if(p.buf)p.buf--;if(press&U)p.buf=7;
    if(s.one){if(p.fl)p.fl--;if(p.on!==-1||p.hk>=0)p.dj=1}
    // 고리에 매달림
    if(p.hk>=0){const h=HOOK[p.hk],a=hkAt(h,t);p.x=a[0];p.y=a[1]-1.2;p.z=a[2];
      const pull=(b&U)&&dyM>.8&&!held(m)&&m.on===-1;
      if((press&B)||(p.buf&&!pull)){const q=hkAt(h,t-1);p.hk=-1;p.cd=24;p.vx=(a[0]-q[0])/DT;p.vz=(a[2]-q[2])/DT;p.vy=0;if(p.buf){p.vy=10.6;p.ju=1;p.buf=0}}
      else{if(pull){dl+=3.4;p.rl=1;p.buf=0;s.L=Math.min(s.L,d0)}p.vx=p.vy=p.vz=0}
      continue}
    let onG=p.on!==-1;
    if(p.on>=0){const o=PL[p.on];if(!solid(o,s)){p.on=-1;onG=false}else if(!o.ground){p.x+=plX(o,t)-plX(o,t-1);p.y=plY(o,s)}}
    else if(p.on===HEAD){p.x+=m.x-m.px;p.z+=m.z-m.pz;p.y=m.y+H;const x=p.x-m.x,z=p.z-m.z;if(x*x+z*z>.72||m.pop){p.on=-1;onG=false}}
    let wf=0;for(const w of WIND)if(p.y>w.y0&&p.y<w.y1&&p.z>w.z0&&p.z<w.z1)wf+=w.f*windOn(w,t);
    // 걷지 않고 서 있으면 버틴다(얼음에서는 미끄러짐이 멎은 뒤). 친구가 매달리면 저절로 끌어올린다
    p.br=onG&&!go&&!p.sl&&p.on!==HEAD&&(m.dg||wf||p.vx*p.vx+p.vz*p.vz<1.5)?1:0;
    if(p.sl&&onG){const x=m.x-p.x,z=m.z-p.z,q=Math.max(.3,Math.sqrt(x*x+z*z)),k=60*DT;p.sl++;p.buf=0;p.vx+=cl(x/q*8-p.vx,-k,k);p.vz+=cl(z/q*8-p.vz,-k,k);if(p.sl>50){p.on=-1;p.vy=3;onG=false}}
    else if(p.br&&m.dg){p.vx=p.vz=0;p.buf=0;if(dyM>.6){dl+=3.4;p.rl=1;s.L=Math.min(s.L,d0)}}
    else if(onG){const o=p.on>=0?PL[p.on]:null,k=(o?.ice?8:55)*DT;let x=ax*6.2,z=az*6.2;
      if(p.br&&wf)p.vx=p.vz=0;if(m.dg){const mx=m.x-p.x,mz=m.z-p.z,q=Math.max(1,Math.sqrt(mx*mx+mz*mz));x=ax*2.6+mx/q*2.4;z=az*2.6+mz/q*2.4} // 친구가 매달려 있으면 끌려간다. 멈춰 서면 안 끌려간다
      x-=p.vx;z-=p.vz;const q=Math.sqrt(x*x+z*z),u=q>k?k/q:1;p.vx+=x*u;p.vz+=z*u;if(o?.conv)p.z+=o.conv*DT;
      if(p.buf&&!(s.one&&o?.spring)){p.buf=0;p.coy=0;p.vy=p.on===HEAD?14.4:11.4;p.ju=1;p.on=-1;p.br=0;onG=false}
      else if(o?.spring){p.vy=17;p.ju=0;if(s.one)p.buf=0;p.on=-1;p.br=0;onG=false}}
    else if(p.dg){p.vx+=ax*13*DT;p.vz+=az*13*DT;p.vx*=.998;p.vz*=.998;if(b&U){dl+=2.6;p.rl=1}p.ju=0}
    else{if(go){const v=p.vx*ax+p.vz*az,x=p.vx-ax*v,z=p.vz-az*v,g=v<6.2?Math.min(34*DT,6.2-v):0,q=Math.sqrt(x*x+z*z),u=q>0?Math.min(1,20*DT/q):0;p.vx+=ax*g-x*u;p.vz+=az*g-z*u}else{const q=Math.sqrt(p.vx*p.vx+p.vz*p.vz),u=q>0?Math.min(1,14*DT/q):0;p.vx-=p.vx*u;p.vz-=p.vz*u}
      // 앞으로만 뛰면 다음 장애물의 가운데 쪽으로 살짝 휘어 준다
      if(az>0&&!ax){const o=ahead(p,s);if(o){const v=cl((plX(o,t)-p.x)*2.6,-3.6,3.6);p.vx+=cl(v-p.vx,-26*DT,26*DT)}}
      if(p.buf&&p.coy){p.buf=0;p.coy=0;p.vy=11.4;p.ju=1}
      else if(s.one&&p.dj&&p.buf&&p.vy<10){p.dj=0;p.buf=0;p.vy=10.6;p.ju=1;p.fl=24;if(go){p.vx=ax*6.2;p.vz=az*6.2}} // 이단 점프
      // 친구 머리 위로 떨어질 때는 살짝 끌어당겨 올라타기 쉽게
      const x=m.x-p.x,z=m.z-p.z;if(!go&&!p.pop&&p.vy<0&&m.on>=0&&p.y>m.y+H-.1&&p.y<m.y+4&&x*x+z*z<2){p.x+=x*.08;p.z+=z*.08}
      // 위에서 친구가 서 있으면 점프를 누르고 있을 때 줄을 잡는다
      if((b&U)&&p.vy<=0&&m.y>p.y+1&&held(m)&&d0<s.L)s.L=Math.max(1.4,d0)}
    if(!onG){
      if(!p.cd&&!p.pop)for(const h of HOOK){if(Math.abs(h.y-p.y)>5||m.hk===h.i)continue;const a=hkAt(h,t),x=a[0]-p.x,y=a[1]-p.y-.95,z=a[2]-p.z;if(x*x+y*y+z*z<1.25){const ex=m.x-a[0],ey=m.y-a[1]+1.2,ez=m.z-a[2];if(held(m)&&ex*ex+ey*ey+ez*ez>42)continue;p.x=a[0];p.y=a[1]-1.2;p.z=a[2];p.vx=p.vy=p.vz=0;p.hk=h.i;p.br=0;p.pop=0;p.dg=0;break}}
      if(p.hk>=0)continue;
      let g=p.y>LOWY?19:30;if(p.ju&&p.vy>0&&!(b&U))g*=2.1;p.vy=Math.max(p.vy-g*DT,-19)}
    else p.vy=0;
    if(!p.br)p.vx+=wf*DT*(onG?1.6:1);
    p.x+=p.vx*DT;p.y+=p.vy*DT;p.z+=p.vz*DT}
  // 줄 길이
  if(dl)s.L=cl(s.L-dl*DT,1.3,ROPE);else if(!P0.dg&&!P1.dg)s.L+=cl(ROPE-s.L,-6*DT,6*DT);
  if(!s.one)rope(s,P0,P1);
  // 다 끌어올렸으면 친구 옆으로 폴짝
  for(let i=0;i<2;i++){const p=s.p[i],m=s.p[1-i];if(dl&&s.L<=1.5&&p.on===-1&&p.hk<0&&m.y>p.y+.5&&held(m)){p.vy=p.y>LOWY?10:12;p.vx*=.3;p.vz*=.3;p.pop=26;p.ju=0;p.dg=0;s.L=3.2}}
  for(const i of order){const p=s.p[i],m=s.p[1-i];if(p.hk>=0)continue;
    // 장애물 옆면에 막힌다. 윗면에 거의 닿았으면 턱을 짚고 올라선다 (아래에서 끌려 올라올 때는 지나간다)
    if(p.on===-1)for(const o of row(p.y)){const y=plY(o,s);if(p.y>=y-.01||p.y+H<y-.85||!solid(o,s))continue;const x=p.x-plX(o,t),z=p.z-o.z,rx=o.w/2+RAD,rz=o.d/2+RAD;if(Math.abs(x)>=rx||Math.abs(z)>=rz)continue;
      const qx=p.px-plX(o,t-1),qz=p.pz-o.z,ox=Math.abs(qx)>=rx-.001,oz=Math.abs(qz)>=rz-.001;if(!ox&&!oz)continue;
      if(p.y>y-.6&&p.vy<4){p.y=y;p.vy=0;p.on=o.i;p.ju=0;p.pop=0;break}
      if(oz){p.z=o.z+(qz<0?-rz:rz);if(p.vz*qz<0)p.vz=0}else{p.x=plX(o,t)+(qx<0?-rx:rx);if(p.vx*qx<0)p.vx=0}}
    if(p.on>=0){const o=PL[p.on];if(!o.ground&&(Math.abs(p.x-plX(o,t))>o.w/2+LIP||Math.abs(p.z-o.z)>o.d/2+LIP||p.y>plY(o,s)+.04)){p.on=-1;p.br=0;p.coy=p.vy>0?0:7}}
    if(p.on===-1&&p.vy<=.01){let best=null,by=-1e9;
      for(const o of row(p.y)){if(!solid(o,s))continue;const y=plY(o,s);if(p.y<=y&&y>by&&p.py>=y-.22-Math.max(0,y-plY(o,s,t-1))&&Math.abs(p.x-plX(o,t))<o.w/2+LIP&&Math.abs(p.z-o.z)<o.d/2+LIP&&(p.py>=y-.02||p.y>y-.2)){best=o;by=y}}
      if(p.y<=0&&by<0){best=PL[0];by=0}
      const x=p.x-m.x,z=p.z-m.z;
      if(best){p.on=best.i;p.y=by;p.vy=0;p.ju=0;p.pop=0}
      else if(!p.pop&&m.on!==HEAD&&(m.on>=0||m.hk>=0)&&p.py>=m.py+H-.12&&p.y<=m.y+H&&x*x+z*z<.6){p.on=HEAD;p.y=m.y+H;p.vy=0;p.ju=0}}
    if(p.y<0){p.y=0;p.vy=0}
    if(p.y<=0){p.x=cl(p.x,-YARD.x,YARD.x);p.z=cl(p.z,YARD.z0,YARD.z1)} // 땅에서는 울타리 안에서만
    if(p.on>=0&&PL[p.on].zap&&zapOn(PL[p.on],t)===2)kill(s);
    for(const k of SPIKE)if(p.y<k.y+.55&&p.y+H>k.y&&Math.abs(p.x-k.x)<k.w/2+.2&&Math.abs(p.z-k.z)<k.d/2+.15)kill(s)}
  if(s.one)twin(s);
  for(const b of BALL){if(Math.abs(P0.z-b.z)>8&&Math.abs(P1.z-b.z)>8)continue;const q=ballAt(b,t),w=ballAt(b,t-1);for(const p of s.p){const x=p.x-q[0],y=p.y+.55-q[1],z=p.z-q[2];if(p.ht||p.rl||x*x+y*y+z*z>1.05)continue;const v=(q[0]-w[0])/DT,g=Math.abs(v)>1.5?(v>0?1:-1):x>0?1:-1;p.vx=g*7.5;p.vz=z>0?2:-3;p.vy=6.5;p.on=-1;p.br=0;p.hk=-1;p.cd=14;p.ju=0;p.dg=0;p.ht=40}}
  if(s.one)twin(s);
  for(let i=0;i<COIN.length;i++)if(!s.c[i]){const c=COIN[i];for(const p of s.p){const y=c.y-p.y-.55;if(y>-1.1&&y<1.1){const x=c.x-p.x,z=c.z-p.z;if(x*x+y*y+z*z<1.2)s.c[i]=1}}}
  for(let i=s.cp+1;i<FLAG.length;i++){const f=FLAG[i];if(s.hard&&!f.big)continue;if(P0.on===f.on||P1.on===f.on)s.cp=i}
  const fy=s.cp?Math.max(.5,FLAG[s.cp].y-8):-9;if(P0.y<fy&&P1.y<fy)kill(s);
  if(!s.win&&PL[Math.max(0,P0.on)].goal&&PL[Math.max(0,P1.on)].goal)s.win=s.t}

function rope(s,a,b){let x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,d=Math.sqrt(x*x+y*y+z*z);const ha=held(a),hb=held(b);
  if(ha&&hb){if(d>ROPE+.9){a.hk=b.hk=-1;a.br=b.br=0;a.cd=b.cd=14}else if(d>s.L)s.L=d;return}
  const inv=(p,h,m)=>h?0:p.on===-1?1:m.rl?1:m.dg?0:.22;
  for(let k=0;k<3&&d>s.L;k++){const nx=x/d,ny=y/d,nz=z/d,e=d-s.L;let wa=inv(a,ha,b),wb=inv(b,hb,a);if(k&&wa!==wb){if(wa>wb)wb=0;else wa=0}const w=wa+wb;if(!w)return;
    const ea=e*wa/w,eb=e*wb/w,ua=a.on===-1||b.rl,ub=b.on===-1||a.rl;a.x+=nx*ea;a.z+=nz*ea;if(ua)a.y+=ny*ea;b.x-=nx*eb;b.z-=nz*eb;if(ub)b.y-=ny*eb;
    if(k===0){const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny+(b.vz-a.vz)*nz;if(v>0){const p=v*wa/w,q=v*wb/w;a.vx+=nx*p;a.vz+=nz*p;b.vx-=nx*q;b.vz-=nz*q;if(a.on===-1)a.vy+=ny*p;if(b.on===-1)b.vy-=ny*q}}
    x=b.x-a.x;y=b.y-a.y;z=b.z-a.z;d=Math.sqrt(x*x+y*y+z*z)}}
