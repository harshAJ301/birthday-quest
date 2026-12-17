// The hearing owns one appearance, one cancellable cue at a time and no media inputs.
window.birthdayCourt = function(desk, judge={}) {
  const stage=desk.parentElement, reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const {opening,cases,conclusion,delivery}=window.trialScript;
  const item=n=>`<i class="exhibit" aria-hidden="true" style="--x:${n%4*100/3}%;--y:${Math.floor(n/4)*100/3}%"></i>`;
  desk.innerHTML=`
    <div class="tracking" aria-hidden="true">
      <div class="chamber"></div><div class="beam"></div>
      <div class="magistrate"><img class="tail" src="tribunal/tail.webp" alt="">
        <div class="performer"></div><div class="papers">${item(9)}</div>
        <div class="business"></div><div class="marks"></div>
      </div>
    </div>
    <div class="portals" aria-hidden="true"><i></i><i></i></div>
    <div class="docket"></div><div class="heading"></div><div class="record"></div>
    <div class="jury"></div>
    <div class="spoken" role="status"></div>
    <div class="transport"><button class="advanceLine">Next line</button><button class="courtSkip">Skip to verdict</button></div>
    <div class="sweep"></div>`;
  const get=s=>desk.querySelector('.'+s);
  const judgeBox=get('magistrate'), actor=get('performer'), heading=get('heading'), jury=get('jury');
  const sound=trialScore(()=>judge.visible && judge.audible());
  const rig=judge.visible?trialActor(actor,judge.mouth,reduced):null;
  const caption=get('spoken'), record=get('record'), transport=get('transport');
  const ctl=new AbortController(), opts={signal:ctl.signal};
  let skip=false, next, delays=[], index=-1;
  const wait=ms=>new Promise(resolve=>delays.push(setTimeout(resolve,ms)));
  const later=(ms,fn)=>delays.push(setTimeout(fn,ms));
  function clear(){
    delays.forEach(clearTimeout);delays=[];
    desk.getAnimations({subtree:true}).forEach(a=>{if(a.id==='cue')a.cancel()});
  }
  function endLine(all){
    if(!next)return;
    skip=all;
    judge.stopSound();sound.stop();clear();next();
  }
  function disable(){
    judgeBox.hidden=true;
    rig?.stop();endLine(true);
  }
  judgeBox.hidden=!judge.visible;
  if(judge.visible){
    judgeBox.dataset.scene='court';
    judge.show.addEventListener('change',disable,opts);
    judge.bank('trial0');
  }
  const quiet=()=>{if(!judge.audible())sound.stop()};
  window.addEventListener('birthday-sound',quiet,opts);
  document.addEventListener('visibilitychange',quiet,opts);
  document.addEventListener('change',quiet,opts);
  get('courtSkip').onclick=()=>endLine(true);
  get('advanceLine').onclick=()=>endLine(false);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&next&&!document.querySelector('#supervisor details[open]'))endLine(true);
  },opts);
  function move(node,frames,duration=650,delay=0){
    if(!reduced)node.animate(frames,{duration,delay,id:'cue',easing:'ease-in-out',fill:'both'});
  }
  function business(action){
    const props=get('business');
    const items={drawer:8,throw:15,file:9,spill:9,roll:10,plan:4,chaos:4,laptop:5,
      biscuit:1,take:1,reveal:8,button:7,mail:11,post:11,pen:2,book:6,seize:8};
    props.innerHTML=action in items?item(items[action]):'';
    if(['turn','review','spill','flip','file','plan'].includes(action)){
      for(let i=0;i<(action==='spill'?7:2);i++){
        const page=document.createElement('img');page.src='scenes/prop-sheet.webp';page.alt='';
        props.append(page);
        move(page,[{transform:'rotateX(62deg)'},{transform:'rotateY(90deg) translateY(-70%)'},
          {transform:'translate('+(-125+i*52)+'%,'+(action==='spill'?320:0)+'%) rotate('+(i*45-65)+'deg)',opacity:0}],740,i*75);
      }
    }
    if(action==='order'){
      later(330,()=>rig.pose(9));
      later(840,()=>{rig.pose(10);sound.cue('crack');move(desk,[{translate:'0 -5px'},{translate:'0 3px'},{translate:'0'}],190)});
    }
    if(action==='remove')later(490,()=>rig.pose(1));
    if(action==='seize')later(760,()=>rig.pose(16));
    if(action==='post'){
      get('portals').classList.add('delivery');
      later(980,()=>get('portals').classList.remove('delivery'));
    }
    if(action==='throw')move(props,[{transform:'translate(0,0)'},{transform:'translate(260%,-130%) rotate(160deg)'},{transform:'translate(420%,340%) rotate(395deg)',opacity:0}],820);
    if(action==='take')move(props,[{transform:'translate(0,0)'},{transform:'translate(-162%,-135%) scale(.5)'},{opacity:0,transform:'translate(-200%,40%)'}],920);
    if(action==='stamp'||action==='seize'){
      const delay=action==='stamp'?310:1120;
      later(delay,()=>{
        sound.cue(action);
        const mark=document.createElement('b');
        mark.textContent=action==='seize'?'CONFISCATED':index===1?'CLOSED':'APPROVED';
        const marks=get('marks');marks.append(mark);
        mark.style.rotate=(marks.children.length*14-26)+'deg';
        move(mark,[{scale:2,opacity:0},{scale:.92},{scale:1}],210);
      });
    }
    if(['jump','heaven','awake'].includes(action))move(actor,[{translate:'0 6%'},{translate:'0 -13%',rotate:'-4deg'},{translate:'0'}],490);
    if(['sigh','down','lean','relax'].includes(action))move(actor,[{rotate:'0deg'},{rotate:'5deg',translate:'0 4%'},{rotate:'0deg'}],1250);
    if(action==='button')props.innerHTML=item(8)+item(7);
    if(action==='freeze')stage.classList.add('hush');
    if(action==='heaven')stage.classList.replace('hush','blessed');
    if(action==='pending')certificate();
    if(action==='flip')move(record,[{rotate:'y 0deg'},{rotate:'y 93deg'},{rotate:'y 0deg'}]);
    if(action==='post')stage.classList.remove('certified');
  }
  function certificate(){
    stage.classList.add('certified');
    record.innerHTML=`<div>THE BIRTHDAY COURT</div><small>OFFICIAL VERDICT · CHAPTER XIX</small>
      <img src="scenes/justice.webp" alt=""><span>Birthday Celebration:</span><strong>APPROVED</strong>
      <p>Developer: Under Supervision<br>Judicial Qualifications: Questionable<br>Cat's Salary: <b>Pending</b></p>`;
  }
  function title(n){
    index=n;
    stage.dataset.case=n+1;
    get('docket').innerHTML=n<3?`<small>CASE 00${n+1}</small><div>${cases[n][0]}</div><em>Jury · Nisha</em>`:'';

    heading.innerHTML=n<3?`<small>Case 00${n+1} &nbsp; / &nbsp; Birthday Court</small><h2>${cases[n][0]}</h2>`:'';
    get('marks').replaceChildren();
    stage.classList.remove('blessed','hush');
    if(!judgeBox.hidden)judge.bank('trial'+(n+1));
  }
  async function line(raw){
    if(skip||judgeBox.hidden)return;
    const [,id,action,text]=raw.match(/^(\d+) (\w+) (.+)$/);
    const interrupted=new Promise(resolve=>next=resolve);
    desk.dataset.action=action;
    rig.pose(+id);
    caption.textContent=text;
    if(!['seize','stamp','thunder'].includes(action))sound.cue(action);
    business(action);
    const slip={file:'CONFIDENTIAL',slip:'SALARY · UNPAID',rule:'FINAL RULING',read:'DELIVERY CANCELLED'};
    actor.dataset.note=slip[action]||'';

    const take=trialTakes[text];
    const hold=({order:820,read:1100,thunder:450,invert:580,freeze:450,eyes:210,look:180})[action]??(text==='A biscuit?'?950:55);
    const normal=async()=>{
      await Promise.all([judge.speak(text,take),wait(Math.max(820,Math.min(3100,text.length*46)))]);
      if(next!==resolveCue)return;
      if(action==='thunder')sound.cue('thunder');
      await wait(hold);
    };
    const resolveCue=next;
    await Promise.race([normal(),interrupted]);
    next=null;clear();get('portals').classList.remove('delivery');
  }
  async function play(script){
    for(const row of script.trim().split('\n')){
      if(skip||judgeBox.hidden)break;
      await line(row);
    }
  }
  function intro(){
    if(reduced||judgeBox.hidden)return;
    sound.cue('doors');
    const interrupt=new Promise(resolve=>next=resolve);
    return Promise.race([wait(1970),interrupt]).then(()=>{clear();next=null});
  }
  async function scene(n,reaction){
    skip=false;
    jury.replaceChildren();
    stage.classList.remove('deciding');
    transport.hidden=judgeBox.hidden;
    get('courtSkip').textContent=n===3?'Skip to bakery':'Skip to decision';
    if(!n){
      rig?.pose(0);
      await intro();
      get('portals').classList.add('opened');
      await play(opening);
    }else await play(reaction);
    title(n);
    if(n<3)await play(cases[n][1]);
    else {await play(conclusion);await play(delivery)}
    transport.hidden=true;caption.textContent='';
    actor.dataset.note='';
    desk.dataset.action='still';
    get('business').replaceChildren();
    get('marks').replaceChildren();
    if(!judgeBox.hidden)rig.pose(n===3?3:4);
    if(n===3){
      responses19.courtComplete();
      if(!record.hasChildNodes())certificate();
      stage.classList.add('certified','ready');
      jury.innerHTML=`<button data-do="bake">${item(7)}Fine. Let's Make a Cake.</button>`;
    }else{
      stage.classList.add('deciding');
      jury.innerHTML='<em>Your ruling, Nisha</em><div class="rulings"></div>';
      const choices=get('rulings');
      for(const [label,prop,reply] of cases[n][2]){
        const b=document.createElement('button');
        b.innerHTML=item(prop)+'<span>'+label+'</span>';
        b.onclick=()=>{
          if(!b.isConnected)return;
          responses19.courtAnswer(n,label);
          scene(n+1,reply);
        };
        choices.append(b);
      }
    }
    jury.querySelector('button').focus({preventScroll:true});
  }
  scene(0);
  return async()=>{
    ctl.abort();clear();sound.stop();
    if(!judgeBox.hidden)rig.pose(17);
    stage.classList.remove('certified','ready');stage.classList.add('transforming');
    if(!reduced){
      sound.cue('press');await wait(340);sound.cue('scan');await wait(1310);
    }
    rig?.stop();sound.stop();clear();
  };
};
