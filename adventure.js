// Edit the letter here. Only configure a public HTTPS POST endpoint you control.
// It must accept JSON {answer, message} and return HTTP 2xx JSON {ok:true} after saving.
const birthdayContent = {
  title:'Happy 19th Birthday!',
  message:'Wishing you a wonderful birthday filled with happiness, laughter and plenty of good cake. Have an amazing year ahead!',
  feedbackURL:''
};
const adventure=(()=>{
  let scene,desk,ctx,enabled=false,attempt,selected='',request,epoch=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),light=()=>reduced.matches||navigator.hardwareConcurrency<=4||navigator.connection?.saveData;
  const $=s=>scene.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,reduced.matches?Math.min(ms,240):ms));
  const button=(id,text,cls='')=>`<button data-do="${id}" class="${cls}">${text}</button>`;
  const tag=t=>'<div class="folio">'+t+'</div>';
  const fx=(node,frames,ms)=>{if(!reduced.matches)node.animate(frames,{duration:ms,easing:'ease-in-out'})};
  function unlock(){try{ctx??=new AudioContext();ctx.resume().catch(()=>{})}catch{}}
  function note(f,d=.09,type='sine',delay=0,end=f,vol=.065){
    if(!enabled||!ctx)return;
    const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);
    g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+d);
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
    show(`<article class="paper">${tag('Form 19-B   /   Attempt '+(attempt+1)+' of 3')}<h2>Official Birthday Appeal</h2><p class="lead">Do you deserve a birthday cake?</p>
      <div class="choices">${answers.map((a,i)=>button('plead',a,'a'+i)).join('')}</div>
      <p class="reply19" role="status"></p><div class="imprint"></div></article>`);
  }
  async function plead(b){
    if(attempt>=3)return;
    $('.choices').querySelectorAll('button').forEach(x=>x.disabled=true);
    b.classList.add('picked');
    const i=attempt++,n=+b.classList.contains('a1');
    $('.reply19').textContent=i===2?'Fine. Approved out of pity.':[['Self-confidence detected. Evidence missing.',"At least you\'re self-aware. Appeal rejected."],['Repeated confidence does not qualify as evidence.','Compensation request forwarded directly to the dustbin.']][i][n];
    if(i===2)fx($('.lampbeam'),[{opacity:1},{opacity:.08},{opacity:1},{opacity:.25},{opacity:1}],520);
    await stamp(i===2?'APPROVED':'REJECTED',i===2,true);
    await new Promise(r=>setTimeout(r,1900));
    if(i<2)appeal();else approval();
  }
  async function approval(){
    show('<article class="paper">'+tag('Department ruling   /   Case closed')+'<h2>Notice of Approval</h2><div class="imprint"></div><div class="next" aria-live="polite"></div></article>');
    await wait(540);await stamp('BIRTHDAY APPROVED — UNFORTUNATELY',true);
    await wait(520);$('.next').innerHTML='<p>Due to budget cuts, nobody made you a cake.</p>';
    await wait(1050);$('.next').insertAdjacentHTML('beforeend','<p class="lead">Go make your own.</p><div class="admit">'+tag('Order No. 19')+'<strong>THE BIRTHDAY CAKE FACTORY</strong><br>Officially Approved Birthday Chef</div>'+button('bake',"Fine. I\'ll Make My Own Cake."));
  }
  const votes=['Surprisingly entertaining','Certified nonsense','I want my time back','The developer needs supervision'];
  const responses=['Unexpected positive feedback. Investigation reopened.','Officially certified. Certificate not included.','Refund request rejected. Time is non-refundable.','Unfortunately, the developer is operating without supervision.'];
  function verdict(){
    mount('night');selected='';
    show(tag('The Birthday Verdict')+'<h1>One last thing...</h1>'+button('letter','<span class="mail"><i></i><i></i><i class="wax leftwax"></i><i class="wax rightwax"></i></span><span>Open the letter</span>','object'));
  }
  async function letter(b){
    b.disabled=true;b.classList.add('breaking');burst(b);key();await wait(720);chime();
    show(`<article class="letter"><div class="greeting">${tag('The Birthday Verdict')}<h2></h2><p></p></div>
      <div class="survey"><strong>How much brain damage did this website cause?</strong>
      <div class="votes">${votes.map(v=>button('vote',v)).join('')}</div>
      <div class="response" aria-live="polite"></div>
      <label for="complaints">Any complaints, compliments or suggestions for the developer?</label>
      <textarea id="complaints" maxlength="4000" placeholder="Write anything you want..." autocomplete="off" spellcheck="false"></textarea>
      <div role="status" class="delivery">${birthdayContent.feedbackURL?'Optional. Only Submit sends your answer and note.':'Delivery isn’t connected. Nothing will be sent. Skip to continue.'}</div>
      ${button('send','Submit Feedback')} ${button('skip','Skip','plain')}</div></article>`);
    $('.greeting h2').textContent=birthdayContent.title;$('.greeting p').textContent=birthdayContent.message;
    $('.votes').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));
  }
  function vote(b){
    selected=b.textContent;const i=votes.indexOf(selected);
    $('.votes').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
    $('.response').innerHTML='<span class="reaction r'+i+'">'+['Reopened','Certified','Refund denied','Warning'][i]+'</span> '+responses[i];
    if(!i){burst($('.response'));chime()}else note([0,115,210,480][i],.17,'triangle',0,80);
  }
  async function send(b){
    const message=$('textarea').value.trim(),status=$('.delivery'),url=birthdayContent.feedbackURL;
    if(!url){status.textContent='Feedback could not be sent. No destination is configured. Choose Skip to continue.';return}
    if(!message&&!selected){status.textContent='Choose an answer, write a note, or simply skip.';return}
    const id=epoch;request=new AbortController();const timer=setTimeout(()=>request?.abort(),10000);
    const fields=scene.querySelectorAll('.votes button,textarea,[data-do=send]');fields.forEach(x=>x.disabled=true);status.textContent='Sending…';
    try{
      if(new URL(url).protocol!=='https:')throw Error();
      const res=await fetch(url,{method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body:JSON.stringify({answer:selected,message}),signal:request.signal});
      if(!res.ok||(await res.json()).ok!==true)throw Error();
      if(epoch!==id)return;status.textContent='Feedback received. Thank you!';await wait(1100);if(epoch===id)skip();
    }catch{if(epoch===id){status.textContent='Delivery could not be confirmed. Retry or skip.';fields.forEach(x=>x.disabled=false)}}
    finally{clearTimeout(timer)}
  }
  async function skip(){
    epoch++;request?.abort();selected='';desk.inert=true;fx(desk,[{opacity:1},{opacity:0,filter:'brightness(.5)'}],470);await wait(460);desk.inert=false;
    show(button('release','<img src="scenes/lantern.webp" alt=""><span>Release the lantern</span>','object lantern'));
  }
  async function release(b){
    b.disabled=true;b.classList.add('rising');chime();burst(b);
    for(let i=0;i<(light()?5:15);i++){
      const x=i%2?76+(i*7)%19:2+(i*11)%19;
      $('.air').insertAdjacentHTML('beforeend',`<img alt="" class="skyfire" src="scenes/lantern.webp" style="left:${x}%;width:min(${24+i%5*12}px,10vw);--lift:-${27+(i*13)%42}vh;animation-delay:${i*.19}s"><i class="glint" style="left:${x}%;bottom:${6+i%6*3}%"></i>`);
    }
    await wait(2300);show('<div class="farewell"><h1>Happy 19th Birthday!</h1><p>Enjoy your day. The kitchen is officially closed.</p></div>');
    await wait(2400);desk.insertAdjacentHTML('beforeend',button('restart','Replay Adventure','quiet'));
  }
  const actions={report,appeal,plead,letter,vote,send,skip,release,restart:()=>location.reload(),bake:()=>{dispose();openFactory(app)},sound:b=>{unlock();enabled=!enabled;b.textContent=enabled?'Sound on':'Sound off';b.setAttribute('aria-pressed',enabled);key()}};
  return {office,verdict,preload,toggle:actions.sound,get sound(){return enabled},set sound(v){enabled=v},get audio(){return ctx}};
})();
