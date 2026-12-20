import {flight,flightDuration} from './flight.js?v=20261220-3';
const $=sel=>document.querySelector(sel), world=$('#world'),nav=$('nav'),menu=$('#menu'),copy=$('#copy'),hint=$('#hint'),modal=$('#details'),panel=$('#panel'),theme=$('#theme'),sound=$('#audio');
const sections=['home','about','projects','writings','connect'];
const selected=()=>Math.max(0,sections.indexOf(location.hash.slice(1)));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const state={stop:selected(),paused:reduced.matches,busy:false,night:false};
try{state.night=localStorage.getItem('sky-theme')==='night'}catch{}
const availability='<span class="availability">Open to work</span>';
const contacts=`<div class="contacts">
 <a class="mail" href="mailto:dileepkumar.ragiphani@gmail.com" aria-label="Email me at dileepkumar.ragiphani@gmail.com"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg>Email me</a>
 <a href="https://github.com/dileep-exe" rel="noopener noreferrer" target="_blank"><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .6a11.7 11.7 0 0 0-3.7 22.8c.6.1.8-.25.8-.57v-2.16c-3.24.7-3.93-1.39-3.93-1.39-.53-1.35-1.3-1.71-1.3-1.71-1.05-.73.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.8 2.74 1.28 3.4.98.1-.76.4-1.27.74-1.56-2.59-.3-5.3-1.3-5.3-5.79 0-1.27.45-2.32 1.2-3.13-.12-.3-.52-1.49.11-3.1 0 0 .98-.32 3.22 1.19a11.14 11.14 0 0 1 5.82 0c2.24-1.51 3.21-1.19 3.21-1.19.65 1.61.24 2.8.12 3.1.74.81 1.19 1.86 1.19 3.13 0 4.5-2.73 5.49-5.32 5.78.42.37.79 1.07.79 2.17v3.19c0 .33.21.68.8.57A11.7 11.7 0 0 0 12 .6Z"/></svg>GitHub</a>
 <a href="https://www.linkedin.com/in/dileep-kumar-ragiphani/" rel="noopener noreferrer" target="_blank"><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><circle cx="4" cy="4" r="2.3"/><path d="M2 8h4v14H2zM9 8h4v1.9Q14.3 7.5 17 7.5q5 0 5 6V22h-4v-7.3q0-3.4-2.3-3.4-2.7 0-2.7 3.4V22H9Z"/></svg>LinkedIn</a>
 </div>`;
