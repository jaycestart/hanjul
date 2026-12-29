// 중계로만 이은 두 화면을 30초 동안 지켜본다: 끊김·재접속·기다림·어긋남
import fs from 'fs';const route=JSON.parse(fs.readFileSync(new URL('./route.json',import.meta.url)));
export default async({p,wait})=>{const[a,b]=p,until=async(q,x,s=30)=>{for(let i=0;i<s*5;i++){if(await q.ev(x))return true;await wait(200)}return false};
  await a.ev('HJ.act("host")');await until(a,'/^\\d{4}$/.test(HJ.G.code||"")');const code=await a.ev('HJ.G.code');await b.ev(`HJ.joinRoom('${code}')`);if(!await until(a,'HJ.G.peer')||!await until(b,'HJ.G.peer'))return console.log('들어가기 실패');
  for(const q of p)await q.ev(`{window.LOG=[];window.R2=${JSON.stringify(route[2])};HJ.G.auto=()=>{const G=HJ.G;return(R2[(G.s.t+2)%R2.length]||0)>>(G.me?7:0)&127};let e=0,pe=true,mx=0;setInterval(()=>{const G=HJ.G,r=G.roll;if(!r?.s)return;const g=r.s.t-r.conf;if(g>mx){mx=g;window.MX=mx}if(r.ep!==e||G.peer!==pe){LOG.push((performance.now()/1000).toFixed(1)+'s 판'+r.ep+' 연결'+G.peer+' t'+r.s.t+' 확정'+r.conf);e=r.ep;pe=G.peer}},20)}0`);
  await a.ev(`HJ.G.roll.begin(HJ.newState(0,2));HJ.play(HJ.G.roll.s,'net');HJ.G.peer=true;0`);await wait(30000);
  for(const[n,q]of[['방장',a],['손님',b]])console.log(n,await q.ev('JSON.stringify({t:HJ.G.s.t,ep:HJ.G.roll.ep,conf:HJ.G.roll.conf,가장늦음:window.MX,바로잡음:HJ.G.roll.fix,wait:document.querySelector("#wait").innerText,LOG})'));
  const c=await a.ev('Math.min(HJ.G.roll.conf,HJ.G.s.t)-40'),l=`(()=>{const h=HJ.G.roll.hist.get(${c});return h?JSON.stringify(h.p):'없음'})()`,[x,y]=await Promise.all([a.ev(l),b.ev(l)]);console.log(x===y&&x!=='없음'?'마지막 모습 같음':'!!! 다름 '+x+y)}
