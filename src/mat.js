// 재질: 무늬와 오톨도톨함(그림 파일 없이 잡음으로), 테두리 빛, 보송한 털
import * as T from 'three';
const rnd=(s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(5);
// 이어 붙여도 티가 안 나는 잡음 그림. R 큰 얼룩, G 잔무늬, B 알갱이, A 겹친 것
export const noiseTex=(()=>{const N=256,d=new Uint8Array(N*N*4),lay=n=>{const g=Float32Array.from({length:n*n},rnd);return(x,y)=>{x=x/N*n;y=y/N*n;const i=x|0,j=y|0,a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),q=(p,r)=>g[(p%n)+(r%n)*n];return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v}},L=[8,16,32,64,128].map(lay);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=L.map(f=>f(x,y)),i=(y*N+x)*4;d[i]=255*(v[0]*.55+v[1]*.3+v[2]*.15);d[i+1]=255*(v[2]*.45+v[3]*.35+v[4]*.2);d[i+2]=255*rnd();d[i+3]=255*(v[0]*.4+v[1]*.27+v[2]*.17+v[3]*.1+v[4]*.06)}
  const t=new T.DataTexture(d,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();
// 무광 재질은 가벼운 셰이더(Lambert)로, 둘레 빛은 uAmb 로 흉내 낸다
export const matte=o=>{delete o.roughness;delete o.envMapIntensity;return new T.MeshLambertMaterial(o)};
export const U={uAmb:{value:new T.Color(.3,.3,.3)},uT:{value:0},uNz:{value:noiseTex},uRim:{value:new T.Color(1,1,1)},uWind:{value:0},uBl:{value:new T.Vector4()}};
// 재질마다 셰이더에 조각을 끼운다
export function patch(m,{vHead='',vPos='',vEnd='',fHead='',fCol='',fRough='',fMetal='',fNorm='',fEnd='',key}){
  const after=(s,k,t)=>s.replace(`#include <${k}>`,()=>`#include <${k}>\n${t}`);
  if(m.isMeshLambertMaterial)fEnd='outgoingLight+=diffuseColor.rgb*uAmb*(.62+.38*vWN.y);'+fEnd;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);let v=s.vertexShader,f=s.fragmentShader;
    v=v.replace('void main() {',()=>'uniform float uT,uWind;varying vec3 vO,vON,vWN,vWP;\n'+vHead+'\nvoid main() {');
    v=after(v,'begin_vertex','vO=position;vON=normal;{mat3 q=mat3(modelMatrix);\n#ifdef USE_INSTANCING\nq=q*mat3(instanceMatrix);\n#endif\nvWN=normalize(q*normal);}\n'+vPos);
    v=after(v,'project_vertex','{vec4 w=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;\n#endif\nvWP=(modelMatrix*w).xyz;}\n'+vEnd);
    f=f.replace('void main() {',()=>'uniform float uT;uniform sampler2D uNz;uniform vec3 uRim,uAmb;uniform vec4 uBl;varying vec3 vO,vON,vWN,vWP;\nvec3 bumpN(vec3 n,float h,float k){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),r=cross(b,n),q=cross(n,a);float d=dot(a,r);return normalize(abs(d)*n-k*sign(d)*(dFdx(h)*r+dFdy(h)*q));}\n'+fHead+'\nvoid main() {');
    f=after(f,'color_fragment',fCol);f=after(f,'roughnessmap_fragment',fRough);f=after(f,'metalnessmap_fragment',fMetal);f=after(f,'normal_fragment_maps',fNorm);
    f=f.replace('#include <opaque_fragment>',()=>fEnd+'\n#include <opaque_fragment>');s.vertexShader=v;s.fragmentShader=f};
  m.customProgramCacheKey=()=>key;return m}
