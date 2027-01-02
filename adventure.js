// Public submission endpoints only. No account credentials.
const birthdayContent = {
  title:'Happyyyy Birthday Nisha.....!!!!',
  message:`Finally 19 huhh?? 😂

Time flies so fast yrrr.....😭

Can't believe how quickly another year went by.....

I hope this year brings you lots of happiness and all the things you've been wishing for.....!!

Keep smiling, take care of yourself and enjoy your dayyy!!

Btw, where's my birthday treat?? 👀

Don't worry, UPI is also accepted..... I'm very flexible. 😭😂

And hopefully this stupid website made you laugh at least once.....😭😂

If not, please pretend it did. 😂

Once again, Happyyyy Birthdayyyy!! :)`,
  voiceURL:'https://forminit.com/f/926370e94yk',
  feedbackURL:'https://formspree.io/f/xoewqlzv'
};
const adventure=(()=>{
  let scene,desk,ctx,output,enabled=true,selected='',request,epoch=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),light=()=>reduced.matches||navigator.hardwareConcurrency<=4||navigator.connection?.saveData;
  const $=s=>scene.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,reduced.matches?Math.min(ms,240):ms));
  const button=(id,text,cls='')=>`<button data-do="${id}" class="${cls}">${text}</button>`;
  const tag=t=>'<div class="folio">'+t+'</div>';
  const fx=(node,frames,ms)=>{if(!reduced.matches)node.animate(frames,{duration:ms,easing:'ease-in-out'})};
  try{enabled=localStorage.birthdaySound!=='off'}catch{}
  function unlock(){
    try{
      if(!ctx){ctx=new AudioContext();output=ctx.createGain();output.gain.value=+enabled;output.connect(ctx.destination)}
      if(ctx.state!=='running')ctx.resume().catch(()=>{})
    }catch{}
  }
  function setSound(value){
    enabled=value;if(output)output.gain.value=+value;
    try{localStorage.birthdaySound=value?'on':'off'}catch{}
    document.querySelectorAll('#entrySound,.volume,.factory-head .sound,.filmSound').forEach(b=>{b.textContent=value?'Sound on':'Sound off';b.setAttribute('aria-pressed',value)});
    if(scene?.matches('.night'))music();
    window.dispatchEvent(new Event('birthday-sound'))
  }
  document.addEventListener('DOMContentLoaded',()=>setSound(enabled));
  function note(f,d=.09,type='sine',delay=0,end=f,vol=.065){
    if(!enabled||!ctx)return;
    const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);
    g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(g).connect(output);o.start(t);o.stop(t+d);
  }
  function key(){note(680+Math.random()*380,.024,'square',0,164,.028);note(171,.046,'triangle',.012,70)}
  function chime(){[392,494,587,784].forEach((n,i)=>note(n,.54,'sine',i*.095))}
  function noise(duration=.12,volume=.035,highpass=900){
    if(!enabled||!ctx)return;
    const length=Math.max(1,Math.floor(ctx.sampleRate*duration)),buffer=ctx.createBuffer(1,length,ctx.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/length,1.8);
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    source.buffer=buffer;filter.type='highpass';filter.frequency.value=highpass;gain.gain.value=volume;
    source.connect(filter).connect(gain).connect(output);source.start();
  }
  function burst(node,paper=false){
    if(reduced.matches)return;
    for(let i=0;i<(light()?8:24);i++){
      const p=document.createElement('i');p.className=paper?'scrap':'mote';node.append(p);
      const a=i*2.4,r=45+Math.random()*120;
      p.animate([{transform:'translate(0,0)'},{transform:'translate('+Math.cos(a)*r+'px,'+(Math.sin(a)*r+34)+'px) rotate(310deg)',opacity:0}],{duration:680+Math.random()*420,easing:'ease-out'}).onfinish=()=>p.remove();
    }
  }
  function preload(which){for(const name of which.split(' ')){const img=new Image();img.src='scenes/'+name+'.webp'}}
  function dispose(){
    voiceDraft?.dispose();voiceDraft=null;epoch++;request?.abort();request=null;scene?.remove();scene=desk=null;
    document.body.classList.remove('story-open');app.inert=false;
  }
  function mount(kind){
    dispose();document.body.classList.add('story-open');app.inert=true;
    scene=document.createElement('section');scene.className='story '+kind;scene.setAttribute('aria-label',kind==='court'?'The Birthday Court':'The Birthday Verdict');
    scene.innerHTML='<div class="air" aria-hidden="true"></div>'+button('sound',enabled?'Sound on':'Sound off','volume')+'<div class="desk"></div>';
    document.body.append(scene);desk=$('.desk');$('.volume').setAttribute('aria-pressed',enabled);
    for(let i=0;i<(light()?7:26);i++)$('.air').insertAdjacentHTML('beforeend',`<i class="mote" style="left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:-${i*1.7}s"></i>`);
    scene.onclick=e=>{const b=e.target.closest('button[data-do]');if(!b||b.disabled)return;unlock();actions[b.dataset.do]?.(b)};
  }
  function show(html){desk.innerHTML=html;scene.scrollTop=0;desk.tabIndex=-1;desk.focus({preventScroll:true})}
  function court(){
    mount('court');
    scene.transformCourt=birthdayCourt(desk,supervisor.judge());
  }
  const votes=['Surprisingly entertaining','Certified nonsense','I want my time back','The developer needs supervision'];
  const responses=['Unexpected positive feedback. Investigation reopened.','Officially certified. Certificate not included.','Refund request rejected. Time is non-refundable.','Unfortunately, the developer is operating without supervision.'];
  // Only mounted after the bakery has released its media tracks.
  let busy=false,finished=false,stopLake=()=>{},musicTimer,bus,beat=0;
  let speaking=false,filmPlaying=false,scoreReady;
  function duck(value){speaking=value;if(bus&&ctx&&enabled)bus.gain.setTargetAtTime(value?.012:finished?.085:.055,ctx.currentTime,.15)}
  function music(){
    clearTimeout(musicTimer);
    if(scene?.matches(".endCard19")||filmPlaying||!ctx||!enabled||!scene?.matches('.night')||document.hidden){
      if(bus&&ctx)bus.gain.setTargetAtTime(0,ctx.currentTime,.12);
      return;
    }
    if(!bus){bus=ctx.createGain();bus.gain.value=0;bus.connect(output)}
    bus.gain.setTargetAtTime(speaking?.012:finished?.085:.055,ctx.currentTime,.6);
    // Original slow piano-like arpeggio, with a soft detuned harmonic.
    const f=[293.66,440,554.37,659.25,493.88,440,329.63,392,493.88,587.33,440,369.99][beat%12];
    for(const [hz,amp,attack] of [[f,.56,.09],[f*2.003,.11,.14],[f/2,.24,.42]]){
      const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
      o.frequency.value=hz;g.gain.value=0;g.gain.linearRampToValueAtTime(amp,t+attack);
      g.gain.exponentialRampToValueAtTime(.0001,t+4.8);o.connect(g).connect(bus);o.start();o.stop(t+5);
    }
    beat++;musicTimer=setTimeout(music,finished?1380:1880);
  }
  function rustle(gain=.105){
    if(!enabled||!ctx)return;
    const n=Math.floor(ctx.sampleRate*.34),buf=ctx.createBuffer(1,n,ctx.sampleRate),data=buf.getChannelData(0);
    for(let i=0;i<n;i++)data[i]=(Math.random()-.5)*Math.sin(Math.PI*i/n)*(.5+.5*Math.sin(i*.003));
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain();
    filter.type='bandpass';filter.frequency.value=1650;g.gain.value=gain;src.buffer=buf;src.connect(filter).connect(g).connect(output);src.start();
  }
  function lake(){
    const air=$('.air'),c=document.createElement('canvas'),g=c.getContext('2d'),bg=new Image(),lamp=new Image();
    const still=document.createElement('canvas'),s=still.getContext('2d');
    air.prepend(c);c.className='lake';bg.src='scenes/finale/lake.webp';lamp.src='scenes/finale/lantern.webp';
    let w,h,water,frame,last=0,start=0,origin=null,closed=false;
    const lights=Array.from({length:light()?24:63},(_,i)=>({
      x:((i*47+17)%101)/101,y:.035+((i*31)%59)/100,z:.14+((i*13)%37)/52,
      delay:.38+(i%16)*.19,phase:i*2.41
    }));
    const halo=document.createElement('canvas');halo.width=halo.height=96;
    const hc=halo.getContext('2d'),glow=hc.createRadialGradient(48,48,0,48,48,48);
    glow.addColorStop(0,'#ffc54588');glow.addColorStop(1,'#ffab3100');hc.fillStyle=glow;hc.fillRect(0,0,96,96);
    function resize(){
      w=c.width=still.width=Math.min(light()?760:1350,air.clientWidth);
      h=c.height=still.height=Math.round(w*air.clientHeight/air.clientWidth);
      if(!bg.naturalWidth)return;
      const k=Math.max(w/bg.width,h/bg.height),top=(h-bg.height*k)/2;
      s.drawImage(bg,(w-bg.width*k)/2,top,bg.width*k,bg.height*k);
      water=Math.max(0,Math.min(h,Math.round(top+bg.height*k*.615)));
      if(reduced.matches)paint(performance.now());
    }
    function reflection(x,y,width,p,t,color){
      if(!water||water>=h)return;
      g.fillStyle=color;
      for(let j=0;j<34;j++){
        const q=j/34,v=t*1.1+j*5.2+x*.013,yy=water+(h-water)*q;
        const span=width*(.2+q)*(.5+.5*Math.cos(v*1.7));
        g.globalAlpha=p*(1-q*.75)*(.35+.3*Math.sin(v));
        g.fillRect(x+Math.sin(v)*width*.23-span/2+(y-water)*q*.018,yy,span,1+q*1.6);
      }
      g.globalAlpha=1;
    }
    function paint(now){
      if(closed||!water)return;
      const t=reduced.matches?0:now/1000;
      g.clearRect(0,0,w,h);
      for(let y=water;y<h;y+=2){
        const q=(y-water)/(h-water),dx=(.4+q*1.6)*(Math.sin(y*.53+t*1.3)+.55*Math.sin(y*.17-t*.8));
        g.drawImage(still,0,y,w,2,dx,y,w,2);
      }
      reflection(.79*w,0,w*.082,.42,t,'#fff0c3');
      if(!lamp.naturalWidth)return;
      function draw(x,y,size,a){
        g.globalAlpha=a;
        g.drawImage(halo,x-size*1.25,y-size*1.25,size*2.5,size*2.5);
        g.drawImage(lamp,x-size*.39,y-size*.5,size*.78,size);g.globalAlpha=1;
      }
      if(!origin){if(finished)reflection(w*.5,h*.45,w*.17,.9,t,'#ffc05a');return}
      const age=reduced.matches?14:(now-start)/1000;
      for(const l of lights){
        const u=Math.min(1,(age-l.delay)/(4+l.z*4));if(u<=0)continue;
        const target=Math.abs(l.x-.5)<(w<h?.42:.24)&&l.y>.31?l.y*.4:l.y;
        const x=w*(l.x+.016*Math.sin(t*.39+l.phase)),y=h*(.68+(target-.68)*(1-(1-u)**2)+.009*Math.sin(t*.52+l.phase));
        const size=Math.max(2,Math.min(w,h)*.013*l.z);
        g.globalAlpha=Math.min(1,u*4)*(.68+.22*Math.sin(t*2+l.phase));
        g.drawImage(halo,x-size*2,y-size*2,size*4,size*4);
        g.fillStyle="#ffe5a1";g.beginPath();g.arc(x,y,size*.24,0,Math.PI*2);g.fill();g.globalAlpha=1;
        if(l.z>.47)reflection(x,y,size,.39,t,'#ffbd60');
      }
      const u=Math.min(1,age/5.7),ease=u*u*(3-2*u);
      const x=w*(origin.x+.13*ease+.025*Math.sin(u*6)),y=h*(origin.y+(.095-origin.y)*(1-(1-u)**2));
      const size=h*origin.size*(1-.87*ease);
      const fade=Math.min(1,(1-u)*5);
      draw(x,y,size,fade*(.96+.04*Math.sin(t*11)));reflection(x,y,size*.6,.87*fade,t,'#ffbe46');
    }
    function loop(now){if(closed)return;if(now-last>(light()?65:32)){paint(now);last=now}frame=requestAnimationFrame(loop)}
    function schedule(){cancelAnimationFrame(frame);if(document.hidden||closed)return;if(reduced.matches)paint(performance.now());else frame=requestAnimationFrame(loop)}
    bg.onload=resize;lamp.onload=schedule;resize();schedule();
    const ro=new ResizeObserver(resize);ro.observe(air);
    const visible=()=>{schedule();music()};
    document.addEventListener('visibilitychange',visible);reduced.addEventListener('change',schedule);
    stopLake=()=>{closed=true;cancelAnimationFrame(frame);ro.disconnect();document.removeEventListener('visibilitychange',visible);reduced.removeEventListener('change',schedule);clearTimeout(musicTimer);if(bus)bus.gain.setTargetAtTime(0,ctx.currentTime,.08)};
    return rect=>{origin={x:(rect.left+rect.width/2)/air.clientWidth,y:(rect.top+rect.height/2)/air.clientHeight,size:rect.height/air.clientHeight};start=performance.now();schedule()};
  }
  let launch;
  function verdict(){
    supervisor.zone('quiet');
    if(scene?.matches('.night'))return;
    unlock();mount('night');
    const layer=scene;
    setTimeout(()=>{if(scene===layer)layer.classList.add('settled')},reduced.matches?0:1300);
    selected='';busy=finished=accepted=false;
    $('.air').insertAdjacentHTML('beforeend','<div class="atmosphere"><i class="cloud a"></i><i class="cloud b"></i></div>');
    launch=lake();music();
    show('<p class="deliveryTitle">You\'ve got one last delivery.</p>'+button('letter','<span class="mail" aria-hidden="true"><i></i><i></i><i class="wax leftwax"></i><i class="wax rightwax"></i><b class="insert"></b></span><span>Open the letter</span>','object'));
  }
  const flourish='<img class="engraving" src="scenes/filigree.svg" alt="">';
  // The key travels only in the link fragment. No photo data goes to feedback.
  let portrait,albumReady;
  async function loadAlbum(token){
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),18000);
    try{
      const key=await crypto.subtle.importKey('raw',Uint8Array.from(token.match(/../g),s=>parseInt(s,16)),'AES-GCM',false,['decrypt']);
      const parts=await Promise.all([0,1,5,2,6,3,7,8,4].map(async i=>{
        const res=await fetch('scenes/finale/leaf-'+i+'.bin',{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
        if(!res.ok)throw Error('Archive unavailable');
        const bytes=new Uint8Array(await res.arrayBuffer());
        const image=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(0,12),
          additionalData:new TextEncoder().encode('chapters-'+i)},key,bytes.subarray(12));
        return new Blob([image],{type:'image/png'});
      }));
      return parts;
    }catch{controller.abort();return null}finally{clearTimeout(timeout)}
  }
  async function loadPortrait(key){
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),8000);
    try{
      const response=await fetch('scenes/finale/print.txt',{signal:controller.signal});
      if(!response.ok)return null;
      const data=Uint8Array.from(atob(await response.text()),c=>c.charCodeAt(0));
      const bytes=Uint8Array.from(key.match(/../g),n=>parseInt(n,16));
      const secret=await crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['decrypt']);
      const image=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},secret,data.slice(12));
      const photo=new Image();
      photo.alt='School photograph from 2019';
      photo.src=URL.createObjectURL(new Blob([image],{type:'image/webp'}));
      try{await photo.decode();return photo}finally{URL.revokeObjectURL(photo.src)}
    }catch{return null}finally{clearTimeout(timeout)}
  }
  function loadFilmAssets(){
    const key19=new URLSearchParams(location.hash.slice(1)).get('photo');
    portrait=/^[a-f0-9]{32}$/.test(key19)?loadPortrait(key19):null;
    const archiveKey=new URLSearchParams(location.hash.slice(1)).get('album');
    if(portrait&&/^[a-f0-9]{32}$/.test(archiveKey)){
      preload('finale/projector finale/damask '+(innerHeight>=innerWidth?'finale/palace-tall':'finale/palace'));
      albumReady=loadAlbum(archiveKey);
      if(ctx)scoreReady=fetch('scenes/finale/lost-film.mp3',{credentials:'omit',referrerPolicy:'no-referrer'})
        .then(r=>r.arrayBuffer()).then(bytes=>ctx.decodeAudioData(bytes)).catch(()=>null);
    }
    if(portrait){for(const asset of ['time-clock','time-camera']){const image=new Image();image.src=`scenes/finale/${asset}.webp`}}
  }
  async function directFilm(){
    verdict();
    show('<h1 class="deliveryTitle" role="status">The Lost Film</h1>');
    loadFilmAssets();
    const [photo,prints]=await Promise.all([portrait,albumReady]);
    portrait=null;
    if(!photo||!prints||!window.openEarlyChapters){
      show('<p class="deliveryTitle">Unable to open the film. Check the private link and reload.</p>');
      return;
    }
    scene.classList.add('timeTravel19');
    show(timeMarkup());
    const root=$('.time19');
    root.className='time19 complete';
    root.querySelector('.snapshot19').style.visibility='hidden';
    timeTravel={root,photo,timers:new Set(),finished:true};
    await leavePhoto(root);
  }
  async function letter(b){
    loadFilmAssets();
    b.disabled=true;b.classList.add('breaking');burst(b);key();note(240,.11,'triangle',0,62);
    const fast=reduced.matches;
    if(!fast){await wait(450);rustle();await wait(1450)}
    rustle();chime();
    show('<article class="letter reading">'+flourish+'<h2></h2><div class="prose"></div></article>'+button(portrait?'snapshot':'question',"Wait... there's a little more."));
    $('.reading h2').textContent=birthdayContent.title;
    for(const paragraph of birthdayContent.message.split(/\r?\n\s*\r?\n/)){
      const p=document.createElement('p');p.textContent=paragraph;$('.prose').append(p);
    }
    const letter=$('.reading'),next=letter.nextElementSibling;
    if(fast){letter.getAnimations({subtree:true}).forEach(a=>a.finish());return}
    next.hidden=true;
    const strokes=[];
    let delay=860,finishedInk=false;
    for(const el of letter.querySelectorAll('h2,p')){
      const text=el.textContent;
      el.textContent='';
      for(const ch of text){
        const span=document.createElement('span');
        span.textContent=ch;el.append(span);
        strokes.push(span.animate([{opacity:0,color:'#b38346'},{opacity:1,color:'#252342'}],{delay,duration:160,fill:'both'}));
        delay+=20;
      }
      delay+=165;
    }
    function finishInk(){
      if(finishedInk)return;
      finishedInk=true;letter.getAnimations().forEach(a=>a.finish());next.hidden=false;
      for(const a of strokes)a.cancel();
      for(const el of letter.querySelectorAll('h2,p'))el.textContent=el.textContent;
    }
    strokes.at(-1).finished.then(finishInk,()=>{});
    for(const p of letter.querySelectorAll('p')){
      const first=p.firstChild.getAnimations()[0];
      first.finished.then(()=>{if(!finishedInk)rustle(.021)},()=>{});
    }
  }
  let timeTravel=null;
  const travelWait=(run,ms)=>new Promise(resolve=>{
    const timer=setTimeout(resolve,reduced.matches?Math.min(ms,100):ms);
    run.timers.add(timer);
  });
  function travelSound(kind){
    if(!enabled||!ctx)return;
    if(kind==='open'){
      note(110,1.2,'sine',0,48,.075);note(330,.9,'triangle',.18,123,.035);noise(.72,.025,180);
    }else if(kind==='tick'){
      note(720,.035,'square',0,410,.022);note(138,.055,'triangle',.035,82,.018);
    }else if(kind==='reverse'){
      for(let i=0;i<5;i++)note(260+i*95,.18,'sine',i*.045,720+i*80,.018);
    }else if(kind==='shock'){
      note(120,1.05,'sine',0,42,.12);[523,659,784].forEach((f,i)=>note(f,.72,'sine',i*.055,f*1.25,.03));noise(.25,.045,500);
    }else if(kind==='focus'){
      for(let i=0;i<4;i++)note(145+i*35,.055,'square',i*.07,180+i*40,.016);
    }else if(kind==='shutter'){
      noise(.07,.16,1600);note(92,.12,'triangle',.045,54,.075);noise(.22,.04,300);
    }else if(kind==='eject'){
      noise(.55,.028,250);note(210,.55,'sawtooth',0,95,.016);
    }else if(kind==='forward'){
      for(let i=0;i<7;i++)note(210+i*76,.16,'sine',i*.065,420+i*90,.022);
    }
  }
  function timeParticles(root,count=26){
    if(reduced.matches)return;
    const field=root.querySelector('.timeDust');
    for(let i=0;i<(light()?12:count);i++){
      const mote=document.createElement('i');
      mote.style.setProperty('--a',`${Math.random()*360}deg`);
      mote.style.setProperty('--r',`${35+Math.random()*185}px`);
      mote.style.setProperty('--d',`${Math.random()*1.7}s`);
      field.append(mote);
    }
  }
  function timeMarkup(){
    return `<section class="time19 opening" aria-label="A journey to 2019">
      <div class="timeDust" aria-hidden="true"></div>
      <p class="missing19">Wait... something's missing.</p>
      <div class="clock19" aria-hidden="true"><img src="scenes/finale/time-clock.webp" alt=""><i class="minute19"></i><i class="hour19"></i><b class="year19">2026</b></div>
      <div class="camera19" aria-hidden="true"><img src="scenes/finale/time-camera.webp" alt=""><i class="lens19"></i></div>
      <p class="found19">Well, well, well... look what we found. 😂</p>
      <figure class="snapshot19"><div class="print19"><div class="frame19"></div><span>2019</span></div>
        <figcaption>Who would've thought this little human would be turning 19 already? 😭😂
        <strong>Happy Birthday, little Nisha.</strong></figcaption></figure>
    </section>`;
  }
  function finishTime(run){
    if(!run||run.finished||timeTravel!==run)return;
    run.finished=true;run.timers.forEach(clearTimeout);run.timers.clear();
    const root=run.root;
    root.className='time19 complete';
    const frame=root.querySelector('.frame19');
    if(!frame.contains(run.photo))frame.append(run.photo);
    root.insertAdjacentHTML('beforeend',button('leavePhoto','Back to the Present','return2026'));
    duck(false);music();
  }
  async function snapshot(b){
    b.disabled=true;
    const photo=await portrait;portrait=null;
    if(!b.isConnected)return;
    if(!photo)return question();
    const run=timeTravel={photo,timers:new Set(),finished:false,root:null};
    duck(true);travelSound('open');scene.classList.add('timeTravel19');
    if(!reduced.matches)await desk.animate([{opacity:1,filter:'blur(0)'},{opacity:0,filter:'blur(8px)',transform:'scale(.97)'}],{duration:720,easing:'ease-in'}).finished;
    if(timeTravel!==run)return;
    show(timeMarkup());run.root=$('.time19');timeParticles(run.root);
    if(reduced.matches){finishTime(run);return}
    await travelWait(run,1450);if(run.finished)return;
    run.root.className='time19 clockPhase';travelSound('reverse');
    const years=['2026','2025','2024','2023','2022','2021','2020','2019'];
    for(let i=0;i<years.length;i++){
      if(run.finished)return;
      run.root.querySelector('.year19').textContent=years[i];travelSound('tick');
      await travelWait(run,360-i*12);
    }
    if(run.finished)return;
    run.root.className='time19 clockPhase arrival19';travelSound('shock');
    await travelWait(run,650);if(run.finished)return;
    run.root.className='time19 cameraPhase';
    await travelWait(run,900);if(run.finished)return;
    run.root.classList.add('focusing19');travelSound('focus');
    await travelWait(run,650);if(run.finished)return;
    run.root.classList.add('shutter19');travelSound('shutter');
    await travelWait(run,300);if(run.finished)return;
    run.root.classList.add('eject19');travelSound('eject');
    const frame=run.root.querySelector('.frame19');frame.append(photo);
    await travelWait(run,2300);if(run.finished)return;
    finishTime(run);
  }
  async function leavePhoto(b){
    const run=timeTravel;if(!run||timeTravel!==run)return;
    b.disabled=true;
    const prints=albumReady && await albumReady;
    albumReady=null;
    if(!b.isConnected)return;
    if(prints&&window.openEarlyChapters){
      duck(true);
      filmPlaying=true;music();
      const photos=prints.map(blob=>URL.createObjectURL(blob));
      try{
        await window.openEarlyChapters({root:run.root,photos,
          original:run.photo,ctx,output,scoreReady,duck,reduced,light:light(),enabled:()=>enabled});
      }finally{filmPlaying=false;scoreReady=null;music();photos.forEach(url=>URL.revokeObjectURL(url))}
      if(timeTravel!==run || !run.root.isConnected)return;
      timeTravel=null;scene.classList.remove('timeTravel19');duck(false);
      desk.replaceChildren();question();
      return;
    }
    b.disabled=true;run.root.className='time19 returning19';duck(true);travelSound('forward');
    await travelWait(run,1900);
    if(timeTravel!==run)return;
    run.timers.forEach(clearTimeout);timeTravel=null;scene.classList.remove('timeTravel19');duck(false);music();
    desk.replaceChildren();question();
  }
  const exhibits=[
    '<small>CONFIDENTIAL &nbsp; / &nbsp; 019</small><strong>Investigation reopened</strong>',
    '<strong class="seal19">CERTIFIED NONSENSE</strong>',
    '<small>TIME REFUND &nbsp; · &nbsp; RECEIPT 019</small><strong class="seal19">REJECTED</strong>',
    '<i class="alarm"></i><small>OFFICIAL SUPERVISION NOTICE</small><strong>Supervisor vacancy still open</strong>'
  ];
  function question(){supervisor.review(renderQuestion)}
  function renderQuestion(){
    supervisor.zone('vote');
    rustle();
    show(`<article class="letter ballot">${tag('Case 019   /   Final ruling')}<h2>THE BIRTHDAY VERDICT</h2>
      <p class="question">How much brain damage did this website cause?</p>
      <div class="votes">${votes.map(v=>button('vote',v)).join('')}</div>
      <div class="response" role="status"></div><div class="exhibit" aria-hidden="true"></div>
      ${button('feedback','Continue')}<small class="optional">Voting is optional. Submit Feedback shares your answers, note and button history (including film controls) with the developer.</small></article>`);
    $('.votes').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.textContent===selected));
    if(selected)catchup(votes.indexOf(selected),false);
  }
  function catchup(i,animate){
    $('.response').textContent=responses[i];
    $('.exhibit').innerHTML=animate?`<div class="proof proof${i}">${exhibits[i]}</div>`:'';
    if(!animate)return;
    note(520,.12);
    if(!i){burst($('.exhibit'));chime()}
    else if(i===3)note(330,.22,'triangle',.08,270);
    else note(156,.24,'triangle',i===2?.38:.14,32,.19);
  }
  function vote(b){
    const next=b.textContent;selected=selected===next?'':next;
    $('.votes').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.textContent===selected));
    if(selected){const i=votes.indexOf(selected);catchup(i,true);supervisor.reaction(i)}
    else{$('.response').textContent='';$('.exhibit').replaceChildren()}
  }
  function feedback(){supervisor.form(renderFeedback)}
  let voiceDraft=null;
  function optionalNote(host){
    if(!birthdayContent.voiceURL||!window.MediaRecorder||!navigator.mediaDevices?.getUserMedia)return null;
    host.innerHTML=`<button class="recordNote">
      <svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
        <g><rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8M8 7h2m-2 3h2m4-3h2m-2 3h2"/></g>
        <rect class="stopGlyph" x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>
      </svg><span>Add voice note (optional)</span></button>
      <small role="status"></small><audio controls hidden></audio>
      <button class="removeNote" hidden>Remove recording</button>
      <details><summary>Privacy details</summary>Submit Feedback shares your answers, button history, note and any recording with the developer. Anyone with the audio link can listen. For voice submissions, Forminit logs your IP and approximate city.</details>`;
    const record=host.querySelector('.recordNote'),remove=host.querySelector('.removeNote'),
      info=host.querySelector('small'),preview=host.querySelector('audio'),submit=$('[data-do=send]');
    let stream,rec,blob,timer,deadline,waiting=false,disposed=false;
    const stopMic=()=>{
      clearInterval(timer);clearTimeout(deadline);
      stream?.getTracks().forEach(t=>t.stop());stream=null;
    };
    const reset=()=>{
      preview.pause();if(preview.src)URL.revokeObjectURL(preview.src);
      preview.removeAttribute('src');preview.load();
      preview.hidden=remove.hidden=true;record.hidden=false;
      record.classList.remove('recording');record.querySelector('span').textContent='Add voice note (optional)';info.textContent='';
      blob=null;
    };
    const stop=()=>{
      if(rec?.state==='recording'){record.disabled=true;rec.stop();stopMic()}
    };
    const fail=()=>{
      stopMic();rec=null;waiting=false;
      if(disposed)return;
      duck(false);reset();record.disabled=submit.disabled=false;
      info.textContent='Recording unavailable. You can still send a written note.';
    };
    record.onclick=async()=>{
      if(rec)return stop();
      if(waiting||disposed||busy)return;
      waiting=record.disabled=submit.disabled=true;
      info.textContent='Waiting for microphone permission…';
      try{
        stream=await navigator.mediaDevices.getUserMedia({audio:true});
        if(disposed||document.hidden){fail();return}
        const chunks=[];
        const session=rec=new MediaRecorder(stream,{audioBitsPerSecond:48000});
        session.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
        session.onerror=fail;
        session.onstop=()=>{
          if(disposed||session!==rec)return;
          stopMic();duck(false);
          if(!chunks.length)return fail();
          blob=new Blob(chunks,{type:chunks[0].type||session.mimeType});
          rec=null;record.disabled=submit.disabled=false;
          record.hidden=true;preview.hidden=remove.hidden=false;
          preview.src=URL.createObjectURL(blob);
          info.textContent='';
        };
        session.start();duck(true);
        waiting=record.disabled=false;
        record.classList.add('recording');record.querySelector('span').textContent='Stop recording';
        const began=performance.now();
        const tick=()=>info.textContent='Recording · '+Math.floor((performance.now()-began)/1000)+' / 30 s';
        tick();timer=setInterval(tick,500);deadline=setTimeout(stop,30000);
      }catch{fail()}
    };
    remove.onclick=reset;
    const background=()=>{if(document.hidden)stop()};
    document.addEventListener('visibilitychange',background);
    return {
      get recording(){return waiting||!!rec},
      get attached(){return !!blob},
      attach(body){
        preview.pause();
        const ext=blob.type.includes('mp4')?'m4a':blob.type.includes('ogg')?'ogg':'webm';
        const id=Array.from(crypto.getRandomValues(new Uint8Array(20)),n=>n.toString(16).padStart(2,'0')).join('');
        body.append('fi-file-voice',blob,'voice-'+id+'.'+ext);
      },
      stop,
      dispose(){
        disposed=true;document.removeEventListener('visibilitychange',background);
        stop();stopMic();reset();duck(false);
      }
    };
  }
  let accepted=false;
  function renderFeedback(){
    supervisor.zone('quiet');
    rustle();
    show(`<article class="letter notepaper responseForm">
      <textarea id="complaints" aria-label="Optional feedback" rows="3" placeholder="Write a note (optional)" autocomplete="off" spellcheck="false"></textarea>
      <div class="voiceOption"></div>
      <div role="status" class="delivery"></div>
      <button data-do="send">Submit Feedback</button>
      <button data-do="skipFeedback" class="skipNote">Skip</button>
      <dialog class="discard19" aria-labelledby="discardTitle" aria-describedby="discardText">
        <h2 id="discardTitle">Leaving something behind? 🐾</h2>
        <p id="discardText">Your feedback hasn't been sent yet.</p>
        <button data-do="keep" autofocus>Go Back</button>
        <button data-do="discard">Discard &amp; Skip</button>
      </dialog></article>`);
    voiceDraft=optionalNote($(".voiceOption"));
  }
  function skipFeedback(){
    if(busy||accepted||finished)return;
    voiceDraft?.stop();
    if(!voiceDraft?.recording&&!voiceDraft?.attached&&!selected&&!$('#complaints').value)return discardFeedback();
    const prompt=$('.discard19');
    if(!prompt.open)prompt.showModal();
  }
  function discardFeedback(){
    if(busy||accepted||finished)return;
    $('.discard19').close();
    responses19.submitted();
    leaveReview(true);
  }
  async function send(){
    if(busy||accepted||finished)return;
    if(voiceDraft?.recording)return;
    const payload=responses19.payload(responses19.summary(selected),$('textarea').value,true);
    const withVoice=!!voiceDraft?.attached;
    const body=withVoice?new FormData():new URLSearchParams(payload);
    if(withVoice){
      body.append('fi-text-message',payload.message);
      voiceDraft.attach(body);
    }
    busy=true;
    const id=++epoch,controller=request=new AbortController();
    const timer=setTimeout(()=>controller.abort(),withVoice?35000:12000);
    const status=$('.delivery'),submit=$('[data-do=send]');
    const fields=scene.querySelectorAll('.responseForm textarea,.responseForm button');
    fields.forEach(x=>x.disabled=true);
    status.textContent='Sending your response…';
    try{
      const res=await fetch(withVoice?birthdayContent.voiceURL:birthdayContent.feedbackURL,{
        method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
        headers:{Accept:'application/json'},
        body,signal:controller.signal
      });
      const data=await res.json();
      const confirmed=withVoice?data.success===true&&data.submission?.hashId:data.ok===true;
      if(!res.ok||!confirmed||data.errors?.length)throw Error('Unconfirmed submission');
    }catch{
      if(epoch!==id)return;
      busy=false;
      fields.forEach(x=>x.disabled=false);
      status.textContent='Submission could not be confirmed. Your note is still here. Press Submit Feedback to retry.';
      return;
    }finally{clearTimeout(timer);if(request===controller)request=null}
    if(epoch!==id)return;
    accepted=true;busy=false;
    responses19.submitted();
    status.textContent='Feedback submitted. Thank you!';
    await wait(1500);
    if(epoch===id)leaveReview();
  }
  function leaveReview(declined=false){
    if(finished)return;
    voiceDraft?.dispose();voiceDraft=null;epoch++;selected='';finished=true;
    const input=$('textarea');if(input)input.value='';
    supervisor.goodbye(lantern,declined);
  }
  async function lantern(){
    desk.inert=true;fx(desk,[{opacity:1},{opacity:0,transform:'translateY(25px)'}],550);await wait(540);
    desk.inert=false;music();
    show('<h1 class="wish">Make a wish.....</h1>'+button('release','<span class="wick19"><img src="scenes/finale/lantern.webp" alt=""></span><span>Click to release it.</span>','object lantern'));
  }
  async function release(b){
    supervisor.zone('quiet');
    b.disabled=true;const img=b.querySelector('img');burst(b);launch(img.getBoundingClientRect());img.parentElement.style.visibility='hidden';scene.classList.add('lanternFlight');
    desk.classList.add('lifting');note(440,1.5);note(659,1.8,'sine',.34);note(880,2,'sine',.78);
    await wait(reduced.matches?450:5900);
    if(!scene?.classList.contains('lanternFlight'))return;
    show('<div class="farewell" role="status"><h1>Happyyyy Birthday Nishaaaa once again!! :)</h1><div class="coming19">Up next · Credits &amp; a bonus scene</div></div>');
    desk.classList.remove('lifting');
    rollCredits();
  }
  const credits=[
    ['Starring','Nisha'],
    ['Directed By','Someone With Questionable Time Management'],
    ['Executive Producer','An Unpaid Cat'],
    ['Legal Department','The Honourable Justice Meow'],
    ['Catering Department','The Birthday Cake Factory'],
    ['Childhood Archives','The Lost Film'],
    ['Production Budget','₹0 and Several Sleepless Nights'],
    ['Special Thanks','To the Birthday Girl for Being Born']
  ];
  async function rollCredits(){
    const layer=scene;
    const current=()=>layer===scene&&layer.isConnected;
    await new Promise(resolve=>setTimeout(resolve,4800));
    if(!current())return;
    layer.classList.add('showCredits');
    const last=$('.farewell');
    if(!reduced.matches)await last.animate([{opacity:1},{opacity:0}],{duration:950,fill:'forwards'}).finished;
    if(!current())return;
    show(`<section class="credits19" aria-label="End credits"><div class="roll19">
      <h1>THE NINETEENTH CHAPTER</h1>
      ${credits.map(([role,name])=>`<p><small>${role}</small>${name}</p>`).join('')}
      <p class="footnote19">No cats were paid during the making of this website.</p>
      </div></section><button class="skipRoll">Skip Credits</button><span class="bonus19">Bonus scene after credits</span>`);
    const roll=$('.roll19'),skip=$('.skipRoll');
    const motion=reduced.matches?null:roll.animate([{transform:'translateY(70dvh)'},{transform:'translateY(-100%)'}],{duration:39000,fill:'both'});
    if(!motion)roll.parentElement.tabIndex=0;
    const sync=()=>{if(motion?.playState==='running'&&document.hidden)motion.pause();else if(motion?.playState==='paused'&&!document.hidden)motion.play()};
    document.addEventListener('visibilitychange',sync);
    await new Promise(resolve=>{
      skip.onclick=()=>resolve();
      if(motion)motion.onfinish=resolve;
    });
    document.removeEventListener('visibilitychange',sync);
    if(!current())return;
    skip.disabled=true;
    layer.classList.add('blackout19');
    duck(true);
    await wait(950);motion?.cancel();desk.replaceChildren();
    if(!current())return;
    supervisor.encore(()=>{
      if(!current())return;
      layer.classList.remove('blackout19');
      layer.classList.add('endCard19');
      show('<div class="farewell"><h1>THE END</h1><p>Or until the next birthday...</p></div>');
      clearTimeout(musicTimer);
      if(bus&&ctx)bus.gain.setTargetAtTime(0,ctx.currentTime,2);
    });
  }
  window.addEventListener('pagehide',()=>{if(scene?.matches('.night')){voiceDraft?.dispose();voiceDraft=null;epoch++;request?.abort();stopLake();selected='';const t=$('textarea');if(t)t.value=''}});
  window.addEventListener('pageshow',e=>{if(e.persisted&&scene?.matches('.night')){scene.remove();scene=null;verdict()}});
  async function bake(button){
    button.disabled=true;
    await scene.transformCourt();
    supervisor.zone('quiet');
    if(!reduced.matches){
      await scene.animate([{opacity:1},{opacity:0,transform:'scale(1.025)'}],{duration:250,fill:'forwards'}).finished;
    }
    dispose();
    openFactory(app);
  }
  const actions={letter,snapshot,leavePhoto,vote,send,skipFeedback,keep:()=>$('.discard19').close(),discard:discardFeedback,release,question,feedback,bake,sound:b=>{unlock();setSound(!enabled);key()}};
  return {court,verdict,directFeedback(){verdict();renderFeedback()},directFilm,duck,preload,toggle:actions.sound,get sound(){return enabled},set sound(v){setSound(v)},unlock,get output(){return output},get audio(){return ctx}};
})();
