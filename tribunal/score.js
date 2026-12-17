// A small, cancellable Web Audio foley bus routed through the existing master gain.
window.trialScore = function(allowed) {
  const ctx=adventure.audio, active=new Set();
  function stop(){
    for(const n of active)n.stop();
    active.clear();
  }
  let noise;
  function layer(hz, end, duration, volume, delay=0, wave='noise'){
    if(!ctx||!allowed())return;
    const t=ctx.currentTime+delay, g=ctx.createGain();
    let n,f;
    if(wave==='noise'){
      if(!noise){
        noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
        const data=noise.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      n=ctx.createBufferSource(); n.buffer=noise;n.loop=true;
      f=ctx.createBiquadFilter();f.type='bandpass';f.Q.value=.8;
      n.connect(f);f.connect(g);f=f.frequency;
    }else{
      n=ctx.createOscillator();n.type=wave;n.connect(g);f=n.frequency;
    }
    f.setValueAtTime(hz,t);f.exponentialRampToValueAtTime(end,t+duration);
    g.gain.setValueAtTime(.0001,t);
    g.gain.linearRampToValueAtTime(volume,t+Math.min(.15,duration*.1));
    g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    g.connect(adventure.output);
    n.onended=()=>{active.delete(n);g.disconnect();n.disconnect()};
    active.add(n);n.start(t);n.stop(t+duration);
  }
  function cue(key){
    const hit=(delay=0)=>{layer(142,51,.24,.14,delay,'triangle');layer(1250,180,.19,.14,delay)};
    const music=(notes,step)=>notes.forEach((n,i)=>layer(n,n*1.002,2.2,.035,i*step,'sine'));
    switch(key){
      case 'doors':
        layer(330,86,2.2,.16);layer(117,47,2,.04,.12,'sawtooth');
        [.41,.78,1.14,1.5].forEach(t=>layer(240,80,.36,.16,t));hit(1.74);break;
      case 'dread':music([98,147,196,207.65],.34);break;
      case 'thunder':layer(1100,60,.66,.24);layer(175,35,2.7,.44,.08);break;
      case 'drawer':case 'reveal':layer(640,120,.63,.23);hit(.42);break;
      case 'crack':hit();layer(3300,850,.17,.25);hit(.23);break;
      case 'stamp':case 'pending':case 'seize':case 'press':hit();break;
      case 'freeze':stop();break;
      case 'heaven':music([392,494,587,784,988,1175],.19);break;
      case 'adjust':case 'order':layer(1270,1160,.22,.025,0,'sine');break;
      case 'turn':case 'spill':case 'flip':case 'file':case 'review':case 'plan':case 'read':case 'post':case 'slip':
        layer(1800,4500,.46,.043);layer(4100,1300,.4,.055,.13);break;
      case 'scan':layer(170,3200,1.65,.095);layer(103,900,1.42,.05,0,'sine');music([220,330,440,660],.26);break;
    }
  }
  return {stop,cue};
};
