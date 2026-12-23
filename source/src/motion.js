// ───────── fluid motion (after apple-design: springs, 1:1 drag, velocity handoff, projection) ─────────
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
// Apple spring: damping ratio z, response T (s). Interruptible: always starts from the live value + velocity.
function spring(from,to,{z=1,T=.35,v=0,onUpdate,onDone}={}){
  const k=(2*Math.PI/T)**2,c=4*Math.PI*z/T;let x=from,vel=v,last=performance.now(),id=0,stopped=false;
  const step=t=>{if(stopped)return;let dt=Math.min(.032,(t-last)/1000);last=t;
    for(let i=0;i<4;i++){const h=dt/4,a=-k*(x-to)-c*vel;vel+=a*h;x+=vel*h}
    onUpdate(x);if(Math.abs(x-to)<.4&&Math.abs(vel)<8){onUpdate(to);onDone&&onDone();return}id=requestAnimationFrame(step)};
  id=requestAnimationFrame(step);
  return {stop(){stopped=true;cancelAnimationFrame(id)},get x(){return x},get v(){return vel}};
}
const project=(v,d=.998)=>(v/1000)*d/(1-d);
const rubber=(o,dim,c=.55)=>(o*dim*c)/(dim+c*Math.abs(o));
function velo(h){const now=performance.now();h=h.filter(p=>now-p.t<100);if(h.length<2)return 0;const a=h[0],b=h[h.length-1];const dt=(b.t-a.t)/1000;return dt>0?(b.y-a.y)/dt:0}

// A vertical surface (full sheet or bottom dialog panel) that opens with a spring and can be flicked away.
function makeSurface(el,{panel,onClosed}){
  const P=()=>panel?el.querySelector('.in'):el;let y=0,anim=null,open=false;
  const H=()=>panel?(P()?.offsetHeight||innerHeight):innerHeight;
  const set=v=>{y=v;const p=P();if(!p)return;p.style.transform=`translate3d(0,${v}px,0)`;if(panel){el.style.setProperty('--scrim',String(Math.max(0,Math.min(1,1-v/H()))))}};
  function show(){open=true;el.style.pointerEvents='';el.classList.add('on');el.setAttribute('aria-hidden','false');
    if(RM()){set(0);el.style.opacity=1;return}
    if(anim)anim.stop();else set(H());anim=spring(y,0,{z:1,T:.38,v:anim?anim.v:0,onUpdate:set,onDone:()=>anim=null})}
  function hide(v=0){open=false;el.style.pointerEvents='none';const done=()=>{anim=null;el.style.pointerEvents='';el.classList.remove('on');el.setAttribute('aria-hidden','true');set(0);onClosed&&onClosed()};
    if(RM()){done();return}
    if(anim)anim.stop();anim=spring(y,H(),{z:1,T:.3,v,onUpdate:set,onDone:done})}
  // drag to dismiss: from the header/handle anywhere, or from content when scrolled to top
  let st=null,hist=[],dragging=false;
  el.addEventListener('touchstart',e=>{if(!open)return;const t=e.touches[0];const scroller=panel?P():el;
    st={x:t.clientX,y:t.clientY,top:scroller.scrollTop<=0,handle:!!e.target.closest('.shtop,.grab')};hist=[{y:t.clientY,t:performance.now()}];dragging=false;
    if(anim){anim.stop();anim=null;if(st.top||st.handle){dragging=true;st.base=y;st.y=t.clientY}}},{passive:true});
  el.addEventListener('touchmove',e=>{if(!st)return;const t=e.touches[0],dy=t.clientY-st.y,dx=t.clientX-st.x;
    if(!dragging){if((st.top||st.handle)&&dy>10&&Math.abs(dy)>Math.abs(dx)){dragging=true;st.base=y;st.y=t.clientY}else return}
    e.preventDefault();const d=t.clientY-st.y+(st.base||0);set(d<0?rubber(d,H()):d);
    hist.push({y:t.clientY,t:performance.now()});if(hist.length>8)hist.shift()},{passive:false});
  el.addEventListener('touchend',()=>{if(!st)return;const was=dragging;st=null;if(!was)return;dragging=false;
    const v=velo(hist),end=y+project(v,.99);
    if(end>H()*.4||(v>1100&&y>40))hide(v);else{anim=spring(y,0,{z:.85,T:.3,v,onUpdate:set,onDone:()=>anim=null})}});
  return {show,hide,get open(){return open}};
}

// horizontal swipe with 1:1 tracking for month paging
function makePager(getEl,{onPage}){
  let st=null,hist=[],dragging=false,anim=null,x=0;
  const set=v=>{x=v;const el=getEl();if(el)el.style.transform=`translate3d(${v}px,0,0)`};
  document.addEventListener('touchstart',e=>{const el=getEl();if(!el||!el.contains(e.target))return;const t=e.touches[0];if(anim){anim.stop();anim=null}st={x:t.clientX,y:t.clientY,base:x};hist=[{y:t.clientX,t:performance.now()}];dragging=false},{passive:true});
  document.addEventListener('touchmove',e=>{if(!st)return;const t=e.touches[0],dx=t.clientX-st.x,dy=t.clientY-st.y;
    if(!dragging){if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.2)dragging=true;else if(Math.abs(dy)>10){st=null;return}else return}
    e.preventDefault();set(st.base+dx);hist.push({y:t.clientX,t:performance.now()});if(hist.length>5)hist.shift()},{passive:false});
  document.addEventListener('touchend',()=>{if(!st)return;const was=dragging;st=null;if(!was)return;dragging=false;
    const W=innerWidth,v=velo(hist),end=x+project(v,.99);
    if(Math.abs(end)>W*.35){const dir=end<0?1:-1;
      if(RM()){onPage(dir);set(0);return}
      anim=spring(x,-dir*W,{z:1,T:.25,v,onUpdate:set,onDone:()=>{onPage(dir);set(dir*W*.6);anim=spring(dir*W*.6,0,{z:1,T:.32,onUpdate:set,onDone:()=>anim=null})}})}
    else anim=spring(x,0,{z:.85,T:.3,v,onUpdate:set,onDone:()=>anim=null})});
}
