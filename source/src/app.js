// ═════════ body sculpting · V4 ═════════
const $=s=>document.querySelector(s);
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parseD=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const todayKey=()=>dkey(new Date());
const wdKey=d=>DKEYS[(d.getDay()+6)%7];
const hm=d=>`${pad(d.getHours())}:${pad(d.getMinutes())}`;
const uid=()=>Math.random().toString(36).slice(2,9);
const clone=o=>JSON.parse(JSON.stringify(o));

// ───────── state (localStorage) ─────────
const KEY='bsh.v4';
function withUids(R){for(const k in R)for(const b of R[k].blocks)for(const it of (b.items||[]))if(!it.u)it.u=uid();return R}
function blankState(){return {v:4,routine:withUids(clone(ROUTINE_V3)),chk:{},att:{},mot:{photos:[],quotes:QUOTES_DEFAULT.slice(),seen:''},eq:{},res:{}}}
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){S=null}
if(!S||S.v!==4)S=blankState();
S.ui=Object.assign({accent:'lime',theme:'dark',mot:'open'},S.ui||{});
function applyUI(){const r=document.documentElement;r.dataset.accent=S.ui.accent;r.dataset.theme=S.ui.theme;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=S.ui.theme==='light'?'#e6eaf0':'#08080a'}
applyUI();
for(const k of DKEYS)if(!S.routine[k])S.routine[k]=withUids(clone({[k]:ROUTINE_V3[k]}))[k];
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('저장 공간이 부족해요 — 백업 후 오래된 사진을 정리해 주세요')}}

// ───────── images (IndexedDB) ─────────
let IDB=null;
function idb(){if(IDB)return IDB;IDB=new Promise((res,rej)=>{const r=indexedDB.open('bsh-img',1);r.onupgradeneeded=()=>r.result.createObjectStore('img');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return IDB}
async function iput(k,blob){const db=await idb();return new Promise((res,rej)=>{const t=db.transaction('img','readwrite');t.objectStore('img').put(blob,k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})}
async function iget(k){const db=await idb();return new Promise((res,rej)=>{const t=db.transaction('img','readonly');const r=t.objectStore('img').get(k);r.onsuccess=()=>res(r.result||null);r.onerror=()=>rej(r.error)})}
async function idel(k){const db=await idb();return new Promise((res)=>{const t=db.transaction('img','readwrite');t.objectStore('img').delete(k);t.objectStore('img').delete(k+'_t');t.oncomplete=()=>res();t.onerror=()=>res()})}
async function ikeys(){const db=await idb();return new Promise((res)=>{const t=db.transaction('img','readonly');const r=t.objectStore('img').getAllKeys();r.onsuccess=()=>res(r.result||[]);r.onerror=()=>res([])})}
const URLS={};
async function imgURL(k){if(URLS[k])return URLS[k];const b=await iget(k);if(!b)return '';URLS[k]=URL.createObjectURL(b);return URLS[k]}
function dropURL(k){for(const x of [k,k+'_t'])if(URLS[x]){URL.revokeObjectURL(URLS[x]);delete URLS[x]}}
// <img data-k="key"> placeholders are filled after render
async function hydrate(root=document){for(const el of root.querySelectorAll('img[data-k]:not([src])')){const u=await imgURL(el.dataset.k);if(u)el.src=u;else el.closest('.ph')?.classList.add('miss')}}
function fileToImage(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file);const im=new Image();im.onload=()=>res({im,u});im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('이미지를 열 수 없어요'))};im.src=u})}
async function scaleBlob(im,max,q){const r=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight));const c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*r);c.height=Math.round(im.naturalHeight*r);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return new Promise(res=>c.toBlob(b=>res(b),'image/jpeg',q))}
async function storePhoto(file,key){const {im,u}=await fileToImage(file);const big=await scaleBlob(im,1600,.86),th=await scaleBlob(im,480,.8);URL.revokeObjectURL(u);dropURL(key);await iput(key,big);await iput(key+'_t',th);try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}return {w:im.naturalWidth,h:im.naturalHeight}}
// EXIF DateTimeOriginal (JPEG). Returns Date or null.
async function exifDate(file){try{const buf=await file.slice(0,196608).arrayBuffer();const v=new DataView(buf);if(v.getUint16(0)!==0xFFD8)return null;let o=2;
  while(o<v.byteLength-4){const m=v.getUint16(o);if(m===0xFFE1){const st=o+10;if(v.getUint32(o+4)!==0x45786966)return null;const le=v.getUint16(st)===0x4949;const g16=p=>v.getUint16(p,le),g32=p=>v.getUint32(p,le);
    const rd=(ifd,tag)=>{const n=g16(st+ifd);for(let i=0;i<n;i++){const e=st+ifd+2+i*12;if(g16(e)===tag)return {e,cnt:g32(e+4),val:g32(e+8)}}return null};
    const ifd0=g32(st+4);let exif=rd(ifd0,0x8769),date=null;const str=(off,len)=>{let s='';for(let i=0;i<len-1;i++)s+=String.fromCharCode(v.getUint8(st+off+i));return s};
    if(exif){const d=rd(exif.val,0x9003);if(d)date=str(d.val,d.cnt)}if(!date){const d=rd(ifd0,0x0132);if(d)date=str(d.val,d.cnt)}
    const mm=date&&/(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/.exec(date);return mm?new Date(+mm[1],+mm[2]-1,+mm[3],+mm[4],+mm[5]):null}
   if((m&0xFF00)!==0xFF00)return null;o+=2+v.getUint16(o+2)}}catch(e){}return null}

// ───────── helpers ─────────
let VIEW={tab:'today',day:wdKey(new Date()),lib:'all',q:'',ym:null,openTs:null};
const R=()=>S.routine;
function dayChk(date,day,create){const k=date+'_'+day;if(!S.chk[k]&&create)S.chk[k]={day,it:{},core:null,cd:{},u:0};return S.chk[k]}
function exImgThumb(id){const ph=(S.eq[id]||[])[0];if(ph)return `<span class="ph"><img data-k="${ph}_t" alt=""></span>`;const s=SX[id];if(s&&s.ek)return `<img class="ek" src="ek/${s.ek[0]}-tension.png" alt="">`;return figSVG(EX[id],1,{noArrow:1})}
const isStrength=id=>!!SX[id];
function resLabel(id,k){const o=(S.res[id]||{})[k];if(o)return o;const s=SX[id];return (s&&s.rl&&s.rl[k])||RES_DEFAULT[k]||''}
function brChip(ex,size){const out=ex.br&&ex.br.includes('out');return `<span class="brc ${size||''}"><i class="bi in">들숨</i><span>${ex.unit==='sec'||(ex.br||[]).every(b=>b==='flow')?'버티는 동안 숨 계속':'돌아올 때'}</span><i class="bi out">날숨</i><span>${esc(ex.bc)}</span></span>`}
function muscleLine(pm,sm){return `${pm.length?`<span><b>주로</b> ${pm.map(k=>MNAME[k]).join(', ')}</span>`:''}${sm.length?`<span><b class="mu">함께</b> ${sm.map(k=>MNAME[k]).join(', ')}</span>`:''}`}
function mapSVG(pm,sm,tm){return muscleSVG({pm,sm,tm:tm||[]})}

// ───────── motivation ─────────
function quoteToday(){const q=S.mot.quotes.filter(x=>x.trim());if(!q.length)return '';const d=new Date();const doy=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5);return q[(doy+(VIEW.qoff||0))%q.length]}
function activeWorkout(){const now=Date.now();for(const k in S.chk){const c=S.chk[k];if(k.startsWith(todayKey())&&c.u&&now-c.u<45*60e3)return true}return false}
function showMotivation(force){
  if(!force&&((S.ui.mot==='day'&&S.mot.seen===todayKey())||activeWorkout()))return;
  const ph=S.mot.photos.slice(0,6);const n=ph.length;const d=new Date();
  const tiles=ph.map((p,i)=>`<div class="mt t${i}"><span class="ph"><img data-k="${p.k}" alt=""></span></div>`).join('');
  const el=$('#mot');
  el.innerHTML=`<div class="mot n${Math.min(n,6)}">${n?`<div class="mgrid">${tiles}</div>`:`<div class="mempty"><div class="mline"></div><p>사진을 추가해<br>나만의 비전 보드를 만들어요</p></div>`}
   <div class="mfade"></div>
   <div class="mtop"><span>${DFULL[wdKey(d)]} · ${d.getMonth()+1}월 ${d.getDate()}일</span><button class="mbtn" data-act="motedit">edit</button></div>
   <div class="mbot"><blockquote data-act="qnext">${esc(quoteToday())}</blockquote><div class="msub">${R()[wdKey(d)].rest?'오늘은 쉬는 날':esc(R()[wdKey(d)].t)}</div><button class="btn pri big full" data-act="motgo">continue</button></div></div>`;
  el.classList.add('on');hydrate(el);
}
function motEditor(){
  const q=S.mot.quotes;
  sheet(`<div class="shtop"><button class="x" data-close aria-label="닫기">✕</button><span class="sp"></span></div><div class="wrap" style="padding-top:0">
   <h1>motivation</h1><p class="mu">앱을 열 때 보이는 화면이에요. 사진과 문장을 마음대로 바꿔요.</p>
   <h2>언제 보여줄까요</h2><div class="seg2" role="group">${[['open','앱 열 때마다'],['day','하루 한 번']].map(([k,t])=>`<button data-motfreq="${k}" aria-pressed="${(S.ui.mot||'open')===k}">${t}</button>`).join('')}</div><p class="sm mu">운동 중(최근 45분 안에 세트를 체크했을 때)에는 열리지 않아요. 언제든 오늘 화면의 motivation 버튼으로 볼 수 있어요.</p>
   <h2>vision board</h2><div class="pgrid">${S.mot.photos.map((p,i)=>`<div class="pg"><span class="ph"><img data-k="${p.k}_t" alt=""></span><button class="del" data-motdel="${i}" aria-label="사진 삭제">✕</button></div>`).join('')}
   <label class="pg add"><input type="file" accept="image/*" multiple data-motadd hidden><span>+ 사진</span></label></div>
   <p class="sm mu">첫 사진이 가장 크게 보여요. 최대 6장까지 화면에 보이고, 사진은 이 기기에만 저장돼요.</p>
   <h2>quotes</h2><p class="sm mu">한 줄에 하나씩. 매일 하나씩 돌아가며 보여요 (탭하면 다음 문장).</p>
   <textarea data-quotes rows="8">${esc(q.join('\n'))}</textarea>
   <div class="row" style="margin-top:10px"><button class="btn" data-act="qreset">기본 문장으로</button><span class="sp"></span><button class="btn pri" data-act="motpreview">미리 보기</button></div></div>`);
}

