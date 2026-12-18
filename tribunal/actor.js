// Court cues retain their timing. All of the judge's expressions, breathing,
// tail and audio-driven jaw come from the same atlas player as the other scenes.
window.trialActor = function(host, act, reduced, item) {
  const poses = [
    'shake','shock','neutral','neutral','side','flat','yawn','clap','palm',
    'point','point','side','flat','point','flat','clap','point','point'
  ];
  const expressions = {
    look:'flat', adjust:'neutral', remove:'neutral', eyes:'neutral', close:'flat',
    thunder:'side', money:'fold', down:'shake', dread:'smug', slow:'side',
    chaos:'shock', rub:'clap', jump:'shock', heaven:'laugh', glory:'approve',
    relax:'smug', lean:'smug', freeze:'shock', pending:'shock', sigh:'roll',
    disbelief:'roll', wide:'side', drawer:'point', reveal:'point', turn:'flat',
    take:'smug', review:'flat', flip:'flat', button:'smug', plan:'side'
  };
  const lens = {
    neutral:[50,34],flat:[51,34],side:[56,34],palm:[53,36],laugh:[54,30],
    clap:[53,29],shake:[52,43],shock:[51,31],yawn:[50,26],roll:[51,30],
    fold:[52,35],smug:[55,30],approve:[53,32],point:[43,33]
  };
  host.innerHTML = '<div class="judgeBody"><div></div><img class="judgeSpecs" src="scenes/prop-glasses.webp" alt=""></div><div class="judgeHands"></div>';
  const [body, hands] = host.children;
  const [drawing, glasses] = body.children;
  const img = name=>`<img src="scenes/${name}.webp" alt="">`;
  let stopped=false;
  function animate(el,frames,ms,delay=0){
    if(!reduced) el.animate(frames,{duration:ms,delay,fill:'both',easing:'ease-in-out'});
  }
  function hold(markup,kind){
    hands.className='judgeHands '+kind;
    hands.innerHTML=markup;
  }
  function pose(id){
    if(stopped)return;
    const cue=host.closest('.desk').dataset.action || 'sleep';
    const face=id===17?'point':id>=9 && id!==14?poses[id]:expressions[cue]||poses[id];
    const mirror=id!==17 && (cue==='drawer'||cue==='reveal');
    host.dataset.pose=id;
    host.dataset.face=face;
    drawing.style.scale=mirror?'-1 1':'1';
    if(drawing.lastElementChild?.dataset.pose!==face || id===0)
      act(drawing,face,false,id===0?'sleep':'court');
    for(const el of [body,glasses,hands]) el.getAnimations().forEach(a=>a.cancel());
    const [x,y]=lens[face];
    glasses.hidden=id===0||id===1||cue==='eyes';
    glasses.style.left=(mirror?100-x:x)+'%';
    glasses.style.top=y+'%';
    hold('','');
    if(id===0){
      animate(body,[{rotate:'-5deg'},{rotate:'-8deg'},{rotate:'-5deg'}],2000);
    }else if(id===2 && ['order','adjust','remove'].includes(cue)){
      const removing=cue==='remove';
      const motion=[{transform:'translateY(142%) rotate(-17deg)'},{transform:'translateY(-14%)'},{transform:'translateY(0)'}];
      animate(glasses,removing?motion.reverse():motion,cue==='order'?320:470);
      hold('<i class="judgePaw"></i>','adjustSpecs');
      animate(hands,[{transform:'translateY(120%)',opacity:0},{transform:'translateY(-20%)',opacity:1},{transform:'translateY(140%)',opacity:0}],cue==='order'?320:480);
    }else if(id===8){
      hold('<i></i>','weep');
    }else if(id===9||id===10){
      hold(img('gavel'),'swing');
      hands.style.setProperty('--angle',id===9?'64deg':'-46deg');
      if(id===9)animate(hands,[{rotate:'5deg'},{rotate:'65deg',offset:.65},{rotate:'-46deg'}],510);
      else animate(hands,[{rotate:'-46deg'},{rotate:'-31deg'},{rotate:'-46deg'}],250);
    }else if(id===11){
      hold(item(15),'splinter');
      animate(hands,[{rotate:'-18deg'},{rotate:'18deg'},{rotate:'0deg'}],870);
    }else if(id===12||id===13){
      hold(item(0),id===12?'billfold':'empty');
      if(cue==='invert')animate(hands,[{transform:'translate(85%,50%) rotate(0deg)'},{transform:'rotate(186deg)'}],720);
      if(cue==='nothing')animate(hands,[0,-14,5,-13,3,0].map(y=>({translate:'0 '+y+'%'})),565);
    }else if(id===14||['review','flip'].includes(cue)){
      const note={slip:'SALARY · UNPAID',rule:'FINAL RULING',read:'DELIVERY CANCELLED'}[cue];
      hold(note?img('prop-sheet')+'<b>'+note+'</b>':img('prop-folder'),'witness');
      animate(hands,[{transform:'translateY(30%) rotateX(66deg)'},{transform:'rotateX(0deg)'}],440);
    }else if(id===15){
      hold(item(6)+item(2),'journal');
      animate(hands.lastChild,[0,1,2,3,4,5,6,7].map(i=>({transform:'translate('+i*3+'%,'+(i%2)*9+'%) rotate('+(i%2?6:-8)+'deg)'})),720);
    }else if(id===16){
      hold(img('stamp'),'sealStrike');
      animate(hands,[{transform:'translateY(-32%) rotate(-15deg)'},{transform:'translateY(34%)',offset:.5},{transform:'translateY(8%)'}],cue==='seize'?720:620);
    }else if(id===17){
      hold(item(7),'ignite');
      animate(body,[{transform:'rotate(0)'},{transform:'rotate(-32deg) translateY(5%)'},{transform:'rotate(-23deg)'}],680);
      animate(hands,[{translate:'0 0'},{translate:'0 12%'},{translate:'0 0'}],310,230);
    }
    if(mirror)animate(body,[{rotate:'0deg'},{rotate:'18deg'},{rotate:'0deg'}],850);
  }
  return {pose,stop(){stopped=true;host.replaceChildren()}};
};
