import {makeView} from './view.js';import {PHONE,useAssets} from './mat.js';import {load} from './assets.js';import {Roll} from './roll.js';import {LINK} from './link.js';import {S,initAudio,setVol,vol,setZone,hush} from './audio.js';
import {PL,COIN,FLAG,SIGN,ZONE,TOP,HOOK} from './level.js';import {account,ACC} from './account.js';import {newState,step,clone,HEAD,RE,zapOn,BITS,MASK,CRK} from './sim.js';import {buddy,newBuddy} from './buddy.js';
const $=i=>document.getElementById(i),KEY='hanjul3';let sv={cp:0,hard:0,c:[],t:0,falls:0,best:{},free:1,one:{cp:0,c:[],t:0,falls:0,best:{}},m:.5,s:.8};try{sv={...sv,...JSON.parse(localStorage[KEY]||'{}')}}catch{}sv.one={cp:0,c:[],t:0,falls:0,best:{},...sv.one};const slot=o=>o?sv.one:sv;vol.m=sv.m;vol.s=sv.s;const store=()=>{try{localStorage[KEY]=JSON.stringify(sv)}catch{}ACC.touch()};
try{await load(k=>$('ldp').textContent=Math.round(k*100)+'%')}catch(e){$('ldp').textContent='그림을 받지 못했어요. 인터넷을 확인하고 새로 고쳐 주세요.';throw e}useAssets();await new Promise(r=>setTimeout(r,30));
const view=makeView($('cv')),NAMES=['주황','파랑'];
const G={s:newState(0,0),prev:null,mode:'menu',me:0,who:0,roll:null,link:null,host:false,peer:false,paused:false,acc:0,fx:null,down:0,auto:null,ai:newBuddy(),job:''};
// ---- 입력 ----
const duo=()=>G.mode==='solo'&&!G.s.one; // 컴퓨터 친구와 함께일 때만
const K={ArrowLeft:1,KeyA:1,ArrowRight:2,KeyD:2,ArrowUp:32,KeyW:32,ArrowDown:64,KeyS:64,Space:4,KeyR:16},on=new Set();
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;initAudio();if(e.code==='Escape'){if(G.mode!=='menu'&&!G.over)G.paused?resume():pause();return}if(G.mode==='menu'||G.paused||G.over)return;if(K[e.code]||e.code==='Tab')e.preventDefault();if(e.repeat)return;if(K[e.code])on.add(e.code);if(e.code==='Space')tap=1;if((e.code==='Tab'||e.code==='KeyQ')&&duo())swap();if(e.code==='KeyE'&&duo())stay();if(/^Digit[1-4]$/.test(e.code))talk(+e.code[5]-1);document.body.classList.remove('touch');pads()});
addEventListener('keyup',e=>on.delete(e.code));addEventListener('blur',()=>on.clear());
let tap=0,wasU=0; // 화면 한 장보다 짧게 누르거나 뗐다 다시 눌러도 점프를 놓치지 않게
const touches=new Map();let tbits=0,stick=null;const pad=$('pad'),sB=$('stick'),sK=$('knob');
// 조이스틱은 왼쪽 절반에서 손가락이 처음 닿은 자리에 나타나고, 떼면 사라진다
const steer=t=>{const r=sB.getBoundingClientRect(),R=r.width/2;let x=(t.clientX-stick.x)/R,y=(t.clientY-stick.y)/R;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}sK.style.transform=`translate(${x*R*.62}px,${y*R*.62}px)`;let b=0;if(l>.24){const a=Math.round(Math.atan2(x,-y)/(Math.PI/4))&7;b=[32,34,2,66,64,65,1,33][a]}return b};
const feel=e=>{e.preventDefault();initAudio();for(const t of e.changedTouches){const end=e.type==='touchend'||e.type==='touchcancel';if(stick?.id===t.identifier||e.type==='touchstart'&&!stick&&e.currentTarget.classList.contains('l')){if(end){stick=null;sB.classList.remove('on');sK.style.transform='';touches.delete(t.identifier);continue}if(!stick){stick={id:t.identifier,x:t.clientX,y:t.clientY};sB.style.left=t.clientX+'px';sB.style.top=t.clientY+'px';sB.classList.add('on')}touches.set(t.identifier,steer(t));continue}
  if(end)touches.delete(t.identifier);else{const el=document.elementFromPoint(t.clientX,t.clientY)?.closest?.('[data-b]');touches.set(t.identifier,el?+el.dataset.b:0);if(e.type==='touchstart'&&el?.dataset.b==='4')tap=1}}tbits=0;for(const b of touches.values())tbits|=b;for(const b of pad.querySelectorAll('[data-b]'))b.classList.toggle('on',!!(tbits&+b.dataset.b))};