// ───────── today ─────────
function vToday(){
  const now=new Date(),D=R()[VIEW.day],isToday=VIEW.day===wdKey(now),c=dayChk(todayKey(),VIEW.day,false);
  const mon=new Date(now.getFullYear(),now.getMonth(),now.getDate()-((now.getDay()+6)%7));
  let h=`<div class="topr"><div><div class="mu sm">${DFULL[wdKey(now)]} · ${now.getMonth()+1}월 ${now.getDate()}일</div><div class="hello">오늘의 운동</div></div><span class="sp"></span><button class="cbtn wide" data-act="motopen"><svg viewBox="0 0 24 24"><path d="M12 3.5l2.3 5.2 5.7.5-4.3 3.8 1.3 5.6L12 15.7l-5 2.9 1.3-5.6L4 9.2l5.7-.5z"/></svg><span>motivation</span></button></div>`;
  h+=`<div class="days">${DKEYS.map((k,i)=>{const dd=new Date(mon);dd.setDate(mon.getDate()+i);return `<button data-day="${k}" class="${k===VIEW.day?'on':''} ${k===wdKey(now)?'td':''}" aria-label="${DNAME[k]}요일"><span>${DFULL[k].slice(0,3)}</span><b>${dd.getDate()}</b></button>`}).join('')}</div>`;
  const ph=S.mot.photos[0];
  const nEx=D.blocks.reduce((a,b)=>a+(b.items||[]).filter(i=>isStrength(i.id)).length,0),nSets=D.blocks.reduce((a,b)=>a+(b.items||[]).filter(i=>isStrength(i.id)).reduce((x,i)=>x+i.sets.length,0),0);
  h+=`<section class="hero">${ph?`<span class="ph hbg"><img data-k="${ph.k}" alt=""></span>`:'<span class="hbg grad"></span>'}<span class="hshade"></span><div class="hin"><div class="hchips">${D.flow.length?`<span class="chip g">${D.flow.join(' → ')}</span>`:''}<span class="chip g">${DFULL[VIEW.day]}</span></div><h1>${esc(D.t)}</h1><div class="hk">${esc(D.k)}</div>${D.rest?'':`<div class="hchips"><span class="chip g">${nEx} exercises</span><span class="chip g">${nSets} sets</span></div>`}</div></section>`;
  if(D.rest){h+=`<p class="lead">${esc(D.why)}</p><div class="quiet">가벼운 산책은 선택이에요. 해야 할 것은 없어요.</div>`;return h}
  h+=`<section class="card mcard"><div class="mapw">${mapSVG(D.pm,D.sm)}</div><div class="mchips"><div class="mu sm">target muscles</div>${D.pm.map(k=>`<span class="mchip on"><i>✓</i>${MNAME[k]}</span>`).join('')}${D.sm.map(k=>`<span class="mchip"><i>✓</i>${MNAME[k]}</span>`).join('')}</div></section>
   <p class="lead">${esc(D.why)}</p><section class="card order"><div class="ch"><b>exercise order</b></div><ol>${orderList(D).map(o=>`<li><span class="floor">${o.f}</span>${esc(o.n)}</li>`).join('')}</ol></section>`;
  // 2 · check-in
  if(isToday){const a=S.att[todayKey()];h+=`<section class="blk"><div class="bh"><h3>check-in</h3><span class="mu sm">선택</span></div>${a?`<button class="chkin has" data-cal="${todayKey()}"><span class="ph"><img data-k="${a.k}_t" alt=""></span><span><b>${a.t}</b> 도착<br><span class="mu sm">캘린더에 저장됐어요</span></span></button>`:`<label class="chkin"><input type="file" accept="image/*" data-checkin hidden><span class="plus">+</span><span>도착 사진 남기기<br><span class="mu sm">사진이 오늘 캘린더에 들어가요</span></span></label>`}</section>`}
  // 3 · warm-up
  h+=`<section class="blk"><div class="bh"><span class="floor">2F</span><h3>warm-up</h3></div><p class="line">트레드밀 걷기 또는 가벼운 러닝 · 약 10분 · 숨이 고르면 시작</p></section>`;
  // 4 · activation
  if(D.act.length)h+=`<section class="blk"><div class="bh"><h3>activation</h3><span class="mu sm">선택 · 횟수 없이 감각만</span></div><div class="acts">${D.act.map(id=>actCard(id)).join('')}</div></section>`;
  // 5–7 · blocks
  D.blocks.forEach((b,bi)=>{
    h+=`<section class="blk"><div class="bh"><span class="floor">${b.f}</span><h3>${esc(b.t)}</h3>${b.pick?`<span class="mu sm">${b.pick}</span>`:b.opt?'<span class="mu sm">선택</span>':b.core?`<span class="mu sm">선택 · ${b.core}개</span>`:''}</div>${b.n?`<p class="note">${esc(b.n)}</p>`:''}`;
    if(b.core)h+=coreBlock(b,c);
    else for(const it of b.items)h+=isStrength(it.id)?strengthRow(it,c):compactRow(it,c);
    h+='</section>';
  });
  return h;
}
function orderList(D){const o=[];for(const b of D.blocks){if(b.core){o.push({f:b.f,n:'core '+b.core+' (선택)'});continue}const st=b.items.filter(i=>isStrength(i.id));if(st.length)st.forEach(i=>o.push({f:i.f||b.f,n:EX[i.id].n}));else o.push({f:b.f,n:b.t+(b.opt||b.pick?' (선택)':'')})}return o}
function actCard(id){const e=EX[id];return `<button class="act" data-open="${id}"><span class="aimg">${figSVG(e,0)}</span><b>${esc(e.n)}</b><span class="kor">${esc(e.k)}</span><span class="ad">${esc(e.d||e.st[1])}</span><span class="af">${esc(e.feel)}</span><span class="aq">${esc(e.cue)}</span></button>`}
function setRows(it,c){const st=(c&&c.it[it.u])||[];let n=0;
  const pills=it.sets.map((s,i)=>{const d=!!st[i];const lab=s.k==='one'?'완료':s.k==='light'?'light':'set '+(++n);
    return `<button class="spill ${d?'d':''} ${s.k}" data-chk="${it.u}|${i}" aria-pressed="${d}" aria-label="${lab} ${esc(s.r)}"><span class="sk">${lab}${s.o?' · 선택':''}</span><b>${esc(s.r)}${s.k==='one'||/초|분|걸음|side|바퀴/.test(s.r)?'':'회'}</b><i class="ok">✓</i></button>`}).join('');
  const kinds=[...new Set(it.sets.map(s=>s.k))].filter(k=>k!=='one');
  return `<div class="spills">${pills}</div>${kinds.length&&isStrength(it.id)?`<div class="rlab">${kinds.map(k=>`<span><b>${k==='light'?'light':'working'}</b> ${esc(resLabel(it.id,k))}</span>`).join('')}</div>`:''}`}
