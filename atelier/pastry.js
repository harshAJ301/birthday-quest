// Screen units match the bakery's 1000 × 640 interaction plane.
window.pastryStudio = async function(images,urls,load){
  const script=new Promise(resolve=>{
    if(window.Pastry3D)return resolve();
    const s=document.createElement('script');s.src='atelier/three-170.js';s.onload=s.onerror=resolve;document.head.append(s);
  });
  const sheet=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  function crop(img,x,y,w,h,square=false){
    const size=square?Math.max(w,h):0,c=sheet(size||w,size||h);
    c.getContext('2d').drawImage(img,x,y,w,h,(c.width-w)/2,(c.height-h)/2,w,h);return c
  }
  function unpack(img,n,keys){
    keys.split(' ').forEach((name,i)=>{
      const s=img.width/n,c=crop(img,Math.round(i%n*s),Math.round(Math.floor(i/n)*s),Math.floor(s),Math.floor(s));
      const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      let l=s,t=s,r=0,b=0;
      for(let j=3;j<a.length;j+=4)if(a[j]>25){
        const x=(j>>2)%c.width,y=Math.floor((j>>2)/c.width);
        l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)
      }
      const pic=crop(c,l,t,r-l+1,b-t+1,n===4&&name!=='basket');
      images[name]=pic;urls[name]=pic.toDataURL('image/webp',.9)
    })
  }
  const get=name=>load('atelier/'+name+'.webp').catch(()=>null);
  const [food,tools,maps]=await Promise.all([get('food'),get('tools'),get('crumb'),script]);
  if(food)unpack(food,4,'strawberry cherry chocolate curl blueberry macaron sprinkles star pearls wafer frosting flower onion potato basket shell');
  if(tools)unpack(tools,3,'candle goldCandle flame digitOne digitNine digitStar knife plate smoke');
  const tiles=maps?[0,1,2,3].map(i=>crop(maps,i%2*627,Math.floor(i/2)*627,627,627)):[];
  const studio={tiles,tools:!!tools};
  const T=window.Pastry3D;
  if(!maps||!T)return studio;
  let renderer;
  try{
    const canvas=sheet(1),gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
    if(!gl)return studio;
    renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true});
    canvas.onwebglcontextlost=()=>{studio.paint=null};
  }catch{return studio}
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-500,500,536,-104,1,4000);
  const slope=.205,up=Math.sqrt(1-slope*slope);
  cam.position.set(0,1600*slope,1600*up);cam.lookAt(0,0,0);
  scene.add(new T.HemisphereLight(0xfffaff,0xffcfbd,1.48));
  function light(x,y,z,color,intensity){
    const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l)
  }
  light(-5,7,4,0xffefd8,1.85);light(4,3,-4,0xc6eaff,2.2);
  const textures=tiles.map(pic=>{
    const map=new T.CanvasTexture(pic);map.colorSpace=T.SRGBColorSpace;
    map.wrapS=map.wrapT=T.RepeatWrapping;return map
  });
  // Generate gently curved relief meshes from the ingredient silhouettes. Cache
  // three lit views per item, so collecting never needs a render per camera frame.
  const views={};
  function ingredient(name){
    if(!food||views[name])return;
    const pic=images[name],map=new T.CanvasTexture(pic);map.colorSpace=T.SRGBColorSpace;
    const geo=new T.PlaneGeometry(87,87,48,48),pos=geo.attributes.position;
    for(let j=0;j<pos.count;j++){
      const x=pos.getX(j)/44,y=pos.getY(j)/44;
      pos.setZ(j,(name==='chocolate'?5:16)*Math.sqrt(Math.max(0,1-.8*(x*x+y*y))))
    }
    geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({map,transparent:true,roughness:name==='cherry'?.36:.65,alphaTest:.03}));
    scene.add(mesh);mesh.position.y=220/up;cam.setViewOffset(1000,640,450,266,100,100);renderer.setSize(100,100,false);
    const list=views[name]=[];
    for(const a of [-.24,0,.24]){
      mesh.rotation.set(-.2,a,0);renderer.render(scene,cam);
      list.push(crop(renderer.domElement,0,0,100,100))
    }
    cam.clearViewOffset();last="";scene.remove(mesh);geo.dispose();mesh.material.dispose();map.dispose()
  }
  studio.drop=(c,d,t,held,low)=>{
    if(!food||!studio.paint||low)return false;
    ingredient(d.name);
    c.save();c.translate(d.x*1000,d.y*640);c.rotate(Math.sin(t+d.x)*.14);
    if(held){c.shadowBlur=9;c.shadowColor='#6fffff'}
    const a=1+Math.sin(t*1.6+d.x*3),v=Math.floor(a);
    c.drawImage(views[d.name][v],-42,-42,84,84);
    if(v<2){c.globalAlpha=a-v;c.drawImage(views[d.name][v+1],-42,-42,84,84)}
    c.restore();return true
  };
  let key='',last='',parts=[],materials=[];
  function clear(){
    for(const {group} of parts){group.traverse(o=>o.geometry?.dispose());scene.remove(group)}
    materials.forEach(m=>m.dispose());materials=[];parts=[]
  }
  function material(color,index,roughness=.74,metalness=0){
    const map=textures[index]||null;
    const m=new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale:index===0||index===2?1.4:.43,roughness,metalness,side:T.DoubleSide});
    materials.push(m);return m
  }
  function surface(group,mat,n,rows,vertex){
    const p=[],uv=[],idx=[],colors=[];
    for(let r=0;r<rows;r++)for(let j=0;j<=n;j++){
      const [x,y,z,u,v,ao=1]=vertex(j,r);colors.push(ao,ao,ao);p.push(x,y/up,z);uv.push(u,v);
      if(j&&r){const d=r*(n+1)+j,a=d-n-2;idx.push(a,a+1,d,a,d,d-1)}
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    mat.vertexColors=true;geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);geo.computeVertexNormals();group.add(new T.Mesh(geo,mat))
  }
  function build(m,layers,icings,sponges,cut){
    clear();
    const dark=m.sponge==='Chocolate',crumb=material(dark?'#fff6ed':m.sponge==='Vanilla'?'#fff8e9':sponges[m.sponge][0],dark?2:0,.96);
    for(const l of layers){
      const {index:i,cy,height:h,radius:R,points}=l,y=536-cy;
      const color=icings[m.icings[i]][0],gloss=m.icings[i]==='Ganache'?.32:.76;
      const cream=material(color,1,gloss),top=material(color,3,gloss);
      const ribbon=m.ribbons[i],satin=material(ribbon==='Gold'?'#efb64c':'#cb5579',null,.29,.36);
      for(const [from,to,slice] of cut?[[30,114,false],[18,30,true]]:[[0,96,false]]){
        const group=new T.Group();scene.add(group);parts.push({group,i,slice});
        const point=j=>{const [x,b]=points[j%96];return [x-500,(b-cy)/slope]};
        function wall(mat,profile){
          surface(group,mat,to-from,profile.length,(j,k)=>{
            const a=j+from,[x,z]=point(a),[depth,offset,drip=0]=profile[k];
            const q=1+offset/R,d=depth+drip*(.5+.5*Math.sin(a*1.24+Math.sin(a*.7)))**4;
            return [x*q,y-d,z*q,a*R/3800,1-d/135,profile[k][3]??1]
          })
        }
        const lid=[[0,-6],[.9,-2],[3,0],[h*.16,1.2,h*.04],[h*.2,1,h*.12],[h*.22,-2,h*.12],[h*.22,-5,h*.12]];
        wall(crumb,[[4,-3,0,.54],[h*.23,-3,0,.68],[h*.30,-3],[h*.45,-3],[h*.51,-3,0,.60],[h*.6,-3],[h*.86,-3],[h-3,-3,0,.67]]);
        wall(cream,lid);
        for(const d of [.51*h,h-5])wall(cream,[[d-5,-4],[d-4,-1],[d,1],[d+4,-1],[d+5,-4]]);
        if(ribbon!=='None')wall(satin,[[.72*h-6,-3],[.72*h-5,0],[.72*h+5,0],[.72*h+6,-3]]);
        surface(group,top,to-from,6,(j,k)=>{
          const [x,z]=point(from+j),q=k/5*(1-5.9/R);
          return [x*q,y,z*q,.5+x*q/(2.32*R),.5-z*q/(2.32*R),i<m.tiers-1&&k<4?.62:1]
        });
        // Piped scallops around the upper rim.
        const count=Math.max(2,Math.round((to-from)*R/550));
        surface(group,cream,count*10,9,(j,k)=>{
          const a=from+j*(to-from)/(count*10),f=a%1,[x,z]=point(Math.floor(a)),[u,v]=point(Math.floor(a)+1);
          const b=k*Math.PI/4,r=(6+2*Math.sin(.628*j))*(k%2?.86:1),q=1-(11+r*Math.cos(b))/R;
          return [(x+(u-x)*f)*q,y+1+r*Math.sin(b),(z+(v-z)*f)*q,j/90,k/9]
        });
        if(cut)for(const end of [from,to]){
          const [x,z]=point(end);
          for(const [lo,hi,mat] of [[0,6,cream],[6,h*.48,crumb],[h*.48,h*.57,cream],[h*.57,h-4,crumb],[h-4,h,cream]]){
            surface(group,mat,1,2,(j,k)=>[j*x,y-(k?hi:lo),j*z,j*R/215,(k?hi:lo)/215,slice?1:.53+j*.37])
          }
        }
      }
    }
  }
  // Same transform for the separated wedge, frosting decorations and wicks.
  function pose(slice,t,turn){
    const a=slice?-t*.89:turn;
    return [Math.cos(a),Math.sin(a),slice?355*t:0,slice?102*t:0]
  }
  studio.project=(x,y,z,slice,t,turn)=>{
    const [c,s,u,v]=pose(slice,t,turn);
    return [.5+((x-500)*c+z*s+u)/1000,(y+slope*(z*(c-1)-(x-500)*s+v))/640]
  };
  studio.paint=(m,layers,icings,sponges,t,turn,lift,low)=>{
    const cut=m.cuts===2,id=[m.shape,m.tiers,m.sponge,...m.icings,...m.ribbons,cut].join('/');
    const frame=[id,t,turn,...lift,low].join('/');
    if(last!==frame){
      if(key!==id){build(m,layers,icings,sponges,cut);key=id}
      for(const {group,i,slice} of parts){
        const [c,s,x,z]=pose(slice,t,turn);
        group.position.set(x,lift[i]/up,z);group.rotation.y=Math.atan2(s,c)
      }
      const width=low?750:1250;
      if(renderer.domElement.width!==width)renderer.setSize(width,width*.64,false);
      renderer.render(scene,cam);last=frame
    }
    return renderer.domElement
  };
  studio.dispose=()=>{clear();textures.forEach(m=>m.dispose());renderer.dispose()};
  return studio
}