for(const t of['touchstart','touchmove','touchend','touchcancel'])for(const q of pad.querySelectorAll('.l,.r'))q.addEventListener(t,feel,{passive:false});
const pads=()=>{const t=document.body.classList.contains('touch');pad.hidden=!t||G.mode==='menu'||G.paused||!!G.over;$('pSwap').hidden=$('pStay').hidden=!duo();$('pad').querySelector('[data-b="4"] small').textContent=G.s.one?'두 번 뛰기':'줄 오르기'};
addEventListener('touchstart',()=>{initAudio();if(!document.body.classList.contains('touch')){document.body.classList.add('touch');pads()}},{passive:true});addEventListener('pointerdown',initAudio);if(PHONE)document.body.classList.add('touch');
document.addEventListener('contextmenu',e=>e.preventDefault());
$('pSwap').onclick=()=>swap();$('pStay').onclick=()=>stay();$('bPause').onclick=()=>pause();
const bits=()=>{if(G.auto)return G.auto();if(G.paused||G.over)return 0;let b=tbits;for(const k of on)b|=K[k];if(tap){if(wasU)b&=~4;else{b|=4;tap=0}}wasU=b&4;if(G.toFlag>0){G.toFlag--;b|=RE}return b};
// 혼자 하기: 옆 사람은 컴퓨터가 움직인다. 바꾸면 내가 옆 사람이 되고, 기다려를 누르면 그 자리에 선다
const stayUI=()=>{$('pStay').textContent=G.ai.stay?'따라와':'기다려'},stay=()=>{G.ai.stay=G.ai.stay?0:1;G.ai.pl=null;S.click();stayUI();bubble(1-G.who,G.ai.stay?'여기서 기다릴게':'같이 갈게!')};
const swap=()=>{G.who=1-G.who;G.ai=newBuddy();G.job='';stayUI();S.click();const p=G.s.p[G.who];view.burst(p.x,p.y+1.2,p.z,8,view.chars[G.who].color,2,{g:0,life:.35})};
// ---- 말풍선 ----
const TALK=['잠깐 멈춰 줘!','지금 뛰어!','올려 줘!','최고야!'];const says=[0,0];
const bubble=(i,t)=>{const e=$('say'+i);e.textContent=typeof t==='string'?t:TALK[t]||'';e.classList.add('on');says[i]=performance.now()+2200;S.emote()};
const talk=t=>{if(G.mode!=='net')return;bubble(G.me,t);G.link?.send({t:'e',k:t})};
$('talk').innerHTML=TALK.map((t,i)=>`<button data-t="${i}"><small>${i+1}</small>${t}</button>`).join('');$('talk').onclick=e=>{const b=e.target.closest('[data-t]');if(b){talk(+b.dataset.t);b.blur()}};
const JOB={head:'내 어깨를 밟고 올라가!',plate:'내가 밟고 있을게, 먼저 가!',lift:'내가 반대쪽에 탈게!'};
const mate=(s,b)=>{const c=buddy(s,1-G.who,G.ai),j=G.ai.job;if(j&&j!==G.job&&JOB[j]&&s.p[1-G.who].on!==-1){G.job=j;bubble(1-G.who,JOB[j])}else if(!j&&G.ai.b!==G.jb){G.jb=G.ai.b;G.job=''}return c};
// ---- 안내글 ----
const tch=()=>document.body.classList.contains('touch'),k1=(a,b)=>tch()?`<b>${b}</b>`:a.split(' ').map(x=>`<kbd>${x}</kbd>`).join('');
const HINT={move:()=>tch()?'왼쪽 <b>둥근 판</b>을 밀어 걷고 <b>점프</b>로 뛰어요. 앞으로 뛰면 다음 발판 쪽으로 몸이 살짝 휘어요.':`${k1('W A S D')} 로 걷고 ${k1('Space')} 로 뛰어요. <b>앞으로 뛰면</b> 다음 발판 쪽으로 몸이 살짝 휘어요.`,
 head:()=>`혼자서는 못 올라가는 높이예요. <b>친구 머리 위에 올라타서</b> 뛰면 훨씬 높이 뛸 수 있어요.${G.mode==='solo'?' 친구가 벽 앞에 서서 기다려 줘요.':''}`,
 pull:()=>`먼저 올라왔다면 <b>가만히 서서</b> 기다려요. 아래 친구는 ${k1('Space','점프')} 를 <b>누르고 있으면</b> 줄에 매달리고, 저절로 끌어올려져요. 하지만 발판에서 <b>떨어지면 둘 다 떨어져요!</b>`,
 hook:()=>`금색 고리 쪽으로 뛰면 <b>저절로 잡아요.</b> 매달린 친구의 줄을 타고 앞으로 흔들어 건너요. ${k1('Space','점프')} 를 누르면 고리에서 뛰어내려요.`,
 plate:()=>`빨간 단추를 한 명이 밟고 있는 동안 <b>푸른 발판</b>이 단단해져요.`,
 lift:()=>`저울 승강기예요. 양쪽에 하나씩 타면 <b>나중에 탄 쪽이 올라가요.</b>`,
 crane:()=>`움직이는 고리예요. 한 명이 잡고 가고, 다른 한 명은 줄에 매달려 함께 가요.`,
 wind:()=>`돌풍이 불 때는 <b>멈춰 서면</b> 안 밀려요. 잠잠해지면 움직여요.`,chain:()=>`번갈아 고리를 잡아요. 한 명이 매달려 있는 동안 다른 한 명이 흔들어서 다음 고리로!`,
 spring:()=>`튀어 오르는 발판이에요. 번개 발판은 <b>빛나기 시작하면</b> 바로 떠나요.`,low:()=>`여기서는 몸이 가벼워요. 더 높이, 더 멀리 뛸 수 있어요.`,last:()=>`마지막이에요. 둘 다 달에 올라가야 끝나요!`,ball:()=>`흔들리는 공에 맞으면 튕겨 나가요. 지나간 틈에 건너요.`};
