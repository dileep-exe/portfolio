const $=s=>document.querySelector(s);
const paper=$('article'), poster=$('#poster'), text=$('.textLayer'), links=$('#links');
let page, zoom=1, timer, renderJob, textJob, generation=0;
async function render(){
 if(!page)return;
 const seq=++generation;
 renderJob?.cancel();textJob?.cancel();
 const view=page.getViewport({scale:1});
 const scale=paper.clientWidth/view.width;
 const resolution=Math.min(Math.max(window.devicePixelRatio,1.6),3100/paper.clientWidth);
 const vp=page.getViewport({scale:scale*resolution});
 const canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');
 canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);
 try{
  renderJob=page.render({canvasContext:canvas.getContext('2d'),viewport:vp});
  await renderJob.promise;
  if(seq!==generation)return;
  paper.querySelector('canvas')?.remove();
  paper.insertBefore(canvas,text);
  poster.hidden=true;poster.style.display='none';
  text.replaceChildren();text.style.setProperty('--total-scale-factor',scale);
  text.style.setProperty('--scale-factor',scale);
  textJob=new pdf.TextLayer({textContentSource:page.streamTextContent(),viewport:page.getViewport({scale}),container:text});
  await textJob.render()
 }catch(e){
  if(seq===generation)console.warn('Using the vector preview for this document.',e.name)
 }
}
function fit(level){
 zoom=Math.min(3.5,Math.max(.65,level));
 const base=Math.min(innerWidth*(innerWidth<600?.98:.94),870);
 paper.style.width=base*zoom+'px';
 $('#less').disabled=zoom<=.65;$('#more').disabled=zoom>=3.5;
 if(zoom===1)$('main').scrollLeft=0;
 clearTimeout(timer);timer=setTimeout(render,80)
}
$('#less').onclick=()=>fit(zoom-.25);
$('#more').onclick=()=>fit(zoom+.25);
$('#fit').onclick=()=>fit(1);
addEventListener('resize',()=>fit(zoom));
let pdf;
try{
 pdf=await import('../vendor/pdfjs/pdf.min.mjs');
 pdf.GlobalWorkerOptions.workerSrc=new URL('../vendor/pdfjs/pdf.worker.min.mjs',import.meta.url).href;
 const doc=await pdf.getDocument({url:new URL('../assets/Dileep-Resume.pdf',import.meta.url).href,isEvalSupported:false}).promise;
 page=await doc.getPage(1);
 await render();
 const vp=page.getViewport({scale:1});
 for(const entry of await page.getAnnotations()){
  if(!entry.url||! /^(https?:|mailto:|tel:)/i.test(entry.url))continue;
  const [x1,y1,x2,y2]=vp.convertToViewportRectangle(entry.rect),a=document.createElement('a');
  a.href=entry.url;a.target='_blank';a.rel='noopener noreferrer';a.ariaLabel=entry.url;
  const pct=(n,d)=>100*n/d+'%';
  Object.assign(a.style,{left:pct(Math.min(x1,x2),vp.width),top:pct(Math.min(y1,y2),vp.height),width:pct(Math.abs(x2-x1),vp.width),height:pct(Math.abs(y2-y1),vp.height)});
  links.append(a)
 }
}catch(err){console.warn('Using the vector preview for this document.',err.name)}
