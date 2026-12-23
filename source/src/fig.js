// ───────── original technical illustrations: parametric figure + muscle map ─────────
const LEN={T:46,UA:26,FA:24,TH:40,SH:38,FT:11};
const d2r=a=>a*Math.PI/180;
const dir=(a,l)=>[Math.cos(d2r(a))*l,Math.sin(d2r(a))*l];
const add=(p,v)=>[p[0]+v[0],p[1]+v[1]];
const f1=n=>Math.round(n*10)/10;

function poseJoints(p){
  const front=p.v==='f';
  const ts=p.ts||1;
  const pel=[p.x,p.y];
  const sh=add(pel,dir(p.t,LEN.T*ts));
  const perp=p.t+90;
  const so=front?13:0, ho=front?8:0;
  const shA=add(sh,dir(perp,-so)), shB=add(sh,dir(perp,so));
  const hpA=add(pel,dir(perp,-ho)), hpB=add(pel,dir(perp,ho));
  // in front view perp of -90 is 0 → A attaches at viewer-left (x-13)
  let head=add(sh,dir(p.t+(p.h||0),15));
  if(p.hd) head=add(head,p.hd);
  const arm=(s,a)=>{if(!a)return null;const e=add(s,dir(a[0],LEN.UA*(a[2]??1)));const h=add(e,dir(a[1],LEN.FA*(a[3]??1)));return [s,e,h]};
  const leg=(s,l)=>{if(!l)return null;const k=add(s,dir(l[0],LEN.TH*(l[3]??1)));const an=add(k,dir(l[1],LEN.SH*(l[4]??1)));const ft=add(an,dir(l[2]??(l[1]-90),LEN.FT*(front?.55:1)));return [s,k,an,ft]};
  return {front,pel,sh,shA,shB,hpA,hpB,head,A:arm(shA,p.A),B:arm(shB,p.B),L:leg(hpA,p.L),R:leg(hpB,p.R)};
}
const pl=pts=>pts.map(q=>f1(q[0])+','+f1(q[1])).join(' ');

