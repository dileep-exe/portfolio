// Perspective transform, Gouraud lighting and packing are shared by both renderers.
import {Matrix3} from './vendor/three.core.min.js';
export function renderer(root){
 const el=document.createElement('canvas');root.append(el);
 const gl=el.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:false});
 const ctx=gl?null:el.getContext('2d',{alpha:true});
 const verts=new Float32Array(6*220000), tris=new Uint32Array(900000), normal=new Matrix3();
 let w=0,h=0,pixel,rgba,depth,dist=1,n=0,i=0,scl=1,ox,oy,dim;
 let submit,night=0;
 if(gl){
  const pr=gl.createProgram();
  function compile(kind,src){
   const shader=gl.createShader(kind);gl.shaderSource(shader,src);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(pr,shader)
  }
  compile(gl.VERTEX_SHADER,`#version 300 es
  layout(location=0) in vec3 pos; layout(location=1) in vec3 col;
  uniform vec2 viewSize; out vec3 rgb;
  void main(){ gl_Position=vec4(pos.x/viewSize.x*2.-1.,1.-2.*pos.y/viewSize.y,-pos.z*0.003,1.); rgb=col/255.; }`);
  compile(gl.FRAGMENT_SHADER,`#version 300 es
  precision mediump float; in vec3 rgb; out vec4 color;
  void main(){color=vec4(rgb,1.);}`);
  gl.linkProgram(pr);gl.useProgram(pr);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  const size=gl.getUniformLocation(pr,'viewSize');gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  for(let b=0;b<2;b++){gl.enableVertexAttribArray(b);gl.vertexAttribPointer(b,3,gl.FLOAT,false,24,b*12)}
  submit=()=>{gl.viewport(0,0,w,h);gl.uniform2f(size,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.bufferData(gl.ARRAY_BUFFER,verts.subarray(0,n),gl.STREAM_DRAW);
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,tris.subarray(0,i),gl.STREAM_DRAW);
   gl.drawElements(gl.TRIANGLES,i,gl.UNSIGNED_INT,0)
  }
 }else{
  // Z-buffered triangle fallback. Draw only the bounding region occupied by the models.
  submit=()=>{let x0=w,x1=0,y0=h,y1=0;
   for(let k=0;k<n;k+=6){x0=Math.min(x0,verts[k]);x1=Math.max(x1,verts[k]);y0=Math.min(y0,verts[k+1]);y1=Math.max(y1,verts[k+1])}
   x0=Math.max(0,Math.floor(x0)-2);y0=Math.max(0,Math.floor(y0)-2);x1=Math.min(w,Math.ceil(x1)+2);y1=Math.min(h,Math.ceil(y1)+2);
   const bottom=y1*w,top=y0*w;
   depth.fill(-1e4,top,bottom);rgba.fill(0,top,bottom);
   for(let k=0;k<i;k+=3) triangle(tris[k]*6,tris[k+1]*6,tris[k+2]*6);
   ctx.clearRect(0,0,w,h);if(x1>x0&&y1>y0)ctx.putImageData(pixel,0,0,x0,y0,x1-x0,y1-y0)
  }
 }
 function triangle(a,b,c){
  let ax=verts[a],ay=verts[a+1],bx=verts[b],by=verts[b+1],cx=verts[c],cy=verts[c+1];
  const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx))),
        y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)));
  if(x1<x0||y1<y0)return;
  const area=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
  if(Math.abs(area)<.001)return;
  const ua=(by-cy)/area,ub=(cx-bx)/area,va=(cy-ay)/area,vb=(ax-cx)/area;
  const az=verts[a+2],bz=verts[b+2],cz=verts[c+2],ar=verts[a+3],ag=verts[a+4],ab=verts[a+5],
   br=verts[b+3],bg=verts[b+4],bb=verts[b+5],cr=verts[c+3],cg=verts[c+4],cb=verts[c+5];
  for(let y=y0;y<=y1;y++){
   let u=ua*(x0-cx)+ub*(y-cy),v=va*(x0-cx)+vb*(y-cy),p=y*w+x0;
   for(let x=x0;x<=x1;x++,p++,u+=ua,v+=va){
    const t=1-u-v;if(u<-.0003||v<-.0003||t<-.0003)continue;
    const z=u*az+v*bz+t*cz;if(z<depth[p])continue;depth[p]=z;
    const R=Math.min(255,u*ar+v*br+t*cr),G=Math.min(255,u*ag+v*bg+t*cg),B=Math.min(255,u*ab+v*bb+t*cb);
    rgba[p]=0xff000000|(B<<16)|(G<<8)|R
   }
  }
 }
 function visit(node){
  if(!node.visible)return;
  if(node.geo){
   const g=node.geo,p=g.attributes.position.array,nm=g.attributes.normal.array,idx=g.index?.array,M=node.matrixWorld.elements,N=normal.getNormalMatrix(node.matrixWorld).elements;
   const start=n/6,red=node.rgb>>16,green=(node.rgb>>8)&255,blue=node.rgb&255,gloss=node.gloss;
   for(let k=0;k<p.length;k+=3){
    let x=p[k],y=p[k+1],z=p[k+2];
    let X=M[0]*x+M[4]*y+M[8]*z+M[12],Y=M[1]*x+M[5]*y+M[9]*z+M[13],Z=M[2]*x+M[6]*y+M[10]*z+M[14];
    const q=scl*dist/(dist-Z);
    verts[n++]=ox+X*q;verts[n++]=oy-Y*q;verts[n++]=Z;
    x=nm[k];y=nm[k+1];z=nm[k+2];
    let A=N[0]*x+N[3]*y+N[6]*z,B=N[1]*x+N[4]*y+N[7]*z,C=N[2]*x+N[5]*y+N[8]*z;
    let inv=1/Math.sqrt(A*A+B*B+C*C+.0000001);A*=inv;B*=inv;C*=inv;
    const sun=Math.max(0,-.47*A+.79*B+.39*C);
    const sky=.5+.5*B;
    let spec=Math.max(0,-.286*A+.47*B+.834*C);
    spec*=spec;spec*=spec;spec*=spec;spec*=spec;spec*=spec;
    const edge=Math.max(0,1-Math.abs(C));
    const flash=(spec*100+edge*edge*(24+18*sky))*gloss;
    let light=.53+.23*sky+.47*sun;
    let R=red*light+flash+4,G=green*(light+.045-.08*sun)+flash+6,L=blue*(light+.14-.21*sun)+flash+12*(1-sun);
    if(night){
     const glow=node.lit;
     const rim=sky*(.34+.66*sun)+.37*edge*edge;
     R+=night*((glow?glow>>16:R*(.47+.29*sun)+rim*25)-R);
     G+=night*((glow?(glow>>8)&255:G*(.54+.24*sun)+rim*39)-G);
     L+=night*((glow?glow&255:L*(.79+.12*sun)+rim*58+10)-L)
    }
    verts[n++]=R;verts[n++]=G;verts[n++]=L;
   }
   if(idx)for(let k=0;k<idx.length;k++)tris[i++]=start+idx[k];
   else for(let k=0;k<p.length/3;k++)tris[i++]=start+k
  }
  const children=node.children;for(let k=0;k<children.length;k++)visit(children[k])
 }
 return {
  gpu:!!gl,
  resize(W,H){
   dim=Math.min(gl?2:1.55,Math.max(1.32,devicePixelRatio||1),Math.sqrt((gl?4400000:2300000)/(W*H)));
   w=el.width=Math.round(W*dim);h=el.height=Math.round(H*dim);
   if(!gl){pixel=ctx.createImageData(w,h);rgba=new Uint32Array(pixel.data.buffer);depth=new Float32Array(w*h)}
  },
  draw(scene,x,y,scale,distance=13,darkness=0){night=darkness;ox=x*dim;oy=y*dim;dist=distance;scl=scale*dim;n=i=0;
   scene.updateMatrixWorld(true);visit(scene);submit()
  }
 }
}