function strengthRow(it,c){const e=EX[it.id];
  return `<div class="sx"><button class="sxh" data-open="${it.id}"><span class="sthumb">${exImgThumb(it.id)}</span><span class="ii"><span class="nm">${esc(e.n)}</span><span class="kor">${esc(e.k)}${it.f?` · <span class="floor sm">${it.f}</span>`:''}</span><span class="tgt">${e.pm.map(k=>MNAME[k]).join(' · ')}</span></span><span class="more">›</span></button>
   <div class="sets">${setRows(it,c)}</div><div class="cuebar">${brChip(e)}<div class="cue1">${esc(e.cue)}</div><div class="rest">${REST_TXT}</div></div></div>`}
function compactRow(it,c){const e=EX[it.id],d=!!(c&&c.it[it.u]&&c.it[it.u][0]);
  return `<div class="cx ${d?'d':''}"><button class="cimg" data-open="${it.id}" aria-label="${esc(e.n)} 보기">${figSVG(e,e.unit==='sec'?1:1,{noArrow:1})}</button><button class="ci" data-open="${it.id}"><span class="nm">${esc(e.n)}</span><span class="tgt">${esc(it.sets[0].r)} · ${esc(e.cue)}</span></button><button class="cbx ${d?'d':''}" data-chk="${it.u}|0" aria-label="완료" aria-pressed="${d}">${d?'✓':''}</button></div>`}
function coreBlock(b,c){const sel=(c&&c.core)||[];const sun=b.core==='4–6';
  let h=`<p class="note">하고 싶은 것만 골라요. 높은 횟수는 장기 목표예요.</p><div class="cpick">${CORE_IDS.map(id=>`<button class="cp ${sel.includes(id)?'on':''}" data-core="${id}" aria-pressed="${sel.includes(id)}">${esc(EX[id].n)}</button>`).join('')}</div>`;
  for(const id of sel){const e=EX[id],d=!!(c&&c.cd[id]);h+=`<div class="cx ${d?'d':''}"><button class="cimg" data-open="${id}">${figSVG(e,1,{noArrow:1})}</button><button class="ci" data-open="${id}"><span class="nm">${esc(e.n)}</span><span class="tgt">${CORE_TARGET[id]} · ${esc(e.cue)}</span></button><button class="cbx ${d?'d':''}" data-cdone="${id}" aria-pressed="${d}" aria-label="완료">${d?'✓':''}</button></div>`}
  return h}

// ───────── exercise detail ─────────
function detail(id){const e=EX[id];if(!e)return;if(isStrength(id))return strengthDetail(id);
  const tgt=e.pm.map(k=>MNAME[k]).join(', ');
  const act=e.g==='act';
  let h=`<div class="shtop"><button class="x" data-close aria-label="닫기">✕</button><span class="sp"></span></div><div class="wrap" style="padding-top:0">
   <div class="eyebrow">${act?'activation · 선택':esc(e.f||'')} ${e.eq&&!act?'· '+esc(e.eq):''}</div><h1>${esc(e.n)}</h1><div class="kor">${esc(e.k)}</div>`;
  if(act){h+=`<div class="hero fig1">${figSVG(e,0)}</div><div class="vw">원본 기술 일러스트</div><p class="lead">${esc(e.d)}</p><div class="feelbox"><h3>여기에 힘이 들어와야 해요</h3><div class="fl">${esc(e.feel)}</div><div class="mm">${mapSVG(e.pm,e.sm,e.tm)}</div></div><div class="remember">${esc(e.cue)}</div><p class="sm mu">횟수나 세트 없이, 감각이 느껴지면 충분해요. 운동 전 1–2분이면 돼요.</p></div>`;return sheet(h)}
  h+=`<div class="stages">${[0,1,2].map(i=>`<div class="stage">${figSVG(e,i)}<div class="stn">0${i+1} <span class="mu">${e.unit==='sec'?['setup','hold','release'][i]:['start','middle','finish'][i]}</span><span class="sp"></span><span class="bi ${e.br[i]==='out'?'out':'in'}">${e.br[i]==='out'?'날숨':e.br[i]==='in'?'들숨':'숨 계속'}</span></div><p>${esc(e.st[i])}</p></div>`).join('')}</div><div class="vw">${esc((e.fig&&e.fig.vw)||'옆에서 본 모습')} · 원본 기술 일러스트 (사진 아님)</div>`;
  h+=`<div class="target"><b>${esc(tgt)}</b></div>${e.full?`<p class="line">초보 ${esc(e.beg)} → 장기 목표 ${esc(CORE_TARGET[id]||e.full)}</p>`:''}<div class="cuebar big">${brChip(e)}</div><div class="remember">${esc(e.cue)}</div>
   <div class="feelbox"><h3>여기에 힘이 들어와야 해요</h3><div class="fl">${esc(e.feel)}</div><p>${esc(e.ok)}</p><div class="mm">${mapSVG(e.pm,e.sm,e.tm)}</div></div>
   <details class="acc"><summary>setup · why</summary><p>${esc(e.set)}</p><p>${esc(e.why)}</p></details>
   <details class="acc"><summary>common mistakes · easier version</summary><ul>${e.mis.map(m=>`<li>${esc(m)}</li>`).join('')}</ul><p><b>쉽게 하려면</b> ${esc(e.mod)}</p></details></div>`;
  sheet(h)}