function drawProps(list){
  let s='';
  for(const q of (list||[])){
    const k=q[0];
    if(k==='l')s+=`<line x1="${q[1]}" y1="${q[2]}" x2="${q[3]}" y2="${q[4]}" stroke-width="${q[5]||2}" class="eq"/>`;
    else if(k==='r')s+=`<rect x="${q[1]}" y="${q[2]}" width="${q[3]}" height="${q[4]}" rx="${q[5]||0}" class="eqf"/>`;
    else if(k==='c')s+=`<circle cx="${q[1]}" cy="${q[2]}" r="${q[3]}" class="eqf"/>`;
    else if(k==='g')s+=`<line x1="4" y1="${q[1]}" x2="196" y2="${q[1]}" class="gr"/>`;
  }
  return s;
}
function drawArrows(list){
  let s='';
  for(const q of (list||[])){
    if(q[0]==='a')s+=`<line x1="${q[1]}" y1="${q[2]}" x2="${q[3]}" y2="${q[4]}" class="ar" marker-end="url(#ah)"/>`;
    else if(q[0]==='q')s+=`<path d="M${q[1]},${q[2]} Q${q[3]},${q[4]} ${q[5]},${q[6]}" class="ar" marker-end="url(#ah)"/>`;
  }
  return s;
}
function drawFigure(p){
  const J=poseJoints(p);
  let s='';
  const limb=(pts,cls,w)=>pts?`<polyline points="${pl(pts)}" class="${cls}" stroke-width="${w}"/>`:'';
  const farA=J.front?'lm':'lf', farL=J.front?'lm':'lf';
  // far side first
  s+=limb(J.R,farL,7.5);
  s+=limb(J.B,farA,6);
  if(J.front){
    // torso as trapezoid
    s+=`<polygon points="${pl([J.shA,J.shB,J.hpB,J.hpA])}" class="tq"/>`;
    s+=`<line x1="${f1(J.sh[0])}" y1="${f1(J.sh[1])}" x2="${f1(J.pel[0])}" y2="${f1(J.pel[1])}" class="tm" stroke-width="10"/>`;
  } else {
    s+=`<line x1="${f1(J.pel[0])}" y1="${f1(J.pel[1])}" x2="${f1(J.sh[0])}" y2="${f1(J.sh[1])}" class="tm" stroke-width="14"/>`;
  }
  s+=`<line x1="${f1(J.sh[0])}" y1="${f1(J.sh[1])}" x2="${f1(J.head[0])}" y2="${f1(J.head[1])}" class="tm" stroke-width="5"/>`;
  s+=`<circle cx="${f1(J.head[0])}" cy="${f1(J.head[1])}" r="8.5" class="hd"/>`;
  s+=limb(J.L,'lm',7.5);
  s+=limb(J.A,'lm',6);
  // joint dots (landmarks)
  for(const q of [J.A&&J.A[1],J.L&&J.L[1]].filter(Boolean))s+=`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="1.6" class="jt"/>`;
  return s;
}
function drawHold(kind,p){
  if(!kind)return '';
  const J=poseJoints(p);let s='';
  for(const a of [J.B,J.A]){ if(!a)continue; const h=a[2],e=a[1];
    if(kind==='h'){s+=`<circle cx="${f1(h[0])}" cy="${f1(h[1])}" r="3.6" class="eqd"/>`;continue;}
    const ang=Math.atan2(h[1]-e[1],h[0]-e[0])+Math.PI/2, dx=Math.cos(ang)*6, dy=Math.sin(ang)*6;
    s+=`<line x1="${f1(h[0]-dx)}" y1="${f1(h[1]-dy)}" x2="${f1(h[0]+dx)}" y2="${f1(h[1]+dy)}" class="eqd" stroke-width="3"/><circle cx="${f1(h[0]-dx)}" cy="${f1(h[1]-dy)}" r="3.2" class="eqdf"/><circle cx="${f1(h[0]+dx)}" cy="${f1(h[1]+dy)}" r="3.2" class="eqdf"/>`;
  }
  return s;
}
function figSVG(ex,i,opts={}){
  const F=ex.fig; if(!F) return '';
  const p=F.p[Math.min(i,F.p.length-1)];
  const vb=F.vb||'0 0 200 170';
  return `<svg viewBox="${vb}" class="fig ${opts.cls||''}" role="img" aria-label="${esc(ex.n)} ${['start','movement','finish'][i]||''}"><defs><marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ahp"/></marker></defs>${drawProps(F.pr)}${drawFigure(p)}${drawProps(F.ex&&F.ex[i])}${drawHold(F.hold,p)}${opts.noArrow?'':drawArrows(F.ar&&F.ar[i])}</svg>`;
}

