import * as T from './three.module.min.js';

// Draw the plan and filing label at print resolution, once per page.
function print(label){
 const canvas=document.createElement('canvas');
 canvas.width=1024;canvas.height=label?320:720;
 const c=canvas.getContext('2d');
 c.fillStyle=label?'#fff9ea':'#fffef9';c.fillRect(0,0,1024,720);
 c.fillStyle=c.strokeStyle='#253242';
 if(label){
   c.font='bold 82px Arial';c.fillText('PROJECT FILES',46,104);
   c.font='bold 46px monospace';c.fillText('DC-005   /   REV 03',49,172);
   for(let x=50;x<970;x+=14)c.fillRect(x,207,3+(x%9),72);
 }else{
   c.font='bold 45px Arial';c.fillText('A-102    /    FLOOR PLAN',48,74);
   c.font='bold 34px monospace';c.fillText('REV 03',827,74);
   c.lineWidth=3;c.strokeRect(24,20,976,672);
   c.fillRect(24,99,976,3);
   c.lineWidth=11;c.strokeRect(96,161,811,450);
   for(const [x,y,w,h] of [[360,161,11,149],[360,380,11,231],[620,161,11,201],[620,425,11,186],[97,366,155,11],[316,366,53,11],[620,292,282,11],[430,161,11,92],[430,253,107,11]])c.fillRect(x,y,w,h);
   c.lineWidth=2;
   for(let x=120;x<300;x+=17)c.strokeRect(x,185,17,105);
   for(const [x,y] of [[361,380],[622,424],[316,373]]){
     c.beginPath();c.moveTo(x,y);c.arc(x,y,66,Math.PI,1.5*Math.PI);c.stroke();
   }
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return map;
}

function build(env){
 const scene=new T.Scene(),root=new T.Group(),papers=new T.Group();
 scene.environment=env;
 const key=new T.DirectionalLight(0xfff6e7,2.45);key.position.set(-4,6,5);
 const rim=new T.DirectionalLight(0xf2f3ff,2.2);rim.position.set(4,2,-3);
 scene.add(root,key,rim,new T.HemisphereLight(0xffffff,0xb79688,1.2));
 root.add(papers);
 const material=(color,metalness=.05,roughness=.42)=>new T.MeshStandardMaterial({color,metalness,roughness,envMapIntensity:.58});
 const brand=material(0xf02c1a,.18,.29),edge=material(0x9a210d),silver=material(0xdde1e7,.86,.2),ivory=material(0xfff8eb);
 function add(parent,geo,mat,x,y,z){
   const o=new T.Mesh(geo,mat);o.position.set(x,y,z);parent.add(o);return o;
 }
 function slab(parent,w,h,d,r,m,x,y,z){
   const s=new T.Shape(),a=w/2,b=h/2;
   s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);
   s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);
   s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
   const bevel=Math.min(.048,d*.4);
   return add(parent,new T.ExtrudeGeometry(s,{depth:d,bevelSize:bevel,bevelThickness:bevel,bevelSegments:5}),m,x,y,z-d/2);
 }
 function graphic(parent,w,h,x,y,z,label){
   add(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:print(label)}),x,y,z);
 }
 slab(root,4.52,2.67,.1,.18,edge,0,-.36,-.46);
 slab(root,1.52,.65,.09,.14,brand,-1.49,.95,-.46);
 slab(root,4.5,.13,.78,.06,edge,0,-1.63,-.05);
 for(let i=0;i<4;i++){
   slab(papers,4.02,2.76,.046,.07,material([0xd1c7b7,0xffb02c,0xcecbc3,0xfffef9][i]),0,.15+i*.08,-.31+i*.105).rotation.z=.09-i*.053;
 }
 const plan=new T.Group();papers.add(plan);plan.rotation.z=-.069;
 graphic(plan,3.95,2.70,0,.39,.056,false);
 const front=new T.Group();root.add(front);front.position.set(0,-.615,.39);front.rotation.x=.14;
 slab(front,4.54,2.06,.105,.16,brand,0,0,0);
 slab(front,1.94,.65,.035,.065,edge,-.98,.26,.1);
 graphic(front,1.86,.58,-.98,.27,.14,true);
 for(let j=0;j<2;j++)slab(front,4.12,.025,.012,.01,edge,0,-.76+j*.08,.11);
 // Bent wire clip wrapping over the front pocket.
 const wire=[[0,.37,0],[0,1.04,0],[.14,1.17,-.08],[.31,1.05,-.13],[.31,.14,-.1],[.11,-.03,0],[-.09,.13,.06],[-.09,.91,.06],[.11,1.08,.06],[.22,.92,.06],[.22,.27,.06]];
 const path=new T.CatmullRomCurve3(wire.map(p=>new T.Vector3(...p)));
 add(front,new T.TubeGeometry(path,100,.033,10,false),silver,1.46,-.04,.19);
 return {scene,root,papers};
}

export function createDossier(env,still){
 const slot=document.querySelector('.dossier'),camera=new T.OrthographicCamera(-3,3,2,-2,.1,30);
 camera.position.z=10;
 let model;
 return (renderer,now,mx,my)=>{
   const r=slot.getBoundingClientRect();
   if(!r.width||!r.height||r.bottom<=0||r.top>=innerHeight)return;
   if(!model)model=build(env);
   const {scene,root,papers}=model;
   const t=still?0:now*.001;
   const half=Math.max(2.38,2.92*r.height/r.width);
   camera.top=half;camera.bottom=-half;camera.right=half*r.width/r.height;camera.left=-camera.right;
   camera.updateProjectionMatrix();
   root.rotation.set(.29+(still?0:my*.21),-.36+Math.sin(t*.75)*.1+(still?0:mx*.38),-.085);
   root.position.y=.06*Math.sin(t*1.45);
   papers.position.y=.09+.082*Math.sin(t*1.45+.7);
   const y=renderer.domElement.clientHeight-r.bottom;
   renderer.setViewport(r.left,y,r.width,r.height);renderer.setScissor(r.left,y,r.width,r.height);
   renderer.clearDepth();renderer.render(scene,camera);
   if(!slot.classList.contains('ready'))slot.classList.add('ready');
 };
}