function mediaStrip(id){const s=SX[id],mine=S.eq[id]||[];let m='';
  for(const k of mine)m+=`<figure class="md mine"><span class="ph"><img data-k="${k}" alt="내 기구 사진"></span><figcaption>내 기구 사진 <button class="lnk" data-eqdel="${id}|${k}">삭제</button></figcaption></figure>`;
  if(s.ek){m+=`<figure class="md ek"><img src="ek/${s.ek[0]}-relaxation.png" alt="${esc(EX[id].n)} 늘어난 자세"><figcaption>늘어난 자세 · 일러스트</figcaption></figure><figure class="md ek"><img src="ek/${s.ek[0]}-tension.png" alt="${esc(EX[id].n)} 수축한 자세"><figcaption>수축한 자세 · 일러스트</figcaption></figure>`}
  else m+=`<figure class="md own">${figSVG(EX[id],0)}<figcaption>시작 · 원본 일러스트</figcaption></figure><figure class="md own">${figSVG(EX[id],2)}<figcaption>끝 · 원본 일러스트</figcaption></figure>`;
  m+=`<label class="md addp"><input type="file" accept="image/*" data-eqadd="${id}" hidden><span>+<br>내 기구 사진</span></label>`;
  return `<div class="media">${m}</div>${s.ek?`<div class="vw">일러스트: Everkinetic (${esc(s.ek[1])}), CC BY-SA 4.0 · 사진이 아닌 그림이에요</div>`:''}`}
function todayItemFor(id){const D=R()[VIEW.day];for(const b of D.blocks)for(const it of (b.items||[]))if(it.id===id)return it;for(const k of DKEYS)for(const b of R()[k].blocks)for(const it of (b.items||[]))if(it.id===id)return it;return null}
function strengthDetail(id){const e=EX[id],s=SX[id],it=todayItemFor(id),c=dayChk(todayKey(),VIEW.day,false);
  const inToday=R()[VIEW.day].blocks.some(b=>(b.items||[]).some(x=>x.id===id));
  let h=`<div class="shtop"><button class="x" data-close aria-label="닫기">✕</button><span class="sp"></span></div><div class="wrap" style="padding-top:0">
   <div class="eyebrow">${esc((it&&it.f)||e.f)} · ${esc(e.eq)}</div><h1>${esc(e.n)}</h1><div class="kor">${esc(e.k)}</div>
   ${mediaStrip(id)}
   <div class="target">${muscleLine(e.pm,e.sm)}</div>
   ${it?`<div class="sets ${inToday?'':'ro'}">${setRows(it,inToday?c:null)}</div>${inToday?'':'<p class="sm mu">다른 요일 운동이라 체크는 그 요일 화면에서 해요.</p>'}`:''}
   <p class="rest">${REST_TXT}</p>
   <div class="cuebar big">${brChip(e,'big')}</div><div class="remember">${esc(e.cue)}</div>`;
  // where should I feel it
  h+=`<section class="feelbox big"><h2>여기에 힘이 들어와야 해요</h2><div class="mm2"><div>${mapSVG(e.pm,e.sm,e.tm)}</div><div class="leg"><div><i class="lg1"></i>주로 · ${e.pm.map(k=>MNAME[k]).join(', ')}</div>${e.sm.length?`<div><i class="lg2"></i>함께 · ${e.sm.map(k=>MNAME[k]).join(', ')}</div>`:''}${e.tm.length?`<div><i class="lg3"></i>보상 주의 · ${e.tm.map(k=>MNAME[k]).join(', ')}</div>`:''}</div></div>
   <h3>정확한 위치</h3><ul>${s.loc.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
   <h3>정상적인 느낌</h3><ul>${s.okS.map(x=>`<li>${esc(x)}</li>`).join('')}<li>함께 쓰이는 근육이 느껴지는 건 잘못이 아니에요.</li><li>강하게 타는 느낌이 없어도 근육은 일하고 있어요.</li></ul>
   <h3>자세를 점검할 신호</h3><ul>${s.badS.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
   <div class="stopw"><b>바로 멈추기</b> · 찌르는 통증, 관절 통증, 집히는 느낌, 저림, 어지러움, 심한 숨참, 갑자기 힘이 빠짐</div></section>`;
  // start middle finish
  h+=`<h2>start → middle → finish</h2><div class="vw">${esc((e.fig&&e.fig.vw)||'옆에서 본 모습')} · 원본 기술 일러스트</div><div class="stages">${s.stg.map((g,i)=>`<div class="stage">${figSVG(e,i)}<div class="stn">0${i+1} <span class="mu">${['start','middle','finish'][i]}</span><span class="sp"></span><span class="bi ${/후—|내쉬/.test(g[3])?'out':'in'}">${/후—|내쉬/.test(g[3])?'날숨':'들숨'}</span></div><dl><dt>움직임</dt><dd>${esc(g[0])}</dd><dt>고정</dt><dd>${esc(g[1])}</dd><dt>범위</dt><dd>${esc(g[2])}</dd><dt>호흡</dt><dd>${esc(g[3])}</dd><dt>느낌</dt><dd>${esc(g[4])}</dd></dl></div>`).join('')}</div>
   <div class="box"><b>돌아오기</b> ${esc(s.ret)}</div>`;
  // troubleshooting
  const ts=tsFor(id);
  h+=`<section class="ts"><h2>something feels wrong?</h2><p class="sm mu">지금 느끼는 걸 골라요. 이 운동에 맞춘 조정 방법이 바로 보여요.</p><div class="tsl">${Object.keys(ts).map(k=>`<button class="tsb ${k==='stop'?'warnb':''}" data-ts="${id}|${k}">${PROB[k]}</button>`).join('')}</div><div id="tsout"></div></section>`;
  // details
  h+=`<details class="acc"><summary>why it works</summary><p>${esc(e.why)}</p></details>
   <details class="acc"><summary>equipment setup</summary><p>${esc(e.set)}</p></details>
   <details class="acc"><summary>common mistakes</summary><ul>${e.mis.map(m=>`<li>${esc(m)}</li>`).join('')}</ul></details>
   <details class="acc"><summary>beginner modification</summary><p>${esc(e.mod)}</p><p class="sm mu">처방된 반복을 모두 채우는 것이 의무는 아니에요. 선택 세트는 건너뛰어도 돼요.</p></details>
   <details class="acc"><summary>mental coaching</summary><p><b>이 운동은 ${chunks(it?it.sets[it.sets.length-1].r:'12')}로 나눠 세요.</b></p>${MENTAL.map(m=>`<p><b>${m[0]}</b> — ${m[1]}</p>`).join('')}</details></div>`;
  sheet(h);
}
function tsRender(id,k){const out=$('#tsout');if(!out)return;const t=tsFor(id)[k],e=EX[id];
  document.querySelectorAll('.tsb').forEach(b=>b.classList.toggle('on',b.dataset.ts===id+'|'+k));
  if(t.safety){out.innerHTML=`<div class="tsr warn"><h3>운동을 멈춰요</h3><p>${SAFETY}</p></div>`;return}
  const d=t.d&&EX[t.d];
  out.innerHTML=`<div class="tsr"><div class="tsfig">${figSVG(e,t.i??1)}<div class="vw">올바른 자세 · 0${(t.i??1)+1}</div></div>
   <h3>가능한 원인</h3><ul>${t.c.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
   <h3>이렇게 조정해요</h3><ul>${t.a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
   <div class="tsq">${esc(t.q)}</div>
   ${d?`<button class="tsd" data-open="${t.d}"><span class="aimg">${figSVG(d,0)}</span><span><span class="mu sm">activation drill</span><br><b>${esc(d.n)}</b><br><span class="sm">${esc(d.cue)}</span></span></button>`:''}
   <p><b>쉽게 하려면</b> ${esc(t.m)}</p><p class="sm mu">느낌만으로 근육 사용이나 부상을 판단할 수는 없어요. 통증이 계속되면 운동을 멈추고 전문가와 상담하세요.</p></div>`;
  out.scrollIntoView({behavior:'smooth',block:'nearest'});
}