// ───────── muscle map (schematic front + back) ─────────
const MREG={
 neck:[[60,29,4,4]],
 utrap:[[48,33,7,3],[72,33,7,3],[168,33,8,4],[192,33,8,4]],
 delt_f:[[36,42,6,7],[84,42,6,7]],
 delt_s:[[29,41,4,7],[91,41,4,7],[149,41,4,7],[211,41,4,7]],
 delt_r:[[156,42,6,7],[204,42,6,7]],
 rcuff:[[168,50,6,5],[192,50,6,5]],
 chest:[[49,51,11,8],[71,51,11,8]],
 serratus:[[40,64,3.5,7],[80,64,3.5,7]],
 biceps:[[31,61,4.5,11],[89,61,4.5,11]],
 triceps:[[151,62,4.5,12],[209,62,4.5,12]],
 forearm:[[27,101,4,14],[93,101,4,14],[147,101,4,14],[213,101,4,14]],
 abs:[[60,82,7,20]],
 deepcore:[[60,96,17,7]],
 obliques:[[44,80,5,13],[76,80,5,13]],
 hipflex:[[51,113,5,7],[69,113,5,7]],
 gmed:[[37,110,3.5,7],[83,110,3.5,7],[166,108,7,5],[194,108,7,5]],
 adductor:[[55,138,4,14],[65,138,4,14]],
 quads:[[46,148,7,22],[74,148,7,22]],
 midback:[[180,53,7,12]],
 lats:[[166,73,8,17],[194,73,8,17]],
 lowback:[[175,96,4,10],[185,96,4,10]],
 glute:[[170,121,10,10],[190,121,10,10]],
 hams:[[167,152,7,20],[193,152,7,20]],
 calves:[[167,194,6,14],[193,194,6,14]]
};
const MNAME={glute:'큰볼기근',gmed:'중간볼기근',hams:'햄스트링',quads:'대퇴사두',adductor:'허벅지 안쪽 모음근',hipflex:'골반 앞 굴곡근',calves:'종아리',abs:'복직근',deepcore:'복횡근 (깊은 복부)',obliques:'복사근 (옆구리)',lowback:'허리 기립근',lats:'광배근',midback:'날개뼈 사이 (능형근·중부승모)',utrap:'승모근 윗부분',delt_f:'앞어깨',delt_s:'옆어깨',delt_r:'뒤어깨',rcuff:'회전근개',chest:'대흉근 (가슴)',serratus:'전거근',biceps:'이두',triceps:'삼두',forearm:'아래팔·악력',neck:'목 앞 깊은 근육'};
function bodyBase(cx){
  const o=cx-60, X=x=>x+o;
  return `<g class="sil"><circle cx="${X(60)}" cy="16" r="10"/><rect x="${X(55)}" y="24" width="10" height="9"/>
  <path d="M${X(34)},36 Q${X(60)},30 ${X(86)},36 L${X(84)},70 Q${X(80)},92 ${X(82)},104 L${X(86)},122 L${X(34)},122 L${X(38)},104 Q${X(40)},92 ${X(36)},70 Z"/>
  <line x1="${X(31)}" y1="40" x2="${X(28)}" y2="82" stroke-width="11"/><line x1="${X(28)}" y1="84" x2="${X(26)}" y2="120" stroke-width="9"/>
  <line x1="${X(89)}" y1="40" x2="${X(92)}" y2="82" stroke-width="11"/><line x1="${X(92)}" y1="84" x2="${X(94)}" y2="120" stroke-width="9"/>
  <line x1="${X(48)}" y1="120" x2="${X(47)}" y2="172" stroke-width="19"/><line x1="${X(47)}" y1="174" x2="${X(46)}" y2="218" stroke-width="12"/>
  <line x1="${X(72)}" y1="120" x2="${X(73)}" y2="172" stroke-width="19"/><line x1="${X(73)}" y1="174" x2="${X(74)}" y2="218" stroke-width="12"/></g><g class="anat"><path d="M${X(60)},40 V118 M${X(40)},60 Q${X(60)},66 ${X(80)},60 M${X(46)},84 H${X(74)} M${X(47)},98 H${X(73)} M${X(48)},176 Q${X(47)},174 ${X(46)},176 M${X(72)},176 Q${X(73)},174 ${X(74)},176"/></g>`;
}
function muscleSVG(ex,small){
  const ell=(k,cls)=>(MREG[k]||[]).map(e=>`<ellipse cx="${e[0]}" cy="${e[1]}" rx="${e[2]}" ry="${e[3]}" class="${cls}"/>`).join('');
  let s=bodyBase(60)+bodyBase(180);
  s+=(ex.sm||[]).map(k=>ell(k,'m2')).join('');
  s+='<g filter="url(#mglow)">'+(ex.pm||[]).map(k=>ell(k,'m1')).join('')+'</g>';
  s+=(ex.tm||[]).map(k=>ell(k,'m3')).join('');
  const lab=small?'':`<text x="60" y="232" class="ml">앞</text><text x="180" y="232" class="ml">뒤</text>`;
  return `<svg viewBox="0 0 240 ${small?224:238}" class="mmap" role="img" aria-label="muscle map"><defs><filter id="mglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>${s}${lab}</svg>`;
}
