// Articulated portrait renderer. Coordinates refer to 418px cells, in order:
// mouth centre, left and right eyes, relaxed mouth height. No shared mascot textures.
window.trialActor = function(host, mouth, reduced) {
  const marks = [
    [266,371,181,293,313,292,0],[206,194,159,116,247,116,51],[248,258,186,182,278,169,0],
    [224,213,173,142,264,141,0],[262,244,191,185,279,150,0],[246,333,192,256,289,238,0],
    [231,198,177,115,264,96,86],[232,176,172,106,259,99,47],[213,264,167,182,254,189,0],
    [253,201,219,130,298,135,53],[231,257,196,181,286,190,27],[224,243,166,188,249,164,0],
    [228,224,178,151,263,144,13],[180,207,124,149,196,119,55],[228,227,172,157,260,147,0],
    [218,236,185,161,267,171,0],[254,174,224,91,307,104,70],[208,217,162,155,253,155,0]
  ];
  const sheets = ['judge','action'].map(name=>Object.assign(new Image(),{src:'tribunal/'+name+'.webp'}));
  const canvas = document.createElement('canvas');
  const light = reduced || navigator.hardwareConcurrency<=4 || navigator.connection?.saveData;
  canvas.width=canvas.height=light?320:512;
  host.append(canvas);
  let pose=0, previous=0, frame, last=0, jaw=0, start=0, alive=true;
  // Each mesh blends between a stationary chest, a rounded skull and hinged jaw.
  // A depth profile lets the nose lead the cheeks as the judge turns.
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power'});
  function renderer() {
    const program=gl.createProgram();
    function shader(type,src){
      const sh=gl.createShader(type);
      gl.shaderSource(sh,src);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program,sh);gl.deleteShader(sh);
    }
    shader(gl.VERTEX_SHADER,`
      attribute vec2 point;
      uniform vec4 eyes, muzzle, motion, hand;
      uniform vec2 cell;
      varying vec2 uv;
      void main(){
        vec2 p=point;
        vec2 c=(eyes.xy+eyes.zw)*.5;
        vec2 d=p-c;
        float head=1.-smoothstep(45.,155.,d.y);
        float depth=sqrt(max(0.,1.-dot(d,d)/22500.))*106.;
        float turn=motion.x*head;
        float tilt=motion.y*head;
        vec2 delta=p-muzzle.xy;
        float falloff=1.-smoothstep(6.,64.,abs(delta.x));
        float hinge=smoothstep(-max(7.,muzzle.z*.55),max(7.,muzzle.z*.55),delta.y);
        p.y+=muzzle.w*falloff*hinge*(1.-smoothstep(16.,93.,delta.y));
        p.x+=turn*depth+tilt*d.y;
        p.y-=tilt*d.x;
        p.y+=motion.z*(418.-p.y)*.003;
        p.x+=motion.w*sign(d.x)*smoothstep(55.,119.,-d.y)*smoothstep(35.,92.,abs(d.x));
        float paw=1.-smoothstep(44.,hand.z,distance(point,hand.xy));
        p.y+=hand.w*paw;
        gl_Position=vec4((p-209.)*vec2(1.,-1.)/228.,0.,1.);
        uv=(cell+clamp(point,vec2(2.),vec2(416.,404.)))/1254.;
      }`);
    shader(gl.FRAGMENT_SHADER,`
      precision highp float;
      uniform sampler2D photo;
      uniform vec4 eyes, muzzle;
      uniform vec2 cell;
      uniform float blink, opacity;
      varying vec2 uv;
      void main(){
        vec2 p=uv*1254.-cell;
        vec2 l=p-eyes.xy, r=p-eyes.zw;
        vec2 e=length(l)<length(r)?l:r;
        float lid=(1.-smoothstep(.69,1.,length(e/vec2(23.,17.))))*blink;
        vec4 color=texture2D(photo,uv);
        vec4 fur=texture2D(photo,uv-vec2(0.,.021));
        float edge=1.-smoothstep(.3,1.8,abs(e.y+e.x*e.x*.009));
        color.rgb=mix(color.rgb,fur.rgb*(1.-.8*edge),lid);
        vec2 m=p-muzzle.xy;
        if(muzzle.z<1. && muzzle.w>1.){
          float opening=length(vec2(m.x/17.,(m.y-muzzle.w*.5)/(.58*muzzle.w)));
          color.rgb=mix(color.rgb,vec3(.19,.065,.042),1.-smoothstep(.68,1.,opening));
        }
        gl_FragColor=vec4(color.rgb*color.a,color.a)*opacity;
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const points=[],N=light?56:100;
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){
      for(const [x,y] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]])
        points.push((i+x)*418/N,(j+y)*404/N);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
    const attr=gl.getAttribLocation(program,'point');
    gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
    const loc={};
    for(const key of ['cell','motion','eyes','muzzle','blink','hand','opacity'])loc[key]=gl.getUniformLocation(program,key);
    const textures=sheets.map(img=>{
      const tex=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
      for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      return tex;
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    return (x,y,face,t,elapsed,blink,breathe)=>{
      const [mx,my,lx,ly,rx,ry,height]=face;
      gl.clear(gl.COLOR_BUFFER_BIT);
      const blend=previous===pose?1:Math.min(1,elapsed/.115);
      if(blend<1){
        gl.bindTexture(gl.TEXTURE_2D,textures[+(previous>=9)]);
        gl.uniform2f(loc.cell,previous%3*418,Math.floor(previous%9/3)*418);
        gl.uniform1f(loc.opacity,1-blend);
        gl.drawArrays(gl.TRIANGLES,0,points.length/2);
      }
      gl.uniform1f(loc.opacity,blend);
      gl.bindTexture(gl.TEXTURE_2D,textures[+(pose>=9)]);
      gl.uniform2f(loc.cell,x,y);
      gl.uniform4f(loc.eyes,lx,ly,rx,ry);
      gl.uniform4f(loc.muzzle,mx,my,height,height?(jaw-.77)*height*.92:jaw*14);
      gl.uniform1f(loc.blink,[0,5,6,8,17].includes(pose)?0:blink);
      const nod=Math.sin(t*2.9), twitch=Math.pow(Math.max(0,Math.sin(t*2.23)),32)*Math.sin(t*33);
      gl.uniform4f(loc.motion,.063*Math.sin(t*1.7),.025*nod+.037*jaw,breathe-jaw*2,twitch*11);
      const beat=Math.sin(Math.min(Math.PI,elapsed*5));
      const paw=({
        2:[105,222,95,-23*beat],8:[319,220,86,16*Math.sin(t*6)],
        9:[90,125,180,-30*beat],13:[302,118,155,14*Math.sin(t*10)],
        15:[100,300,115,6*Math.sin(19*t)],16:[90,140,167,75*beat],
        17:[238,277,95,16*beat]
      })[pose]||[0,0,88,0];
      gl.uniform4f(loc.hand,...paw);
      gl.drawArrays(gl.TRIANGLES,0,points.length/2);
    };
  }
  let draw;
  function fallback(){
    const flat=document.createElement('canvas');
    flat.width=flat.height=456;
    canvas.replaceWith(flat);
    const ctx=flat.getContext('2d');
    return (x,y,[mx,my,lx,ly,rx,ry,h],t,elapsed,blink,breathe)=>{
      ctx.clearRect(0,0,456,456);ctx.save();ctx.translate(19,19+breathe);
      ctx.drawImage(sheets[+(pose>=9)],x,y,418,404,0,0,418,404-breathe);
      if(!h&&pose&&jaw>.1){
        ctx.fillStyle='#39160e';ctx.beginPath();ctx.ellipse(mx,my,15,jaw*7,0,0,7);ctx.fill();
      }
      if(blink>.45&&pose===3)for(const ex of [lx,rx]){
        ctx.drawImage(sheets[0],x+ex-17,y+ly-42,34,18,ex-17,ly-11,34,22);
        ctx.fillRect(ex-15,ly,30,1);
      }
      ctx.restore();
    };
  }
  function loop(ms){
    if(!alive||!host.isConnected)return;
    frame=requestAnimationFrame(loop);
    if(document.hidden || ms-last<(light?65:32))return;
    last=ms;
    const t=reduced?0:ms/1000, blink=Math.max(0,1-Math.abs(t%3.85-3)*8);
    jaw=jaw*.28+mouth()*.72;
    draw(pose%3*418,Math.floor(pose%9/3)*418,marks[pose],t,reduced?1:(ms-start)/1000,blink,Math.sin(t*2.6)*(pose?2.1:5));
  }
  Promise.all(sheets.map(img=>img.decode())).then(()=>{
    if(!alive)return;
    try {draw=gl?renderer():fallback()} catch(e){console.warn(e);draw=fallback()}
    frame=requestAnimationFrame(loop);
  }).catch(()=>host.classList.add('standin'));
  return {
    pose(n){previous=pose;pose=n;start=performance.now();host.dataset.pose=n},
    stop(){alive=false;cancelAnimationFrame(frame);gl?.getExtension('WEBGL_lose_context')?.loseContext()}
  };
};
