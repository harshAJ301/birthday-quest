// The host supplies nine decrypted, temporary blob URLs.
window.openEarlyChapters = async function({root,photos,original,ctx,output,scoreReady,duck,reduced,light,enabled}){
  const still=reduced.matches, abort=new AbortController(), opts={signal:abort.signal};
  const on=(target,type,fn)=>target.addEventListener(type,fn,opts);
  const clock=root.querySelector('.clock19');
  clock.querySelector('b').remove();
  const images=photos.map((src,i)=>{
    const img=new Image();
    img.src=src;
    img.alt=['Baby in blue held by an adult','Birthday hat and yellow outfit with an adult','Baby being fed in a yellow outfit',
      'A raised hand among rose petals','Baby with an adult in a red shirt','Pink hat and birthday garland',
      'Looking closely at an object in her hands',"Resting her chin and hands on her dad's head" ,'Purple and yellow outfit'][i];
    return img;
  });
  images.push(original);
  const ready=Promise.all(images.map(img=>img.decode()));
  const life=new Set();
  let raf, end;
  const done=new Promise(resolve=>end=resolve);
  const $=s=>root.querySelector(s);
  const clamp=x=>Math.min(1,Math.max(0,x)), smooth=x=>clamp(x)**2*(3-2*clamp(x));
  let score,track,trackOrigin;
  scoreReady?.then(buffer=>{if(!abort.signal.aborted)score=buffer});
  function silenceScore(){
    if(!track)return;
    const {sources,level}=track,now=ctx.currentTime;
    level.gain.cancelScheduledValues(now);
    level.gain.setTargetAtTime(0,now,.014);
    sources.forEach(src=>src.stop(now+.09));track=null;
  }
  function syncScore(){
    if(!score||paused||closing||document.hidden||!enabled()||t<5||t>=endTime)return;
    if(track)return;
    // Crossfade a reprise of the middle 30 seconds, keeping the recorded finale.
    // Schedule from film time so pausing and scrubbing preserve the mix.
    const now=ctx.currentTime,level=ctx.createGain(),sources=[];
    trackOrigin=now-t;
    level.gain.value=0;
    level.gain.setTargetAtTime(.74,now,.06);
    level.connect(output);
    function segment(start,stop,offset,first){
      if(t>=stop)return;
      const at=Math.max(start,t),when=now+at-t;
      const src=ctx.createBufferSource(),mix=ctx.createGain();
      src.buffer=score;
      const fraction=clamp((at-48)/2);
      mix.gain.setValueAtTime(first?1-fraction:fraction,when);
      if(at<48)mix.gain.setValueAtTime(1,now+48-t);
      if(at<50)mix.gain.linearRampToValueAtTime(first?0:1,now+50-t);
      src.connect(mix).connect(level);
      src.start(when,at-offset,stop-at);
      sources.push(src);
      src.onended=()=>{src.disconnect();mix.disconnect()};
    }
    segment(5,50,5,true);
    segment(48,endTime,35,false);
    track={sources,level};
  }
  function stopSounds(){
    silenceScore();
    for(const node of life){node.stop();node.disconnect()}
    life.clear();
  }
  function sound(hz,duration,volume,finish=hz,noise=false,delay=0){
    if(!enabled()||!ctx||document.hidden)return;
    const t=ctx.currentTime+delay, g=ctx.createGain(), source=noise?ctx.createBufferSource():ctx.createOscillator();
    if(noise){
      const buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate), data=buf.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=(2*Math.random()-1)*(.65+.35*Math.sin(i*.005));
      const filter=ctx.createBiquadFilter();
      filter.type='bandpass';filter.frequency.setValueAtTime(hz,t);filter.frequency.exponentialRampToValueAtTime(finish,t+duration);
      source.buffer=buf;source.connect(filter).connect(g);
    }else{
      source.frequency.setValueAtTime(hz,t);source.frequency.exponentialRampToValueAtTime(finish,t+duration);source.connect(g);
    }
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+Math.min(.012,duration/4));
    g.gain.exponentialRampToValueAtTime(.0001,t+duration);g.connect(output);
    life.add(source);source.onended=()=>{life.delete(source);g.disconnect()};
    source.start(t);source.stop(t+duration);
  }
  const tick=()=>{sound(2600,.07,.09,800,true);sound(430,.045,.035,190)};
  const bell=f=>{sound(f,.84,.038);sound(f*2.01,.44,.012);sound(f*3.93,.18,.004)};
  const paper=()=>sound(730,.37,.12,4100,true);
  on(window,'birthday-sound',()=>{if(!enabled())stopSounds()});
  on(window,'pagehide',()=>{cancelAnimationFrame(raf);stopSounds();abort.abort()});
  if(!still)await $('.snapshot19').animate([{opacity:1},{opacity:0,transform:'translateY(-18px) scale(.9)'}],{duration:380,fill:'forwards'}).finished;
  root.className='chapters';
  root.innerHTML=`<canvas aria-hidden="true"></canvas><div class="mechanism"></div>
    <div class="palace"><div class="house"><div class="stageFilm">
      <div class="screenFilm" aria-live="polite"></div>
      <div class="curtainFilm"></div><div class="curtainFilm second"></div>
    </div></div><div class="machineFilm" aria-hidden="true"><i></i><i></i><i></i><b></b></div></div>
    <div class="archiveLine"></div>
    <button data-do="sound" class="filmSound">${enabled()?'Sound on':'Sound off'}</button>
    <nav class="cinemaBar"  hidden aria-label="The Lost Film">
      <button class="prev" aria-label="Previous Photograph">‹ Prev</button>
      <button class="toggle">Pause</button><button class="next" aria-label="Next Photograph">Next ›</button>
      <button class="replay">Replay Film</button><button class="wide">Fullscreen</button>
      <button class="goHome">Back to the Present</button>
    </nav>
    <dialog aria-label="Enlarged photograph"><button>Close</button></dialog>`;
  const line=$('.archiveLine'),dial=$('.mechanism'),dialog=$('dialog');
  dial.append(clock);
  for(const x of [0.373,0.63]){
    const gears=document.createElement('div');
    gears.className='gearDisk';
    gears.style.left=(x*100)+'%';
    gears.style.backgroundPosition=(x-.048)/.904*100+'% 49%';
    clock.append(gears);
  }
  const hand=clock.querySelector('.minute19'),hour=clock.querySelector('.hour19');
  const canvas=$('canvas'),g=canvas.getContext('2d');
  function size(){canvas.width=root.clientWidth;canvas.height=root.clientHeight}
  size();on(window,'resize',size);
  const motes=Array.from({length:light?53:133},()=>[Math.random()*6.283,Math.random(),Math.random()]);
  function dust(t,burst,reverse){
    const w=canvas.width,h=canvas.height;
    g.clearRect(0,0,w,h);g.fillStyle='#ffe1a3';
    for(const [a,r,k] of motes){
      const angle=a+reverse*(.4+k), radius=(.07+r*.64)*Math.min(w,h);
      let x=w*.5+Math.cos(angle)*radius,y=h*.47+Math.sin(angle)*radius;
      if(burst>0 && k>.26){
        x=w*.5+Math.cos(angle)*burst*r*w*.56;
        y=h*.47+Math.sin(angle)*burst*r*h*.56+burst*burst*52;
      }
      g.globalAlpha=(.36+.32*Math.sin(t*3+a))*(burst?1:.65);
      g.beginPath();g.arc(x,y,k*1.7+.3,0,6.29);g.fill();
      if(burst){g.globalAlpha*=.25;g.beginPath();g.arc(x,y,4,0,6.29);g.fill()}
    }
  }
  function rotate(deg){
    hand.style.transform='rotate('+(deg-36)+'deg)';
    hour.style.transform='rotate('+(deg*.27+214)+'deg)';
    clock.style.setProperty('--drive',deg*.38+'deg');
  }
  function say(text){
    if(line.textContent===text)return;
    line.textContent=text;
    if(text)line.animate([{opacity:0,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:160});
  }
  const cues=[[0,tick],[.39,tick],[.73,tick],[1,()=>sound(195,.39,.08,67)],
    [1.28,tick],[1.42,tick],[1.61,()=>sound(720,.48,.04,124)],
    [1.68,()=>sound(190,1.47,.08,2750,true)],[2,tick],[2.21,tick],[2.38,tick],[2.52,tick],
    [3.36,()=>bell(587)],[3.65,()=>bell(880)],[4.2,()=>sound(460,1.3,.05,1500,true)],
    [5,()=>sound(220,.8,.06,105,true)],[6,()=>sound(58,1.4,.025,123)],
    [7.3,tick],[8.4,()=>sound(400,1.8,.095,1600,true)],
    ...[10,10.72,11.44].map(t=>[t,()=>sound(820,.1,.026)]),
    [12.16,()=>bell(440)],[42.4,()=>sound(280,.25,.046,690)],
    [84,()=>sound(151,.38,.026,48)],[92,()=>bell(660)],[98,()=>bell(880)]];
  const screen=$('.screenFilm'),house=$('.house'),palace=$('.palace'),machine=$('.machineFilm');
  const reels=machine.querySelectorAll('i'),curtains=root.querySelectorAll('.curtainFilm');
  const stage=$('.stageFilm'),bar=$('nav'),toggle=$('.toggle'),wide=$('.wide');
  const startTimes=[17,24,31,38.5,47,54.5,62,69.5,77,84.5],endTime=102;
  const captions=[
    ["And this is where it all started.....","Look how tiny you were 😭"],
    ["Then came the birthdays.....","And obviously, the birthday cakes. 😂"],
    ["Being the birthday girl had its own benefits.....","No need to even eat by yourself. 😂"],
    ["But apparently, someone wasn't getting her cake fast enough.....","Excuse me, where's my birthday cake? 😭😂"],
    ["And of course, everyone wanted a picture with the birthday girl. 😭😂"],
    ["Another year passed.....","And someone was ready with another birthday hat. 😂"],
    ["Look at that concentration.....","Must have been something really important. 😂"],
    ["And apparently, someone had already found her favourite seat.....","Right on her dad's head. 😭😂"],
    ["And somewhere along the way.....","Someone discovered how to pose for the camera. 😭😂"],
    ["Then came 2019.....","And somehow, all these years passed....."]
  ];
  const titles=['The Beginning','The Birthday Tradition','Special Privileges','Excuse Me?!','The Little Celebrity','Birthday Girl, Again','Very Important Work','The VIP Seat','The Little Model','Chapter 2019'];
  const frames=[
    [5.2,'The Lost Film','An old film has been discovered...'],
    [7.35,'The Lost Film'],[10,'3...'],[10.72,'2...'],[11.44,'1...'],
    [12.16,'Once upon a time.....','There was a little human named Nisha.'],
    ...startTimes.map((at,i)=>[at,i]),
    [92,'From all these childhood pics to finally turning 19.....','Time flies yrrr.....😭'],
    [97,'Anywayssss, Happyyyy Birthday once again!!',"And don't forget my treat. 😂"]
  ].sort((a,b)=>a[0]-b[0]);
  let t=0,prev=-1,current,paused=false,last=0,photo=-1,closing=false,exitTime=0,finished=false;
  function enlarge(){
    if(photo<0||closing)return;
    setPaused(true);
    dialog.append(images[photo]);dialog.showModal();
  }
  on(dialog,'click',()=>dialog.close());
  on(dialog,'close',()=>{
    responses19.film('Close enlarged photograph');
    const mount=$('.stillFilm');
    if(mount){mount.append(images[photo]);mount.focus({preventScroll:true})}
  });
  function display(frame){
    screen.className='screenFilm';
    screen.replaceChildren();
    const [,title,sub]=frame;
    if(typeof title==='number'){
      photo=title;
      screen.classList.add('photoStory');
      screen.classList.toggle('callbackFilm',photo===titles.length-1);
      screen.innerHTML='<button class="stillFilm" aria-label="Enlarge photograph"></button><div class="filmTitle"></div>';
      const img=images[photo];img.style.opacity=1;img.style.setProperty('--ratio',img.naturalWidth/img.naturalHeight);
      $('.stillFilm').append(img);$('.stillFilm').onclick=enlarge;
      $('.filmTitle').textContent=titles[photo];
      const copy=document.createElement('small');
      for(const sentence of captions[photo]){
        const row=document.createElement('span');row.textContent=sentence;copy.append(row);
      }
      screen.append(copy);
      if(!paused)paper();
    }else{
      photo=-1;
      const heading=document.createElement('div');
      heading.textContent=title;screen.append(heading);
      if(/^\d/.test(title))heading.className='leader';

      if(sub){const s=document.createElement('small');s.textContent=sub;screen.append(s)}
    }
  }
  function project(t){
    const frame=frames.findLast(f=>f[0]<=t);
    if(frame!==current){
      current=frame;
      if(frame)display(frame);else screen.replaceChildren();
    }
    const age=t-(frame?.[0]||0),next=frames.find(f=>f[0]>t);
    const fade=still||paused?1:smooth(age/.26)*smooth(((next?.[0]??Infinity)-t)/.24);
    screen.style.opacity=fade*(still?1:.985+.015*Math.sin(t*49));
    stage.style.setProperty('--splice',still?0:.7*(1-smooth(age/.6)));
    stage.style.setProperty('--travel',age<.6?age*60+'px':'0px');
    const lines=screen.querySelectorAll(photo>=0?'small span':'small');
    lines.forEach((node,i)=>{
      const offset=photo<0?1.95:i===0?.45:photo===3?3.9:3;
      node.style.opacity=paused||still?1:smooth((age-offset)/.68);
    });
    if(photo>=0&&!still){
      const p=smooth(age/4.2),enter=1-smooth(age/.5);
      $('.stillFilm').style.transform='translate('+[0,2,0,-2][photo%4]*enter+'%, '+[2,0,-2,0][photo%4]*enter+'%) scale('+(.988+.012*(photo%2?1-p:p))+')';
    }
    const leader=$('.leader');
    if(leader)leader.style.background='conic-gradient(#dfb67144 '+age*500+'deg,transparent 0)';
    house.classList.toggle('closeView',t>=15.5&&t<92);
    const moving=smooth((t-7.95)/2.05);
    house.style.transform='scale('+(still?1:1.13-.13*moving)+')';
    machine.style.transform='scale('+(still?0:1-.81*moving)+')';
    machine.style.opacity=(1-smooth((t-9.35)/.65))*smooth((t-4.9)/.85);
    const travel=Math.max(0,Math.min(t,10)-5.8);
    reels.forEach((r,i)=>r.style.rotate=(Math.min(1,travel)*travel*(i===2?-308:138))+'deg');
    machine.lastChild.style.opacity=smooth((t-6.4)*4);
    curtains.forEach(c=>c.style.transform='scaleX('+(1-smooth((t-8.2)/1.72))+')');
    if(t<10){
      say(t<5.2?'Destination: The Early Years':t<7.25?'An old film has been discovered...':t<8.98?'Previously, on Nisha...':'');
      screen.style.opacity=t>8.55?smooth((t-8.55)*2):0;
    }else say('');
    bar.hidden=t<10;
    $('.prev').disabled=t<startTimes[1];
    $('.next').disabled=t>=startTimes.at(-1);
    toggle.disabled=t>=endTime;
    if(t>=endTime)setPaused(true);
  }
  function audio(){
    if(paused)return;
    syncScore();
    for(const [at,play] of cues)if(prev<at&&at<=t&&t-at<.32)play();
    if(t>=6&&t<97&&!(t>=84&&t<84.5)&&!(t>=42.2&&t<43.9)){
      if(Math.floor(t*12)!==Math.floor(prev*12))sound(980,.038,.007,390,true);
      if(Math.floor(t*2)!==Math.floor(prev*2))sound(92,.52,.002,87);
    }
  }
  function render(){
    audio();prev=t;
    palace.style.opacity=smooth((t-4.6)/.86);
    if(t<5.2){
      canvas.style.opacity=1;bar.hidden=true;
      const jam=t>1&&t<1.68,reverse=clamp((t-1.65)/1.7);
      const burst=jam?(t-1)*1.4:t>3.31&&t<4.18?(t-3.31)*1.13:0;
      dust(t,burst,Math.min(t,1)-reverse*reverse*3.5);
      dial.style.opacity=smooth(t*3)*(1-smooth((t-3.32)*1.55));
      dial.style.transform='translateX('+(jam?Math.sin(t*85)*4:0)+'px) scale('+(.72+.28*smooth(t*2)+.18*burst)+')';
      rotate(580*clamp(t)-1840*reverse**2);
      say(t<1?'Returning to the present...':t<1.65?'Wait...':t<2.58?"That's the wrong direction.":t<3.63?'OH NO. WE WENT TOO FAR. 😭':'Destination: The Early Years');
    }else{
      dial.style.opacity=0;
      dust(t,0,t*.045);canvas.style.opacity=t<10?.64:.14;
      project(t);
    }
  }
  function schedule(){
    cancelAnimationFrame(raf);
    if(!document.hidden&&!paused&&!finished)raf=requestAnimationFrame(frame);
  }
  function frame(now){
    if(last&&now-last<(light?32:16))return schedule();
    const dt=last?Math.min(.45,(now-last)/1000):0;last=now;
    if(closing)leaveFrame(dt);
    else{t=Math.min(endTime,track&&ctx.state==='running'?ctx.currentTime-trackOrigin:t+dt);render()}
    schedule();
  }
  function setPaused(value){
    paused=value;last=0;
    toggle.textContent=value?'Play':'Pause';
    if(value){stopSounds();if(photo>=0)screen.style.opacity=1;screen.querySelectorAll('small,small span').forEach(n=>n.style.opacity=1);}
    schedule();
  }
  function seek(at,hold=false){
    if(closing)return;
    stopSounds();prev=at-.01;t=at;setPaused(hold);render();
  }
  function step(direction){
    const i=direction>0?startTimes.findIndex(at=>at>t):startTimes.findLastIndex(at=>at<(photo<0?t:startTimes[photo]));
    if(i>=0)seek(startTimes[i]+.32,paused);
  }
  function finish(){
    if(finished)return;
    finished=true;stopSounds();abort.abort();
    if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{});
    end();
  }
  function leaveFrame(dt){
    house.classList.remove('closeView');
    const old=exitTime;exitTime+=dt;
    const x=exitTime;
    screen.style.opacity=1-smooth(x/.55);
    const close=smooth(x/1.22);
    curtains.forEach(c=>c.style.transform='scaleX('+close+')');
    machine.style.opacity=close;
    machine.style.transform='scale(.5)';
    reels.forEach(r=>r.style.rotate=(360*(2*close-close*close))+'deg');
    machine.lastChild.style.opacity=1-smooth((x-.68)*3);
    palace.style.opacity=1-smooth((x-1)/.68);
    canvas.style.opacity=.85;
    const p=clamp((x-1.23)/1.59);
    if(old<1.23&&x>=1.23){root.classList.add('forwardFlash');bell(659);tick();sound(330,1.3,.064,2100,true)}
    rotate(1660*p*p);dial.style.opacity=Math.sin(Math.PI*p);
    dust(x*4,clamp((x-.9)*1.4),x*4);
    if(p>=1)finish();
  }
  on($('.goHome'),'click',()=>{
    closing=true;bar.hidden=true;stopSounds();setPaused(false);
    if(still)return finish();
    sound(1300,1.25,.065,250,true);sound(130,1,.024,44);
  });
  on(toggle,'click',()=>setPaused(!paused));
  on($('.prev'),'click',()=>step(-1));on($('.next'),'click',()=>step(1));
  on($('.replay'),'click',()=>seek(4.82));
  wide.hidden=!document.fullscreenEnabled;
  on(wide,'click',async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}
    catch{wide.hidden=true}
  });
  on(document,'fullscreenchange',()=>wide.textContent=document.fullscreenElement?'Exit fullscreen':'Fullscreen');
  on(window,'keydown',e=>{
    if(dialog.open||closing||t<10)return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();$(e.key==='ArrowRight'?'.next':'.prev').click()}
    if(e.code==='Space'&&!(e.target instanceof HTMLButtonElement)&&!toggle.disabled){e.preventDefault();toggle.click()}
  });
  on(document,'visibilitychange',()=>{last=0;if(document.hidden)stopSounds();schedule()});
  try{await ready}catch{finish();return done}
  seek(still?12.5:0,still);
  return done;
};