const HINT1={head:()=>`높은 벽이에요. 뛰어오른 뒤 공중에서 ${k1('Space','점프')} 를 <b>한 번 더</b> 누르면 더 높이 올라가요.`,pull:()=>`여기부터는 떨어지면 <b>마지막 깃발</b>에서 다시 시작해요. 공중에서 한 번 더 뛰면 살아날 수도 있어요.`,
 hook:()=>`금색 고리 쪽으로 뛰면 <b>저절로 잡아요.</b> 매달린 채 ${k1('Space','점프')} 를 누르면 다시 뛰어요.`,plate:()=>`빨간 단추를 밟으면 <b>4초 동안</b> 푸른 발판이 단단해져요. 깜빡이면 곧 사라져요.`,
 lift:()=>`승강기예요. 올라타면 <b>저절로 올라가요.</b> 다 올라가면 뛰어요.`,crane:()=>`움직이는 고리예요. 잡고 앞까지 간 다음 ${k1('Space','점프')} 로 뛰어내려요.`,chain:()=>`고리에서 고리로 뛰어요. 모자라면 공중에서 <b>한 번 더</b> 뛰어요.`,last:()=>`마지막이에요. 벽에서 조금 물러나 <b>두 번</b> 뛰면 달이에요!`};
const ZT=['땅에서 출발! 줄과 친해지는 곳','컨테이너와 크레인 사이로','미끄럽고 바람 부는 곳','번개를 피해 구름 위로','달이 코앞이에요'],ALT=y=>Math.max(0,Math.round(y*10)).toLocaleString('ko-KR')+'m';
// ---- 판 ----
function play(s,mode){G.s=s;G.prev=clone(s);G.mode=mode;G.over=null;G.paused=false;G.acc=0;G.fx=null;G.who=0;G.ai=newBuddy();G.job='';stayUI();G.zone=-1;G.far=FLAG[s.cp].zn;G.waitT=0;tap=wasU=0;ts[1].hidden=!!s.one;on.clear();touches.clear();tbits=0;menu('');$('hud').hidden=false;$('talk').hidden=mode!=='net';$('wait').hidden=true;pads();view.snap();try{navigator.wakeLock?.request('screen').catch(()=>{})}catch{}}
// RIFTARC 등반 점수: 오른 높이(m) + 별 20점씩 + 달에 도착하면 50분보다 빠른 만큼 1초에 1점. 구역을 하나 지날 때마다, 그리고 달에 도착할 때 알린다. 줄 없이 혼자는 훨씬 빨리 오를 수 있어서 점수(랭킹)는 빼고 논 기록만 남긴다
const score=s=>Math.round(FLAG[s.cp].y*10)+s.c.reduce((a,b)=>a+b,0)*20+(s.win?Math.round((TOP-FLAG[s.cp].y)*10)+Math.max(0,3000-Math.floor(s.win/60)):0);
const tell=(s,w)=>{if((G.mode==='net'||G.mode==='solo')&&window.PV&&PV.play)PV.play(s.one?{w}:{w,v:score(s)})};
const wipe=v=>{v.cp=0;v.c=[];v.t=0;v.falls=0},start=(cont,one=0)=>{const v=slot(one),s=newState(sv.hard,cont?v.cp:0,one);if(cont){for(const i of v.c)if(i<COIN.length)s.c[i]=1;s.t=v.t;s.falls=v.falls}else{wipe(v);store()}return s};
const save=s=>{if(G.mode==='net'&&!G.host)return;const v=slot(s.one);v.cp=s.cp;v.c=[...s.c].flatMap((v,i)=>v?[i]:[]);v.t=s.t;v.falls=s.falls;store()};
const leave=()=>{G.link?.close();G.link=null;G.roll=null;G.peer=false;G.mode='menu';G.over=null;G.paused=false;G.s=newState(0,0);G.prev=clone(G.s);G.fx=null;$('hud').hidden=true;pads();view.snap();home()};
function solo(cont,one=0){play(start(cont,one),'solo');G.me=0}
// ---- 온라인 ----
const WAIT=t=>{const w=$('wait');w.hidden=!t;w.innerHTML=t||''};
const onMsg=o=>{if(o.t==='e')return bubble(1-G.me,o.k&3);const r=G.roll?.take(o);if(r==='go'){if(G.mode!=='net'||G.over)play(G.roll.s,'net');G.s=G.roll.s;G.prev=clone(G.s);G.over=null;WAIT('')}};
function begin(s){G.roll.begin(s);play(G.roll.s,'net')}
function hostRoom(){G.host=true;G.me=0;roomPage('',0);G.link=LINK.host(NAMES[0],{code:c=>{G.code=c;roomPage(c,0)},join:()=>{G.peer=true;G.roll=new Roll(0,o=>G.link?.to(1,o),()=>G.link?.relay(1));S.flag();if(G.mode==='menu')roomPage(G.code,1);else begin(clone(G.s))},msg:(_,o)=>onMsg(o),
  drop:()=>{G.peer=false;if(G.mode==='net')WAIT('친구와 연결이 끊겼어요.<br>다시 이어지기를 기다리는 중…')},back:()=>{G.peer=true;if(G.mode==='net'&&!G.over){WAIT('');G.roll.begin(G.s);G.s=G.roll.s}},
  gone:()=>{G.peer=false;if(G.mode==='net'&&!G.over){WAIT(`친구가 나갔어요. 방 번호 <b>${G.code}</b> 로 다시 들어올 수 있어요.<button class="b" id="wSolo">혼자 이어 하기</button>`);$('wSolo').onclick=()=>{const s=clone(G.s);G.link?.close();G.link=null;play(s,'solo')}}else if(G.mode==='menu')roomPage(G.code,0)},
  fail:w=>{G.link=null;note(LINK.WHY[w]||'연결하지 못했어요.')}})}