// ───────── routine (editor) ─────────
const ACCENTS=[['lime','lime'],['pastel','pastel'],['sage','sage'],['ivory','ivory'],['orange','orange']];
function vRoutine(){let h=`<h1 class="ttl">routine</h1><p class="mu">요일을 눌러 운동을 추가·삭제·교체·순서 변경하고 세트를 편집해요. 바로 저장돼요.</p>`;
  h+=`<section class="card appear"><div class="ch"><b>appearance</b></div><div class="seg2" role="group" aria-label="테마">${[['dark','dark'],['light','frost']].map(([k,t])=>`<button data-theme="${k}" aria-pressed="${S.ui.theme===k}">${t}</button>`).join('')}</div><div class="swatches" role="group" aria-label="포인트 색">${ACCENTS.map(([k,t])=>`<button class="sw sw-${k}" data-accent="${k}" aria-pressed="${S.ui.accent===k}" aria-label="${t}"><i></i><span>${t}</span></button>`).join('')}</div></section>`;
  h+=`<p class="sm mu" style="margin-top:-4px">⇅ 를 누르면 그 요일의 루틴을 다른 요일과 바꿔요.</p>`;
  for(const k of DKEYS){const D=R()[k];h+=`<div class="dayr"><button class="day" data-edit="${k}"><span class="dn">${DNAME[k]}</span><span class="ii"><span class="nm">${esc(D.t)}</span><span class="sub">${D.rest?'휴식':orderList(D).map(o=>o.n).join(' · ')}</span>${D.flow.length?`<span class="sub">${D.flow.join(' → ')}</span>`:''}</span><span class="more">›</span></button><button class="ib swap" data-swap="${k}" aria-label="${DNAME[k]}요일 루틴 다른 요일과 바꾸기">⇅</button></div>`}
  h+=`<button class="btn sm" data-act="orderreset" style="margin-top:6px">요일 배치를 기본으로</button>`;
  h+=`<h2>backup</h2><p class="sm mu">루틴, 체크, 캘린더 사진, 비전 보드를 파일 하나로 저장해요. 사진은 이 기기에만 있으니 가끔 백업해 두세요.</p><div class="row"><button class="btn" data-act="export">백업 파일 저장</button><label class="btn"><input type="file" accept="application/json,.json" data-import hidden>백업 불러오기</label></div>
   <h2>guide</h2>${EDU.map(s=>`<details class="acc"><summary>${s.t}</summary>${s.p.map(p=>`<p>${p}</p>`).join('')}</details>`).join('')}
   <h2>credits</h2><p class="sm mu">운동 일러스트 일부: Everkinetic (everkinetic.com, Greg Priday), CC BY-SA 4.0 — 다크 화면에 맞게 색만 반전. 나머지 그림과 근육 지도는 이 앱의 원본 기술 일러스트예요 (사진 아님).</p>`;
  return h}
function editor(k){const D=R()[k];
  let h=`<div class="shtop"><button class="x" data-close aria-label="닫기">✕</button><span class="sp"></span><button class="btn sm" data-reset="${k}">기본값으로</button></div><div class="wrap" style="padding-top:0"><div class="eyebrow">${DFULL[k]}</div><h1>${esc(D.t)}</h1>`;
  if(D.rest){h+=`<p class="mu">휴식일이에요.</p></div>`;return sheet(h)}
  h+=`<h2>activation</h2>${D.act.map((id,i)=>`<div class="er"><span class="nm">${esc(EX[id].n)}</span><span class="sp"></span><button class="ib" data-actdel="${k}|${i}" aria-label="삭제">✕</button></div>`).join('')}<button class="btn sm" data-pick="${k}|act">+ activation</button>`;
  D.blocks.forEach((b,bi)=>{h+=`<h2>${esc(b.t)} <span class="floor">${b.f}</span></h2>`;
    if(b.core){h+=`<p class="sm mu">코어는 오늘 화면에서 고르는 섹션이에요 (${b.core}개).</p>`;return}
    b.items.forEach((it,ii)=>{const e=EX[it.id];h+=`<div class="ed"><div class="er"><span class="ii"><span class="nm">${esc(e.n)}</span><span class="sub">${it.sets.map(x=>x.k==='one'?x.r:`${SET_LABEL[x.k]} ${x.r}${x.o?'(선택)':''}`).join(' · ')}</span></span>
      <button class="ib" data-mv="${k}|${bi}|${ii}|-1" aria-label="위로">↑</button><button class="ib" data-mv="${k}|${bi}|${ii}|1" aria-label="아래로">↓</button></div>
      <div class="ea"><select data-floor="${k}|${bi}|${ii}" aria-label="층">${['1F','2F','3F'].map(f=>`<option ${(it.f||b.f)===f?'selected':''}>${f}</option>`).join('')}</select><button class="btn sm" data-setsed="${k}|${bi}|${ii}">세트</button><button class="btn sm" data-pick="${k}|${bi}|${ii}">교체</button><button class="btn sm" data-del="${k}|${bi}|${ii}">삭제</button></div>
      <div class="setsed" id="se-${it.u}" hidden>${setsEditor(k,bi,ii)}</div></div>`});
    h+=`<button class="btn sm" data-pick="${k}|${bi}|add">+ 운동 추가</button>`});
  h+='</div>';sheet(h)}
function setsEditor(k,bi,ii){const it=R()[k].blocks[bi].items[ii];
  return it.sets.map((s,i)=>`<div class="sr"><select data-sk="${k}|${bi}|${ii}|${i}" aria-label="세트 종류">${[['light','light'],['work','work'],['one','—']].map(([v,t])=>`<option value="${v}" ${s.k===v?'selected':''}>${t}</option>`).join('')}</select><input data-sr="${k}|${bi}|${ii}|${i}" value="${esc(s.r)}" aria-label="반복"><label class="opt"><input type="checkbox" data-so="${k}|${bi}|${ii}|${i}" ${s.o?'checked':''}>선택</label><button class="ib" data-sdel="${k}|${bi}|${ii}|${i}" aria-label="세트 삭제">✕</button></div>`).join('')+
  `<button class="btn sm" data-sadd="${k}|${bi}|${ii}">+ 세트</button>${isStrength(it.id)?`<div class="rled"><label>light 라벨<input data-rl="${it.id}|light" value="${esc(resLabel(it.id,'light'))}"></label><label>working 라벨<input data-rl="${it.id}|work" value="${esc(resLabel(it.id,'work'))}"></label></div>`:''}`}
