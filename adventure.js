// Only the public Formspree form URL belongs here. Configure the recipient in Formspree.
const birthdayContent = {
  title:'Happy 19th Birthday!',
  message:'Wishing you a wonderful birthday filled with happiness, laughter and plenty of good cake. Have an amazing year ahead!',
  feedbackURL:'https://formspree.io/f/xoewqlzv'
};
const adventure=(()=>{
  let scene,desk,ctx,output,enabled=true,attempt,selected='',request,epoch=0;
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
    epoch++;request?.abort();request=null;scene?.remove();scene=desk=null;
    document.body.classList.remove('story-open');app.inert=false;
  }
  function mount(kind){
    dispose();document.body.classList.add('story-open');app.inert=true;
    scene=document.createElement('section');scene.className='story '+kind;scene.setAttribute('aria-label',kind==='office'?'The Official Roast Department':'The Birthday Verdict');
    scene.innerHTML='<div class="air" aria-hidden="true"></div>'+button('sound',enabled?'Sound on':'Sound off','volume')+'<div class="desk"></div>';
    document.body.append(scene);desk=$('.desk');$('.volume').setAttribute('aria-pressed',enabled);
    for(let i=0;i<(light()?7:26);i++)$('.air').insertAdjacentHTML('beforeend',`<i class="mote" style="left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:-${i*1.7}s"></i>`);
    scene.onclick=e=>{const b=e.target.closest('button[data-do]');if(!b||b.disabled)return;unlock();actions[b.dataset.do]?.(b)};
  }
  function show(html){desk.innerHTML=html;scene.scrollTop=0;desk.tabIndex=-1;desk.focus({preventScroll:true})}
  function office(){
    mount('office');attempt=0;
    $('.air').insertAdjacentHTML('beforeend','<div class="clockface"><i></i><i></i><i></i></div><div class="lampbeam"></div><div class="carriage"></div>');
    show(`<div class="plaque">${tag('Department of Unnecessary Investigations')}<h1>The Official<br>Roast Department</h1></div>
      <article class="folder"><div class="tab">FILE Nº 019</div><div class="inkmark">Confidential</div>
      <p class="lead">Your birthday celebration has been temporarily suspended.</p>
      <p>Reason: Turning 19 without sufficient evidence of maturity.</p>
      ${button('report','Open Confidential Report')}</article>`);
    note(130,.12,'triangle');for(let i=0;i<10;i++)setTimeout(()=>{if(scene?.matches('.office'))key()},470+i*65);
  }
  const rows=[['Age','19 years'],['Common sense','Under investigation'],['Maturity','Coming soon'],['Drama potential','Unlimited'],['Birthday eligibility','Questionable'],['Software version','19.0 — Bugs unresolved']];
  async function stamp(text,good=false,small=false){
    const target=$('.imprint');target.innerHTML='<img class="mallet" src="scenes/stamp.webp" alt="">';
    await wait(295);note(145,.21,'triangle',0,34,.24);key();
    target.insertAdjacentHTML('beforeend',`<b class="inkmark ${good?'approved':''} ${small?'minor':''}">${text}</b>`);
    fx(desk,[{translate:'0 0'},{translate:'2px 4px'},{translate:'-2px -1px'},{translate:'0 0'}],175);
    if(good){burst(target,true);chime()}else note(155,.31,'sawtooth',.06,76,.025);
  }
  async function report(b){
    supervisor.zone('office',true);supervisor.say('report');
    b.disabled=true;const cover=$('.folder');cover.style.transformOrigin='left';
    fx(cover,[{transform:'perspective(900px) rotateY(0)'},{transform:'perspective(900px) rotateY(-105deg)',opacity:0}],450);
    await wait(430);
    show(`<article class="paper report">${tag('Case 019   /   Internal use only')}<h2>Unnecessary Investigation</h2>
      <table><thead><tr><th>Investigation Category</th><th>Official Result</th></tr></thead><tbody></tbody></table>
      <div class="imprint"></div><div class="next" aria-live="polite"></div></article>`);
    for(const [i,[name,result]] of rows.entries()){
      $('tbody').insertAdjacentHTML('beforeend','<tr><td>'+name+'</td><td></td></tr>');
      const cell=$('tbody tr:last-child td:last-child');fx($('.carriage'),[{translate:'0'},{translate:'-10px',offset:.9},{translate:'0'}],result.length*38+240);
      for(const [j,c] of [...result].entries()){cell.textContent+=c;if(j%2===0){key();fx(cell,[{translate:'-1px 0'},{translate:'0 0'}],55)}if(!reduced.matches)await wait(38)}
      if(i===2)cell.insertAdjacentHTML('beforeend','<i class="alarm"></i>');
      if(i===3)cell.insertAdjacentHTML('beforeend','<i class="overload"></i>');
      if(i===5)fx(cell,[{color:'red',translate:'-4px'},{translate:'4px'},{translate:'-3px'},{translate:'0'}],320);
      await wait(260);
    }
    note(1020,.27);await stamp('REJECTED');$('.next').innerHTML='<p>Unfortunately, our investigation has raised more questions than answers.</p>'+button('appeal','Appeal the Decision');
  }
  const answers=['Obviously, yes.','No, but I deserve compensation.'];
  function appeal(){
    if(attempt===0){supervisor.zone('appeal',true);supervisor.say('appeal')};
    show(`<article class="paper">${tag('Form 19-B   /   Attempt '+(attempt+1)+' of 3')}<h2>Official Birthday Appeal</h2><p class="lead">Do you deserve a birthday cake?</p>
      <div class="choices">${answers.map((a,i)=>button('plead',a,'a'+i)).join('')}</div>
      <p class="reply19" role="status"></p><div class="imprint"></div></article>`);
  }
  async function plead(b){
    if(attempt>=3)return;
    $('.choices').querySelectorAll('button').forEach(x=>x.disabled=true);
    responses19.appeal(b.textContent);
    b.classList.add('picked');
    const i=attempt++,n=+b.classList.contains('a1');
    $('.reply19').textContent=i===2?'Fine. Approved out of pity.':[['Self-confidence detected. Evidence missing.',"At least you\'re self-aware. Appeal rejected."],['Repeated confidence does not qualify as evidence.','Compensation request forwarded directly to the dustbin.']][i][n];
    if(i===2)fx($('.lampbeam'),[{opacity:1},{opacity:.08},{opacity:1},{opacity:.25},{opacity:1}],520);
    await stamp(i===2?'APPROVED':'REJECTED',i===2,true);
    await new Promise(r=>setTimeout(r,1900));
    if(i<2)appeal();else approval();
  }
  async function approval(){
    responses19.approved();
    supervisor.zone('approval',true);supervisor.say('approve');
    show('<article class="paper">'+tag('Department ruling   /   Case closed')+'<h2>Notice of Approval</h2><div class="imprint"></div><div class="next" aria-live="polite"></div></article>');
    await wait(540);await stamp('BIRTHDAY APPROVED — UNFORTUNATELY',true);
    await wait(520);$('.next').innerHTML='<p>Due to budget cuts, nobody made you a cake.</p>';
    await wait(1050);$('.next').insertAdjacentHTML('beforeend','<p class="lead">Go make your own.</p><div class="admit">'+tag('Order No. 19')+'<strong>THE BIRTHDAY CAKE FACTORY</strong><br>Officially Approved Birthday Chef</div>'+button('bake',"Fine. I\'ll Make My Own Cake."));
  }
  const votes=['Surprisingly entertaining','Certified nonsense','I want my time back','The developer needs supervision'];
  const responses=['Unexpected positive feedback. Investigation reopened.','Officially certified. Certificate not included.','Refund request rejected. Time is non-refundable.','Unfortunately, the developer is operating without supervision.'];
  // Only mounted after the bakery has released its media tracks.
  let draft='',busy=false,finished=false,stopLake=()=>{},musicTimer,bus,beat=0;
  let speaking=false;
  function duck(value){speaking=value;if(bus&&ctx&&enabled)bus.gain.setTargetAtTime(value?.012:finished?.085:.055,ctx.currentTime,.15)}
  function music(){
    clearTimeout(musicTimer);
    if(!ctx||!enabled||!scene?.matches('.night')||document.hidden){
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
  function rustle(){
    if(!enabled||!ctx)return;
    const n=Math.floor(ctx.sampleRate*.34),buf=ctx.createBuffer(1,n,ctx.sampleRate),data=buf.getChannelData(0);
    for(let i=0;i<n;i++)data[i]=(Math.random()-.5)*Math.sin(Math.PI*i/n)*(.5+.5*Math.sin(i*.003));
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain();
    filter.type='bandpass';filter.frequency.value=1650;g.gain.value=.105;src.buffer=buf;src.connect(filter).connect(g).connect(output);src.start();
  }
  function lake(){
    const air=$('.air'),c=document.createElement('canvas'),g=c.getContext('2d'),bg=new Image(),lamp=new Image();
    const still=document.createElement('canvas'),s=still.getContext('2d');
    air.prepend(c);c.className='lake';bg.src='scenes/night.webp';lamp.src='scenes/lantern.webp';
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
      water=Math.max(0,Math.min(h,Math.round(top+bg.height*k*.736)));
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
        const size=Math.max(6,Math.min(w,h)*.086*l.z);
        draw(x,y,size,Math.min(1,u*4)*(.88+.07*Math.sin(t*3+l.phase)));
        if(l.z>.47)reflection(x,y,size,.39,t,'#ffbd60');
      }
      const u=Math.min(1,age/5.7),ease=u*u*(3-2*u);
      const x=w*(origin.x+.13*ease+.025*Math.sin(u*6)),y=h*(origin.y+(.095-origin.y)*(1-(1-u)**2));
      const size=h*origin.size*(1-.87*ease);
      draw(x,y,size,.96+.04*Math.sin(t*11));reflection(x,y,size*.6,.87,t,'#ffbe46');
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
    selected=draft='';busy=finished=false;
    $('.air').insertAdjacentHTML('beforeend','<div class="moonlight"></div>');
    launch=lake();music();
    show('<p class="deliveryTitle">You\'ve got one last delivery.</p>'+button('letter','<span class="mail" aria-hidden="true"><i></i><i></i><i class="wax leftwax"></i><i class="wax rightwax"></i><b class="insert"></b></span><span>Open the letter</span>','object'));
  }
  const flourish='<img class="engraving" src="scenes/filigree.svg" alt="">';
  async function letter(b){
    b.disabled=true;b.classList.add('breaking');burst(b);key();note(240,.11,'triangle',0,62);
    await wait(320);rustle();await wait(830);rustle();chime();
    show('<article class="letter reading">'+flourish+'<h2></h2><div class="prose"></div>'+button('question','Continue')+'</article>');
    $('.reading h2').textContent=birthdayContent.title;
    for(const paragraph of birthdayContent.message.split(/\r?\n\s*\r?\n/)){
      const p=document.createElement('p');p.textContent=paragraph;$('.prose').append(p);
    }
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
      ${button('feedback','Continue')}<small class="optional">Optional. You can continue without voting.</small></article>`);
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
  let queued=null,accepted=false;
  const configured=()=>/^https:\/\/formspree\.io\/f\/[a-z0-9]+$/i.test(birthdayContent.feedbackURL);
  function renderFeedback(){
    supervisor.zone('quiet');
    rustle();
    show(`<article class="letter notepaper responseForm">${tag('Correspondence   /   Optional')}
      <label for="complaints">Any complaints, compliments or suggestions for the developer?</label>
      <textarea id="complaints" rows="4" placeholder="Your note is optional" autocomplete="off" spellcheck="false"></textarea>
      <p class="included"></p>${button('back','Change answer','plain')}
      <p>Sharing sends the developer one email through Formspree with your appeal answers, bakery results, verdict, optional note, lantern status and submission time. Camera and microphone data stay on your device.</p>
      <details><summary>Review my answers</summary><pre></pre></details>
      <label class="timing"><input type="checkbox" id="afterLantern"> Wait until I finish the lantern finale to send. Closing early means nothing is sent.</label>
      <p class="when">Sending now records the lantern as pending.</p>
      <div role="status" class="delivery"></div>
      ${button('send','Share and send now')} ${button('skip','Continue without sharing','plain')}</article>`);
    $('textarea').value=draft;
    $('.included').textContent=selected?'Selected — '+selected:'No answer selected';
    $('pre').textContent=responses19.summary(selected);
    $('#afterLantern').onchange=()=>{
      const later=$('#afterLantern').checked;
      $('[data-do=send]').textContent=later?'Share after the finale':'Share and send now';
      $('.when').textContent=later?'One email will be sent when the final birthday message appears.':'Sending now records the lantern as pending.';
    };
    if(!configured()){
      $('.delivery').textContent='Sharing is unavailable. Nothing will be sent.';
      $('[data-do=send]').disabled=true;
      $('#afterLantern').disabled=true;
    }
  }
  function back(){if(!busy&&!accepted){draft=$('textarea').value;question()}}
  function send(){
    if(busy||accepted||finished||!configured())return;
    const response={answer:responses19.summary(selected),note:$('textarea').value};
    if($('#afterLantern').checked){
      queued=response;
      leaveReview(false);
    }else transmit(response,false);
  }
  async function transmit(response,finale){
    if(busy||accepted||!response)return;
    busy=true;
    const id=++epoch,controller=request=new AbortController();
    const timer=setTimeout(()=>controller.abort(),12000);
    const status=$('.delivery'),submit=$('[data-do=send],[data-do=retry]');
    const fields=scene.querySelectorAll('textarea,#afterLantern,[data-do=back],[data-do=send],[data-do=retry],[data-do=skip],[data-do=discard]');
    fields.forEach(x=>x.disabled=true);
    status.textContent='Sending your response…';
    try{
      const res=await fetch(birthdayContent.feedbackURL,{
        method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
        headers:{Accept:'application/json'},
        body:new URLSearchParams(responses19.payload(response.answer,response.note,finale)),signal:controller.signal
      });
      const data=await res.json();
      if(!res.ok||data.ok!==true||data.errors?.length)throw Error('Unconfirmed submission');
    }catch{
      if(epoch!==id)return;
      busy=false;
      fields.forEach(x=>x.disabled=false);
      submit.textContent='Retry';
      status.textContent='Formspree did not confirm receipt. Your response is still here. If the connection dropped after sending, retrying could send a second copy.';
      if(!finale)$('[data-do=skip]').textContent='Continue without sending';
      return;
    }finally{clearTimeout(timer);if(request===controller)request=null}
    if(epoch!==id)return;
    accepted=true;busy=false;queued=null;
    status.textContent='Formspree accepted your response for email delivery.';
    if(finale){$('.deliveryActions').remove();return}
    await wait(1500);
    if(epoch===id)leaveReview(false);
  }
  function skip(){if(!busy&&!accepted)leaveReview(true)}
  function leaveReview(declined){
    if(finished)return;
    epoch++;selected=draft='';finished=true;
    const input=$('textarea');if(input)input.value='';
    supervisor.goodbye(lantern,declined);
  }
  function retry(){if(queued)transmit(queued,true)}
  function discard(){
    if(busy)return;
    queued=null;$('.deliveryPanel')?.remove();
  }
  async function lantern(){
    desk.inert=true;fx(desk,[{opacity:1},{opacity:0,transform:'translateY(25px)'}],550);await wait(540);
    desk.inert=false;music();
    show('<h1 class="wish">Make one last wish.</h1>'+button('release','<span class="wick19"><img src="scenes/lantern.webp" alt=""></span><span>Click the lantern to release it.</span>','object lantern'));
  }
  async function release(b){
    supervisor.zone('quiet');
    b.disabled=true;const img=b.querySelector('img');burst(b);launch(img.getBoundingClientRect());img.parentElement.style.visibility='hidden';
    desk.classList.add('lifting');note(440,1.5);note(659,1.8,'sine',.34);note(880,2,'sine',.78);
    await wait(3400);desk.classList.remove('lifting');
    show('<div class="farewell"><h1>Happy 19th Birthday!</h1><p>Enjoy your day.</p><p>The kitchen is officially closed.</p></div>');
    if(queued){
      desk.insertAdjacentHTML('beforeend',`<div class="deliveryPanel"><p class="delivery" role="status"></p><div class="deliveryActions">${button('retry','Retry')} ${button('discard','Continue without sending','quiet')}</div></div>`);
      retry();
    }
    await wait(4600);desk.insertAdjacentHTML('beforeend',button('restart','Replay Adventure','quiet'));
  }
  function restart(){epoch++;request?.abort();selected=draft='';stopLake();location.reload()}
  window.addEventListener('pagehide',()=>{if(scene?.matches('.night')){epoch++;queued=null;request?.abort();stopLake();selected=draft='';const t=$('textarea');if(t)t.value=''}});
  window.addEventListener('pageshow',e=>{if(e.persisted&&scene?.matches('.night')){scene.remove();scene=null;verdict()}});
  const actions={report,appeal,plead,letter,vote,send,skip,release,question,feedback,back,retry,discard,restart,bake:()=>{supervisor.zone('quiet');dispose();openFactory(app)},sound:b=>{unlock();setSound(!enabled);key()}};
  return {office,verdict,duck,preload,toggle:actions.sound,get sound(){return enabled},set sound(v){setSound(v)},unlock,get output(){return output},get audio(){return ctx}};
})();