function joinRoom(code){G.host=false;G.me=1;menu(`<h2>${code} 방</h2><div class="st">방을 찾는 중이에요…</div><button class="b" data-a="leave">그만두기</button>`,1);
  G.link=LINK.guest(code,NAMES[1],{ready:()=>{G.peer=true;G.roll=new Roll(1,o=>G.link?.send(o),()=>G.link?.relay);S.flag();menu('<h2>연결됐어요</h2><p>당신은 <b style="color:var(--bl)">파란 배낭</b>이에요.</p><div class="st ok">방장이 시작하기를 기다리는 중이에요</div><button class="b" data-a="leave">나가기</button>',1)},msg:onMsg,drop:()=>{G.peer=false;if(G.mode==='net')WAIT('연결이 끊겼어요. 다시 잇는 중…')},back:()=>{G.peer=true},fail:w=>{G.link=null;note(LINK.WHY[w]||'연결하지 못했어요.')}})}
const web=/^http/.test(location.protocol),url=()=>location.origin+location.pathname+'?room='+G.code;
// ---- 메뉴 ----
const el=$('menu');function menu(h,dim){el.className=h?(dim?'on dim':'on'):'';el.innerHTML=h?`<div class="box">${h}</div>`:''}
const mm=t=>`${Math.floor(t/3600)}:${String(Math.floor(t/60)%60).padStart(2,'0')}`;
const lvl=()=>`<div class="row" role="group" aria-label="난이도"><button data-a="easy" class="${sv.hard?'':'on'}">편하게</button><button data-a="hard" class="${sv.hard?'on':''}">도전</button></div>`;
function home(){menu(`<h1>둘이 <br>한 줄</h1><p>줄 하나로 묶인 두 사람이 땅에서 하늘까지 올라가요. 친구와 각자의 기기로, 또는 혼자서도 할 수 있어요.</p><button class="b o" data-a="host">방 만들기<small>번호나 링크를 친구에게 보내요</small></button><button class="b u" data-a="join">방에 들어가기<small>친구가 알려 준 번호 네 자리</small></button><button class="b" data-a="solo">혼자 하기<small>줄 없이 혼자, 또는 컴퓨터 친구와</small></button><div class="row"><button data-a="how">하는 법</button><button data-a="set">소리</button></div>`);el.scrollTop=0}
const note=t=>{G.mode='menu';$('hud').hidden=true;pads();G.roll=null;G.over=null;G.paused=false;menu(`<h2>연결이 끝났어요</h2><div class="st bad">${t}</div><button class="b o" data-a="home">처음으로</button>`,1)};
const cont=(v=sv)=>v.cp>0?`<button class="b" data-a="go1">이어서 오르기<small>${ALT(FLAG[v.cp].y)} 깃발부터 · ${ZONE[FLAG[v.cp].zn].name}</small></button>`:'';
function roomPage(c,ok){menu(`<h2>방 번호</h2>${c?`<div class="code">${c}</div>${web?`<button class="b" data-a="share">초대 링크 보내기<small id="shr">친구가 누르면 바로 들어와요</small></button>`:''}`:'<div class="st">방을 만드는 중이에요…</div>'}${c?`<div class="st ${ok?'ok':''}">${ok?'친구가 들어왔어요! 당신은 주황 배낭이에요.':'친구를 기다리는 중이에요…'}</div>`:''}${ok?`${lvl()}<p id="lvx" style="font-size:14px;margin-top:8px">${LV()}</p><button class="b o" data-a="go0">${sv.cp?'처음부터 오르기':'오르기 시작'}</button>${cont()}`:''}<button class="b" data-a="leave">나가기</button>`,1)}
const LV=()=>sv.hard?'구역이 바뀌는 큰 깃발에서만 되살아나요.':'지나온 깃발마다 되살아나요.';
function joinPage(v=''){menu(`<h2>방에 들어가기</h2><p>친구 화면에 보이는 번호를 넣어 주세요.</p><input class="num" id="num" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="방 번호" value="${v}"><button class="b u" data-a="join2">들어가기</button><button class="b" data-a="home">뒤로</button>`,1);const n=$('num');n.oninput=()=>n.value=n.value.replace(/\D/g,'');n.onkeydown=e=>{if(e.key==='Enter')act('join2')};if(!tch())n.focus()}
function pause(){if(G.mode==='menu'||G.over)return;G.paused=true;on.clear();touches.clear();tbits=0;pads();menu(`<h2>${G.mode==='net'?'메뉴':'잠깐 멈춤'}</h2>${G.mode==='net'?'<p>친구 화면은 계속 움직여요.</p>':''}<button class="b o" data-a="resume">계속하기</button><button class="b" data-a="flag">마지막 깃발로 돌아가기${G.s.one?'':'<small>둘 다 함께 돌아가요</small>'}</button><label>음악<input type="range" id="vm" min="0" max="1" step=".05" value="${vol.m}"></label><label>효과음<input type="range" id="vs" min="0" max="1" step=".05" value="${vol.s}"></label><button class="b" data-a="leave">그만하고 나가기</button>`,1);vols()}
const vols=()=>{for(const[i,k]of[['vm','m'],['vs','s']])$(i).oninput=e=>{vol[k]=sv[k]=+e.target.value;setVol();store()}};
function resume(){G.paused=false;menu('');pads()}
function win(s){G.over=1;pads();tell(s,1);const n=s.c.reduce((a,b)=>a+b,0),t=s.win,h=s.hard,o=!!s.one,v=slot(o),b=v.best[h],nb=!b||t<b;if(nb)v.best[h]=t;if(G.mode==='solo'||G.host)wipe(v);store();setTimeout(()=>{if(!G.over)return;menu(`<h2>달에 도착했어요!</h2><p>${o?`혼자 힘으로 ${ALT(TOP)} 를 올랐어요.`:`줄 하나로 ${ALT(TOP)} 를 함께 올랐어요.`}</p><table><tr><td>걸린 시간</td><td>${mm(t)}${nb?' 새 기록':''}</td></tr><tr><td>별 조각</td><td>${n} / ${COIN.length}</td></tr><tr><td>깃발로 돌아간 횟수</td><td>${s.falls}</td></tr></table>${G.mode==='net'&&!G.host?'<div class="st">방장이 다시 시작할 수 있어요</div>':'<button class="b o" data-a="again">다시 오르기</button>'}<button class="b" data-a="leave">처음으로</button>`,1)},5200)}
function act(a){S.click();({host:hostRoom,join:()=>joinPage(),join2:()=>{const c=$('num').value;if(c.length===4)joinRoom(c);else $('num').focus()},
  solo:()=>{const f=sv.free,v=slot(f);menu(`<h2>혼자 하기</h2><div class="row" role="group" aria-label="누구와"><button data-a="f1" class="${f?'on':''}">줄 없이 혼자</button><button data-a="f0" class="${f?'':'on'}">컴퓨터 친구와</button></div><p>${f?'줄도 친구도 없이 자유롭게 올라가요. 공중에서 한 번 더 뛸 수 있어요.':'컴퓨터 친구가 줄에 묶여 따라오면서 어깨를 내주고, 단추를 밟고, 끌어올려 줘요.'}</p>${lvl()}<p id="lvx" style="font-size:14px;margin-top:8px">${LV()}</p><button class="b o" data-a="s0">${v.cp?'처음부터 오르기':'오르기 시작'}</button>${cont(v).replace('go1','s1')}<button class="b" data-a="home">뒤로</button>`,1)},
  f0:()=>{sv.free=0;store();act('solo')},f1:()=>{sv.free=1;store();act('solo')},s0:()=>solo(0,sv.free),s1:()=>solo(1,sv.free),go0:()=>G.peer&&begin(start(0)),go1:()=>G.peer&&begin(start(1)),again:()=>{const s=start(0,G.s.one?1:0);G.mode==='net'?(G.peer?begin(s):note('친구가 나가서 다시 시작할 수 없어요.')):play(s,'solo')},
  easy:()=>lv(0),hard:()=>lv(1),home,leave,resume,flag:()=>{G.toFlag=46;resume()},
  share:async()=>{const u=url(),t=$('shr');if(tch()&&navigator.share){try{await navigator.share({title:'둘이 한 줄',text:'같이 하늘까지 올라가자! 방 번호 '+G.code,url:u})}catch{}return}try{await navigator.clipboard.writeText(u);t.textContent='링크를 복사했어요. 친구에게 붙여 넣어 보내세요'}catch{t.textContent=u}},
  how:()=>{menu(`<h2>하는 법</h2><table><tr><td>걷기</td><td>W A S D 또는 화살표</td></tr><tr><td>점프</td><td>Space</td></tr><tr><td>친구 끌어올리기</td><td>가만히 서 있기</td></tr><tr><td>줄 잡고 매달리기</td><td>아래에서 Space 누르고 있기</td></tr><tr><td>조심하기</td><td>한 명이 떨어지면 둘 다 떨어져요</td></tr><tr><td>고리 잡기</td><td>고리 쪽으로 뛰기</td></tr><tr><td>고리에서 내리기</td><td>Space</td></tr><tr><td>깃발로 돌아가기</td><td>R 누르고 있기</td></tr><tr><td>친구에게 말하기</td><td>1 2 3 4</td></tr><tr><td>줄 없이 혼자: 한 번 더 뛰기</td><td>공중에서 Space</td></tr><tr><td>컴퓨터 친구 세우기, 부르기</td><td>E</td></tr><tr><td>컴퓨터 친구와 자리 바꾸기</td><td>Q</td></tr></table><p style="font-size:14px">휴대폰과 태블릿에서는 화면에 단추가 나와요.</p><p style="font-size:12px;opacity:.7">사람: Microsoft Rocketbox (MIT) · 재질과 하늘: Poly Haven (CC0)</p><button class="b o" data-a="home">알겠어요</button>`,1)},
  set:()=>{menu(`<h2>소리</h2><label>음악<input type="range" id="vm" min="0" max="1" step=".05" value="${vol.m}"></label><label>효과음<input type="range" id="vs" min="0" max="1" step=".05" value="${vol.s}"></label><button class="b o" data-a="home">다 됐어요</button>`,1);vols()}})[a]?.()}