function picker(target){const [k,bi,ii]=target.split('|');const isAct=bi==='act';
  const ids=Object.keys(EX).filter(id=>isAct?EX[id].g==='act':EX[id].g!=='act'&&EX[id].g!=='core'&&id!=='warmup');
  dlg(`<div class="row"><h3 style="margin:0">${isAct?'activation 추가':ii==='add'?'운동 추가':'운동 교체'}</h3><span class="sp"></span><button class="x" data-dclose>✕</button></div><input class="search" placeholder="검색" data-pq><div id="plist">${ids.map(id=>`<button class="pi" data-pickid="${target}|${id}" data-s="${esc((EX[id].n+EX[id].k).toLowerCase())}"><span class="pth">${exImgThumb(id)}</span><span class="ii"><span class="nm">${esc(EX[id].n)}</span><span class="sub">${esc(EX[id].k)} · ${esc(EX[id].f||'')}</span></span></button>`).join('')}</div>`);hydrate($('#dlg'))}
function defaultSets(id){if(isStrength(id))return [W('10–12'),W('10–12')];const e=EX[id];return [ONE(e.unit==='sec'?(e.dur||30)+'초'+(e.side?'/side':''):e.side?'10/side':'10')]}

// ───────── library ─────────
const LGROUPS=[['all','all'],['act','activation'],['lower','glutes · legs'],['pull','back'],['push','chest · shoulders · arms'],['core','core'],['band','band'],['posture','posture'],['stretch','stretch']];
function vLib(){return `<h1 class="ttl">library</h1><input class="search" type="search" placeholder="운동 이름 검색" value="${esc(VIEW.q)}" data-q aria-label="검색"><div class="chips">${LGROUPS.map(([k,t])=>`<button class="chip ${VIEW.lib===k?'on':''}" data-lib="${k}">${t}</button>`).join('')}</div><div class="lib" id="libgrid">${libCards()}</div>`}
function libCards(){const q=VIEW.q.trim().toLowerCase();return Object.entries(EX).filter(([id,e])=>id!=='warmup'&&(VIEW.lib==='all'||e.g===VIEW.lib)&&(!q||(e.n+e.k).toLowerCase().includes(q))).map(([id,e])=>`<button class="lc" data-open="${id}"><span class="lth">${exImgThumb(id)}</span><b>${esc(e.n)}</b><span>${esc(e.k)}</span></button>`).join('')||'<p class="mu">찾는 운동이 없어요.</p>'}

// ───────── calendar ─────────
function vCal(){const now=new Date();if(!VIEW.ym)VIEW.ym=[now.getFullYear(),now.getMonth()];const [y,m]=VIEW.ym;
  const first=new Date(y,m,1),lead=(first.getDay()+6)%7,days=new Date(y,m+1,0).getDate();
  let cells='';for(let i=0;i<lead;i++)cells+='<span class="cd blank"></span>';
  for(let d=1;d<=days;d++){const k=`${y}-${pad(m+1)}-${pad(d)}`,a=S.att[k],td=k===todayKey();
    cells+=`<button class="cd ${a?'ph':''} ${td?'td':''}" data-cal="${k}" aria-label="${m+1}월 ${d}일${a?' 사진 있음':''}">${a?`<img data-k="${a.k}_t" alt="">`:''}<span class="dn">${d}</span></button>`}
  return `<div class="calh"><button class="ib big" data-mon="-1" aria-label="이전 달">‹</button><h1 class="ttl">${y}.${pad(m+1)}</h1><button class="ib big" data-mon="1" aria-label="다음 달">›</button></div>
   <div class="wkh">${['월','화','수','목','금','토','일'].map(x=>`<span>${x}</span>`).join('')}</div><div class="cal">${cells}</div>
   <p class="sm mu" style="text-align:center;margin-top:14px">빈 날짜를 누르면 사진을 추가할 수 있어요. 사진은 이 기기에만 저장돼요.</p>
   <input type="file" accept="image/*" id="calfile" hidden>`}
function viewer(k){const a=S.att[k];const d=parseD(k);
  if(!a){VIEW.calTarget=k;$('#calfile').click();return}
  sheet(`<div class="shtop"><button class="x" data-close aria-label="닫기">✕</button><span class="sp"></span></div><div class="wrap" style="padding-top:0">
   <div class="pv"><span class="ph"><img data-k="${a.k}" alt="${d.getMonth()+1}월 ${d.getDate()}일 체크인 사진"></span></div>
   <h1>${d.getMonth()+1}월 ${d.getDate()}일 <span class="mu" style="font-weight:400">${DFULL[wdKey(d)]}</span></h1><p class="lead">체크인 ${a.t}${a.src==='exif'?' · 촬영 시각':''}</p>
   <div class="row"><label class="btn"><input type="file" accept="image/*" data-replace="${k}" hidden>사진 교체</label><button class="btn" data-act="caldel" data-k="${k}">삭제</button></div>
   <h2>날짜 · 시간 수정</h2><div class="row"><input type="date" id="cdate" value="${k}"><input type="time" id="ctime" value="${a.t}"><button class="btn pri" data-calfix="${k}">저장</button></div></div>`)}
async function addAttendance(file,k,mode){
  try{const ex=await exifDate(file);let t=hm(new Date()),src='now';
    if(mode==='checkin'){if(ex&&dkey(ex)===k){t=hm(ex);src='exif'}}
    else{if(ex){t=hm(ex);src='exif'}else if(file.lastModified){t=hm(new Date(file.lastModified));src='file'}}
    const old=S.att[k];const key='att-'+k+'-'+uid();await storePhoto(file,key);if(old)idel(old.k).then(()=>dropURL(old.k));
    S.att[k]={k:key,t,src,ts:Date.now()};save();toast('캘린더에 저장했어요');render();
  }catch(e){toast('사진을 저장하지 못했어요')}}

// ───────── shell ─────────
const TABS={today:'today',routine:'routine',library:'library',calendar:'calendar'};
const ICON={today:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',routine:'<svg viewBox="0 0 24 24"><path d="M5 6h14M5 12h14M5 18h9"/></svg>',library:'<svg viewBox="0 0 24 24"><path d="M5 4.5h5v15H5zM10 4.5h4v15h-4zM14.5 5.2l4.3-1 3.2 14.6-4.3 1z"/></svg>',calendar:'<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>'};
function render(){$('#tabs').innerHTML='<div class="in">'+Object.keys(TABS).map(k=>`<button data-tab="${k}" ${VIEW.tab===k?'aria-current="page"':''}>${ICON[k]}<span>${k}</span></button>`).join('')+'</div>';
  $('#view').innerHTML=VIEW.tab==='today'?vToday():VIEW.tab==='routine'?vRoutine():VIEW.tab==='library'?vLib():vCal();hydrate($('#view'))}
let SHEET=null,DLG=null;
function sheet(h){const s=$('#sheet');const was=SHEET.open;s.innerHTML=h;if(!was)s.scrollTop=0;hydrate(s);if(!was)SHEET.show()}
function closeSheet(){if(SHEET.open)SHEET.hide()}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),2200)}
function dlg(h){const d=$('#dlg');const was=DLG.open;d.innerHTML=`<div class="in"><div class="grab" aria-hidden="true"></div>${h}</div>`;DLG.show();if(was){const p=d.querySelector('.in');p.style.transform='none'}}
function closeDlg(){if(DLG.open)DLG.hide()}
function refreshSheetEditor(){const s=$('#sheet');if(s.classList.contains('on')&&s.dataset.edit){const y=s.scrollTop;editor(s.dataset.edit);s.scrollTop=y}}

