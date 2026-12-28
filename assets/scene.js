import * as T from './three.module.min.js';
import {createQA} from './qa.js?v=process1';
import {createServices} from './services.js?v=spectrum2';
import {createOrbit} from './orbit.js?v=spectrum2';
import {createDossier} from './dossier.js?v=spectrum2';
import {finishUI} from './studio.js?v=spectrum2';
const canvas=document.querySelector('#depth');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true}) || canvas.getContext('webgl',{alpha:true,antialias:true});
if(gl) init();
else {
 createOrbit(()=>{},reduced,false);
 document.querySelector('#services figure').hidden=true;
 let pending=false;
 const request=()=>{if(!pending){pending=true;requestAnimationFrame(t=>{pending=false;drawQA(null,t)})}};
 const drawQA=createQA(request,false);
 addEventListener('resize',request);
}
function init(){
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
 renderer.autoClear=false;
 renderer.setClearColor(0,0);
 const camera=new T.OrthographicCamera(-1.5,1.5,1.5,-1.5,.1,20);
 camera.position.z=6;
 const scene=new T.Scene();
 const key=new T.DirectionalLight(0xfff4e2,3.3);
 key.position.set(-3,5,5);
 const rim=new T.DirectionalLight(0xe3e6ee,2.5);
 rim.position.set(4,1,-2);
 scene.add(key,rim,new T.HemisphereLight(0xffffff,0xa78e86,1.65));
 const color=(c,m=.15)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:.28,envMapIntensity:.35});
 const brand=color(0xf02c1a), dark=color(0x242532,.48), white=color(0xfff7e7), silver=color(0xc5ced9,.62), cyan=color(0x51ecff);
 const ball=new T.SphereGeometry(1,28,18);
 function build(type){
  const group=new T.Group();
  function mesh(geo,mat,x=0,y=0,z=0){
    const m=new T.Mesh(geo,mat);m.position.set(x,y,z);group.add(m);return m;
  }
  function orb(mat,x,y,z,w,h=w,d=w){const m=mesh(ball,mat,x,y,z);m.scale.set(w,h,d);return m}
  function line(mat,a,b,r=.09){
    const p=new T.Vector3(...a),q=new T.Vector3(...b);
    const m=mesh(new T.CylinderGeometry(r,r,p.distanceTo(q),16),mat);
    m.position.lerpVectors(p,q,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.sub(p).normalize());
    orb(mat,...a,r);orb(mat,...b,r);
  }
  function ring(mat,x,y,z,r,t,arc=Math.PI*2){return mesh(new T.TorusGeometry(r,t,16,64,arc),mat,x,y,z)}
  if(type==='pip'){
    orb(white,0,-.86,0,.66,.45,.48);
    orb(brand,0,-.84,.46,.16);
    line(silver,[0,.72,0],[.14,1.14,0],.055);orb(brand,.14,1.14,0,.15);
    orb(white,0,.08,0,1.02,.81,.78);
    orb(dark,0,.05,.48,.89,.62,.44);
    for(const s of [-1,1]){
      orb(brand,s*1,.05,0,.2,.34,.34);
      orb(cyan,s*.33,.11,.89,.09,.18,.055).name='eye';
      orb(white,s*.86,-.76,0,.2,.32,.23).rotation.z=s*.48;
    }
    ring(cyan,0,-.1,.928,.15,.028,Math.PI).rotation.z=Math.PI;
  } else if(type==='arrow'){
    const tint=brand;
    line(tint,[-.74,-.74,0],[.72,.72,0],.19);
    line(tint,[-.48,.72,0],[.72,.72,0],.19);
    line(tint,[.72,-.48,0],[.72,.72,0],.19);
  } else if(type==='check'){
    mesh(new T.CylinderGeometry(1,1,.35,64),color(0x0ab971)).rotation.x=Math.PI/2;
    ring(silver,0,0,.14,.96,.1);
    line(white,[-.51,.02,.22],[-.16,-.34,.22],.12);
    line(white,[-.16,-.34,.22],[.55,.39,.22],.12);
  } else if(type==='folder'||type==='sheet'){
    const block=(m,w,h,d,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z);
    if(type==='folder'){
      const folderGold=color(0xffad1b,.28);
      block(folderGold,2.06,1.45,.14,0,0,-.23);
      block(folderGold,.94,.28,.14,-.56,.8,-.23);
      for(let j=0;j<3;j++)block(j===1?silver:white,1.85,1.25,.07,0,.14-j*.07,-.11+j*.1);
      block(folderGold,2.06,1.2,.13,0,-.2,.28).rotation.x=-.16;
      block(white,.78,.28,.03,-.43,-.12,.36);
      block(dark,.53,.05,.02,-.43,-.12,.39);
    }else{
      block(color(0x2879ee),1.62,2.18,.22,0,0,0);
      block(white,1.44,1.94,.08,0,0,.15);
      block(silver,.77,.33,.16,0,.96,.23);
      for(const y of [.5,.07,-.36]){
        block(dark,.76,.075,.06,.15,y,.23);
        block(brand,.18,.18,.07,-.43,y,.23);
      }
      block(brand,.51,.11,.07,.26,-.72,.23);
    }
  } else if(type==='user'){
    orb(brand,0,.54,0,.5);orb(dark,0,-.63,0,.95,.55,.48);
  } else if(type==='search'){
    ring(color(0xff8723),-.23,.25,0,.65,.18);
    line(dark,[.25,-.25,0],[.95,-.98,0],.17);
  } else if(type==='cycle'){
    for(const s of [0,Math.PI]){
      ring(color(0xa54ef5),0,0,0,.81,.14,2.45).rotation.z=s;
      const cone=mesh(new T.ConeGeometry(.32,.52,24),dark,-.65*Math.cos(s),.43*Math.cos(s),.04);
      cone.rotation.z=2.55+s;
    }
  } else if(type==='cube'){
    const cube=mesh(new T.BoxGeometry(1.45,1.45,1.45),brand);
    cube.rotation.set(.45,.55,.12);
    const edges=new T.LineSegments(new T.EdgesGeometry(cube.geometry),new T.LineBasicMaterial({color:0xffefde}));
    cube.add(edges);
  } else if(type==='speed'){
    ring(dark,0,-.22,0,.93,.17,Math.PI);
    line(brand,[0,-.22,0],[.52,.42,.22],.115);orb(brand,0,-.22,0,.23);
  } else mesh(new T.TorusKnotGeometry(.65,.225,112,16,2,3),brand);
  return group;
 }
 const items=[...document.querySelectorAll('[data-shape]')].map(el=>({el,obj:build(el.dataset.shape),hover:false}));
 let mx=0,my=0,dirty=true,last=0;
 const drawQA=createQA(()=>dirty=true,true);
 const drawServices=createServices(()=>dirty=true,reduced);
 const drawOrbit=createOrbit(()=>dirty=true,reduced,true);
 function size(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);dirty=true;
 }
 size();addEventListener('resize',size);
 try{finishUI(renderer,scene)}catch(error){console.warn('Using fallback controls',error)}
 addEventListener('scroll',()=>dirty=true,{passive:true});
 document.addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
 for(const item of items){
   const surface=item.el.closest('button,summary,.test-visual,.hero-visual')||item.el;
   surface.addEventListener('pointerenter',()=>item.hover=true);
   surface.addEventListener('pointerleave',()=>item.hover=false);
 }
 const drawDossier=createDossier(scene.environment,reduced);
 function draw(now){
   if(document.hidden || (!dirty && (reduced || now-last<32)))return;
   dirty=false;last=now;
   renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);
   drawQA(renderer,now);
   drawServices(renderer,now);
   drawOrbit(renderer,now);
   drawDossier(renderer,now,mx,my);
   const t=reduced?0:now*.001;
   items.forEach(({el,obj,hover},i)=>{
     const r=el.getBoundingClientRect();
     if(!r.width || r.bottom<0 || r.top>innerHeight || el.closest('[hidden]'))return;
     const pip=el.dataset.shape==='pip';
     const y=canvas.clientHeight-r.bottom;
     renderer.setViewport(r.left,y,r.width,r.height);renderer.setScissor(r.left,y,r.width,r.height);
     renderer.clearDepth();
     const a=reduced?0:Math.sin(t*1.25+i);
     obj.rotation.set(.12+a*.16+(reduced?0:my*.35),-.24+a*.26+(reduced?0:mx*.48),pip?a*.09:Math.sin(i)*.24+a*.08);
     if(!reduced && !pip) obj.rotation.y+=Math.sin(scrollY*.004+i)*.38;
     if(el.dataset.shape==='coil'&&!reduced)obj.rotation.z=t*.45+scrollY*.002;
     if(pip)obj.children.filter(o=>o.name==='eye').forEach(o=>o.scale.y=t%4.2>4.04?.025:.18);
     obj.position.y=a*.075;
     obj.scale.setScalar(!reduced&&hover?1.065:1);
     scene.add(obj);renderer.render(scene,camera);scene.remove(obj);
     el.classList.add('rendered');
   });
 }
 new ResizeObserver(()=>dirty=true).observe(document.body);
 document.addEventListener('click',()=>dirty=true);
 document.addEventListener('visibilitychange',()=>dirty=true);
 canvas.addEventListener('webglcontextlost',()=>items.forEach(({el})=>el.classList.remove('rendered')));
 renderer.setAnimationLoop(draw);
}