const lv=h=>{sv.hard=h;store();for(const b of el.querySelectorAll('[data-a=easy],[data-a=hard]'))b.classList.toggle('on',(b.dataset.a==='hard')===!!h);$('lvx').textContent=LV()};
el.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)act(b.dataset.a)});
// ---- 소리와 알갱이: 바로 앞 모습과 달라진 것을 보고 낸다 ----
const DUST=[0xd8efb0,0xe9c79a,0xffffff,0xb9aee0,0xfff0b0];
function effects(s){const f=G.fx,n=s.c.reduce((a,b)=>a+b,0),d=view.wdist||0;
  if(f&&s.t>=f.t&&s.t-f.t<30){s.p.forEach((p,i)=>{if(s.one&&i)return;const o=f.p[i],c=DUST[view.zone||0];if((p.fl||0)>(o.fl||0)){S.boost();view.burst(p.x,p.y+.1,p.z,12,[0xffffff,0xcfe6ff],2.4,{g:2,life:.4})}
      if(o.on===-1&&p.on!==-1&&!s.dead){const v=Math.min(1,-o.vy/16);if(v>.2){S.land(v);view.burst(p.x,p.y+.05,p.z,3+v*9|0,c,1.6+v*2,{up:1,g:4,life:.45});if(v>.85)view.shake(.35)}}
      if(o.on!==-1&&p.on===-1&&p.vy>5){if(p.vy>15.5){S.spring();view.burst(p.x,p.y,p.z,14,[0xff8fa6,0xffffff],3,{up:1})}else if(o.on===HEAD){S.boost();view.burst(p.x,p.y,p.z,12,[0xffe27a,0xffffff],3,{g:3})}else{S.jump(i);view.burst(p.x,p.y+.05,p.z,4,c,1.4,{up:1,g:3,life:.35})}}
      if(p.hk>=0&&o.hk<0){S.grab();view.burst(p.x,p.y+1.2,p.z,8,0xffe08a,2.2,{g:2,life:.4})}if(p.sl&&!o.sl){S.taut();S.brace();view.shake(.45);view.burst(p.x,p.y+.1,p.z,12,c,2.6,{up:1,g:4,life:.5})}if(p.rl&&!o.rl&&p.on!==-1)S.brace();if(p.rl)S.reel();if(p.pop>20&&o.pop<5){S.hop();view.burst(p.x,p.y+.4,p.z,8,0xffffff,2,{g:2})}if(p.dg&&!o.dg&&!f.p[i].dg&&o.vy<-6)S.taut()});
    s.p.forEach((p,i)=>{if(!(s.one&&i)&&p.ht>30&&f.p[i].ht<5){S.land(1);S.crack();view.burst(p.x,p.y+.6,p.z,14,[0xffffff,0xffd84a],4,{g:3});view.shake(.7)}});if(n>f.n){S.coin();COIN.forEach((c,i)=>{if(s.c[i]&&!f.c[i])view.burst(c.x,c.y,c.z,16,[0xffd84a,0xfff3b0],3.2,{g:2})})}
    if(s.cp>f.cp){S.flag();const q=FLAG[s.cp];view.burst(q.x,q.y+1.8,q.z,30,[0xff6b6b,0xffd84a,0x5ad18a,0x6ab0ff],4,{g:5,life:1});save(s);if(FLAG[s.cp].zn>FLAG[f.cp].zn&&FLAG[s.cp].zn>G.far){G.far=FLAG[s.cp].zn;tell(s,0)}}
    if(s.dead>50&&!f.dead){const z=s.p.some(p=>p.on>=0&&PL[p.on].zap&&zapOn(PL[p.on],s.t)===2);z?(S.zap(),view.flash()):S.fall();s.p.forEach((p,i)=>s.one&&i||view.burst(p.x,p.y+.5,p.z,16,view.chars[i].color,3.5,{g:1}));view.shake(.5)}
    PL.forEach(o=>{if(o.cr&&s.cr[o.i]>CRK&&f.cr[o.i]<=CRK){S.crack();view.burst(o.x,o.y-.2,o.z,14,0xc9b088,2.5)}if(o.zap&&zapOn(o,s.t)===2&&zapOn(o,f.t)!==2&&Math.abs(o.y-view.C.y)<7&&Math.abs(o.z-view.C.z)<14)S.zap()});
    s.pl.forEach((v,i)=>{if(v&&!f.pl[i])S.plate()});if(Math.abs(view.wind||0)>1&&!f.w){S.wind();f.w=1}
    if(s.win&&!f.win){S.win();for(let i=0;i<6;i++)view.burst(PL[PL.length-1].x-2+i,TOP+2+i%3,PL[PL.length-1].z,26,[0xff6b6b,0xffd84a,0x5ad18a,0x6ab0ff,0xffffff],6,{g:4,life:2});win(s)}}
  G.fx={t:s.t,n,cp:s.cp,dead:s.dead,win:s.win,c:s.c.slice(),cr:s.cr.slice(),pl:s.pl.slice(),w:Math.abs(view.wind||0)>1?1:0,p:s.p.map(p=>({...p}))}}
