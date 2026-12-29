// 소리는 모두 코드로 만든다
let A,out,mus,sfx,nb,next=0,beat=0,zone=0,crk=0;export const vol={m:.5,s:.8};
export function initAudio(){if(A){if(A.state!=='running')A.resume();return}try{A=new(window.AudioContext||window.webkitAudioContext)()}catch{return}out=A.createDynamicsCompressor();out.connect(A.destination);mus=A.createGain();sfx=A.createGain();mus.connect(out);sfx.connect(out);setVol();nb=A.createBuffer(1,A.sampleRate,A.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;next=A.currentTime+.1;setInterval(sched,60)}
export function setVol(){if(A){mus.gain.value=vol.m*.42;sfx.gain.value=vol.s*.8}}
export const hush=p=>A&&(p?A.suspend():A.resume());export const setZone=z=>zone=z;
function tone(f,f2,d,g=.2,type='sine',at=0,bus=sfx){if(!A||A.state!=='running')return;const t=A.currentTime+at,o=A.createOscillator(),v=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.008);v.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(v);v.connect(bus);o.start(t);o.stop(t+d+.03)}
function noise(d,g,f,q=1,type='bandpass',f2){if(!A||A.state!=='running')return;const t=A.currentTime,s=A.createBufferSource(),b=A.createBiquadFilter(),v=A.createGain();s.buffer=nb;s.loop=true;b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=q;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(v);v.connect(sfx);s.start(t,Math.random()*.8);s.stop(t+d)}
export const S={
  jump:k=>{tone(k?360:300,k?760:640,.15,.13,'triangle')},boost:()=>{tone(300,1100,.25,.17,'triangle');noise(.2,.08,1200)},land:v=>{tone(150,60,.1,.05+v*.12,'sine');noise(.07,.03+v*.07,500)},
  grab:()=>{tone(900,1300,.08,.1,'square');noise(.05,.12,3200,3)},brace:()=>{noise(.08,.12,420);tone(170,120,.09,.09,'triangle')},
  reel:()=>{const n=performance.now();if(n-crk<110)return;crk=n;noise(.05,.1,1500+Math.random()*500,6);tone(240,210,.05,.05,'square')},hop:()=>{tone(420,980,.2,.15,'triangle')},taut:()=>{tone(200,120,.16,.12,'sawtooth');noise(.08,.08,900,4)},
  coin:()=>{tone(1047,1047,.1,.12,'triangle');tone(1568,1568,.3,.13,'triangle',.07)},flag:()=>[523,659,784,1047].forEach((f,i)=>tone(f,f,.35,.13,'triangle',i*.09)),
  fall:()=>{tone(620,110,.55,.16,'triangle')},zap:()=>{noise(.35,.2,2600,1,'highpass');tone(90,50,.3,.16,'sawtooth')},crack:()=>{noise(.16,.17,700,2);noise(.08,.1,2400,3)},spring:()=>{tone(180,900,.32,.2,'sine')},plate:()=>{tone(520,390,.08,.13,'square');tone(780,780,.14,.09,'triangle',.08)},wind:()=>noise(1.9,.13,500,.8,'bandpass',900),
  win:()=>[523,659,784,1047,784,1047,1319,1568].forEach((f,i)=>{tone(f,f,.5,.15,'triangle',i*.14);tone(f/2,f/2,.5,.08,'sine',i*.14)}),click:()=>tone(660,880,.06,.08,'triangle'),emote:()=>{tone(700,1000,.09,.11,'sine');tone(1000,1250,.1,.1,'sine',.09)}};
// 구역마다 가락과 빠르기가 다르다. 위로 갈수록 신비롭게
const Z=[{b:.25,s:[0,2,4,7,9],r:[48,53,45,55],w:'triangle'},{b:.215,s:[0,2,3,7,9],r:[45,50,43,48],w:'square'},{b:.27,s:[0,2,4,7,11],r:[52,48,45,47],w:'sine'},{b:.2,s:[0,3,5,7,10],r:[40,43,38,45],w:'triangle'},{b:.3,s:[0,2,4,6,9],r:[53,50,55,48],w:'sine'}];
const hz=n=>440*2**((n-69)/12);let mel=2;
function sched(){if(!A||A.state!=='running')return;if(next<A.currentTime-.5)next=A.currentTime+.05;while(next<A.currentTime+.2){const z=Z[zone]||Z[0],at=next-A.currentTime,bar=beat>>4,r=z.r[bar%4],i=beat%16;
  if(i%8===0)tone(hz(r-12),hz(r-12),z.b*7,.2,'sine',at,mus);if(i===0)for(const n of[0,2,3])tone(hz(r+12+z.s[n]),hz(r+12+z.s[n]),z.b*15,.045,'sine',at,mus);
  const h=Math.sin(beat*12.9898+bar%8*4.1)*43758.5453,q=h-Math.floor(h);if(i%4===0?q<.85:i%2===0?q<.55:q<.18){mel=Math.max(0,Math.min(9,mel+Math.floor(q*7.99)%5-2));const n=r+12+z.s[mel%5]+12*(mel/5|0);tone(hz(n),hz(n),z.b*2.6,z.w==='square'?.032:.075,z.w,at,mus)}
  next+=z.b;beat++}}
