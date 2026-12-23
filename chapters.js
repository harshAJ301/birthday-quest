// The host supplies five decrypted, temporary blob URLs.
window.openEarlyChapters = async function({root,photos,original,ctx,output,duck,reduced,light,enabled}){
  const still=reduced.matches, abort=new AbortController(), opts={signal:abort.signal};
  const on=(target,type,fn)=>target.addEventListener(type,fn,opts);
  const clock=root.querySelector('.clock19');
  clock.querySelector('b').remove();
  const images=photos.slice(0,5).map((src,i)=>{
    const img=new Image();
    img.src=src;
    img.alt=['Baby in blue held by an adult','Birthday hat and yellow outfit with an adult','A raised hand among rose petals','Pink hat and birthday garland','Purple and yellow outfit'][i];
    return img;
  });
  images.push(original);
  const ready=Promise.all(images.slice(0,5).map(img=>img.decode()));
  const life=new Set();
  let raf, end, stage='intro', page=0, turning=false, hiddenAt=0;
  const done=new Promise(resolve=>end=resolve);
  const $=s=>root.querySelector(s);
  const clamp=x=>Math.min(1,Math.max(0,x)), smooth=x=>clamp(x)**2*(3-2*clamp(x));
  function stopSounds(){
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
    <div class="coffer" aria-hidden="true"><div class="inside"></div><div class="hinge"><i></i><b></b></div>
    <div class="shine"></div><div class="faceplate"></div><div class="clasp"></div></div>
    <div class="prints"></div><div class="archiveLine" aria-live="polite"></div>
    <button class="skipTime19">Skip Animation</button>
    <div class="reader" hidden><div class="binding"><div class="albumTitle">The Early<br>Chapters</div></div>
    <nav aria-label="Album pages"><button class="prev" aria-label="Previous page">‹</button><span aria-live="polite"></span><button class="next" aria-label="Next page">›</button></nav></div>
    <dialog aria-label="Enlarged photograph"><button class="dismiss">Close</button></dialog>`;
  const reader=$('.reader'),book=$('.binding'),skip=$('.skipTime19'),line=$('.archiveLine'),box=$('.coffer'),dial=$('.mechanism'),dialog=$('dialog');
  dial.append(clock);
  for(const x of [0.373,0.63]){
    const gears=document.createElement('div');
    gears.className='gearDisk';
    gears.style.left=(x*100)+'%';
    gears.style.backgroundPosition=(x-.048)/.904*100+'% 49%';
    clock.append(gears);
  }
  const hand=clock.querySelector('.minute19'),hour=clock.querySelector('.hour19');
  const cards=images.slice(0,5).map(img=>{
    const item=document.createElement('div');item.className='archivePrint';item.append(img);$('.prints').append(item);return item;
  });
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
    [5.45,()=>{tick();sound(155,.13,.055,88)}],[5.7,()=>sound(410,.65,.046,850,true)],
    [5.87,()=>bell(554)],[6.14,()=>bell(659)],[6.39,()=>bell(880)],
    ...[587,740,880,1109,988].flatMap((f,i)=>[[6.68+i*1.51,()=>{paper();bell(f)}],[7.19+i*1.51,()=>bell(f*1.5)]]),
    [14.35,()=>bell(740)],[14.72,()=>bell(880)],[15.12,()=>bell(1175)],[15.72,paper]];
  let start=performance.now(),cue=0;
  function frame(now){
    if(stage!=='intro'||document.hidden)return;
    const t=(now-start)/1000;
    while(cue<cues.length&&t>=cues[cue][0]){if(t-cues[cue][0]<.23)cues[cue][1]();cue++}
    const jam=t>1&&t<1.68,reverse=clamp((t-1.65)/1.7);
    const burst=jam?(t-1)*1.4:t>3.31&&t<4.18?(t-3.31)*1.13:0;
    dust(t,burst,Math.min(t,1)-reverse*reverse*3.5);
    dial.style.opacity=smooth(t*3)*(1-smooth((t-3.32)*1.55));
    dial.style.transform='translateX('+(jam?Math.sin(t*85)*4:0)+'px) scale('+(.72+.28*smooth(t*2)+.18*burst)+')';
    rotate(580*clamp(t)-1840*reverse**2);
    if(t<14.03)say(t<1?'Returning to the present...':t<1.65?'Wait...':t<2.58?"That's the wrong direction.":t<3.63?'OH NO. WE WENT TOO FAR. 😭':t<4.76?'Destination: The Early Years':t<6.68?"Congratulations. You've accidentally unlocked the childhood archives. 😭😂":'');
    const enter=smooth((t-4.15)/.94),open=smooth((t-5.57)/1.02),down=smooth((t-6.49)/.7);
    box.style.opacity=enter*(1-smooth((t-13.68)/.75));
    box.style.transform=`perspective(1050px) translateY(${30-30*enter+down*root.clientHeight*.31}px) rotateY(${(1-enter)*-49}deg) scale(${.77+enter*.23-down*.45})`;
    $('.hinge').style.transform='rotateX('+(118*(1-open))+'deg)';
    $('.clasp').style.transform='rotateX('+(-146*smooth((t-5.33)/.46))+'deg)';
    $('.shine').style.opacity=open*(1-.63*down);
    const gather=smooth((t-14.22)/1.52);
    cards.forEach((card,i)=>{
      const p=(t-6.65-i*1.51)/1.51;
      const stack=smooth((p-.74)/.26),rise=smooth(p/.38);
      if(p<0){card.style.visibility='hidden';return}
      card.style.visibility='visible';
      const x=(i-2)*Math.min(9,root.clientWidth*.009)*stack;
      const y=(1-rise)*root.clientHeight*.37-stack*root.clientHeight*.277;
      const scale=.21+.79*rise-.74*stack;
      card.style.opacity=clamp(p*11)*(1-smooth((t-15.43)/.43))*(1-stack*(1-gather)*.88);
      card.style.transform=`translate(${x*(1-gather)}px,${y*(1-gather)}px) scale(${scale+gather*.39}) rotateX(${(1-rise)*58}deg) rotateZ(${([3,-4,2,-2,3][i]*(2-rise)+stack*(i-2)*9)*(1-gather)}deg)`;
      card.style.zIndex=i+1;
      card.firstChild.style.opacity=smooth((p-.07)/.32);
    });
    if(t>14.03){
      line.innerHTML ||= '<em>Nisha — The Early Editions</em>Before 19 years of software updates. 😭😂';
      root.classList.add('gathering');
    }
    if(t>=16.34)return album();
    raf=requestAnimationFrame(frame);
  }
  on(document,'visibilitychange',()=>{
    if(document.hidden){hiddenAt=performance.now();stopSounds();cancelAnimationFrame(raf)}
    else if(stage==='intro'){start+=performance.now()-hiddenAt;raf=requestAnimationFrame(frame)}
  });
  function album(){
    if(stage!=='intro')return;
    stage='album';cancelAnimationFrame(raf);stopSounds();duck(false);
    root.className='chapters readingAlbum';reader.hidden=false;
    for(const item of [skip,box,line,$('.prints'),canvas])item.remove();
    dial.hidden=true;
    showPage(0);
    $('.next').focus({preventScroll:true});
  }
  function enlarge(img){
    dialog.append(img);dialog.showModal();
    onClose=()=>{ $('.mountPhoto').append(img);$('.mountPhoto').focus({preventScroll:true}) };
  }
  let onClose;
  on(dialog,'close',()=>onClose?.());
  on(dialog,'click',()=>dialog.close());
  function showPage(n){
    page=n;
    book.querySelector('.leaf')?.remove();
    book.classList.toggle('closed',!n);
    $('.prev').disabled=n===0;
    $('.next').disabled=n===7;
    $('nav span').textContent=n===0?'Open album':n===7?'The End':n+'  /  6';
    if(!n)return;
    const leaf=document.createElement('div');leaf.className='leaf';
    if(n===7){
      leaf.innerHTML='<p>19 years of updates later...</p><p>And somehow, adulthood has arrived. 😭😂</p><button class="goHome">Okay, seriously. Back to the present.</button>';
      leaf.lastChild.onclick=leave;
    }else{
      leaf.innerHTML='<small>The Early Chapters</small><button class="mountPhoto" aria-label="Enlarge photograph '+n+'"></button><i>Tap to enlarge</i>';
      const img=images[n-1];img.style.opacity=1;
      leaf.children[1].append(img);leaf.children[1].onclick=()=>enlarge(img);
    }
    book.append(leaf);
  }
  async function turn(to){
    if(turning||stage!=='album'||dialog.open||to<0||to>7||to===page)return;
    turning=true;paper();
    const forward=to>page;
    const old=book.cloneNode(false);
    while(book.firstChild)old.append(book.firstChild);
    book.append(old.querySelector('.albumTitle').cloneNode(true));
    old.inert=true;old.setAttribute('aria-hidden','true');
    old.classList.add('turningLeaf');reader.append(old);
    showPage(to);
    const moving=forward?old:book;
    if(!forward)book.style.zIndex=3;
    const frames=[{transform:'rotateY(0deg)',filter:'brightness(1)'},{transform:'rotateY(-47deg) skewY(2deg)',filter:'brightness(.83)',offset:.58},{transform:'rotateY(-93deg)',filter:'brightness(.55)'}];
    if(!still)await moving.animate(frames,{duration:435,direction:forward?'normal':'reverse',easing:'ease-in-out'}).finished;
    old.remove();book.style.zIndex='';turning=false;
  }
  async function leave(){
    if(stage!=='album'||turning)return;
    stage='exit';duck(true);stopSounds();paper();
    $('nav').hidden=true;
    if(!still)await book.animate([{transform:'rotateY(0)'},{transform:'rotateY(-88deg)'}],{duration:350}).finished;
    showPage(0);sound(153,.28,.067,48);
    if(!still)await book.animate([{transform:'rotateY(-88deg)'},{transform:'rotateY(0)'},{opacity:0,transform:'translateY(-40px) scale(.7)'}],{duration:740}).finished;
    reader.hidden=true;dial.hidden=false;root.append(canvas);size();
    if(!still)root.classList.add('forwardFlash');
    if(!still)await new Promise(resolve=>{
      const t0=performance.now();
      function forward(now){
        const p=clamp((now-t0)/1590);
        rotate(1660*p*p);dial.style.opacity=Math.sin(Math.PI*p);
        dust(p*4,p,p*4);
        if(p<1)requestAnimationFrame(forward);else resolve();
      }
      bell(659);tick();sound(330,1.3,.064,2100,true);requestAnimationFrame(forward);
    });
    stopSounds();abort.abort();end();
  }
  on($('.next'),'click',()=>turn(page+1));on($('.prev'),'click',()=>turn(page-1));
  on(book,'click',()=>{if(!page)turn(1)});
  let touch;
  on(book,'touchstart',e=>touch=e.touches[0]);
  on(book,'touchend',e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.25)turn(page+(dx<0?1:-1));
    touch=null;
  });
  on(window,'keydown',e=>{
    if(dialog.open||stage!=='album')return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(page+(e.key==='ArrowRight'?1:-1))}
  });
  skip.onclick=album;
  try{await ready}catch{stopSounds();abort.abort();return}
  start=performance.now();
  if(still)album();else if(stage==='intro')raf=requestAnimationFrame(frame);
  return done;
};