const original=copy.innerHTML;
const portrait = '<span class="portrait"><img src="assets/dileep.webp" alt="Dileep Kumar" width="960" height="1280"></span>';
const resumeLink = '<a class="resume-link" href="assets/Dileep-Resume.pdf" download="Dileep-Resume.pdf" title="Download resume (PDF)" aria-label="Resume (download PDF)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>Resume</a>';
const pages=[null,
 ['About me','Dileep<br>Kumar','I’m a computer science graduate from MRCE, Telangana. I build AI tools and design interfaces.','My background'],
 ['Selected work','Project<br>lab','Explore four projects, from hiding a file across images to making sense of daily health records.','View projects'],
 ['Beyond code','Writings','I write poetry in English. As an editor and a lover of literature, I’m drawn to how a single word can change the rhythm of a line.'],
 ['Get in touch','Connect','Have a project in mind or a story to share? I’d love to hear from you.']
];
const content=[null,
 `<div class="bio-head">${portrait}<div><h2>Dileep Kumar</h2>${availability}${resumeLink}</div></div>
 <p>I earned my B.Tech in computer science and engineering at Malla Reddy College of Engineering, specialising in artificial intelligence and machine learning. I’m interested in the point where a model’s output becomes something a person can use.</p>
 <section><h3>Engineering &amp; design</h3><p>In my projects, I’ve used Python, OpenCV and NumPy to work with images, and built interfaces that turn health records and vague event preferences into useful summaries.</p></section>
 <section><h3>Life at MRCE</h3><p>As a club secretary and IIC coordinator, I helped organise hackathons, technical events and bootcamps. As class representative, I kept students and faculty in touch.</p><p>I also helped coordinate MRCE’s sixth international conference, working on registration and logistics for more than 700 attendees.</p></section>
 <button data-route="2">Explore my projects</button>`,
 `<h2>Selected projects</h2>
 <details open><summary>Multiple Image Steganography</summary>
 <div class="tagline">Python · OpenCV · NumPy · Tkinter</div>
 <p><strong>Advanced File Security System Using Multiple Image Steganography</strong> splits a file into parts, hides each part in a different cover image and brings the parts back together during extraction.</p>
 <div class="demo"><div class="parts" aria-hidden="true"><span><b>Part A</b></span><span><b>Part B</b></span><span><b>Part C</b></span></div>
 <p id="explain" aria-live="polite">Illustration using a sample file and three cover images.</p>
 <button id="split">Split the file</button></div>
 </details>
 <details><summary>Virtual Health Assistant for Elderly</summary><div class="tagline">Machine learning · CSV · Fuzzy matching</div><p>The assistant reads daily records of heart rate, blood pressure and glucose. It compares readings with earlier entries, recognises loosely worded symptoms and displays reminders and alerts.</p>
 <div class="demo"><strong>Sample pulse log</strong>
 <svg aria-label="Illustrative readings of 72, 75, 73, 74, 86, 77, 74 beats per minute" role="img" viewBox="0 0 320 95" style="width:100%;height:105px"><path d="M10 70H310M10 44H310M10 18H310" stroke="#bcd0e6"/><path d="M10 71L60 59 110 67 160 63 210 15 260 51 310 63" fill="none" stroke="#147dae" stroke-width="3" stroke-linejoin="round"/><circle cx="210" cy="15" r="6" fill="#f48124"/><text fill="#153760" font-size="13" x="222" y="20">86 bpm</text></svg><span>Seven sample readings with the highest value marked.</span></div></details>
 <details><summary>Decentralized Image Retrieval</summary><div class="tagline">IPFS · Blockchain · SHA-256</div>
 <p>Images are stored on IPFS. The blockchain keeps a record of the content identifier, file hash and owner. At retrieval, the application checks the downloaded image against the stored hash and shows whether it matches.</p><div class="demo"><strong>File integrity example</strong><p id="checkResult" aria-live="polite">Original image · The two hashes match.</p><button id="checkFile">Try an edited copy</button></div></details>
 <details><summary>Virtual Event Planner</summary><div class="tagline">Fuzzy logic · Preference matching</div>
 <p>The planner handles requests such as “a small event with a moderate budget”. It weighs several preferences together to suggest a schedule and activities, then adapts the plan to feedback.</p><div class="demo"><strong>Sample event plan</strong><p id="eventExample" aria-live="polite">Small group · A round-table discussion with an open Q&amp;A.</p><button id="changeEvent">Try a larger group</button></div></details>`,
 `<article class="writing-profile">
   <div class="bio-head">${portrait}<div><h2>Writings<br>&amp; Editorials</h2>
   <div class="tagline">Dileep Kumar · Writer &amp; Editor</div></div></div>
   <figure class="book-preview"><img src="assets/oh-my-cinderella-closeup.webp" width="1536" height="2048" alt="Oh my Cinderella! by Spidey, photographed among green leaves">
   <figcaption><h3>Oh my Cinderella!</h3>
   <p>I dedicated this book to a friend. It tells the story of the bond we share.</p>
   <blockquote>“Did you happen to know? You’re my proof that miracles do happen.”</blockquote></figcaption></figure>
   <section><h3>Poetry &amp; prose</h3>
   <p>I write in English. I love the way an ordinary phrase can carry a whole memory, especially when I can still hear the voice that spoke it.</p></section>
   <section><h3>Editorials</h3>
   <p>When a story passes through many hands, who gets called the writer? I explore questions like this in my editorials, writing about language, authorship and the choices behind a story.</p>
   <p>As an editor, I listen for the writer’s voice. If a line reads more smoothly but sounds less like them, I take another pass.</p></section>
 </article>`
];
let flightView,timer,tap,context,volume,playing=false;
let lastWheel=-Infinity,wheelTotal=0,wheelUsed=false,landingAt=0,ignoreClickUntil=0;
// Do not reopen a gesture while the 3D renderer is still crossing between islands.
const inTransit=()=>performance.now()<landingAt||flightView?.moving();
const writingsStop=sections.indexOf('writings');
const intro=$('#intro');
nav.append($('footer .place').cloneNode(true));
function fitCopy(){
 // If browser bars or large text leave very little height, let the copy scroll.
 intro.classList.toggle('scrollable',copy.offsetHeight>intro.clientHeight+1);
}
if('ResizeObserver' in window){
 const observer=new ResizeObserver(fitCopy);
 observer.observe(intro);observer.observe(copy)
}
function menuOpen(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close menu':'Menu')}
function changeCopy(){
 const p=pages[state.stop];
 if(state.stop===1){
  copy.innerHTML=`<div class="kicker">${p[0]} ${availability}</div>
   <div class="bio-head">${portrait}<h1>${p[1]}<span>.</span></h1></div>
   <p class="blurb">${p[2]}</p>
   <div class="bio-actions">${resumeLink}<button class="cta" id="action">${p[3]}</button></div>`;
 }else if(state.stop===4){
  copy.innerHTML=`<div class="kicker">${p[0]}</div><h1>${p[1]}<span>.</span></h1><p class="blurb">${p[2]}</p>${contacts}`;
 }else if(state.stop===3){
  copy.innerHTML=`<div class="kicker">${p[0]}</div><h1>${p[1]}<span>.</span></h1><p class="blurb">${p[2]}</p>
   <div class="bio-actions writing-actions">
    <button class="cta" id="readWork" aria-haspopup="dialog" aria-controls="details">
     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg>My work</button>
   </div>`;
 }else copy.innerHTML=p?`<div class="kicker">${p[0]}</div><h1>${p[1]}<span>.</span></h1><p class="blurb">${p[2]}</p><button class="cta" id="action">${p[3]}</button>`:original;
 copy.classList.remove('away');
 intro.scrollTop=0;fitCopy();
}
function updateHint(){
 hint.textContent=state.stop===sections.length-1?'Fly home':(matchMedia('(pointer:coarse),(max-aspect-ratio:9/10),(max-width:700px),(max-height:590px) and (orientation:landscape)').matches?'Swipe to fly':'Scroll to fly')
}
function go(stop,immediate=false,write=true){
 menuOpen(false);if(stop<0||stop>=sections.length)return;
 if(stop===state.stop&&!immediate)return;
 state.stop=stop;clearTimeout(timer);tap=null;
 landingAt=performance.now()+(immediate?0:state.paused?260:flightDuration);
 if(write&&selected()!==stop)history.pushState(null,'','#'+sections[stop]);
 world.dataset.stop=stop;world.style.setProperty('--shift',stop);updateHint();
 document.querySelectorAll('[data-go]').forEach(el=>{if(+el.dataset.go===stop)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
 if(immediate||state.paused)changeCopy();else{copy.classList.add('away');timer=setTimeout(changeCopy,195)}
 if(playing&&context?.state==='running')melody(stop);flightView?.refresh()
}
function show(){
 if(state.busy||modal.open)return;
 if(state.stop===0){go(1);return}
 if(state.stop===4){$('.contacts .mail')?.focus();return}
 panel.innerHTML=content[state.stop];$('#panelTitle').textContent=state.stop===3?'About my writing':pages[state.stop][0];
 state.busy=true;modal.showModal();modal.scrollTop=0;$('#close').focus({preventScroll:true});
 let step=0,edited=false,large=false;
 if($('#checkFile'))$('#checkFile').onclick=()=>{
  edited=!edited;$('#checkResult').textContent=edited?'Edited image · The new hash differs from the stored hash.':'Original image · The two hashes match.';$('#checkFile').textContent=edited?'Restore original':'Try an edited copy'
 };
 if($('#changeEvent'))$('#changeEvent').onclick=()=>{
  large=!large;$('#eventExample').textContent=large?'Large group · A keynote followed by smaller breakout sessions.':'Small group · A round-table discussion with an open Q&A.';$('#changeEvent').textContent=large?'Try a smaller group':'Try a larger group'
 };
 if($('#split'))$('#split').onclick=()=>{
  step=(step+1)%4;
  $('.parts').className='parts'+(step===1?' embedded':step===2?' embedded hidden':'');
  $('#explain').textContent=['Illustration using a sample file and three cover images.','The sample file is now in three parts, one per image.','Each image carries one part. The cover still looks the same.','Parts A, B and C are extracted in order and joined into the original file.'][step];
  $('#split').textContent=['Split the file','Hide the parts','Extract & reassemble','Reset illustration'][step]
 };
}
modal.addEventListener('close',()=>{state.busy=false;flightView?.refresh()});
modal.onclick=e=>{
 if(e.target.closest('#close'))modal.close();
 if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}
 const target=e.target.closest('[data-route]');if(target){modal.close();go(+target.dataset.route)}
};
function applyTheme(){
 document.documentElement.dataset.theme=state.night?'night':'day';
 theme.title=state.night?'Switch to light mode':'Switch to dark mode';
 theme.setAttribute('aria-label',theme.title);
 $('meta[name="theme-color"]').content=state.night?'#060e2a':'#0a59a7';
 flightView?.refresh()
}
theme.onclick=()=>{
 state.night=!state.night;applyTheme();
 try{localStorage.setItem('sky-theme',state.night?'night':'day')}catch{}
};
function updateMotion(){
 state.paused=reduced.matches;
 document.body.classList.toggle('still',state.paused);flightView?.refresh()
}
reduced.addEventListener('change',updateMotion);
menu.onclick=()=>menuOpen(!nav.classList.contains('open'));
function hit(x,y){
 const portrait=matchMedia('(max-aspect-ratio:9/10),(max-width:700px) and (orientation:portrait)').matches;
 if(state.stop===0&&state.paused)return false;
 if(state.stop===writingsStop){
  const u=x/innerWidth,v=y/innerHeight;
  return portrait?u>.14&&u<.86&&v>.49&&v<.89:u>.46&&u<.96&&v>.1&&v<.87
 }
 return portrait?y>innerHeight*.53&&y<innerHeight*.885:x>innerWidth*.505&&x<innerWidth*.96&&y>innerHeight*.17&&y<innerHeight*.845
}
world.addEventListener('pointermove',e=>{world.style.cursor=hit(e.clientX,e.clientY)?'pointer':'default'});
// Discard the compatibility click from a swipe, never a fresh tap or keypress.
world.addEventListener('pointerdown',()=>{ignoreClickUntil=0},{passive:true});
world.addEventListener('click',e=>{
 if(e.detail>0&&performance.now()<ignoreClickUntil){
  e.preventDefault();e.stopImmediatePropagation()
 }
},true);
world.addEventListener('click',e=>{
 if(nav.classList.contains('open')&&!e.target.closest('header')){
  e.preventDefault();menuOpen(false);return
 }
 const a=e.target.closest('[data-go]');
 if(a){e.preventDefault();if(+a.dataset.go===state.stop&&(state.stop===1||state.stop===2||state.stop===writingsStop)){menuOpen(false);show()}else go(+a.dataset.go);return}
 if(e.target.closest('.resume-link,.contacts a'))return;
 if(e.target.closest('#readWork,#action'))return show();
 if(e.target.closest('#advance')){if(!inTransit())go((state.stop+1)%sections.length);return}
 if(e.target.closest('header,footer'))return;
 if(hit(e.clientX,e.clientY)){if(state.stop===0)flightView?.roll();else show()}
});
addEventListener('hashchange',()=>{if(modal.open)modal.close();go(selected(),false,false)});
addEventListener('keydown',e=>{
 if(state.busy||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='Escape')menuOpen(false);
 if(e.key===' '&&!e.target.closest('a,button')){e.preventDefault();flightView?.roll()}
 if(['ArrowRight','ArrowDown','PageDown','ArrowLeft','ArrowUp','PageUp','Home','End'].includes(e.key)){
  e.preventDefault();
  if(e.repeat)return;
  go(e.key==='Home'?0:e.key==='End'?sections.length-1:state.stop+(['ArrowRight','ArrowDown','PageDown'].includes(e.key)?1:-1))
 }
});
// A trackpad can keep sending momentum ticks after the plane has landed.
addEventListener('wheel',e=>{
 if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
 const now=e.timeStamp||performance.now();
 if(now-lastWheel>460){wheelTotal=0;wheelUsed=false}
 lastWheel=now;
 if(state.busy||tap||nav.classList.contains('open')||e.target.closest?.('.scrollable,dialog')||inTransit()){
  wheelUsed=true;return
 }
 if(wheelUsed||Math.abs(e.deltaY)<.7)return;
 if(wheelTotal*e.deltaY<0)wheelTotal=0;
 wheelTotal+=e.deltaY*(e.deltaMode?18:1);
 if(Math.abs(wheelTotal)>32){wheelUsed=true;go(state.stop+Math.sign(wheelTotal))}
},{passive:true});
world.addEventListener('touchstart',e=>{
 tap=null;
 if(e.touches.length!==1||state.busy||nav.classList.contains('open')||e.target.closest('header,button,a,.scrollable'))return;
 const {identifier,clientX,clientY}=e.touches[0];
 tap={identifier,clientX,clientY,stop:state.stop,blocked:inTransit()}
},{passive:true});
world.addEventListener('touchcancel',()=>{tap=null},{passive:true});
world.addEventListener('touchend',e=>{
 const start=tap,up=e.changedTouches[0];tap=null;
 if(!start||!up||start.identifier!==up.identifier||state.busy||nav.classList.contains('open'))return;
 const x=start.clientX-up.clientX,y=start.clientY-up.clientY,dir=Math.abs(x)>Math.abs(y)?x:y;
 if(Math.abs(dir)<=42)return;
 if(e.cancelable)e.preventDefault();
 ignoreClickUntil=performance.now()+450;
 if(!start.blocked&&start.stop===state.stop)go(start.stop+Math.sign(dir))
},{passive:false});
function melody(stop){
 const t=context.currentTime;
 [0,4,7,11].forEach((interval,j)=>{
  const o=context.createOscillator(),amp=context.createGain(),at=t+j*.135;
  o.frequency.value=261.63*2**((interval+[0,5,7,2][stop])/12);o.type='sine';
  amp.gain.setValueAtTime(0,at);amp.gain.linearRampToValueAtTime(.076,at+.05);amp.gain.exponentialRampToValueAtTime(.0001,at+2.3);
  o.connect(amp).connect(volume);o.start(at);o.stop(at+2.4)
 })
}
function makeAudio(){
 context=new AudioContext();volume=context.createGain();volume.gain.value=0;volume.connect(context.destination);
 const noise=context.createBuffer(1,context.sampleRate*3,context.sampleRate),a=noise.getChannelData(0);
 for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1;
 const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
 source.buffer=noise;source.loop=true;filter.frequency.value=510;gain.gain.value=.19;
 source.connect(filter).connect(gain).connect(volume);source.start();
 const lfo=context.createOscillator(),depth=context.createGain();lfo.frequency.value=.135;depth.gain.value=155;lfo.connect(depth).connect(filter.frequency);lfo.start();
 [98,146.83,196,246.94].forEach((f,i)=>{
  const o=context.createOscillator(),a=context.createGain(),wave=context.createOscillator(),q=context.createGain();
  o.type='sine';o.frequency.value=f;a.gain.value=.015;wave.frequency.value=.074+i*.03;q.gain.value=.013;
  wave.connect(q).connect(a.gain);o.connect(a).connect(volume);o.start();wave.start();
 })
}
// Sound is enabled on every fresh visit. Actual playback may require user activation.
function syncSound(){
 const label=playing?'Turn sound off':'Turn sound on';
 sound.setAttribute('aria-pressed',String(playing));
 sound.setAttribute('aria-label',label);
 const active=playing&&context?.state==='running';
 sound.dataset.active=String(active);
 sound.title=playing&&!active?'Sound starts with your next interaction. Click to mute.':label;
 sound.querySelector('span').textContent=playing?'Sound on':'Sound off'
}
function startWind(){
 if(!playing||document.hidden||!context)return;
 if(context.state!=='running'){
  context.resume().then(syncSound,syncSound);
 }
 syncSound()
}
function enableSound(on){
 playing=on;
 if(!context)return;
 const time=context.currentTime;
 volume.gain.cancelScheduledValues(time);
 volume.gain.setTargetAtTime(on?.74:0,time,on?.12:.02);
 if(on)startWind();
 syncSound()
}
function armOnGesture(e){
 if(!playing||context?.state==='running'||e.target?.closest?.('#audio'))return;
 startWind()
}
function setUpSound(){
 try{
  makeAudio();
  context.addEventListener('statechange',syncSound);
  sound.onclick=()=>enableSound(!playing);
  for(const event of ['pointerdown','pointerup','touchend','click','keydown']){
   document.addEventListener(event,armOnGesture,{capture:true,passive:true});
  }
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden)context.suspend().catch(()=>{});
   else if(playing)startWind()
  });
  enableSound(true)
 }catch{
  playing=false;sound.setAttribute('aria-pressed','false');
  sound.setAttribute('aria-label','Sound unavailable');sound.title='Sound unavailable';
  sound.querySelector('span').textContent='Audio unavailable';sound.disabled=true
 }
}
addEventListener('resize',()=>{tap=null;menuOpen(false);updateHint();fitCopy()});
go(selected(),true,false);updateMotion();applyTheme();setUpSound();
flightView=flight($('#scene'),state);
