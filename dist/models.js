import * as T from './vendor/three.core.min.js';
const PI=Math.PI,TAU=2*PI, sin=Math.sin,cos=Math.cos;
const red=0xf12a18,cherry=0xc51218,cream=0xffefd2,yellow=0xffbc15,ink=0x13213b,black=0x161322,steel=0x50607b,pale=0xc6dae0;
const sphere=new T.SphereGeometry(1,22,14), small=new T.SphereGeometry(1,10,7),cube=new T.BoxGeometry(1,1,1);
export function group(p,x=0,y=0,z=0){const g=new T.Group();p?.add(g);g.position.set(x,y,z);return g}
function mesh(p,shape,rgb,x=0,y=0,z=0,gloss=.22){
 const o=group(p,x,y,z);o.geo=shape;o.rgb=rgb;o.gloss=gloss;return o
}
function orb(p,c,x,y,z,a,b=a,d=a,q=.4,fast=false){
 const m=mesh(p,fast?small:sphere,c,x,y,z,q);m.scale.set(a,b,d);return m
}
function box(p,c,x,y,z,w,h,d,q=.15){const m=mesh(p,cube,c,x,y,z,q);m.scale.set(w,h,d);return m}
function cyl(p,c,x,y,z,r,h,top=r,n=16,q=.35){
 return mesh(p,new T.CylinderGeometry(top,r,h,n),c,x,y,z,q)
}
function bar(p,c,a,b,r,n=8){
 const start=new T.Vector3(...a),end=new T.Vector3(...b),center=start.clone().lerp(end,.5),m=cyl(p,c,...center.toArray(),r,start.distanceTo(end),r,n);
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());return m
}
function hoop(p,c,x,y,z,r,thick,n=32){
 return mesh(p,new T.TorusGeometry(r,thick,7,n),c,x,y,z,.68)
}
function patch(p,c,data,fn,steps,gloss,loop=true,flip=false){
 const ar=[],idx=[],stride=loop?steps:steps+1;
 for(let j=0;j<data.length;j++)for(let k=0;k<stride;k++){
  ar.push(...fn(data[j],k/steps,j));
  if(j<data.length-1&&k<steps){
   const a=j*stride+k,b=j*stride+(k+1)%stride;
   flip?idx.push(a,a+stride,b,b,a+stride,b+stride):idx.push(a,b,a+stride,b,b+stride,a+stride)
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(ar,3));geo.setIndex(idx);geo.computeVertexNormals();return mesh(p,geo,c,0,0,0,gloss)
}
function hull(p,c,data,gloss=.65){
 return patch(p,c,data,([x,r,h=0,rz=r],f)=>[x,r*cos(f*TAU)+h,rz*sin(f*TAU)],48,gloss)
}
function seal(p,c,x,r,h=0,thick=.016){
 const m=hoop(p,c,x,h,0,r,thick,44);m.rotation.y=PI/2;return m
}
function emblem(p,x,y,z,size){
 const g=group(p,x,y,z);
 const s=new T.Shape();for(let i=0;i<10;i++){let a=PI/2+i*PI/5,r=(i%2?.42:1)*size;const X=r*cos(a),Y=r*sin(a);i?s.lineTo(X,Y):s.moveTo(X,Y)}s.closePath();
 mesh(g,new T.ShapeGeometry(s),cream);return g
}
function wing(p,side,vertical=false){
 const w=group(p);if(side<0)w.rotation.x=PI;
 const parts=vertical?[[0,.48,.08,0],[.9,.35,.054,.08],[1.15,.31,.049,.115],[1.25,.22,.04,.16],[1.32,.12,.025,.18],[1.35,.01,.01,.2]]:
 [[0,.92,.145,-.33],[.8,.87,.137,-.31],[1.4,.79,.123,-.24],[2.38,.67,.096,-.15],[2.52,.65,.093,-.14],[2.64,.635,.09,-.13],[2.79,.61,.086,-.122],[3.12,.56,.075,-.09],[3.27,.475,.068,-.061],[3.36,.32,.052,-.02],[3.4,.15,.035,.01],[3.42,.01,.006,.03]];
 function point([z,a,b,m],f){return [m+a*cos(f*TAU),b*sin(f*TAU)+(vertical?0:side*z*.067),z]}
 const spans=vertical?[[0,2,red],[2,3,cream],[3,5,red]]:[[0,3,red],[3,4,cream],[4,5,red],[5,6,cream],[6,11,red]];
 for(const [a,b,c] of spans)patch(w,c,parts.slice(a,b+1),point,28,.62);
 if(!vertical){
  const top=(z,h)=>side*(z*.067+h);
  for(let s of [1,-1]){
   bar(w,cherry,[.237,top(1.12,s*.103),1.12],[.327,top(3.12,s*.055),3.12],.009);
  }
  bar(w,cherry,[.235,top(1.14,.105),1.14],[.544,top(1.14,.008),1.14],.009);
  const round=group(w,-.23,top(1.83,.115),1.83);round.rotation.x=-side*PI/2+.067*side;
  orb(round,cream,0,0,0,.41,.41,.023,.32);
  orb(round,ink,0,0,.012,.346,.346,.024,.3);emblem(round,0,0,.041,.275);
  orb(w,side<0?0xff7362:0x47f5c7,0,side*.23,3.405,.071,.041,.039,1,true);
 }
 return w
}
export function makePlane(scene){
 const g=group(scene),body=group(g,0,.03,0);
 const fuselage=[[-1.53,.574],[-1.25,.606],[-.9,.614],[-.58,.584,.019],[-.18,.524,.034],[.34,.47,.05],[.78,.399,.064],[1.44,.294,.083],[2.11,.21,.099],[2.48,.153,.111],[2.68,.092,.12],[2.74,.016,.119]];
 hull(body,red,fuselage,.75);
 // A cream flash follows the curve of the fuselage.
 for(const s of [1,-1]){
  patch(body,cream,fuselage,([x,r,h=0],t)=>{
    const a=1.57-.055*x+(.31-x*.072)*(t-.5);return [x,h+(r+.009)*cos(a),s*(r+.009)*sin(a)]
  },5,.48,false,s<0);
  patch(body,yellow,fuselage.slice(0,10),([x,r,h=0],t)=>{
    const a=1.57-.055*x+(.31-x*.072)*.5+.032+.055*t;return [x,h+(r+.01)*cos(a),s*(r+.01)*sin(a)]
  },2,.4,false,s<0)
 }
 // Radial engine and cowling.
 hull(body,ink,[[-2.09,.41],[-2.04,.57],[-1.57,.578],[-1.48,.57]],.5);
 hull(body,cherry,[[-2.101,.39],[-2.099,.56],[-2.086,.603],[-2.04,.633],[-1.944,.65]],.72);
 hull(body,red,[[-1.945,.65],[-1.75,.649],[-1.632,.62],[-1.61,.592]],.86);
 hull(body,cream,[[-1.615,.607],[-1.505,.614],[-1.475,.588]],.4);
 seal(body,0x8a2130,-1.495,.592);seal(body,cream,-2.085,.59,0,.018);
 
 cyl(body,black,-2.093,0,0,.475,.034,.475,38).rotation.z=PI/2;
 for(let j=0;j<12;j++){
  const t=TAU*j/12;
  const rib=group(body,-2.122,.335*cos(t),.335*sin(t));rib.rotation.x=t;
  box(rib,steel,0,0,0,.096,.223,.088);
  orb(body,pale,-1.68,.648*cos(t),.648*sin(t),.013,.017,.017,.8,true)
 }
 for(let side of [-1,1]){
  for(let j=0;j<3;j++){
   const x=-1.38+j*.19;
   orb(body,0x8a2130,x,.245,side*.55,.058,.114,.041,.3,true).rotation.z=.22;
   orb(body,ink,x+.02,.238,side*.569,.039,.1,.027,.08,true).rotation.z=.21
  }
  bar(body,steel,[-1.73,-.36,.375*side],[-1.17,-.62,.48*side],.064);
  orb(body,ink,-1.17,-.62,.48*side,.035,.06,.062,.21,true);
 }
 const prop=group(body,-2.217,0,0);
 for(let j=0;j<2;j++){
  const blade=group(prop);blade.rotation.x=j*PI;
  const geo=[[.12,.064],[.39,.101],[.78,.138],[1.15,.117],[1.24,.102],[1.36,.079],[1.409,.012]];
  for(const [l,r,c] of [[0,3,ink],[3,4,cream],[4,6,yellow]])
   patch(blade,c,geo.slice(l,r+1),([t,v],f)=>[.033*cos(f*TAU),t,v*sin(f*TAU)-.06*t],12,.4,true,true)
 }
 hull(body,yellow,[[-2.644,.002],[-2.626,.087],[-2.563,.168],[-2.48,.23],[-2.385,.266],[-2.265,.288],[-2.214,.28]],.93);
 seal(body,cream,-2.282,.287,0,.023);
 const wings=group(body,0,-.26,0);
 for(const s of [1,-1]){wing(wings,s);const t=wing(body,s,true);t.position.set(2.08,.108,0)}
 // Swept rudder, pinstripe and star insignia.
 const tail=[[.095,.56,.113,2.11],[.31,.487,.101,2.15],[.65,.365,.082,2.26],[.842,.306,.062,2.32],[.94,.252,.048,2.34],[1.012,.148,.035,2.371],[1.04,.011,.012,2.409]];
 for(const [a,b,c] of [[0,3,red],[3,4,cream],[4,6,red]])
  patch(body,c,tail.slice(a,b+1),([y,r,d,x],t)=>[x+r*cos(t*TAU),y,d*sin(t*TAU)],20,.47,true,true);
 for(let s of [-1,1]){
  const pin=group(body,2.262,.61,s*.088);pin.rotation.x=-s*.084;if(s<0)pin.rotation.y=PI;
  emblem(pin,0,0,.01,.18)
 }
 for(let j=0;j<2;j++){
  const strap=group(body,1.32+j*.19,.084,0);
  strap.scale.set(1,.99,1);hull(strap,cream,[[-.045,.327-j*.026,0],[.046,.313-j*.026,.002]],.41)
 }
 // Cockpit coaming and a small aviator.
 orb(body,0x7e1718,-.04,.533,0,.627,.1,.384,.21);
 orb(body,black,-.04,.577,0,.568,.089,.336,.14);
 orb(body,0x61352a,.33,.68,0,.137,.237,.283,.1);
 orb(body,0x3d393e,.03,.711,0,.244,.29,.247,.15);
 orb(body,yellow,.04,.88,0,.267,.122,.276,.2);
 const head=group(body,-.02,1.148,0);
 orb(head,0x3a2027,.016,.04,0,.35,.356,.345,.38);
 orb(head,0xe79152,-.13,-.048,0,.258,.279,.287,.35);
 orb(head,0x63352c,.03,.112,0,.351,.31,.354,.52);
 orb(head,0xffb175,-.375,-.081,0,.067,.048,.054,.3,true);
 for(const s of [-1,1]){
  const glass=group(head,-.301,.044,.152*s);glass.rotation.y=s*.43;
  orb(glass,ink,0,0,0,.093,.155,.163,.19);
  orb(glass,0xf6af38,-.034,0,0,.092,.135,.152,.54);
  orb(glass,0x17507a,-.063,0,0,.083,.112,.131,1);
  orb(glass,0xbffaff,-.129,.043,0,.015,.027,.087,.6,true).rotation.x=.27;
  box(head,ink,.029,.055,.335*s,.432,.08,.042);
  for(const [r,c,z] of [[.147,0x301e26,.322],[.115,0x945233,.358],[.066,0xffc36b,.38]])
    orb(head,c,.093,-.021,s*z,r,r,.039,.3,true)
 }
 bar(head,0x7f3522,[-.343,-.17,.063],[-.315,-.181,.123],.012);bar(head,0x7f3522,[-.315,-.181,.123],[-.296,-.157,.161],.012);
 const scarf=group(body,.192,.893,0),links=[];let prev=scarf;
 for(let j=0;j<8;j++){
  const t=group(prev,j?.152:0);box(t,yellow,.079,0,0,.177,.105+.015*cos(j),.067);prev=t;links.push(t)
 }
 const screen=group(body,-.555,.643,0);screen.rotation.z=.31;
 orb(screen,0x3f91ae,0,0,0,.112,.24,.284,.92);
 orb(screen,0xa2e3eb,-.08,.083,.041,.047,.102,.18,.85);
 const rim=hoop(screen,steel,.001,.02,0,.257,.019);rim.rotation.y=PI/2;rim.scale.x=1.125;
 // Lower wheel fairings.
 for(let s of [-1,1]){
  bar(body,steel,[-.88,-.177,.69*s],[-.796,-.74,.855*s],.056);
  orb(body,cherry,-.738,-.762,.855*s,.327,.165,.118,.45);
  orb(body,ink,-.816,-.828,.855*s,.169,.163,.103,.15)
 }
 return {g,prop,head,links}
}
const rock=0x614744,leaf=0x53a63b,skyBlue=0x36b8ef,sea=0x086482,pine=0x20745a,ivory=0xffe5b7;
const stone=new T.DodecahedronGeometry(1),leafRock=new T.IcosahedronGeometry(1,0);
function pebble(p,x,y,z,a,b,d,c,geo=stone){
 const m=mesh(p,geo,c,x,y,z,.05);m.scale.set(a,b,d);return m
}
function tree(p,x,z,h,type){
 let g=group(p,x,-.015,z);g.scale.setScalar(h);
 cyl(g,rock,0,.29,0,.071,.6,.046,7);
 if(type){
  for(let j=0;j<3;j++)cyl(g,[pine,0x218656,0x71b645][j],0,.49+.22*j,0,.355-.055*j,.60-.042*j,0,9)
 }else{
  pebble(g,0,.65,0,.421,.49,.412,leaf);
  pebble(g,.154,.8,.07,.305,.36,.31,0x93cc3e);
  pebble(g,-.202,.54,.13,.286,.322,.255,0x338b4b)
 }
}
function base(g,seed){
 let num=seed*31;const rnd=()=>{num=(16807*num)%2147483647;return num/2147483647};
 cyl(g,0x58852f,0,-.11,0,2.019,.21,2.21,14);
 cyl(g,0x93c646,0,-.03,0,2.23,.071,2.19,14);
 cyl(g,rock,0,-.78,0,.92,1.17,1.97,12);
 for(let b=0;b<19;b++){
  const a=b*TAU/19,r=1.7+rnd()*.16,f=.36+rnd()*.34;
  const m=pebble(g,cos(a)*r,-f*.84-.23,sin(a)*r,.43+rnd()*.15,f,.41+rnd()*.11,[0x86574a,0xa77251,0x82574e,0x714d49][b%4],leafRock);
  m.rotation.set(rnd()*.39,-a,.29+rnd()*.23);
  pebble(g,cos(a)*1.994,-.152,sin(a)*1.994,.37,.18+rnd()*.13,.31,[0x73ad30,0x548e34,0x69a33a][b%3]);
  const len=.2+rnd()*.59;
  if(b%2===0)cyl(g,0x367746,cos(a)*2.1,-.15-len/2,sin(a)*2.1,.011,len,.074,6)
 }
 for(let b=0;b<13;b++){
  const a=b*TAU/13,r=1.15+rnd()*.48;
  pebble(g,cos(a)*.835,-1.095,sin(a)*.835,.62,(r-.35)*.84,.61,[0x533e41,0x775247,0x604446][b%3],leafRock).rotation.z=.34*cos(a)
 }
 for(const s of [-1,1]){
  for(let k=0;k<6;k++){
   const a=-.71+k*.288;
   tree(g,cos(a)*1.84*s,sin(a)*1.79,.51+rnd()*.64,k%3!==1)
  }
  for(let b=0;b<12;b++){
   const a=.68+b*.064;
   pebble(g,cos(a)*s*1.9,.046,sin(a)*1.91,.133,.095+rnd()*.13,.156,b%3?leaf:pine,leafRock);
   if(b%2)orb(g,b%3?yellow:0xff7251,cos(a)*s*1.91,.23,sin(a)*1.92,.061,.07,.055,0,true)
  }
  for(let j=0;j<3;j++)pebble(g,s*(2.04+.37*rnd()),-.7-j*.41,rnd(),.12-j*.024,.154-j*.014,.12,0x96634d,leafRock)
 }
 for(let j=0;j<5;j++)box(g,ivory,0,.025,1.02+j*.25,.73,.045,.206)
}

function lamp(m,night=0xffd883){m.lit=night;return m}
function bungalow(g,moves){
 const home=group(g,0,.014,-.17), tile=0xc93922, trim=0xfff0cf;
 // Cedar gables, red tile roof, projecting veranda.
 function gable(p,x,y,z,w,rise,d){
  const shape=new T.Shape();
  shape.moveTo(-w/2,0);shape.lineTo(0,rise);shape.lineTo(w/2,0);shape.closePath();
  mesh(p,new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),ivory,x,y,z-d/2);
  for(const side of [-1,1]){
   const theta=-side*Math.atan2(rise,w/2);
   const len=Math.hypot(w/2,rise)+.22;
   box(p,tile,x+side*w/4,y+rise*.5+.045,z,len,.102,d+.33).rotation.z=theta;
   box(p,trim,x+side*w/4,y+rise*.5+.014,z+d/2+.166,len,.073,.048).rotation.z=theta;
   for(let k=0;k<=8;k++)box(p,0xe6512d,x+side*w/4,y+rise*.5+.1,z+(k/8-.5)*(d+.26),len,.023,.035).rotation.z=theta
  }
  cyl(p,0xaf2b19,x,y+rise+.11,z,.085,d+.36,.085,10).rotation.x=PI/2
 }
 function pane(x,y,z,w,h,p=home){
  box(p,0x613937,x,y,z,w+.082,h+.09,.068);
  lamp(box(p,0x4296aa,x,y,z+.038,w,h,.035));
  box(p,trim,x,y,z+.068,.033,h,.024);box(p,trim,x,y,z+.068,w,.033,.024);
  box(p,trim,x,y-h/2-.055,z+.025,w+.17,.065,.15)
 }
 box(home,0x9a6651,0,.112,0,2.64,.21,1.65);
 box(home,ivory,0,.72,0,2.55,1.06,1.56);
 gable(home,0,1.25,0,2.55,.84,1.56);
 box(home,0xb35236,-.84,1.761,-.22,.327,.84,.327);
 box(home,0x763b38,-.84,2.16,-.22,.408,.108,.408);
 pane(-.88,.79,.794,.427,.49);pane(.88,.79,.794,.427,.49);
 for(const side of [-1,1]){
  const wall=group(home,side*1.28,0,0);wall.rotation.y=side*PI/2;
  for(const x of [-.39,.39])pane(x,.78,0,.416,.52,wall)
 }
 box(home,0x533637,0,.62,.79,.545,.917,.067);box(home,0x0d766f,0,.61,.839,.426,.856,.042);
 lamp(box(home,0x6dcadc,0,.839,.869,.278,.24,.026));orb(home,yellow,.144,.52,.871,.04);
 box(home,0xe8c494,0,.126,1.005,2.66,.22,.648);
 for(const x of [-1.18,-.411,.411,1.18]){
  cyl(home,trim,x,.692,1.199,.061,.988,.061,10);
  box(home,trim,x,.296,1.199,.177,.224,.177)
 }
 for(const side of [-1,1]){
  box(home,trim,side*.793,.535,1.199,.8,.056,.06);
  for(let k=0;k<5;k++)box(home,trim,side*(.52+k*.137),.38,1.199,.032,.28,.032);
  for(let k=0;k<3;k++)pebble(home,side*(.65+k*.223),.124,1.42,.19,.23,.16,k%2?pine:leaf)
 }
 box(home,tile,0,1.274,1.043,2.9,.096,.888).rotation.x=.26;
 box(home,trim,0,1.135,1.467,2.907,.071,.094);
 gable(home,0,1.224,1.104,1.036,.455,.765);
 lamp(cyl(home,skyBlue,0,1.453,1.505,.116,.044,.116,22)).rotation.x=PI/2;
 hoop(home,trim,0,1.453,1.528,.123,.024);
 for(let j=0;j<3;j++)box(home,0xebd3ad,0,.04+j*.065,1.77-j*.166,.82,.073,.177);
 for(const x of [-.67,.67]){
  cyl(g,ink,x,.3,1.69,.032,.58);lamp(orb(g,cream,x,.595,1.69,.104));cyl(g,ink,x,.713,1.69,.121,.108,.02,8)
 }
}
function networkHub(g,moves){
 const white=0xe1f2f6,blue=0x157baf,glass=0x073956,signal=0x38ecff;
 const hub=group(g,0,.028,-.13);
 function block(x,z,w,h,d,levels){
  box(hub,glass,x,h/2,z,w,h,d);
  for(let j=0;j<=levels;j++){
   const y=.053+(h-.062)*j/levels;
   box(hub,white,x,y,z,w+.101,.099,d+.105);
   if(j===levels)continue;
   for(const side of [-1,1]){
    for(let i=0;i<5;i++){
     const color=(i+j)%3===0?0x298fc2:0x116395;
     lamp(box(hub,color,x+(i-2)*w/5,y+h/levels*.53,z+side*(d*.5+.008),w/5-.033,h/levels-.147,.022,.83),(i+j)%3?0x217cd4:0x6deeff);
     lamp(box(hub,color,x+side*(w*.5+.009),y+h/levels*.53,z+(i-2)*d/5,.018,h/levels-.147,d/5-.034,.82),0x2799ce);
    }
   }
  }
  for(const side of [-1,1])box(hub,blue,x+side*(w/2-.04),h/2,z+d*.5+.03,.081,h,.069)
 }
 block(0,-.022,1.14,1.549,1.419,4);
 for(const s of [-1,1]){
  block(s*.964,.053,.793,.904,1.293,2);
  const dish=group(hub,s*.964,1.161,.084);
  cyl(hub,steel,s*.964,1.055,.084,.063,.284);
  cyl(dish,white,0,0,0,.094,.217,.405,24);
  cyl(dish,0x83c9e7,0,.113,0,.357,.017,.357,24);
  cyl(dish,ink,0,.244,0,.024,.288);
  orb(dish,yellow,0,.4,0,.066);
  dish.rotation.z=-s*.883;dish.rotation.x=.62;
  moves.push(t=>dish.rotation.y=s*(.24+.18*sin(t*.73)))
 }
 box(hub,ink,0,.305,.773,.601,.588,.202);
 for(const s of [-1,1])lamp(box(hub,blue,s*.114,.291,.882,.212,.505,.018),0x2c9dc5);
 box(hub,white,0,.613,.874,.845,.096,.381);
 for(let k=0;k<3;k++)lamp(box(hub,signal,0,.838+.136*k,.776,.51-.137*k,.046,.059),0x8fffff);
 const mast=group(hub,0,1.63,0);
 cyl(mast,steel,0,0,0,.29,.11,.198);
 const legs=[[-.181,.132],[.181,.132],[0,-.195]];
 for(const [i,[x,z]] of legs.entries()){
  bar(mast,ink,[x,0,z],[0,.936,0],.033);
  for(let j=0;j<3;j++){
   const [v,w]=legs[(i+1)%3],h=.23*j;
   bar(mast,0xd65d21,[x*(1-h),h,z*(1-h)],[v*(.77-h),h+.23,w*(.77-h)],.019)
  }
 }
 cyl(mast,cream,0,.845,0,.035,.355);
 const beacon=lamp(orb(mast,0xff4929,0,1.022,0,.113),0xff5735);
 moves.push(t=>beacon.scale.setScalar(.102+.025*sin(t*5)));
 for(let j=0;j<3;j++){
  const wave=group(mast,0,1.022,0);
  for(const side of [0,1]){
   const arc=mesh(wave,new T.TorusGeometry(1,.055,7,24,1.62),signal,0,0,0,.34);
   arc.rotation.z=-.81+side*PI;lamp(arc,0x82fdff)
  }
  moves.push(t=>{
   const progress=(t*.59+j/3)%1;
   wave.visible=progress<.93;
   wave.scale.setScalar(.23+progress*.633);
   wave.children.forEach(o=>{o.rgb=progress>.71?0x70c8ff:0x2ef6ff;o.lit=progress>.71?0x249ecb:0x82fdff})
  })
 }
}
function laboratory(g,moves){
 cyl(g,sea,0,.116,-.099,1.342,.23,1.338,26);
 cyl(g,cream,0,.513,-.1,1.254,.72,1.249,30);
 for(let j=0;j<16;j++){
  const q=group(g);q.position.z=-.1;q.rotation.y=TAU*j/16;
  box(q,sea,0,.622,1.223,.441,.316,.068);lamp(box(q,0x42cfdf,0,.673,1.267,.378,.163,.02),0x7ffaff);
 }
 for(let [y,c,r] of [[.327,0xf98534,1.29],[.881,cream,1.337],[.987,ink,1.262]])cyl(g,c,0,y,-.1,r,.115,r,36);
 const dome=group(g,0,1.017,-.1);
 orb(dome,0x108697,0,0,0,1.167,1.16,1.167,.94);
 for(let j=0;j<4;j++){
  const b=hoop(dome,0x7ce9ff,0,0,0,1.171,.021,42);b.rotation.y=j*PI/4;
 }
 const scope=group(dome,.31,.621,.75);scope.rotation.x=1.014;scope.rotation.z=-.316;
 for(let [y,r,h,c] of [[.388,.273,.94,cream],[.08,.331,.14,ink],[.8,.309,.142,0xf48226],[.916,.332,.138,ink],[.989,.257,.051,skyBlue]])cyl(scope,c,0,y,0,r,h,r,24);
 moves.push(t=>dome.rotation.y=.14+.38*sin(t*.79));
 const front=group(g,0,.031,1.176);
 box(front,0x13436a,0,.37,0,.704,.748,.37);box(front,skyBlue,0,.291,.192,.519,.513,.04);
 box(front,cream,0,.291,.223,.023,.52,.042);box(front,yellow,0,.704,.195,.472,.086,.05);
 const orbiter=group(g,0,1.62,-.17);orbiter.rotation.x=-.187;
 const ring=hoop(orbiter,0xffd867,0,0,0,1.636,.016,70);ring.rotation.x=PI/2;
 const sat=group(orbiter);orb(sat,yellow,1.636,0,0,.132);
 moves.push(t=>sat.rotation.y=-t*.81)
}
function theatre(g,moves){
 box(g,red,0,.758,-.09,2.62,1.498,1.371);
 box(g,ink,0,.77,.572,2.39,1.141,.12);
 for(let s of [-1,1]){
  const side=group(g,1.192*s,0,.059);
  box(side,0xaf1a2b,0,.807,0,.334,1.621,1.22);
  for(let k=-1;k<=1;k++)box(side,yellow,k*.09,.815,.634,.043,1.546,.06);
  for(let k=0;k<3;k++)box(g,ivory,1.32*s,.46+.34*k,-.119,.042,.104,1.251)
 }
 for(let j=-1;j<=1;j++){
  box(g,0xefae3c,j*.564,.381,.678,.536,.734,.128);box(g,0x2c5478,j*.564,.398,.75,.458,.669,.065);
  lamp(box(g,0x9ddde5,j*.564,.48,.798,.382,.351,.025))
 }
 box(g,cherry,0,1.134,.877,2.745,.62,.778);
 for(let y of [.86,1.41]){
  box(g,yellow,0,y,.89,2.794,.046,.823);
  for(let j=-8;j<=8;j++)lamp(orb(g,cream,.157*j,y,1.33,.038,.038,.046,.1,true),0xfff4a6)
 }
 box(g,cream,0,1.14,1.266,2.57,.397,.045);
 // WRITINGS on the existing marquee.
 const type={
  W:['10001','10001','10101','10101','01010'],
  R:['1110','1001','1110','1010','1001'],
  I:['111','010','010','010','111'],
  T:['11111','00100','00100','00100','00100'],
  N:['10001','11001','10101','10011','10001'],
  G:['01111','10000','10111','10001','01111'],
  S:['0111','1000','0110','0001','1110']
 };
 const letters=Array.from('WRITINGS',letter=>type[letter]);
 const width=letters.reduce((n,glyph)=>n+glyph[0].length+1.25,0)-1.25,unit=2.35/width;
 let left=(1-width)*unit/2;
 for(const letter of letters){
  letter.forEach((row,y)=>[...row].forEach((pixel,x)=>{
   if(pixel==='1')box(g,0xa8222a,left+x*unit,1.277-y*.068,1.299,unit*1.04,.07,.035)
  }));
  left+=(letter[0].length+1.25)*unit
 }
 for(let s of [-1,1]){
  const reel=group(g,s*.471,1.934,.02);
  cyl(reel,cream,0,0,0,.485,.184,.485,32).rotation.x=PI/2;
  hoop(reel,ink,0,0,.088,.469,.03);
  orb(reel,ink,0,0,.102,.071,.071,.029);
  for(let j=0;j<5;j++){
   const a=TAU*j/5;
   cyl(reel,ink,.272*cos(a),.272*sin(a),.101,.114,.04,.114,13).rotation.x=PI/2
  }
  moves.push(t=>reel.rotation.z=t*.51)
 }
}
export function destinations(scene){
 return [bungalow,laboratory,theatre,networkHub].map((build,idx)=>{
  const g=group(scene),moves=[];base(g,idx+1);build(g,moves);
  g.rotation.order='YXZ';return {g,moves}
 })
}
