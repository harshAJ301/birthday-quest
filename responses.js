// Only these game summaries enter the report. Keep them in this page's memory.
const responses19 = (() => {
  const appeals = [], rounds = [];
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
    const report = ['Player: Nisha', '', 'Official Roast Department',
      'First selected answer: ' + (appeals[0] || 'None'),
      'Second selected answer: ' + (appeals[1] || 'None'),
      'Additional attempts: ' + (appeals.slice(2).map((a,i)=> (i+3)+'. '+a).join(' | ') || 'None'),
      'Appeal attempts: ' + appeals.length, 'Final result: ' + result];
    rounds.forEach((g,i) => {
      const counts = new Map();
      for(const name of g.toppings) counts.set(name,(counts.get(name)||0)+1);
      report.push('', 'Birthday Cake Factory' + (rounds.length>1?' — round '+(i+1):''),
        'Control method: '+list(g.controls), 'Completed stages: '+list(g.stages),
        'Cake shape: '+g.shape, 'Frosting: '+list(g.icing.map((name,j)=>'Tier '+(j+1)+' — '+name)),
        'Selected toppings: '+list([...counts].map(([name,n])=>name+' × '+n)),
        'Candle lighting: '+list(g.lighting), 'Candle blowing: '+g.blowing,
        'Cake completed: '+yes(g.completed), 'Certificate earned: '+yes(g.certificate));
    });
    return report.concat('', 'Birthday Verdict','Selected answer: '+(verdict || 'Skipped')).join('\n');
  }
  function payload(answer, note, completed) {
    const written = note.length > 0;
    const time = new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'long',timeStyle:'medium'});
    return {
      subject:'Birthday Adventure — New Response',
      message:[answer,'','Written Feedback',written?note:'(Skipped)','','Experience Status',
        'Written feedback skipped: '+yes(!written),
        'Lantern finale: '+(completed?'Completed':'Pending at submission'),
        'Submission date and time: '+time+' IST'].join('\n')
    };
  }
  return {
    appeal(answer){appeals.push(answer)},
    approved(){result='Approved'},
    replay(){game=round()},
    control(mode){game.controls.add(mode==='camera'?'Camera':'Manual')},
    stage(name){game.stages.add(name)},
    design(shape,icing,toppings){Object.assign(game,{shape,icing,toppings})},
    lit(mode){game.lighting.add(mode==='camera'?'Camera hand gesture':'Manual hover or touch')},
    blown(method){game.blowing=method},
    cake(){game.completed=true},
    certificate(){game.certificate=true},
    summary,payload
  };
})();