// ---- 화면 글자 ----
const tw=$('tower');tw.insertAdjacentHTML('beforeend',FLAG.map(f=>`<u style="bottom:${f.y/TOP*100}%"></u>`).join('')+'<s style="background:#f0762b"></s><s style="background:#5aa9ff"></s>');const tu=[...tw.querySelectorAll('u')],ts=[...tw.querySelectorAll('s')];let zt=0,hud={};const put=(k,e,v)=>{if(hud[k]!==v){hud[k]=v;e.textContent=v}};
function labels(s,q,now){const me=G.mode==='solo'?G.who:G.me,p=s.p[me];put('a',$('alt'),ALT(Math.max(q[0].y,q[1].y)));let z=0;while(z<4&&p.y>=ZONE[z+1].y-.5)z++;put('z',$('zn'),ZONE[z].name);put('t',$('time'),mm(s.win||s.t));put('s',$('stars'),s.c.reduce((a,b)=>a+b,0)+'/'+COIN.length);
  if(z!==G.zone){if(z>G.zone){$('zone').firstChild.textContent=ZONE[z].name;$('zone').lastChild.textContent=s.one&&!z?'땅에서 출발! 몸을 푸는 곳':ZT[z];$('zone').classList.add('on');zt=now+2.6}G.zone=z;setZone(z)}if(zt&&now>zt){zt=0;$('zone').classList.remove('on')}
  $('tw').style.height=Math.min(100,Math.max(q[0].y,q[1].y)/TOP*100)+'%';ts.forEach((e,i)=>e.style.bottom=Math.max(0,q[i].y/TOP*100)+'%');tu.forEach((e,i)=>e.classList.toggle('on',i<=s.cp));
  const sg=!s.win&&SIGN.find(h=>Math.abs(p.y-h.y)<1.6&&(h.y?Math.abs(p.z-h.z)<4.2&&Math.abs(p.x-h.x)<4.4:p.z<6)),h=$('hint'),t=sg?sg.k+G.mode+!!s.one+tch():'';if(t!==hud.h){hud.h=t;if(sg)h.innerHTML=(s.one&&HINT1[sg.k]||HINT[sg.k])();h.classList.toggle('on',!!sg&&!zt)}else if(sg&&!zt)h.classList.add('on');
  for(let i=0;i<2;i++){const e=$('say'+i);if(says[i]){if(performance.now()>says[i]){says[i]=0;e.classList.remove('on')}else{const[x,y]=view.screen(q[i].x,q[i].y+1.9,q[i].z);e.style.transform=`translate(calc(${x}px - 50%),${y-34}px)`}}}}