// ───────── events ─────────
document.addEventListener('click',async e=>{
  const b=e.target.closest('button,[data-open]');if(!b)return;const d=b.dataset;
  if(d.tab){VIEW.tab=d.tab;location.hash=d.tab;scrollTo(0,0);render();return}
  if(d.day){VIEW.day=d.day;render();return}
  if(d.open){$('#sheet').dataset.edit='';detail(d.open);return}
  if(d.close!==undefined){closeSheet();render();return}
  if(d.chk){const [u,i]=d.chk.split('|');const c=dayChk(todayKey(),VIEW.day,true);c.it[u]=c.it[u]||[];c.it[u][+i]=!c.it[u][+i];c.u=Date.now();save();try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}
    const on=c.it[u][+i];document.querySelectorAll(`[data-chk="${d.chk}"]`).forEach(x=>{x.classList.toggle('d',on);x.setAttribute('aria-pressed',on);if(x.classList.contains('cbx'))x.textContent=on?'✓':'';x.closest('.cx')?.classList.toggle('d',on)});return}
  if(d.core){const c=dayChk(todayKey(),VIEW.day,true);c.core=c.core||[];const ix=c.core.indexOf(d.core);if(ix>=0)c.core.splice(ix,1);else c.core.push(d.core);c.u=Date.now();save();render();return}
  if(d.cdone){const c=dayChk(todayKey(),VIEW.day,true);c.cd[d.cdone]=!c.cd[d.cdone];c.u=Date.now();save();const on=c.cd[d.cdone];b.classList.toggle('d',on);b.textContent=on?'✓':'';b.closest('.cx').classList.toggle('d',on);return}
  if(d.ts){const [id,k]=d.ts.split('|');tsRender(id,k);return}
  if(d.eqdel){const [id,k]=d.eqdel.split('|');S.eq[id]=(S.eq[id]||[]).filter(x=>x!==k);save();await idel(k);dropURL(k);strengthDetail(id);return}
  if(d.cal){viewer(d.cal);return}
  if(d.mon){const [y,m]=VIEW.ym;const n=new Date(y,m+(+d.mon),1);VIEW.ym=[n.getFullYear(),n.getMonth()];render();return}
  if(d.calfix){const k=d.calfix,nk=$('#cdate').value,t=$('#ctime').value||S.att[k].t;if(!/^\d{4}-\d\d-\d\d$/.test(nk))return;
    if(nk!==k&&S.att[nk]){dlg(`<h3>${nk}에 이미 사진이 있어요</h3><p class="mu">덮어쓰면 그 날의 사진은 지워져요.</p><div class="row"><button class="btn" data-dclose>취소</button><button class="btn pri" data-calmove="${k}|${nk}|${t}">덮어쓰기</button></div>`);return}
    moveAtt(k,nk,t);return}
  if(d.calmove){const [k,nk,t]=d.calmove.split('|');closeDlg();const old=S.att[nk];if(old){await idel(old.k);dropURL(old.k)}moveAtt(k,nk,t);return}
  if(d.edit){$('#sheet').dataset.edit=d.edit;editor(d.edit);return}
  if(d.motfreq){S.ui.mot=d.motfreq;save();motEditor();return}
  if(d.theme){S.ui.theme=d.theme;save();applyUI();render();return}
  if(d.accent){S.ui.accent=d.accent;save();applyUI();render();return}
  if(d.swap){const k=d.swap;dlg(`<div class="row"><h3 style="margin:0">${DNAME[k]}요일 · ${esc(R()[k].t)}</h3><span class="sp"></span><button class="x" data-dclose>✕</button></div><p class="mu sm">어느 요일과 바꿀까요? 두 요일의 루틴이 서로 자리를 바꿔요.</p>${DKEYS.filter(x=>x!==k).map(x=>`<button class="pi" data-swapto="${k}|${x}"><span class="dn" style="font:500 20px var(--serif);width:30px;color:var(--sage)">${DNAME[x]}</span><span class="ii"><span class="nm">${esc(R()[x].t)}</span><span class="sub">${esc(R()[x].k)}</span></span></button>`).join('')}`);return}
  if(d.swapto){const [a1,b1]=d.swapto.split('|');const t=S.routine[a1];S.routine[a1]=S.routine[b1];S.routine[b1]=t;save();closeDlg();render();toast(`${DNAME[a1]} ↔ ${DNAME[b1]} 바꿨어요`);return}
  if(d.reset){dlg(`<h3>${DFULL[d.reset]} 루틴을 기본값으로 되돌릴까요?</h3><p class="mu">이 요일에서 바꾼 운동과 세트가 V3 기본 루틴으로 돌아가요.</p><div class="row"><button class="btn" data-dclose>취소</button><button class="btn pri" data-reset2="${d.reset}">되돌리기</button></div>`);return}
  if(d.reset2){S.routine[d.reset2]=withUids(clone({x:ROUTINE_V3[d.reset2]})).x;save();closeDlg();refreshSheetEditor();toast('기본 루틴으로 되돌렸어요');return}
  if(d.mv){const [k,bi,ii,dir]=d.mv.split('|');const arr=R()[k].blocks[+bi].items;const j=+ii+(+dir);if(j<0||j>=arr.length)return;[arr[+ii],arr[j]]=[arr[j],arr[+ii]];save();refreshSheetEditor();return}
  if(d.del){const [k,bi,ii]=d.del.split('|');R()[k].blocks[+bi].items.splice(+ii,1);save();refreshSheetEditor();toast('삭제했어요');return}
  if(d.actdel){const [k,i]=d.actdel.split('|');R()[k].act.splice(+i,1);save();refreshSheetEditor();return}
  if(d.setsed){const [k,bi,ii]=d.setsed.split('|');const it=R()[k].blocks[+bi].items[+ii];const el=$('#se-'+it.u);el.hidden=!el.hidden;return}
  if(d.sadd){const [k,bi,ii]=d.sadd.split('|');const it=R()[k].blocks[+bi].items[+ii];const last=it.sets[it.sets.length-1]||W('10');it.sets.push(Object.assign({},last));save();refreshSheetEditor();$('#se-'+it.u).hidden=false;return}
  if(d.sdel){const [k,bi,ii,i]=d.sdel.split('|');const it=R()[k].blocks[+bi].items[+ii];if(it.sets.length>1)it.sets.splice(+i,1);save();refreshSheetEditor();$('#se-'+it.u).hidden=false;return}
  if(d.pick){picker(d.pick);return}
  if(d.pickid){const p=d.pickid.split('|');const [k,bi,ii,id]=p;const D=R()[k];
    if(bi==='act'){if(!D.act.includes(id))D.act.push(id)}
    else if(ii==='add')D.blocks[+bi].items.push({id,sets:defaultSets(id),u:uid()});
    else{const it=D.blocks[+bi].items[+ii];const was=it.id;it.id=id;if(isStrength(id)!==isStrength(was)||!isStrength(id))it.sets=defaultSets(id)}
    save();closeDlg();refreshSheetEditor();toast(ii==='add'||bi==='act'?'추가했어요':'교체했어요');return}
  if(d.dclose!==undefined){closeDlg();return}
  const a=d.act;
  if(a==='motgo'){S.mot.seen=todayKey();save();const m=$('#mot');if(RM()){m.classList.remove('on');return}m.classList.add('out');setTimeout(()=>m.classList.remove('on','out'),420);return}
  if(a==='qnext'){VIEW.qoff=(VIEW.qoff||0)+1;const q=document.querySelector('#mot blockquote');if(q)q.textContent=quoteToday();return}
  if(a==='motedit'){$('#mot').classList.remove('on');motEditor();return}
  if(a==='motpreview'){closeSheet();showMotivation(true);return}
  if(a==='qreset'){S.mot.quotes=QUOTES_DEFAULT.slice();save();motEditor();return}
  if(a==='motopen'){showMotivation(true);return}
  if(a==='caldel'){const k=b.dataset.k;dlg(`<h3>이 날의 사진을 삭제할까요?</h3><p class="mu">삭제한 사진은 되돌릴 수 없어요.</p><div class="row"><button class="btn" data-dclose>취소</button><button class="btn pri" data-act="caldel2" data-k="${k}">삭제</button></div>`);return}
  if(a==='caldel2'){const k=b.dataset.k;const old=S.att[k];delete S.att[k];save();if(old){await idel(old.k);dropURL(old.k)}closeDlg();closeSheet();render();toast('삭제했어요');return}
  if(a==='orderreset'){dlg(`<h3>요일 배치를 기본으로 되돌릴까요?</h3><p class="mu">각 요일 안에서 바꾼 운동과 세트는 그대로 두고, 루틴의 요일 위치만 V3 순서(월 엉덩이 → 일 코어)로 돌아가요.</p><div class="row"><button class="btn" data-dclose>취소</button><button class="btn pri" data-act="orderreset2">되돌리기</button></div>`);return}
  if(a==='orderreset2'){const all=DKEYS.map(k=>S.routine[k]);const out={};for(const k of DKEYS){const ix=all.findIndex(r=>r&&r.t===ROUTINE_V3[k].t);out[k]=ix>=0?all.splice(ix,1,null)[0]:withUids(clone({x:ROUTINE_V3[k]})).x}S.routine=out;save();closeDlg();render();toast('기본 요일 배치로 되돌렸어요');return}
  if(a==='export'){exportBackup();return}
  if(d.motdel!==undefined){const p=S.mot.photos.splice(+d.motdel,1)[0];save();if(p){await idel(p.k);dropURL(p.k)}motEditor();return}
});
function moveAtt(k,nk,t){const a=S.att[k];delete S.att[k];a.t=t;a.src='manual';S.att[nk]=a;save();closeSheet();const d=parseD(nk);VIEW.ym=[d.getFullYear(),d.getMonth()];render();toast('수정했어요')}
document.addEventListener('change',async e=>{const x=e.target,d=x.dataset;
  if(d.checkin!==undefined&&x.files[0]){await addAttendance(x.files[0],todayKey(),'checkin');return}
  if(x.id==='calfile'&&x.files[0]){const k=VIEW.calTarget,f=x.files[0];await addAttendance(f,k,'retro');x.value='';viewer(k);return}
  if(d.replace&&x.files[0]){await addAttendance(x.files[0],d.replace,'retro');viewer(d.replace);return}
  if(d.eqadd&&x.files[0]){const key='eq-'+d.eqadd+'-'+uid();try{await storePhoto(x.files[0],key);(S.eq[d.eqadd]=S.eq[d.eqadd]||[]).unshift(key);save();toast('내 기구 사진을 저장했어요');strengthDetail(d.eqadd)}catch(err){toast('사진을 저장하지 못했어요')}return}
  if(d.motadd!==undefined&&x.files.length){for(const f of x.files){const key='mot-'+uid();try{await storePhoto(f,key);S.mot.photos.push({k:key})}catch(err){}}save();motEditor();return}
  if(d.floor){const [k,bi,ii]=d.floor.split('|');R()[k].blocks[+bi].items[+ii].f=x.value;save();return}
  if(d.sk){const [k,bi,ii,i]=d.sk.split('|');R()[k].blocks[+bi].items[+ii].sets[+i].k=x.value;save();return}
  if(d.so){const [k,bi,ii,i]=d.so.split('|');R()[k].blocks[+bi].items[+ii].sets[+i].o=x.checked?1:0;save();return}
  if(d.import!==undefined&&x.files[0]){const f=x.files[0];await importBackup(f);x.value='';return}
});
document.addEventListener('input',e=>{const x=e.target,d=x.dataset;
  if(d.q!==undefined){VIEW.q=x.value;$('#libgrid').innerHTML=libCards();hydrate($('#libgrid'));return}
  if(d.pq!==undefined){const q=x.value.toLowerCase();document.querySelectorAll('#plist .pi').forEach(p=>p.hidden=!p.dataset.s.includes(q));return}
  if(d.quotes!==undefined){S.mot.quotes=x.value.split('\n').map(s=>s.trim()).filter(Boolean);if(!S.mot.quotes.length)S.mot.quotes=QUOTES_DEFAULT.slice();save();return}
  if(d.sr){const [k,bi,ii,i]=d.sr.split('|');R()[k].blocks[+bi].items[+ii].sets[+i].r=x.value;save();return}
  if(d.rl){const [id,k]=d.rl.split('|');S.res[id]=S.res[id]||{};S.res[id][k]=x.value;save();return}
});

