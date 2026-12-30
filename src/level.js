// 땅에서 하늘까지 앞으로 올라가는 장애물 길(그림 없이 숫자만). x 는 좌우, y 는 높이, z 는 앞쪽
export const PL=[],HOOK=[],SPIKE=[],WIND=[],COIN=[],FLAG=[],PLATE=[],SIGN=[],LIFT=[],ZONE=[],BALL=[];
const C={x:0,y:0,z:2},zi=()=>ZONE.length-1; // C: 바로 앞 장애물의 가운데 x, 윗면 높이, 앞쪽 끝
const put=(x,y,z,w,d,o={})=>{const q={i:PL.length,x,y,z,w,d,zn:zi(),...o};PL.push(q);return q};
// 다음 장애물: 틈 g, 오르는 높이 r, 옆으로 sx, 폭 w, 앞뒤 길이 d
const n=(g,r,sx,w,d,o)=>{C.x+=sx;C.y=Math.round((C.y+r)*100)/100;const q=put(C.x,C.y,C.z+g+d/2,w,d,o);C.z+=g+d;return q};
const coin=(g,h,sx=0)=>COIN.push({x:C.x+sx,y:C.y+h,z:C.z+g}),over=(h=1.2)=>{const q=PL[PL.length-1];COIN.push({x:q.x,y:q.y+h,z:q.z})};
const flag=big=>{const q=PL[PL.length-1];FLAG.push({x:q.x,y:q.y,z:q.z,on:q.i,big:!!big,zn:zi()})};
const sign=(k,side=-1)=>{const q=PL[PL.length-1];SIGN.push({x:q.ground?1.9:q.x+side*(q.w/2-.45),y:q.y,z:q.ground?1.2:q.z+q.d/2-.6,k,on:q.i})};
const hook=(g,h,sx,mv)=>HOOK.push({i:HOOK.length,x:C.x+sx,y:C.y+h,z:C.z+g,zn:zi(),...(mv?{mv}:{})});
const plate=()=>{const q=PL[PL.length-1];PLATE.push({i:PLATE.length,on:q.i,x:q.x,z:q.z+q.d/2-.75,w:1.1});return PLATE.length-1};
const lifts=(g,r,d,k)=>{const l=LIFT.length;LIFT.push({r:k});C.y+=r;for(const s of[1,-1])put(C.x-s*1.25,C.y,C.z+g+d/2,2.2,d,{lift:l,s});C.z+=g+d};
const ball=(h,len,a,per)=>{const q=PL[PL.length-1];BALL.push({x:q.x,y:q.y+h,z:q.z,len,a,per,zn:zi()})};
const zone=name=>ZONE.push({name,y:C.y,z:C.z});

