// 재질: 사진 무늬 25겹에서 골라 입힌다. 꼭짓점마다 무늬 번호·좌표(tx)를 갖고 있어 한 재질로 모두 그린다
import * as T from 'three';import {A} from './assets.js';import {PHONE} from './phone.js';export {PHONE};
const rnd=(s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(5);
// 이어 붙여도 티가 안 나는 잡음 그림. R 큰 얼룩, G 잔무늬, B 알갱이, A 겹친 것
export const noiseTex=(()=>{const N=256,d=new Uint8Array(N*N*4),lay=n=>{const g=Float32Array.from({length:n*n},rnd);return(x,y)=>{x=x/N*n;y=y/N*n;const i=x|0,j=y|0,a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),q=(p,r)=>g[(p%n)+(r%n)*n];return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v}},L=[8,16,32,64,128].map(lay);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=L.map(f=>f(x,y)),i=(y*N+x)*4;d[i]=255*(v[0]*.55+v[1]*.3+v[2]*.15);d[i+1]=255*(v[2]*.45+v[3]*.35+v[4]*.2);d[i+2]=255*rnd();d[i+3]=255*(v[0]*.4+v[1]*.27+v[2]*.17+v[3]*.1+v[4]*.06)}
  const t=new T.DataTexture(d,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();
export const matte=o=>{delete o.roughness;delete o.envMapIntensity;return new T.MeshLambertMaterial(o)};
export const U={uAmb:{value:new T.Color(.3,.3,.3)},uT:{value:0},uNz:{value:noiseTex},uRim:{value:new T.Color(1,1,1)},uWind:{value:0},uBl:{value:new T.Vector4()},mC:{value:null},mN:{value:null},uSn:{value:0}};
export const useAssets=()=>{U.mC.value=A.matC;U.mN.value=A.matN};
// 무늬 이름 → {l 번호, t 한 장이 덮는 길이, tri 세 방향에서 비춤(바위), g 결 방향, m 쇠 느낌, r 거칠기 배율}
export const MT={conc:{l:0,t:2.2},cwall:{l:1,t:3},asph:{l:2,t:3},brick:{l:3,t:1.5},rbrick:{l:4,t:2},corr:{l:5,t:1.5,g:'v',m:.25,r:.8},paint:{l:6,t:2.4,m:.15,r:.75},rust:{l:7,t:2,m:.2},tread:{l:8,t:.95,m:.75,r:.8},plank:{l:9,t:1.7,g:'v'},plankb:{l:10,t:2.2,g:'u'},bark:{l:11,t:1.5,g:'v'},straw:{l:12,t:1,g:'v'},tile:{l:13,t:2.4,g:'v'},plas:{l:14,t:3},grass:{l:15,t:2.6},dirt:{l:16,t:2.6},leaf:{l:17,t:3},snow:{l:18,t:3.4,r:.85},rock:{l:19,t:2.6,tri:1},cliff:{l:20,t:6,tri:1},moon:{l:21,t:3,tri:1},cloth:{l:22,t:.7},dplas:{l:23,t:3},steel:{l:24,t:1.2,m:.9,r:.72},flat:{l:24,t:1.2},gloss:{l:24,t:1.2,r:.35},rub:{l:0,t:1.2,r:1}};
// 재질마다 셰이더에 조각을 끼운다
export function patch(m,{vHead='',vPos='',vEnd='',fHead='',fCol='',fRough='',fMetal='',fNorm='',fEnd='',key}){
  const after=(s,k,t)=>s.replace(`#include <${k}>`,()=>`#include <${k}>\n${t}`);
  if(m.isMeshLambertMaterial)fEnd='outgoingLight+=diffuseColor.rgb*uAmb*(.62+.38*vWN.y);'+fEnd;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);let v=s.vertexShader,f=s.fragmentShader;
    v=v.replace('void main() {',()=>'uniform float uT,uWind;varying vec3 vO,vON,vWN,vWP;\n'+vHead+'\nvoid main() {');
    v=after(v,'begin_vertex','vO=position;vON=normal;{mat3 q=mat3(modelMatrix);\n#ifdef USE_INSTANCING\nq=q*mat3(instanceMatrix);\n#endif\nvWN=normalize(q*normal);}\n'+vPos);
    v=after(v,'project_vertex','{vec4 w=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;\n#endif\nvWP=(modelMatrix*w).xyz;}\n'+vEnd);
    f=f.replace('void main() {',()=>'uniform float uT,uSn;uniform sampler2D uNz;uniform highp sampler2DArray mC,mN;uniform vec3 uRim,uAmb;uniform vec4 uBl;varying vec3 vO,vON,vWN,vWP;\nvec3 bumpN(vec3 n,float h,float k){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),r=cross(b,n),q=cross(n,a);float d=dot(a,r);return normalize(abs(d)*n-k*sign(d)*(dFdx(h)*r+dFdy(h)*q));}\nvec3 mapN(vec3 n,vec2 uv,vec2 m){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);vec2 c=dFdx(uv),d=dFdy(uv);vec3 p=cross(b,n),q=cross(n,a),t=p*c.x+q*d.x,u=p*c.y+q*d.y;float k=max(dot(t,t),dot(u,u));k=k>0.?inversesqrt(k):0.;return normalize(t*k*m.x+u*k*m.y+n);}\n'+fHead+'\nvoid main() {');
    f=after(f,'color_fragment',fCol);f=after(f,'roughnessmap_fragment',fRough);f=after(f,'metalnessmap_fragment',fMetal);f=after(f,'normal_fragment_maps',fNorm);
    f=f.replace('#include <opaque_fragment>',()=>fEnd+'\n#include <opaque_fragment>');s.vertexShader=v;s.fragmentShader=f};
  m.customProgramCacheKey=()=>key;return m}
