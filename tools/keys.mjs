// 진짜 키보드로 혼자 하기: 걷기·점프·캐릭터 바꾸기·버티기·끌어올리기·멈춤
export default async({ev,shot,wait,cmd})=>{const key=async(c,down,k=c)=>cmd('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',code:c,key:k}),hold=async(c,ms)=>{await key(c,1);await wait(ms);await key(c,0)},st=()=>ev('JSON.stringify(HJ.G.s.p.map(p=>({x:+p.x.toFixed(2),y:+p.y.toFixed(2),z:+p.z.toFixed(2),on:p.on,br:p.br,dg:p.dg})))').then(JSON.parse),ok=(n,v,x='')=>console.log(v?'통과':'!!! 실패',n,v?'':JSON.stringify(x));
  await wait(600);await shot('menu');await ev(`document.querySelector('[data-a=solo]').click()`);await wait(200);await shot('solo');await ev(`document.querySelector('[data-a=s0]').click()`);await wait(600);
  let a=await st(),b;for(const[c,k,v,n]of[['KeyW','z',1,'앞으로'],['KeyS','z',-1,'뒤로'],['KeyD','x',1,'오른쪽'],['KeyA','x',-1,'왼쪽'],['ArrowUp','z',1,'화살표 앞']]){a=await st();await hold(c,300);await wait(150);b=await st();ok(n,(b[0][k]-a[0][k])*v>.9,[a[0],b[0]])}
  // 화면에서도 오른쪽 글쇠가 오른쪽인지
  ok('화면 방향',await ev('HJ.view.screen(2,1,8)[0]>HJ.view.screen(-2,1,8)[0]'));
  await key('Space',1);await wait(220);b=await st();await key('Space',0);ok('점프',b[0].y>.8,b);await wait(700);await shot('hint');
  await ev(`HJ.play(HJ.newState(0,0),'solo')`);await wait(300);await key('KeyW',1);await wait(80);await key('Space',1);await wait(420);await key('Space',0);await wait(350);await key('KeyW',0);await wait(300);b=await st();ok('첫 건초에 오르기',b[0].y>1.4,b);
  await key('Tab',1);await key('Tab',0);a=await st();await hold('KeyD',250);b=await st();ok('바꿔서 토끼 걷기',b[1].x>a[1].x+.6&&Math.abs(b[0].x-a[0].x)<.1,b);ok('쉬는 여우는 저절로 버팀',b[0].br===1,b);
  // 끌어올리기: 여우를 첫 깃발 발판에, 토끼는 그 아래에
  const f=JSON.parse(await ev(`(()=>{HJ.play(HJ.newState(0,1),'solo');const s=HJ.G.s,p=s.p;p[1].z-=3.6;p[1].y-=3.6;p[1].on=-1;HJ.G.who=0;return JSON.stringify(p[0])})()`));await wait(500);await key('Tab',1);await key('Tab',0);await key('Space',1);await wait(900);await shot('hang');await wait(350);await shot('pull');await wait(1700);await key('Space',0);await wait(500);b=await st();ok('점프를 누르고 있으면 저절로 끌어올림',b[1].y>f.y-.1,b);await shot('pulled');
  await key('Escape',1);await key('Escape',0);await wait(250);await shot('pause');const t=await ev('HJ.G.s.t');await wait(400);ok('멈춤',t===await ev('HJ.G.s.t'));await ev(`document.querySelector('[data-a=flag]').click()`);await wait(1900);b=await st();ok('깃발로 돌아가기',Math.abs(b[0].y-f.y)<.2&&await ev('HJ.G.s.falls')===1,b);
  await ev(`HJ.G.s.cp=0;HJ.G.s.p.forEach(p=>{p.on=-1;p.y=9});0`);await wait(1500);
  await ev(`document.querySelector('#bPause').click()`);await wait(100);await ev(`document.querySelector('[data-a=leave]').click()`);await wait(300);await ev(`document.querySelector('[data-a=solo]').click()`);ok('이어서 오르기',await ev(`!!document.querySelector('[data-a=s1]')`));
  console.log('한 장 평균',await ev('HJ.view.avg.toFixed(1)'),'ms, 화질',await ev('HJ.view.pr'))}