zone('시골 마당');put(0,0,0,400,400,{ground:1});FLAG.push({x:0,y:0,z:0,on:0,big:true,zn:0});sign('move');
n(1.5,1.5,0,3.4,3);over();n(1,1.5,-2,3.2,3);over();n(1,1.4,1.2,5,5.4);sign('head');coin(-1.4,2.4);
n(-.8,3.6,0,5,4.4);flag();sign('pull');n(1.6,.9,-2.2,2.8,2.6);over();n(1.6,1.4,2.4,2.8,2.6);over();n(1.6,.9,1,3.4,3.4);sign('hook');
hook(2.8,2.3,0);coin(2.8,-1.2);n(6,-.8,0,4.2,4.6);flag();n(1.2,1.6,3,3,2.8);over();n(.8,1.7,-3,3,2.8);over();n(.8,1.7,3,3.6,3);
n(-.6,3.6,0,5.4,5);
zone('공사장');flag(1);n(2,1,0,2.8,2.6,{mv:[2.4,0,0,260]});over();n(2,1.1,0,4.4,4);const a=plate();sign('plate');n(1.7,1.6,0,2.4,2,{link:a});over();n(.9,1.6,0,3.2,2.6);
n(1,1,1.5,4.2,4);flag();n(.9,1.2,-1.5,3.4,4.6,{conv:-2.4});ball(5.2,4.1,2.9,230);sign('ball');over();n(1,1.2,0,3.2,3.4,{conv:-2});over();sign('lift');
lifts(1,.6,2.4,1.6);n(.4,3.2,0,4,3.2);flag();sign('crane');hook(2.1,2.6,0,[0,.6,10,420]);coin(5,-.8);coin(9,-.8);n(13.4,-.2,0,4.4,5.4);flag();
n(.9,1.7,-2,3,2.6);over();n(.6,1.7,2.5,2.8,2.4,{mv:[0,.8,0,200]});n(.6,2,-.5,5.4,5);
zone('눈 덮인 봉우리');flag(1);n(1.2,1.4,1.5,3.8,4,{ice:1});over();n(1.2,1.3,-2,3.8,4,{ice:1});over();sign('wind');{const z0=C.z+.3;n(1.4,1.4,1.5,3.2,2.8);over();n(1.6,1.2,-1.5,3.2,2.8);over();WIND.push({z0,z1:C.z+1,y0:C.y-5,y1:C.y+7,f:13,per:270,on:120})}
n(1.6,1.2,0,3.8,3.4);flag();n(1.4,.9,1.4,2.6,2.2,{cr:1});over();n(1.3,1,-1.6,2.8,2.4);over();n(1.3,1,1.6,2.6,2.2,{cr:1});over();n(1.2,1,-.8,3.8,3.4);flag();sign('chain');
hook(2.9,2.4,-.6);hook(7.7,3,.6);coin(4.9,-.2);coin(9.6,.4);n(10.6,-.2,0,4.2,4);flag();n(1.3,1.4,0,3.6,3.6);ball(5.2,4.1,2.8,220);
SPIKE.push({x:C.x,y:C.y-1.2,z:C.z+.45,w:3,d:.7});n(.9,0,0,3.6,3.2);coin(-.8,2.4);n(-.6,3.5,0,5.4,4.6);
zone('먹구름 속');flag(1);sign('spring');n(.5,.7,0,2.8,2.6,{spring:1});over(3.4);n(.1,3.6,.8,3.2,2.8);over();n(1,1,-1.4,3.6,4,{zap:[250,70,0]});over();n(1.2,1.2,1.5,3.6,4,{zap:[250,70,125]});over();
n(1.2,1.2,0,4.2,4);flag();const b=plate();n(1,1.7,-1,2.4,2,{link:b});over();n(.2,1.7,1,3.2,3);const c=plate();n(.6,1.7,1.4,2.4,2,{link:c});over();n(.3,1.7,-1.4,3.4,3);flag();
n(1.4,1.6,0,2.8,2.6,{mv:[0,1.8,0,240]});over(3);n(1.3,3.2,0,3.2,2.8);hook(2.2,2.6,0,[0,.5,10,400]);for(const g of[3.4,7,10.6])SPIKE.push({x:C.x,y:C.y-6.8,z:C.z+g,w:3.6,d:2.4,cloud:1});coin(5.4,-.6);coin(9.4,-.6);n(13.8,-.4,0,4.6,5);flag();
n(-.8,3.6,0,5.4,5);
zone('별 바다');flag(1);sign('low');n(2.5,2.8,-1.5,3.2,3);n(3.1,2.6,2,2.8,2.4,{cr:1});over();n(3.6,2.6,0,2.8,2.6,{mv:[1.8,0,0,280]});over();n(3.1,2.6,0,4,3.6);flag();
hook(3.1,3.6,-.6);hook(7.9,4.2,.6);hook(12.7,4.8,-.6);coin(5.5,.9);coin(10.3,1.6);coin(15,2.4);n(15.8,1.8,0,4.4,4);flag();
n(1.9,2.2,1.5,3.2,3,{zap:[310,80,0]});over();lifts(1.5,1.2,2.4,1.6);n(.4,3.8,0,3.8,3.4);ball(5.4,4.3,2.8,250);n(1,1.6,0,5,5.2);flag();sign('last');coin(-1,3.6);coin(0,5);
export const GOAL=n(-.6,5.6,0,11,9,{goal:1}).i;
export const TOP=C.y,LOWY=ZONE[4].y+.3,END=C.z;