// ---- 한 박자와 그리기 ----
function tick(){const b=bits();if(G.mode==='net'){if(!G.peer&&!G.over)return;const r=G.roll,t=r.s.t;const ok=r.tick(b);G.s=r.s;if(r.s.t>t)G.prev=r.hist.get(r.s.t-1)||r.s;if(!ok){if(r.wait>45&&G.peer)WAIT('친구 화면을 기다리는 중…')}else if(!$('wait').hidden&&G.peer)WAIT('');return}
  if(G.paused&&G.mode==='solo')return;G.prev=clone(G.s);if(G.s.one&&G.mode!=='menu')step(G.s,G.mode==='test'?G.t2:b,0);else if(G.mode==='solo'){const c=mate(G.s,b);G.who?step(G.s,c|b&RE,b):step(G.s,b,c|b&RE)}else if(G.mode==='test')step(G.s,G.t2&MASK,G.t2>>BITS);else step(G.s,0,0)}
const spot=(k)=>[0,1].map(i=>{const a=G.prev.p[i],b=G.s.p[i],e=G.mode==='net'?G.roll?.err[i]:null,dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,j=dx*dx+dy*dy+dz*dz>4?1:k;return{x:a.x+dx*j+(e?e[0]:0),y:a.y+dy*j+(e?e[1]:0),z:a.z+dz*j+(e?e[2]:0)}});
function frame(dt,now,draw=true){G.acc=Math.min(G.acc+dt,.12);while(G.acc>=1/60){G.acc-=1/60;tick()}if(G.mode==='net'&&G.roll)for(const e of G.roll.err){const k=Math.exp(-11*dt);e[0]*=k;e[1]*=k;e[2]*=k}
  if(!draw)return;const k=G.acc*60,q=spot(k);if(G.mode!=='menu'){effects(G.s);labels(G.s,q,now)}view.draw(G.s,q,G.s.t-1+k,Math.max(dt,.001),now,{menu:G.mode==='menu',mine:G.mode==='solo'?G.who:G.mode==='net'?G.me:-1})}
