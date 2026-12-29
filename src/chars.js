// 여우와 토끼. 둥근 도형으로 빚고 코드로 움직인다. 발끝이 (0,0,0), 앞이 +z
import * as T from 'three';import {rimMat,furMat,SHELLS} from './mat.js';
const M=(c,o={})=>o.transparent?new T.MeshStandardMaterial({color:c,...o}):rimMat({color:c,roughness:.7,...o},.5),F=(c,l=.045)=>Object.assign(furMat(c,l),{fur:1});
const shadowM=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),lowB=new T.SphereGeometry(1,14,10);const ball=new T.SphereGeometry(1,24,17),cap=(r,l)=>new T.CapsuleGeometry(r,l,8,18);
const shells=g=>g.sh||=(()=>{const q=new T.InstancedBufferGeometry();q.index=g.index;for(const k of['position','normal','uv'])q.setAttribute(k,g.attributes[k]);q.setAttribute('sh',new T.InstancedBufferAttribute(Float32Array.from({length:SHELLS},(_,i)=>i/(SHELLS-1)),1));q.instanceCount=SHELLS;q.boundingSphere=new T.Sphere(new T.Vector3(),2);return q})(),mesh=(g,m,p,s)=>{const o=new T.Mesh(m.fur?shells(g):g,m);if(m.fur){const k=new T.Mesh(g===ball?lowB:g,shadowM);k.castShadow=true;o.add(k);o.castShadow=false}else o.castShadow=true;if(p)o.position.set(...p);if(s)o.scale.set(...(Array.isArray(s)?s:[s,s,s]));return o};
export const COLORS=[0xff8a3c,0x5aa9ff];
export function makeChar(kind){const fox=kind===0,fur=F(fox?0xee7426:0xf0edf4),pale=F(fox?0xfff0de:0xffffff,.03),dark=M(fox?0x4a2c25:0xd9d3e6),vest=M(fox?0x2f9c86:0x3f78e0,{roughness:.6}),blk=M(0x17131f,{roughness:.15}),pink=M(0xf59aa8),strap=M(0xffd35c,{roughness:.5});
  const root=new T.Group(),sq=new T.Group(),body=new T.Group(),head=new T.Group();root.add(sq);sq.add(body);
  body.position.y=.36;body.add(mesh(ball,M(fox?0xee7426:0xf0edf4),[0,.1,0],[.25,.27,.22]),mesh(ball,vest,[0,.13,0],[.268,.235,.24]),mesh(ball,M(fox?0xfff0de:0xffffff),[0,.04,.075],[.17,.18,.165]));
  const belt=mesh(new T.TorusGeometry(.245,.032,10,28),strap,[0,.02,0]);belt.rotation.x=Math.PI/2;belt.scale.y=.9;body.add(belt);
  const ring=mesh(new T.TorusGeometry(.05,.016,8,18),M(0xe8ecf5,{metalness:.8,roughness:.25}),[0,.03,.235]);body.add(ring);
  head.position.y=.42;body.add(head);head.add(mesh(ball,fur,[0,.17,0],[.31,.275,.275]));
  if(fox){head.add(mesh(ball,pale,[-.13,.1,.12],[.15,.13,.15]),mesh(ball,pale,[.13,.1,.12],[.15,.13,.15]),mesh(ball,pale,[0,.09,.24],[.1,.075,.12]),mesh(ball,blk,[0,.125,.355],[.046,.036,.034]))}
  else head.add(mesh(ball,pale,[0,.09,.2],[.13,.09,.1]),mesh(ball,pink,[0,.135,.312],[.034,.026,.024]));
  for(const x of[-.18,.18])head.add(mesh(ball,M(0xff9b8f,{transparent:true,opacity:.55}),[x*1.16,.09,.222],[.045,.03,.02]));
  const eyes=[];for(const x of[-.115,.115]){const e=new T.Group();e.position.set(x*1.03,.2,.262);e.rotation.y=x*2.4;e.add(mesh(ball,blk,null,[.042,.058,.026]),mesh(ball,new T.MeshBasicMaterial({color:0xffffff}),[.014,.022,.022],[.014,.016,.008]));head.add(e);eyes.push(e)}
  const ears=[];for(const x of[-1,1]){const e=new T.Group();e.position.set(x*(fox?.185:.11),fox?.34:.38,0);
    if(fox){e.add(mesh(new T.ConeGeometry(.115,.25,20),fur,[0,.08,0],[1,1,.6]),mesh(new T.ConeGeometry(.07,.17,18),dark,[0,.07,.035],[1,1,.45]));e.rotation.z=-x*.22}
    else{e.add(mesh(cap(.072,.26),fur,[0,.17,0],[1,1,.62]),mesh(cap(.04,.22),pink,[0,.17,.05],[1,1,.5]));e.rotation.z=-x*.16}head.add(e);ears.push(e)}
  const limb=(x,y,r,l,m,m2)=>{const g=new T.Group();g.position.set(x,y,0);g.add(mesh(cap(r,l),m,[0,-l/2,0]),mesh(ball,m2,[0,-l-.02,r*.35],[r*1.3,r*1.05,r*1.6]));return g};
  const arms=[-1,1].map(x=>{const a=limb(x*.235,.2,.058,.17,vest,fox?dark:pale);body.add(a);return a}),legs=[-1,1].map(x=>{const a=limb(x*.115,-.08,.075,.17,fur,fox?dark:pale);body.add(a);return a});
  const tail=new T.Group();tail.position.set(0,-.02,-.19);if(fox){const tf=F(0xee7426,.11),tp=F(0xfff0de,.1);tail.add(mesh(ball,tf,[0,.05,-.12],[.09,.09,.15]),mesh(ball,tf,[0,.13,-.28],[.135,.135,.19]),mesh(ball,tp,[0,.22,-.42],[.1,.1,.13]));tail.rotation.x=.5}else tail.add(mesh(ball,F(0xffffff,.09),[0,.02,-.05],.105));body.add(tail);
  {const pk=M(fox?0xe8b04a:0xe2574a,{roughness:.8}),q=new T.Group();q.position.set(0,.17,-.235);q.add(mesh(new T.CapsuleGeometry(.125,.1,10,22),pk,null,[1.05,.9,.62]),mesh(new T.CapsuleGeometry(.05,.2,8,16),M(fox?0x3f78c9:0x8a5c3a),[0,.16,0],null));q.children[1].rotation.z=Math.PI/2;for(const x of[-.12,.12]){const k=mesh(new T.TorusGeometry(.155,.022,8,22,Math.PI),strap,[x,.0,.09]);k.rotation.y=-Math.PI/2;q.add(k)}body.add(q)}
  let run=0,sqv=0,sqs=0,face=0,blink=2,wasG=1,vyP=0;const mix=(o,k,v,r)=>o[k]+=(v-o[k])*r;
  // st: 상태, q: {rx,ry(줄 방향)} , t: 시간
  function update(st,dt,t,mate){const r=1-Math.exp(-14*dt),g=st.on!==-1,hang=st.hk>=0,dg=st.dg,sp=Math.hypot(st.vx,st.vz);
    {let w=dg&&mate?Math.atan2(mate.dx,mate.dz):st.br&&st.rl&&mate?Math.atan2(mate.dx,mate.dz):st.f*Math.PI/4;w-=face;w-=Math.round(w/(Math.PI*2))*Math.PI*2;face+=w*(1-Math.exp(-13*dt))}root.rotation.y=face;
    if(g&&!wasG)sqv-=Math.min(5,1.5+Math.abs(vyP)*.28);if(!g&&wasG&&st.vy>5)sqv+=3.2;wasG=g;vyP=st.vy;
    sqv+=(-sqs*210-sqv*15)*dt;sqs=Math.max(-.35,Math.min(.35,sqs+sqv*dt));sq.scale.set(1-sqs*.5,1+sqs,1-sqs*.5);
    run+=sp*dt*2.7;const c=Math.sin(run),mv=g&&!st.rl?Math.min(1,sp/4):0;
    let lx=[c*.95*mv,-c*.95*mv],ax=[-c*.9*mv,c*.9*mv],az=[-.28,.28],by=.36+Math.abs(Math.cos(run))*.05*mv+(mv<.1&&g?Math.sin(t*2.4+kind)*.008:0),bx=mv*.14,hx=-mv*.08,rz=0;
    if(!g&&!hang&&!dg){const up=st.vy>0;ax=up?[-2.7,-2.7]:[-2.2,-2.2];az=up?[-.35,.35]:[-1.1,1.1];lx=up?[.6,-.5]:[-.35,.35];hx=up?-.18:.2}
    if(st.br&&st.rl){by=.27;bx=-.32;ax=[-1.35,-1.35];az=[.16,-.16];lx=[-.85,-.55];hx=.24;if(st.rl){const w=Math.sin(t*13);ax=[-1.35+w*.35,-1.35-w*.35];bx=-.36+w*.04}}
    if(hang){ax=[-3.05,-3.05];az=[-.1,.1];lx=[Math.sin(t*2)*.18,-Math.sin(t*2)*.18];hx=-.2}
    if(dg&&mate){bx=Math.min(.7,Math.atan2(Math.hypot(mate.dx,mate.dz),Math.max(.3,mate.dy))*.6);const w=st.rl?Math.sin(t*12)*.35:0;ax=[-2.95+w,-2.95-w];az=[.12,-.12];lx=[.25+Math.sin(t*3)*.25,-.1-Math.sin(t*3)*.25];hx=-.32}
    for(const i of[0,1]){mix(legs[i].rotation,'x',lx[i],r);mix(arms[i].rotation,'x',ax[i],r);mix(arms[i].rotation,'z',az[i],r)}
    mix(body.position,'y',by,r);mix(body.rotation,'x',bx,r);mix(sq.rotation,'z',rz,r);mix(head.rotation,'x',hx,r);
    const flop=Math.max(-1,Math.min(1,st.vy*.05));for(const e of ears)mix(e.rotation,'x',(fox?.1:.55)*-flop-(mv*.18),r*.5);mix(tail.rotation,'y',Math.sin(t*(g&&mv?11:3))*.28,r);mix(tail.rotation,'x',(fox?.5:0)+flop*.6,r*.5);
    blink-=dt;if(blink<0)blink=2+Math.random()*3;const b=blink<.12?.1:1;for(const e of eyes)e.scale.y=b}
  return{root,update,color:COLORS[kind]}}
