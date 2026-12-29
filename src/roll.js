// 되감기 방식 온라인: 두 기기가 같은 물리를 돌리고 누른 단추만 주고받는다.
// 친구 단추가 늦게 오면 그때로 돌아가 다시 계산한다. 방장이 가끔 확정된 모습을 보내 어긋남을 바로잡는다.
import {step,clone,pack,unpack} from './sim.js';
const KEEP=180,DELAY=2,MAXAHEAD=100;
export class Roll{
  constructor(me,send,relay){this.me=me;this.send=send;this.relay=relay||(()=>false);this.ep=0;this.s=null;this.fix=0;this.err=[[0,0,0],[0,0,0]]}
  // 두 기기가 같은 모습에서 다시 시작한다 (시작·재접속)
  reset(state,ep){this.s=clone(state);this.ep=ep;const t=this.s.t;this.t0=t;this.hist=new Map();this.inp=[new Map(),new Map()];for(const m of this.inp)for(let k=t;k<t+DELAY;k++)m.set(k,0);this.sent=t+DELAY-1;this.conf=t+DELAY-1;this.last=0;this.adv=0;this.radv=0;this.back=Infinity;this.n=0;this.checked=t;this.wait=0;this.skip=0;this.rem=t;this.fulls=[];this.err=[[0,0,0],[0,0,0]]}
  begin(state){this.reset(state,this.ep+1);this.send({t:'go',e:this.ep,s:JSON.parse(pack(state))})}
  take(o){
    if(o.t==='go'){this.reset(unpack(o.s),o.e);return'go'}
    if(!this.s||o.e!==this.ep)return;
    if(o.t==='i'){const m=this.inp[1-this.me];for(let i=0;i<o.b.length;i++){const k=o.f+i;if(k<=this.conf)continue;const used=k<this.s.t?this.guess(k):null;m.set(k,o.b[i]);this.conf=k;if(used!==null&&used!==o.b[i])this.back=Math.min(this.back,k)}this.rem=o.k;this.radv=o.a;this.adv=this.s.t-o.k}
    else if(o.t==='c')this.fulls.push(o)}
  guess(k){const m=this.inp[1-this.me];return m.has(k)?m.get(k):m.get(this.conf)??0}
  one(){const s=this.s,k=s.t;this.hist.set(k,clone(s));this.hist.delete(k-KEEP);const a=this.inp[this.me].get(k)??0,b=this.guess(k);this.me?step(s,b,a):step(s,a,b)}
  again(k,from){const to=this.s.t,old=this.s.p.map(p=>[p.x,p.y,p.z]);if(from)this.s=clone(from);else{const h=this.hist.get(k);if(!h)return;this.s=clone(h)}while(this.s.t<to)this.one();
    // 다시 계산해서 자리가 바뀌면 그림은 조금씩 따라가게 한다
    this.s.p.forEach((p,i)=>{const dx=old[i][0]-p.x,dy=old[i][1]-p.y,dz=old[i][2]-p.z,e=this.err[i];if(dx*dx+dy*dy+dz*dz<9){e[0]+=dx;e[1]+=dy;e[2]+=dz}else e[0]=e[1]=e[2]=0})}
  // 한 박자 나아간다. 친구 소식이 너무 오래 없으면 기다린다(false)
  tick(bits){
    if(this.fulls.length&&this.me){const o=this.fulls[0];if(o.k<=this.conf&&o.k<=this.s.t){this.fulls.shift();if(this.back<=o.k){this.again(this.back);this.back=Infinity}const h=o.k===this.s.t?this.s:this.hist.get(o.k);if(h&&pack(h)!==JSON.stringify(o.s)){this.fix++;this.again(o.k,unpack(o.s))}}}
    if(this.back<this.s.t)this.again(this.back);this.back=Infinity;
    const k=this.s.t;if(k-this.conf>MAXAHEAD){this.wait++;this.flush(true);return false}this.wait=0;
    // 앞서가는 쪽이 조금 쉬어 두 기기의 시계를 맞춘다
    const gap=(this.adv-this.radv)/2;if(++this.skip>(gap>8?1:12)&&gap>1){this.skip=0;this.flush();return true}
    this.inp[this.me].set(k+DELAY,bits);this.inp[0].delete(k-KEEP);this.inp[1].delete(k-KEEP);this.one();this.flush();
    // 확정된 때의 모습(양쪽 단추를 모두 아는 가장 최근)을 방장이 보낸다
    if(!this.me&&this.s.t-this.checked>=90){const c=Math.min(this.conf,this.s.t-1),h=this.hist.get(c);if(h&&c>this.checked-60){this.checked=this.s.t;this.send({t:'c',e:this.ep,k:c,s:JSON.parse(pack(h))})}}
    return true}
  flush(slow){if(++this.n<(this.relay()?8:slow?6:2))return;this.n=0;const b=[],m=this.inp[this.me];let k=this.sent+1;while(m.has(k))b.push(m.get(k++));this.send({t:'i',e:this.ep,f:this.sent+1,b,k:this.s.t,a:this.adv});this.sent=k-1}
}
