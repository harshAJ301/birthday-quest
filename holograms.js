// All inputs are existing, mirrored tracker observations or game positions.
const holograms = (() => {
  const turn = Math.PI * 2;
  let field;
  const palms=new WeakMap();
  function palmField(){
    if(field)return field;
    field=document.createElement('canvas');field.width=field.height=128;
    const ctx=field.getContext('2d'),glow=ctx.createRadialGradient(64,64,0,64,64,64);
    for(const [offset,color] of [[0,'#e9ff8d99'],[.13,'#cef96339'],[.5,'#344c222b'],[.78,'#607c2825'],[.84,'#d6ff624a'],[1,'#caff5b00']])glow.addColorStop(offset,color);
    ctx.fillStyle=glow;ctx.fillRect(0,0,128,128);return field;
  }
  function palm(ctx, hand, width, height, seconds, detailed) {
    const wrist = hand.points[0], middle = hand.points[9];
    const dx = (middle.x - wrist.x) * width, dy = (middle.y - wrist.y) * height;
    const radius = Math.max(8, Math.hypot(dx, dy) * (hand.pinch ? .72 : .86));
    ctx.save();
    ctx.translate(hand.palm.x * width, hand.palm.y * height);
    ctx.rotate(Math.atan2(dy, dx));
    const activation=detailed?Math.min(1,.76+Math.max(0,seconds*1000-hand.born)/450):1;
    ctx.scale(radius*activation,radius*activation);
    ctx.drawImage(palmField(),-1.2,-1.2,2.4,2.4);
    ctx.lineCap = 'butt';
    function arc(r, start, length, weight, color) {
      ctx.strokeStyle = color; ctx.lineWidth = weight;
      ctx.beginPath(); ctx.arc(0, 0, r, start, start + length); ctx.stroke();
    }
    const phase = detailed ? seconds * (hand.open ? .5 : .28) : 0;
    arc(1, 0, turn, .075, '#bcff2840');
    arc(1, 0, turn, .016, '#e5ff87');
    arc(.83, 0, turn, .012, '#b6ff55');
    for (let i = 0; i < 6; i++) {
      arc(.91, phase + i * turn / 6, .68, .043, '#c7ff52');
      arc(.64, -phase + i * turn / 6, .83, .016, '#efffb4');
    }
    const ticks = detailed ? 40 : 16;
    for (let i = 0; i < ticks; i++) {
      ctx.rotate(turn / ticks);
      ctx.fillStyle = '#dbff81'; ctx.fillRect(.99,-.008,i % 5 ? .045 : .13,.014);
      if (detailed && i % 5 === 0) {
        const orbit = 1.17 + .06 * Math.sin(seconds * 2 + i);
        ctx.fillRect(orbit,0,.022,.022);
      }
    }
    const state=palms.get(hand)||{release:-1};
    if(state.pinched&&!hand.pinch)state.release=seconds;
    state.pinched=hand.pinch;palms.set(hand,state);
    if(detailed&&seconds-state.release<.38){
      const t=(seconds-state.release)/.38;
      arc(.24+t,0,turn,.04*(1-t),'#83ffff')
    }
    if(hand.pinch){
      for(let j=0;j<3;j++)arc(.36,phase*5+j*turn/3,1.72,.056,'#fff29e');
    }else if(hand.pointing){
      const tip=hand.points[8],a=Math.atan2((tip.y-hand.palm.y)*height,(tip.x-hand.palm.x)*width)-Math.atan2(dy,dx);
      arc(.76,a-.19,.38,.066,'#82fff5');
      arc(1.09,a-.08,.16,.036,'#fffed8')
    }
    arc(.22,0,turn,.025,'#eaff95');
    ctx.fillStyle = '#f2ffb7'; ctx.beginPath(); ctx.arc(0,0,.065,0,turn);ctx.fill();
    ctx.restore();
  }
  function target(ctx,x,y,r,active=false) {
    ctx.save();ctx.translate(x,y);
    ctx.strokeStyle = active ? '#ffc269' : '#a8ffff';ctx.lineWidth = active ? 2.3 : 1;
    for(let i=0;i<4;i++){
      ctx.rotate(Math.PI/2);ctx.beginPath();ctx.moveTo(-r,-r*.52);ctx.lineTo(-r,-r);ctx.lineTo(-r*.52,-r);ctx.stroke();
    }
    ctx.restore();
  }
  function beam(ctx,a,b,phase,color){
    ctx.save();ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.beginPath();
    ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(a.x+(b.x-a.x)*phase,a.y+(b.y-a.y)*phase,3,0,turn);ctx.fill();ctx.restore();
  }
  function preview(shape){
    const canvas=document.createElement('canvas');canvas.width=90;canvas.height=48;
    const c=canvas.getContext('2d');c.strokeStyle='#b5fff6';c.lineWidth=1.5;
    for(const y of [15,22,30]){
      c.beginPath();
      for(let i=0;i<=64;i++){
        const a=i*turn/64;
        let radius=1;
        if(shape==='Flower')radius=.87+.13*Math.cos(a*8);
        if(shape==='Square')radius=.8/Math.max(Math.abs(Math.cos(a+.31)),Math.abs(Math.sin(a+.31)));
        const x=45+Math.cos(a)*31*radius,v=y+Math.sin(a)*8*radius;
        if(i)c.lineTo(x,v);else c.moveTo(x,v);
      }c.closePath();c.stroke();
    }
    canvas.setAttribute('aria-hidden','true');return canvas;
  }
  return {palm,target,beam,preview};
})();
