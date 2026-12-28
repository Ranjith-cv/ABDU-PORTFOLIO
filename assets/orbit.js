import * as T from './three.module.min.js';

const skills = [
  [
    "Registration",
    "Logging incoming documents in the master register."
  ],
  [
    "Indexing",
    "Grouping records by discipline, package and document number."
  ],
  [
    "Revisions",
    "Keeping the current issue separate from superseded copies."
  ],
  [
    "Transmittals",
    "Recording each issue, its purpose and its recipients."
  ],
  [
    "Reviews",
    "Following up on outstanding comments and decisions."
  ],
  [
    "Reporting",
    "Highlighting overdue responses and missing records."
  ],
  [
    "Handover",
    "Checking the final package against the agreed index."
  ]
];

function label(text, background) {
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  const font='700 56px "DM Sans",sans-serif';
  ctx.font=font;
  canvas.width=Math.ceil(ctx.measureText(text).width)+80;
  canvas.height=108;
  ctx.fillStyle=background;
  ctx.beginPath();
  ctx.roundRect(0,0,canvas.width,108,54);
  ctx.fill();
  ctx.font=font;
  ctx.fillStyle='#fff';
  ctx.textBaseline='middle';
  ctx.fillText(text,40,57);
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

export function createOrbit(invalidate,still,webgl){
  const viewport=document.querySelector('.orbit-viewport');
  const info=document.querySelector('.orbit-info');
  const options=document.querySelector('.orbit-options');
  let current=0,paused=still,pulse=0,turn=0,mx=0,my=0;
  const buttons=skills.map(([name],i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.textContent=name;
    button.onclick=()=>{
      paused=true;
      info.setAttribute('aria-live','polite');
      pick(i);
      invalidate();
    };
    options.append(button);
    return button;
  });
  function pick(i){
    current=i;
    pulse=still?0:1;
    info.querySelector('b').textContent=skills[i][0];
    info.querySelector('span').textContent=skills[i][1];
    buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)));
  }
  pick(0);
  if(!webgl)return;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.1,60);
  const card=new T.Group(),shape=new T.Shape(),height=5.43;
  shape.moveTo(-2,-height/2);
  shape.lineTo(2,-height/2);
  shape.lineTo(2,height/2-2);
  shape.absarc(0,height/2-2,2,0,Math.PI);
  shape.lineTo(-2,-height/2);
  const light=new T.DirectionalLight(0xffffff,2.7);
  light.position.set(3,4,6);
  scene.add(card,light,new T.HemisphereLight(0xffffff,0x888877,1.65));
  const slab=new T.Mesh(new T.ExtrudeGeometry(shape,{
    depth:.3,bevelSize:.07,bevelThickness:.05,curveSegments:64
  }),new T.MeshStandardMaterial({color:0xf02c1a,roughness:.2,metalness:.35}));
  slab.position.z=-.4;
  card.add(slab);
  const photo=viewport.querySelector('img');
  let ready=false;
  function attachPhoto(){
    if(!photo.naturalWidth || ready)return;
    const surface=document.createElement('canvas');
    surface.width=photo.naturalWidth;
    surface.height=photo.naturalHeight;
    surface.getContext('2d').drawImage(photo,0,0);
    const texture=new T.CanvasTexture(surface);
    texture.colorSpace=T.SRGBColorSpace;
    texture.repeat.set(.25,1/height);
    texture.offset.set(.5,.5);
    card.add(new T.Mesh(new T.ShapeGeometry(shape,64),new T.MeshBasicMaterial({map:texture})));
    ready=true;
    invalidate();
  }
  photo.addEventListener('load',attachPhoto);
  if(photo.complete)attachPhoto();
  const radius=3.1,step=2*Math.PI/skills.length;
  const ribbons=skills.map(([name],i)=>{
    const off=label(name,'#606165'),on=label(name,'#d92917');
    const length=off.image.width/108*.5/radius;
    const geo=new T.CylinderGeometry(radius,radius,.5,40,1,true,-length/2,length);
    const group=new T.Group();
    const front=new T.Mesh(geo,new T.MeshBasicMaterial({map:off,transparent:true,alphaTest:.05}));
    group.add(front,new T.Mesh(geo,new T.MeshBasicMaterial({
      map:off,transparent:true,opacity:.18,side:T.BackSide,depthWrite:false
    })));
    scene.add(group);
    return {group,front,off,on,y:.35-i*.45};
  });
  viewport.onpointermove=e=>{
    const b=viewport.getBoundingClientRect();
    mx=(e.clientX-b.left)/b.width-.5;
    my=(e.clientY-b.top)/b.height-.5;
  };
  viewport.onpointerleave=()=>{mx=my=0};
  let last=0,time=0;
  return function render(renderer,now){
    const r=viewport.getBoundingClientRect();
    if(!ready||!r.width||r.bottom<=0||r.top>=innerHeight){last=0;return}
    const dt=last?Math.min(.1,(now-last)/1000):0;
    last=now;
    if(!still)time+=dt;
    camera.aspect=r.width/r.height;
    camera.position.z=Math.max(8.7,7.4/camera.aspect);
    // The lowest label sits closer to the camera than the portrait.
    camera.position.y=-.42;
    camera.position.z=Math.max(camera.position.z,10.6);
    camera.updateProjectionMatrix();
    const blend=still?1:1-Math.exp(-4.4*dt);
    card.rotation.y+=((still?0:mx*.45+Math.sin(time*.5)*.07)-card.rotation.y)*blend;
    card.rotation.x+=((still?0:my*.15)-card.rotation.x)*blend;
    pulse*=Math.exp(-3*dt);
    if(paused){
      const diff=-current*step-turn;
      turn+=Math.atan2(Math.sin(diff),Math.cos(diff))*blend;
    }else{
      turn-=dt*.36;
      const index=((Math.round(-turn/step)%skills.length)+skills.length)%skills.length;
      if(index!==current)pick(index);
    }
    ribbons.forEach(({group,front,off,on,y},i)=>{
      group.rotation.y=turn+i*step;
      group.position.y=y+Math.sin(time*1.3+i)*.08;
      front.material.map=i===current?on:off;
      group.scale.setScalar(i===current?1+pulse*.08:1);
    });
    const bottom=renderer.domElement.clientHeight-r.bottom;
    renderer.setViewport(r.left,bottom,r.width,r.height);
    renderer.setScissor(r.left,bottom,r.width,r.height);
    renderer.clearDepth();
    renderer.render(scene,camera);
    viewport.classList.add('ready');
  };
}
