import * as THREE from './three.module.min.js';

export function createServices(invalidate,still){
 const canvas=document.querySelector('#service-model');
 const s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,50);
 const light=new THREE.DirectionalLight(0xffffff,2.6);
 light.position.set(3,5,6);
 s.add(light,new THREE.HemisphereLight(0xffffff,0x888879,1.6));
 const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.22,metalness:.25}),brand=mat(0xf02c1a),ink=mat(0x23241f);
const add=(g,geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
const objs=[0,1,2,3].map(()=>new THREE.Group());
add(objs[0],new THREE.TorusGeometry(1.25,.34,32,80),brand,-.4,.4);
add(objs[0],new THREE.CylinderGeometry(.27,.27,2,32),ink,1.15,-1.15).rotation.z=Math.PI/4;
const paper=mat(0xfff8e6),tab=mat(0xffae25);
const box=(i,m,w,h,d,x,y,z)=>add(objs[i],new THREE.BoxGeometry(w,h,d),m,x,y,z);
for(let i=0;i<3;i++){
 box(1,[ink,brand,paper][i],2.1,2.7,.14,(i-1)*.3,(i-1)*.23,i*.2);
 box(1,ink,1.48,.09,.05,.3,.86-i*.4,.52);
}
box(1,brand,.82,.3,.06,.58,-.62,.53);
box(2,brand,3.5,2.3,.46,0,0,0);
for(const side of [-1,1])box(2,paper,2.04,.12,.11,.82,.34,.29).position.x=.82*side;
for(const [i,o] of objs[2].children.slice(1).entries())o.rotation.z=(i?1:-1)*.62;
box(3,tab,3,2.2,1.95,0,-.15,0);
box(3,ink,3.25,.46,2.16,0,1.06,0);
box(3,paper,1.54,.65,.08,0,.13,1.05);
box(3,ink,.94,.13,.08,0,.13,1.13);
objs.forEach(o=>{o.scale.setScalar(.001);s.add(o)});
const orbit=Array.from({length:36},(_,i)=>add(s,new THREE.SphereGeometry(i%9?.05:.13,12,12),i%9?ink:brand));

 let on=0;
 const panels=[...document.querySelectorAll('#services details')];
 function sync(){
   const selected=panels.findIndex(panel=>panel.open);
   if(selected!==-1) on=selected;
   canvas.setAttribute('aria-label','3D illustration for '+panels[on].querySelector('summary').lastChild.textContent);
   invalidate();
 }
 panels.forEach(panel=>panel.addEventListener('toggle',sync));
 sync();
 return function draw(renderer,ms){
   const rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height;
   if(!w||!h||rect.bottom<0||rect.top>innerHeight)return;
   const t=still?0:ms/1000;
   cam.aspect=w/h;cam.position.z=Math.max(9,9.5/cam.aspect);cam.updateProjectionMatrix();
   objs.forEach((o,i)=>{
     const k=o.scale.x+((i===on?1:.001)-o.scale.x)*(still?1:.14);
     o.scale.setScalar(k);o.visible=k>.02;
     o.rotation.y=Math.sin(t*.8)*.6+(1-k)*4;
     o.position.y=Math.sin(t*1.4)*.15;
   });
   orbit.forEach((d,i)=>{
     const a=i/36*Math.PI*2+t*.4;
     d.position.set(Math.cos(a)*3,Math.sin(a)*.9+Math.sin(a*3+t)*.15,Math.sin(a)*2);
   });
   const y=renderer.domElement.clientHeight-rect.bottom;
   renderer.setViewport(rect.left,y,w,h);renderer.setScissor(rect.left,y,w,h);
   renderer.clearDepth();renderer.render(s,cam);
 };
}