let last=0;const loop=t=>{requestAnimationFrame(loop);if(G.hold)return;const dt=Math.min(.1,(t-last)/1000||0);last=t;frame(dt,t/1000)};
// 화면이 가려져도 친구가 멈추지 않게 온라인에서는 물리만 계속 돌린다
let hid=0;setInterval(()=>{if(document.hidden&&G.mode==='net'&&!G.hold){const n=performance.now();frame(Math.min(.12,(n-hid)/1000),n/1000,false);hid=n}else hid=performance.now()},50);
document.addEventListener('visibilitychange',()=>{if(G.mode!=='net')hush(document.hidden);if(document.hidden&&G.mode==='solo'&&!G.paused)pause()});
const room=new URLSearchParams(location.search).get('room');G.prev=clone(G.s);home();if(/^\d{4}$/.test(room||'')){history.replaceState(null,'',location.pathname);menu(`<h2>초대를 받았어요</h2><p>친구가 <b>${room}</b> 방에서 기다리고 있어요.</p><button class="b u" data-a="inv">같이 오르기</button><button class="b" data-a="home">처음으로</button>`,1);el.querySelector('[data-a=inv]').addEventListener('click',e=>{e.stopPropagation();initAudio();joinRoom(room)})}
frame(.016,0);requestAnimationFrame(t=>{last=t;requestAnimationFrame(loop);$('load').style.opacity=0;setTimeout(()=>$('load').remove(),450)});
account(sv,store,{flags:FLAG.length,atHome:()=>!!el.querySelector('[data-a=host]'),home:()=>{if(el.querySelector('[data-a=host]'))home()}}).catch(()=>{});
window.HJ={G,sv,score,view,frame,play,start,solo,newState,act,go:b=>G.t2=b,ready:true,hostRoom,joinRoom};
