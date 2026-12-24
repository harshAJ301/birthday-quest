// Use the kitchen's frame clock. No second tracker, camera or animation loop.
window.kitchenCoach = function(play,images,reduced){
  const poses=new Image(), seen=new Set();
  poses.src='atelier/gestures.webp';
  const panel=document.createElement('aside');
  panel.className='gestureLesson';panel.hidden=true;
  panel.innerHTML='<canvas width="720" height="320" aria-hidden="true"></canvas><div role="status"></div>';
  play.append(panel);
  const g=panel.firstChild.getContext('2d'), caption=panel.lastChild;
  g.scale(2,2);
  let lesson, camera, start, last;
  function stop(){panel.hidden=true;lesson=null}
  function show(key,isCamera,replay=false){
    if(!key||(!replay&&seen.has(key)))return;
    seen.add(key);lesson=key;camera=isCamera;start=performance.now();last=-Infinity;
    const touch=matchMedia('(pointer: coarse)').matches;
    const select=camera?'Point and hold for one second':touch?'Tap':'Click';
    caption.textContent={
      shape:select+' a cake shape.',
      frosting:select+' a frosting colour.',
      collect:camera?'Pinch a topping. Release over the basket.':'Slide the basket under three toppings.',
      decorate:camera?'Pinch, move onto the cake, then release.':'Drag each topping onto the cake. Drag again to move it.',
      confirm:camera?'Point at Complete Decoration for one second.':select+' Complete Decoration when ready.',
      blow:(touch?'Tap':'Click')+' Use Microphone, allow access, then blow gently.',
      cut:camera?'Pinch at START and swipe straight down.':'Drag straight down from START in one swipe.'
    }[key];
    panel.hidden=false;paint(start);
  }
  function paint(now){
    if(!lesson)return;
    if(now-start>=3500){stop();return}
    if(now-last<33)return;
    last=now;
    const t=reduced?2.05:Math.max(0,(now-start)/1000);
    const glide=(a,b)=>{const v=Math.max(0,Math.min(1,(t-a)/(b-a)));return v*v*(3-2*v)};
    g.clearRect(0,0,360,160);
    const icon=(name,x,y,w)=>g.drawImage(images[name],x-w/2,y-w/2,w,w);
    function label(s,x,y,w,lit){
      g.fillStyle=lit?'#bcff74':'#113b43';g.strokeStyle='#88fff1';
      g.beginPath();g.roundRect(x-w/2,y-16,w,32,6);g.fill();g.stroke();
      g.fillStyle=lit?'#103334':'#ecffff';g.font='600 14px system-ui';g.textAlign='center';g.fillText(s,x,y+5);
    }
    const arc=(x,y,r,a,b)=>{g.beginPath();g.arc(x,y,r,a,b);g.stroke()};
    function hand(x,y,pose=0){
      g.save();g.translate(x,y);
      const size=pose===2?109:120,dx=[.53,.55,.49][pose],dy=[.03,.15,.08][pose];
      if(poses.naturalWidth)g.drawImage(poses,pose*360,0,360,360,-dx*size,-dy*size,size,size);
      g.strokeStyle='#c6ff49';g.shadowColor='#acff25';g.shadowBlur=5;
      if(pose!==2)arc(0,0,8,0,6.29);
      g.translate(0,pose===2?64:70);g.rotate(t*2);
      g.lineWidth=1.3;arc(0,0,22,0,6.29);arc(0,0,4,0,6.29);
      g.setLineDash([12,5]);arc(0,0,27,0,6.29);
      g.setLineDash([1,5]);arc(0,0,31,0,6.29);g.restore()
    }
    const move=glide(.95,2.32),away=glide(2.5,3.22);
    if(lesson==='decorate'||lesson==='collect'&&camera){
      const cake=lesson==='decorate',x=76+184*move,y=44+(cake?7:35)*move-27*Math.sin(move*Math.PI);
      icon(cake?'cake':'basket',260,84,125);
      hand(x-48*(1-glide(0,.8))+60*away,y+38*(1-glide(0,.8))+54*away,camera&&t>.76&&t<2.46?1:0);
      icon('strawberry',x,y,39);
    }else if(lesson==='collect'){
      const x=88+169*glide(.45,1.94);
      icon('strawberry',257,13+80*glide(.1,2.38),35);
      icon('basket',x,94,100);hand(x,112)
    }else if(lesson==='cut'){
      label('START',100,29,77,false);
      g.strokeStyle='#86fff3';g.save();g.setLineDash([5,4]);g.beginPath();g.moveTo(177,26);g.lineTo(177,137);g.stroke();g.restore();
      hand(177,26+102*move,camera&&t>.65&&t<2.6?1:0)
    }else if(lesson==='blow'){
      label('Use Microphone',98,37,154,t>.9);
      if(t<1.55)hand(42+56*glide(.1,.9),85-42*glide(.1,.9)+125*glide(1,1.55));
      for(let j=0;j<3;j++){
        const x=221+44*j,wind=glide(1.8+j*.15,2.42+j*.15);
        icon('candle',x,101,77);
        if(wind<1)icon('flame',x+11*wind,58+7*wind,32*(1-wind))
      }
      if(t>1.45){
        g.strokeStyle='#bcfff4';g.lineWidth=2;
        for(let i=0;i<3;i++){
          const x=56+((t-1.45)*140+i*53)%168,y=65+i*12;
          g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+24,y-8,x+50,y-4);g.stroke()
        }
      }
    }else{
      const title={shape:'Round',frosting:'Lavender',select:'Round',confirm:'Complete Decoration'}[lesson];
      label(title,180,33,lesson==='shape'||lesson==='frosting'||lesson==='select'?112:216,t>1.97);
      hand(87+93*glide(.15,.95)+50*away,80-43*glide(.15,.95)+45*away);
      if(camera){g.strokeStyle='#c1ff66';g.lineWidth=2;arc(180,37,15,-1.57,-1.57+6.28*glide(.95,1.95))}
    }
    g.fillStyle='#9fffea';g.fillRect(0,158,360*(now-start)/3500,2)
  }
  return {paint,show,stop,reset(){seen.clear();stop()},get active(){return !!lesson}}
};
