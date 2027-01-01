// Page-local only. No input values, URLs, media or pointer data in the action log.
const responses19 = (() => {
  const answers = [], rounds = [];
  const actions = [];
  let recording=true;
  function record(section,label){
    if(!recording || !label)return;
    const text=section+' — '+label;
    const last=actions.at(-1);
    if(last?.text===text)last.count++;
    else actions.push({text,count:1});
  }
  function film(label){
    const title=document.querySelector('.chapters .filmTitle')?.textContent;
    record('The Lost Film',label+(title?' · '+title:''));
  }
  const areas=[
    ['.recommend','Mobile recommendation'],['.chapter,#entrySound,.breakSeal','Invitation'],
    ['#supervisor','Assistant'],['.court','Birthday Court'],['.front.award','Certificate'],
    ['.factory-screen,.front','Bakery'],['.almostEnd','Fake ending'],
    ['.time19,.return2026','2019 reveal'],['.responseForm','Feedback'],
    ['.ballot','Birthday Verdict'],['.night','Birthday letter'],['.theatre19','Cat performance']
  ];
  // Capture before handlers replace the scene or build the submission.
  document.addEventListener('click',event=>{
    const b=event.target.closest?.('button,#supervisor summary');
    if(!recording||!b||b.closest('.voiceOption')||b.disabled||b.closest('[inert]'))return;
    let label=b.getAttribute('aria-label')||b.textContent.trim().replace(/\s+/g,' ');
    if(b.closest('.chapters')){
      if(!b.closest('dialog'))film(label);
      return;
    }
    const area=areas.find(([selector])=>b.closest(selector));
    if(!area)return;
    if(b.closest('.quip'))label='Dismiss comment';
    if(b.dataset.do==='letter')label='Open envelope';
    if(b.dataset.do==='vote')label=(b.ariaPressed==='true'?'Deselect ':'Select ')+label;
    if(b.dataset.do==='bake')label="Fine. Let's Make a Cake.";
    if(b.matches('.sound,.volume,.volume19,.endVolume,#entrySound'))label='Toggle sound (was '+label+')';
    record(area[1],label);
  },true);
  document.addEventListener('change',({target})=>{
    if(target.matches('#supervisor input[type=checkbox]'))
      record('Assistant',target.parentElement.textContent.trim()+' '+(target.checked?'on':'off'));
  });
  let result = 'Pending';
  function round() {
    const game = { controls:new Set(), stages:new Set(), lighting:new Set(),
      blowing:'Not completed', shape:'Not selected', icing:[], toppings:[],
      completed:false, certificate:false };
    rounds.push(game);
    return game;
  }
  let game = round();
  const list = values => [...values].join(', ') || 'None';
  const yes = value => value ? 'Yes' : 'No';
  function summary(verdict) {
    const report = ['Player: Nisha', '', 'Birthday Court',
      ...[0,1,2].map(i=>'Case '+['One','Two','Three'][i]+' selected verdict: '+(answers[i] || 'None')),
      'Courtroom completion status: '+result];
    rounds.forEach((g,i) => {
      const counts = new Map();
      for(const name of g.toppings) counts.set(name,(counts.get(name)||0)+1);
      report.push('', 'Birthday Cake Factory' + (rounds.length>1?' — round '+(i+1):''),
        'Control method: '+list(g.controls), 'Completed stages: '+list(g.stages),
        'Cake shape: '+g.shape, 'Frosting: '+list(g.icing.map((name,j)=>'Tier '+(j+1)+' — '+name)),
        (g.skipped?'Collected before shortcut: ':'Selected toppings: ')+list([...counts].map(([name,n])=>name+' × '+n)),
        'Candle lighting: '+list(g.lighting), 'Candle blowing: '+g.blowing,
        'Cake completed: '+(g.skipped?'Automatically via Skip Cake Making':yes(g.completed)), 'Certificate earned: '+yes(g.certificate));
    });
    return report.concat('', 'Birthday Verdict','Selected answer: '+(verdict || 'Skipped')).join('\n');
  }
  function payload(answer, note, shareActions=false) {
    const written = note.length > 0;
    const time = new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'long',timeStyle:'medium'});
    return {
      subject:'Birthday Adventure — New Response',
      message:[answer,...(shareActions?['','Buttons and game actions in order',
        ...actions.map(({text,count},i)=>(i+1)+'. '+text+(count>1?' × '+count:''))]:[]),
        '','Written Feedback',written?note:'(Skipped)','','Experience Status',
        'Written feedback skipped: '+yes(!written),
        'Submission date and time: '+time+' IST'].join('\n')
    };
  }
  return {
    film,
    bakery(label){record('Bakery',label)},
    submitted(){recording=false;actions.length=0},
    courtAnswer(index,answer){answers[index]=answer},
    courtComplete(){result='Completed'},
    replay(){game=round()},
    control(mode){game.controls.add(mode==='camera'?'Camera':'Manual')},
    stage(name){game.stages.add(name)},
    design(shape,icing,toppings){Object.assign(game,{shape,icing,toppings})},
    lit(){game.lighting.add('Automatic')},
    skipCake(){game.skipped=true},
    blown(method){game.blowing=method;record('Bakery','Candles extinguished · '+method)},
    cake(){game.completed=true},
    certificate(){game.certificate=true},
    summary,payload
  };
})();
