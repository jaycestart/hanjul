// 구역마다 화면을 찍는다. 자동 등반 길(route.json)을 되풀이해서 실제 움직임 그대로. PART=0..3 으로 나눠 동시에 돌린다
import fs from 'fs';const route=JSON.parse(fs.readFileSync(new URL('./route.json',import.meta.url)));
export default async({ev,shot,wait})=>{const P=+(process.env.PART||0),set=[[0,1,2,3,4],[5,6,7,8,9],[10,11,12,13,14],[15,16,17,18]][P];
  if(!P){await wait(700);await shot('menu')}
  await ev(`HJ.G.hold=true`);let now=10;
  for(const k of set){const r=route[k];if(!r)continue;await ev(`{const s=HJ.newState(0,${k});HJ.play(s,'test');HJ.G.R=${JSON.stringify(r)};0}`);
    const at=[.3,.62,.93].map(f=>f*r.length|0);let i=0;for(const e of at){now+=20;await ev(`{const {G,frame}=HJ;for(let i=${i};i<${e};i++){window.__in=G.R[i];HJ.go(G.R[i]);frame(1/60,${now}+i/60,i>${e}-90)}0}`);i=e;await wait(120);console.log('깃발',k,await ev('(({ms,avg,pr,R})=>[ms.toFixed(1)+"ms",R.info.render.calls,(R.info.render.triangles/1e6).toFixed(2)+"M"].join(" "))(HJ.view)'));await shot(`z${String(k).padStart(2,'0')}_${at.indexOf(e)}`)}}}
