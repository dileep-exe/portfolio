import {renderer} from './engine.js';
import {group,makePlane,destinations} from './models.js';
export const flightDuration=1470;
export function flight(container,state){
 const render=renderer(container),sky=document.getElementById('sky'),scene=group(),plane=makePlane(scene),fx=document.createElement('canvas'),ctx=fx.getContext('2d');
 container.insertBefore(fx,container.firstChild);
 let W,H,short,portrait,pixel,then=0,time=0,px=0,py=0,tx=0,ty=0,val=state.stop,change=0,from=val,to=val,stamp=0,dirty=true,touch=0,roll=-5;
 const {sin,cos,PI,min,max}=Math,islands=destinations(scene);
 function resize(){
  W=container.clientWidth;H=container.clientHeight;short=min(W,H);portrait=matchMedia('(max-aspect-ratio:9/10),(max-width:700px) and (orientation:portrait)').matches;
  pixel=Math.min(devicePixelRatio||1,2);fx.width=W*pixel;fx.height=H*pixel;
  ctx.setTransform(pixel,0,0,pixel,0,0);render.resize(W,H);dirty=true
 }
 resize();window.addEventListener('resize',resize);
 addEventListener('pointermove',e=>{if(state.paused||state.busy)return;tx=e.clientX/W-.5;ty=e.clientY/H-.5});
 document.addEventListener('pointerleave',()=>{tx=ty=0});
 const feathers=Array.from({length:32},(_,j)=>[Math.random()*1.2,Math.random(),.3+Math.random()*.7]);
 const stars=Array.from({length:470},()=>[Math.random(),Math.random(),Math.random()**2,Math.random()*PI*2]);
 let night=state.night?1:0;
 function starlight(t){
  const mx=W*(portrait?.813:.56),my=H*(portrait?(state.stop===1?.255:.183):.202),r=short*(portrait?.052:.034);
  ctx.save();
  const count=Math.min(stars.length,Math.max(108,W*H/3700));
  for(let j=0;j<count;j++){
   const [a,b,k,phase]=stars[j],x=a*W,y=b*H*.716;
   const edge=portrait?.66-.22*a:.69-Math.pow(a,4)*.68;
   if(y>edge*H||Math.hypot(x-mx,y-my)<r*1.32)continue;
   ctx.globalAlpha=night*(.42+.31*k+.24*sin(phase+t*(.55+.62*k)))*min(1,(edge-y/H)*9);
   ctx.fillStyle=k>.83?'#fffce0':'#cbe5ff';
   ctx.beginPath();ctx.arc(x,y,.48+k*min(1.04,short/820),0,2*PI);ctx.fill()
  }
  ctx.globalAlpha=night;
  const halo=ctx.createRadialGradient(mx,my,0,mx,my,r*4.6);
  halo.addColorStop(0,'#bfeaff88');halo.addColorStop(.28,'#74bbff4d');halo.addColorStop(1,'#438bff00');
  ctx.fillStyle=halo;ctx.fillRect(mx-5*r,my-5*r,r*10,r*10);
  const moon=ctx.createRadialGradient(mx-r*.42,my-r*.51,0,mx,my,1.04*r);
  moon.addColorStop(0,'#fffefa');moon.addColorStop(.79,'#e1f3ff');moon.addColorStop(1,'#afcfea');
  ctx.beginPath();ctx.arc(mx,my,r,0,2*PI);ctx.fillStyle=moon;ctx.fill();
  ctx.fillStyle='#6594bf24';
  for(const [x,y,s] of [[.41,.28,.21],[.13,.51,.095],[-.42,-.2,.13],[-.54,.17,.23],[-.18,.27,.09],[.23,-.4,.15],[.52,-.21,.09]]){
   ctx.beginPath();ctx.arc(mx+x*r,my+y*r,r*s,0,2*PI);ctx.fill()
  }
  ctx.restore()
 }
 function air(X,Y,U,t,fast){
  ctx.clearRect(0,0,W,H);
  if(night>0)starlight(t);
  ctx.save();ctx.globalAlpha=1-night*.82;
  for(const [a,b,k] of feathers){
   const x=((a+t*.094*k+touch*k)%1.2-.1)*W,y=b*H+sin(t*.72+b*31)*k*9;
   ctx.lineWidth=.7+k*1.4;ctx.strokeStyle='rgba(255,254,239,'+(.1+.57*k*k)+')';ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(.013+.06*fast)*k*W,y-k*(2+fast*10));ctx.stroke()
  }
  ctx.restore();
  const end=U*8;
  if(U>1){
   const gradient=ctx.createLinearGradient(X,Y,X+end,Y);gradient.addColorStop(0,'rgba(255,255,255,.85)');gradient.addColorStop(.65,'rgba(235,251,255,.44)');gradient.addColorStop(1,'rgba(255,255,255,0)');
   for(const k of [0,1]){
    let sy=Y+(.22*k+.18)*U;
    ctx.beginPath();ctx.moveTo(X,sy);
    ctx.bezierCurveTo(X+2*U,sy-.1*U,X+4*U,sy-.35*U,X+end,sy-U*(1.72+k*.43+.29*sin(t)));
    ctx.lineWidth=U*(.018+k*.031);ctx.strokeStyle=gradient;ctx.stroke();
   }
  }
  if(night>.5)return;
  for(let b=0;b<5;b++){
   const x=(((.42+b*.035+t*.009)%1.12)-.01)*W,y=(portrait?.53:.20)*H+(sin(b*12.78)+.4*sin(b*6))*short*.07+sin(b+t)*2;
   let u=short*(.006+.003*(b%3)),v=-u*(.5+.24*sin(t*3+b));ctx.strokeStyle='rgba(12,66,112,.72)';ctx.lineWidth=1.45;
   ctx.beginPath();ctx.moveTo(x-u,y+v);ctx.quadraticCurveTo(x-u*.36,y+v*1.04,x,y);ctx.quadraticCurveTo(x+u*.26,y+v,x+u,y+v*.79);ctx.stroke()
  }
 }
 function frame(now){
  requestAnimationFrame(frame);
  const halt=state.paused||state.busy||document.hidden;
  if(state.stop!==to){from=val;to=state.stop;stamp=now;change=1;dirty=true}
  if(halt&&!dirty){then=now;return}
  if(!dirty&&now-then<(render.gpu?15:31))return;
  const dt=min(.068,(now-then)/1000);then=now;dirty=false;
  night=halt?Number(state.night):max(0,min(1,night+(state.night?1:-1)*dt*1.65));
  if(!halt)time+=dt;
  const t=time;
  let u=change&&!halt?min(1,(now-stamp)/flightDuration):1;
  if(u>=1)change=0;
  const d=u*u*(3-2*u),fast=sin(u*PI);
  val=from+(to-from)*d;
  px+=(tx-px)*.07;py+=(ty-py)*.07;touch+=dt*fast*.68;
  const a=max(0,1-min(1,val)),arc=cos(t*1.22),turn=roll<0?0:min(1,(t-roll)/1.35),spin=2*PI*turn*turn*(3-2*turn);
  const home=portrait?min(.124*W,.054*H):min(W*.073,H*.132);
  const land=portrait?min(W*.058,H*.0255):min(W*.034,H*.055);
  let U=(land+(home-land)*a)*(1-.37*fast);
  let X=(portrait?.65-.126*a:.79-.091*a)*W+(px*.42+sin(t*.65)*.055)*U;
  let Y=(portrait?.806-.107*a:.733-.242*a)*H+(.083*arc+.51*py)*U;
  X-=fast*W*.098;Y-=fast*H*.16;
  const m=plane.g,viewX=W*(portrait?.5:.696),viewY=H*(portrait?.697:.495);
  m.rotation.order='ZYX';m.rotation.set(.42+px*.3+.073*sin(t*1.05)+.8*fast+spin,.685+px*.35+sin(.72*t)*.077-fast*.41,.083+py*.24+sin(.88*t)*.048+fast*.34);
  m.scale.setScalar(U/home);
  m.position.set((X-viewX)/home,(viewY-Y)/home,0);
  plane.prop.rotation.x=-t*24.2;
  plane.head.rotation.y=.16+.17*sin(t*.74);plane.head.rotation.x=.079*sin(t*1.22);
  plane.links.forEach((o,j)=>{o.rotation.z=(j?0:.14)+sin(6*t-j)*.21;o.rotation.y=cos(4*t-j)*.1});
  sky.style.transform='translate('+(px*-.9+sin(t*.138)*1.1+(val-2)*.59)+'%,'+(-py*.74+cos(t*.21)*.42+fast*.46)+'%)';
  air(X,Y,U,t,fast);
  
  for(let j=0;j<islands.length;j++){
   const {g,moves}=islands[j],delta=val-j-1,r=Math.abs(delta);
   g.visible=r<.992;
   if(!g.visible)continue;
   let l=(portrait?min(.159*W,.064*H):min(.092*W,.117*H));
   const v=l/home;
   const compact=portrait&&H<730&&(j===0||j===3);
   g.scale.setScalar(v*(1-r*.52)*(compact?.87:1));
   g.rotation.set(.215+py*.24,-.35+sin(t*.48)*.105+px*.95+delta*.77,0);
   g.position.set((portrait?-.06:.18)+delta*(portrait?9:12),(compact?-.14:.12)+.076*sin(t*.92)-r*2,-3.2-r*4);
   for(const fn of moves)fn(t)
  }
  render.draw(scene,viewX,viewY,home,14,night);
 }
 requestAnimationFrame(frame);
 return {moving(){return !state.paused&&(state.stop!==to||change===1)},roll(){if(!state.paused&&!state.busy&&time-roll>1.36)roll=time},refresh(){dirty=true}}
}
