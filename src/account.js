// RIFTARC 통합 계정과 기록: 어디까지 올랐는지, 모은 별, 가장 빠른 시간을 계정에 저장한다. 로그인 창은 포털의 account.js 가 맡는다. 인터넷이 없으면 조용히 건너뛴다
const SRC=(/^(jaycestart\.github\.io|localhost|127\.0\.0\.1)$/.test(location.hostname)?'':'https://jaycestart.github.io')+'/riftarc/account.js?v=2';
const F=['cp','hard','c','t','falls','best','one'],DEF={one:{},cp:0,hard:0,c:[],t:0,falls:0,best:{}};
export const ACC={touch(){}};
// sv 저장값, store 기기에 적기, ui.home() 첫 화면이면 다시 그리기, ui.atHome() 첫 화면인가
export const account=(sv,store,ui)=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=SRC;s.onload=ok;s.onerror=()=>{s.remove();no(Error('net'))};document.head.append(s)}).then(()=>{const PV=window.PV;
 // 소리 크기는 기기마다 다르니 올리지 않는다
 const get=()=>JSON.parse(JSON.stringify(Object.fromEntries(F.map(k=>[k,sv[k]]))));let last=JSON.stringify(get());
 const n=(v,m)=>Math.min(m,Math.max(0,Math.floor(Number(v)||0)));
 const bst=q=>{const b={};for(const h of[0,1])if(q&&q[h]>0)b[h]=n(q[h],1e8);return b},run=d=>({cp:n(d.cp,ui.flags-1),c:Array.isArray(d.c)?d.c.map(v=>n(v,999)):[],t:n(d.t,1e8),falls:n(d.falls,1e6),best:bst(d.best)}); // one: 줄 없이 혼자 오른 기록
 const set=d=>{d={...DEF,...d};Object.assign(sv,run(d),{hard:d.hard?1:0,one:run(d.one||{})});last=JSON.stringify(get());store();ui.home()};
 const S=PV.sync('hanjul',{name:'둘이 한 줄',get,set,played:d=>[d,d.one||{}].some(q=>q.cp>0||Object.keys(q.best||{}).length>0),sum:d=>{const o=d.one||{},c=Math.max(d.cp||0,o.cp||0);return`${c>0?`깃발 ${c}번째까지 오름`:'처음부터'}${Object.keys({...d.best,...o.best}).length?', 달 도착':''}`},reset:()=>set({})});
 ACC.touch=()=>{const q=JSON.stringify(get());if(q!==last){last=q;S.touch()}};PV.pillWhen(ui.atHome)});