// 장애물·건물 재질. vT=(좌표 xy | 배율, 번호+거칠기, 세방향+쇠느낌)
export const kitMat=(o={},key='kit')=>patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.8,...o}),{key,vHead:'attribute vec4 tx;varying vec4 vT;',vPos:'vT=tx;',fHead:'varying vec4 vT;vec3 gN,gW;float gTri,gR,gM;',
  fCol:`{float L=floor(vT.z+.001);gR=fract(vT.z+.001)*2.;gTri=step(1.,vT.w+.001);gM=fract(vT.w+.001);vec2 dx=dFdx(vT.xy),dy=dFdy(vT.xy);vec3 P=vWP,px=dFdx(P),py=dFdy(P);vec3 c;
   if(gTri<.5){c=textureGrad(mC,vec3(vT.xy,L),dx,dy).rgb;gN=textureGrad(mN,vec3(vT.xy,L),dx,dy).rgb;}
   else{float k=vT.x;vec3 b=pow(abs(normalize(vWN)),vec3(5.));b/=b.x+b.y+b.z;c=vec3(0.);gN=vec3(0.);gW=vec3(0.);
    if(b.x>.03){c+=b.x*textureGrad(mC,vec3(P.zy*k,L),px.zy*k,py.zy*k).rgb;vec3 n=textureGrad(mN,vec3(P.zy*k,L),px.zy*k,py.zy*k).rgb;gN.z+=b.x*n.z;gW+=b.x*vec3(0.,n.y-.5,n.x-.5);}
    if(b.y>.03){c+=b.y*textureGrad(mC,vec3(P.xz*k,L),px.xz*k,py.xz*k).rgb;vec3 n=textureGrad(mN,vec3(P.xz*k,L),px.xz*k,py.xz*k).rgb;gN.z+=b.y*n.z;gW+=b.y*vec3(n.x-.5,0.,n.y-.5);}
    if(b.z>.03){c+=b.z*textureGrad(mC,vec3(P.xy*k,L),px.xy*k,py.xy*k).rgb;vec3 n=textureGrad(mN,vec3(P.xy*k,L),px.xy*k,py.xy*k).rgb;gN.z+=b.z*n.z;gW+=b.z*vec3(n.x-.5,n.y-.5,0.);}}
   float m=texture2D(uNz,P.xz*.021+P.y*.013).a;c*=.80+.4*m;diffuseColor.rgb*=c;}`,
  fRough:'roughnessFactor=clamp(gN.z*gR,.06,1.);',fMetal:'metalnessFactor=gM;',
  fNorm:'normal=gTri<.5?mapN(normal,vT.xy,(gN.xy-.5)*2.):normalize(normal+(viewMatrix*vec4(gW*2.4,0.)).xyz);'});
// 눈에 띄는 것(고리·별·깃발)
export const rimMat=(o,k=.6)=>patch(new T.MeshStandardMaterial(o),{key:'rim',fEnd:'{float f=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=uRim*f*.10;}'});
// 그림 판(나무·풀·구름)에 쓰는 안개
export const FOG={fogC:{value:new T.Color()},fogD:{value:.004},sunC:{value:new T.Color(1,1,1)},ambC:{value:new T.Color(1,1,1)}};
