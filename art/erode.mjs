// 산 지형을 진짜 강물처럼 깎아 만든다: 솟아오름 + 물길 침식(암시적 풀이) + 비탈 무너짐. 결과는 art/tmp/mount.f32
import fs from 'fs';const n=512,W=520,D=320,dx=W/n,dz=D/n,N=n*n,h=new Float64Array(N),up=new Float64Array(N);
let s=77;const R=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const g={},vn=(x,y,k)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),q=(p,r)=>g[`${k},${p},${r}`]??=R();return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v},fb=(x,y,k)=>vn(x,y,k)*.55+vn(x*2.1,y*2.1,k+1)*.3+vn(x*4.3,y*4.3,k+2)*.15,ss=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
const fix=new Uint8Array(N);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=-W/2+(i+.5)*dx,z=150+(j+.5)*dz,k=j*n+i,a=Math.abs(x)+(fb(z/40,x>0?1:9,20)-.5)*26,b=fb(x/95+7,z/95,30),val=ss(17,62,a),far=ss(345,420,z)*ss(-10,30,a+20),fr=ss(150,196,z+(fb(x/30,3,40)-.5)*24);
  const e=Math.max(val,far*.75)*fr;up[k]=e*(.35+1.25*ss(.3,.72,b));fix[k]=e<.02||j===0?1:0;h[k]=R()*.6+e*4*fb(x/30,z/30,50)}
const nb=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]],off=nb.map(([a,b])=>b*n+a),ln=nb.map(([a,b])=>Math.hypot(a*dx,b*dz)),rec=new Int32Array(N),rl=new Float64Array(N),A=new Float64Array(N),ord=new Uint32Array(N),key=new Float64Array(N);const T0=Date.now();
const IT=170,K=.085,m=.46,dt=1;for(let t=0;t<IT;t++){for(let k=0;k<N;k++){if(!fix[k])h[k]+=up[k]*dt;ord[k]=k;A[k]=1;rec[k]=k}
  // 웅덩이는 가장 낮은 이웃보다 살짝 높여 물이 빠지게 한다
  for(let q=0;q<2;q++)for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i;if(fix[k])continue;let lo=1e9;for(const o of off)lo=Math.min(lo,h[k+o]);if(h[k]<=lo)h[k]=lo+.01}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i;if(fix[k])continue;let b=0;for(let c=0;c<8;c++){const I=i+nb[c][0],J=j+nb[c][1];if(I<0||J<0||I>=n||J>=n)continue;const sl=(h[k]-h[k+off[c]])/ln[c];if(sl>b){b=sl;rec[k]=k+off[c];rl[k]=ln[c]}}}
  ord.sort((a,b)=>h[a]-h[b]);for(let q=N;q--;){const k=ord[q];if(rec[k]!==k)A[rec[k]]+=A[k]}
  for(let q=0;q<N;q++){const k=ord[q],r=rec[k];if(r===k||fix[k])continue;const f=K*Math.pow(A[k],m)*dt/rl[k];h[k]=(h[k]+f*h[r])/(1+f);const mx=h[r]+rl[k]*1.45;if(h[k]>mx)h[k]+=(mx-h[k])*.75}
  if(t%2===0)for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i;if(!fix[k])key[k]=h[k]+.035*(h[k-1]+h[k+1]+h[k-n]+h[k+n]-4*h[k])}else continue;for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i;if(!fix[k])h[k]=key[k]}}
let mx=0;for(const v of h)mx=Math.max(mx,v);console.log('가장 높은 곳',mx.toFixed(1),((Date.now()-T0)/1000).toFixed(0)+'초');fs.writeFileSync('art/tmp/mount.f32',Buffer.from(new Float32Array([...h,...A]).buffer));