// ───────── backup ─────────
async function blobToData(b){return new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(b)})}
async function exportBackup(){toast('백업 파일을 만드는 중…');const keys=await ikeys(),img={};for(const k of keys){const b=await iget(k);if(b)img[k]=await blobToData(b)}
  const blob=new Blob([JSON.stringify({app:'body-sculpting',v:4,at:new Date().toISOString(),state:S,img})],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`body-backup-${todayKey()}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);toast('백업 파일을 저장했어요')}
async function importBackup(file){try{const o=JSON.parse(await file.text());if(o.app!=='body-sculpting'||!o.state)throw 0;
  for(const [k,u] of Object.entries(o.img||{})){const b=await (await fetch(u)).blob();await iput(k,b)}
  const st=o.state;S.routine=st.routine||S.routine;S.res=Object.assign({},S.res,st.res);S.eq=Object.assign({},S.eq,st.eq);S.mot=st.mot||S.mot;
  for(const k in st.att)if(!S.att[k]||(st.att[k].ts||0)>(S.att[k].ts||0))S.att[k]=st.att[k];
  for(const k in st.chk)if(!S.chk[k]||(st.chk[k].u||0)>(S.chk[k].u||0))S.chk[k]=st.chk[k];
  save();for(const k in URLS)dropURL(k);render();toast('백업을 불러왔어요')}catch(e){toast('백업 파일 형식이 맞지 않아요')}}

window.addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(TABS[h]&&h!==VIEW.tab){VIEW.tab=h;render()}});
SHEET=makeSurface($('#sheet'),{panel:false});DLG=makeSurface($('#dlg'),{panel:true});
$('#dlg').addEventListener('click',e=>{if(e.target.id==='dlg')closeDlg()});
makePager(()=>VIEW.tab==='calendar'?document.querySelector('.cal'):null,{onPage(dir){const [y,m]=VIEW.ym;const n=new Date(y,m+dir,1);VIEW.ym=[n.getFullYear(),n.getMonth()];render()}});
let hiddenAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){hiddenAt=Date.now();return}if(hiddenAt&&Date.now()-hiddenAt>30*60e3&&!$('#mot').classList.contains('on')){if(SHEET.open)SHEET.hide();showMotivation(false)}});
(function(){const h=location.hash.slice(1);if(TABS[h])VIEW.tab=h;render();showMotivation(false)})();
window.__bsh={get S(){return S},iget,ikeys};