const RIM=k=>`{float f=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=uRim*f*${k.toFixed(2)}*(.3+.7*saturate(vWN.y*.6+.4));}`;
// 장애물 재질: 꼭짓점마다 결 번호(ft)를 갖는다. 0 매끈, 1 짚, 2 나무(옆결), 3 칠한 쇠, 4 돌·벽돌, 5 구름, 6 나무(앞결), 7 눈, 8 반짝이는 쇠
export const kitMat=(o={},key='kit')=>patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.8,...o}),{key,vHead:'attribute float ft;varying float vF;',vPos:'vF=ft;',fHead:'varying float vF;float gN;',
  fCol:`{vec3 b=abs(vON);b*=b;b/=b.x+b.y+b.z;vec3 q=vWP;float k=floor(vF+.5);q=k==2.?q*vec3(.07,1.,1.):k==6.?q*vec3(1.,1.,.07):k==1.?q*vec3(.16,1.6,1.6):k==4.?q*.55:k==7.||k==5.?q*.2:q*.35;
   vec4 n=texture2D(uNz,q.zy)*b.x+texture2D(uNz,q.xz)*b.y+texture2D(uNz,q.xy)*b.z;float a=k==2.||k==6.?.42:k==1.?.5:k==4.?.36:k==3.?.14:k==8.?.1:.08;gN=k==3.||k==8.?n.r:n.g*.7+n.r*.3;diffuseColor.rgb*=1.+(gN-.5)*2.*a;
   if(k==3.){float w=smoothstep(.66,.8,n.a+n.g*.25);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.24,.18),w*.4);}}`,
  fRough:'{float k=floor(vF+.5);roughnessFactor=k==3.?.42+.3*gN:k==8.?.22+.2*gN:k==7.?.62:k==0.?.5:.86;}',fMetal:'{float k=floor(vF+.5);metalnessFactor=k==3.?.12:k==8.?.8:0.;}',
  fNorm:'{float k=floor(vF+.5);normal=bumpN(normal,gN,k==1.?.05:k==2.||k==6.?.035:k==4.?.05:k==7.?.05:.006);}',fEnd:RIM(.42)});
// 눈에 띄는 것(고리·별·깃발)과 캐릭터 옷: 테두리 빛만
export const rimMat=(o,k=.6)=>patch(new T.MeshStandardMaterial(o),{key:'rim'+k,fEnd:RIM(k)});
// 털: 겹겹이 부풀린 껍질에 가는 가닥만 남긴다
export const PHONE=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)||matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches&&Math.min(screen.width,screen.height)<900,SHELLS=PHONE?6:10;
export const furMat=(c,len)=>patch(matte({color:c,alphaToCoverage:true}),{key:'fur'+len,vHead:'attribute float sh;varying float vH;varying vec3 vC;',
  vPos:`vH=sh;vC=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));`,
  vEnd:`{vec3 g=(viewMatrix*vec4(0.,-1.,0.,0.)).xyz;mvPosition.xyz+=(normalize(transformedNormal)+g*vH*.45)*vH*${len.toFixed(3)};gl_Position=projectionMatrix*mvPosition;vViewPosition=-mvPosition.xyz;}`,
  fHead:'varying float vH;varying vec3 vC;float hs(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}',
  fCol:'{vec3 p=vC*46.,i=floor(p),f=fract(p)-.5;float h=.45+.55*hs(i),r=length(f+(vec3(hs(i+3.),hs(i+7.),hs(i+11.))-.5)*.5),e=max(fwidth(vC.x)+fwidth(vC.y)+fwidth(vC.z),1e-4)*30.,a=smoothstep(.12+e,.12-e,r-.6*(1.-vH/h*.8))*step(vH,h);if(vH>.01){if(a<.08)discard;diffuseColor.a=a;}float v=mix(.92+.16*hs(i+17.),1.,min(1.,e));diffuseColor.rgb*=mix(.72,1.08,vH)*v;}',
  fEnd:RIM(.55)});
// 구름: 위는 밝고 아래는 그늘지는 뭉게구름
export const cloudMat=()=>patch(matte({alphaToCoverage:true}),{key:'cloud',vHead:'uniform sampler2D uNz;',vPos:'{vec3 p=(instanceMatrix*vec4(position,1.)).xyz;float a=texture2D(uNz,p.xy*.034+p.z*.017).a+texture2D(uNz,p.zy*.031+p.x*.013).a-1.,b=texture2D(uNz,p.xz*.1+p.y*.06).g-.5;transformed+=normal*(a*.8+b*.12);}',
  fCol:'{float n=texture2D(uNz,vWP.xy*.035+vWP.z*.021).a;n=n*.7+.3*texture2D(uNz,vWP.zy*.028+vWP.x*.02).a;float k=smoothstep(-.8,.5,vWN.y+(n-.5)*1.1);diffuseColor.rgb*=mix(uBl.rgb,vec3(1.),k);gCl=n;float e=dot(normalize(vNormal),normalize(vViewPosition));diffuseColor.a=smoothstep(.0,.62,e+(texture2D(uNz,vWP.xy*.07+vWP.z*.04).a-.5)*.5);if(diffuseColor.a<.1)discard;}',fHead:'float gCl;',fNorm:'normal=normalize(mix(normal,(viewMatrix*vec4(-.25,1.,0.,0.)).xyz,.45));',
  fEnd:'{float f=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.2);outgoingLight+=(uRim*.5+.12)*f*(.25+.75*saturate(vWN.y*.6+.5));outgoingLight+=uBl.w*vec3(.75,.85,1.3)*(.6+.4*gCl);}'});
