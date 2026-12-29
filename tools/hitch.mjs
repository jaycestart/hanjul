// 깃발에서 깃발로 옮겨 다니며 가장 오래 걸린 한 장을 잰다(새 구역에 들어설 때 멈칫하는지)
export default async({ev,wait})=>{await ev(`HJ.play(HJ.newState(0,0),'test');HJ.view.setPR(.8);HJ.view.lock=1;window.MX=0;window.LT=0;requestAnimationFrame(function f(t){if(LT)MX=Math.max(MX,t-LT);LT=t;requestAnimationFrame(f)});0`);await wait(3000);
  for(const n of[1,2])for(const k of[0,3,7,10,11,14,15,18]){await ev(`MX=0;HJ.play(HJ.newState(0,${k}),'test');0`);await wait(1300);console.log(n+'번째 깃발',k,'가장 긴 한 장',await ev('MX.toFixed(0)'),'ms')}}
