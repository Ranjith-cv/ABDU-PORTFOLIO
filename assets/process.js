import * as THREE from './three.module.min.js';

const still=matchMedia('(prefers-reduced-motion: reduce)').matches,PER=8;
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x),win=(p,a,b)=>ease((p-a)/(b-a));
const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7},o));
const mesh=(geo,mat,p,par)=>{const m=new THREE.Mesh(geo,mat);m.position.set(...p);m.castShadow=m.receiveShadow=true;par&&par.add(m);return m};
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
function rr(w,h,r,d){const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
 const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:d*.4,bevelThickness:d*.4,bevelSegments:2,curveSegments:10});g.translate(0,0,-d/2);return g}
const paperM=()=>M(0xfffdf6,{roughness:.95}),steel=()=>M(0xcfcfca,{metalness:1,roughness:.22}),inkM=()=>M(0x111111,{roughness:.5});

function stage(canvas,cam,floor,build){
 const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
 r.setPixelRatio(Math.min(devicePixelRatio,innerWidth<900?1.5:2));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
 r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
 const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(32,1,.1,60);
 const e=new THREE.Scene();e.add(new THREE.Mesh(box(24,24,24),new THREE.MeshBasicMaterial({color:0x6d6a60,side:THREE.BackSide})));
 [[0,10,0,9,.2,9,6],[-10,2,2,.2,6,9,3],[10,3,-2,.2,5,6,2]].forEach(([x,y,z,w,h,d,i])=>{const m=new THREE.Mesh(box(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(i,i,i)}));m.position.set(x,y,z);e.add(m)});
 const pmrem=new THREE.PMREMGenerator(r);
 s.environment=pmrem.fromScene(e).texture;
 pmrem.dispose();
 e.children.forEach(m=>{m.geometry.dispose();m.material.dispose()});
 const L=new THREE.DirectionalLight(0xffffff,1.6);L.position.set(3,7,5);L.castShadow=true;L.shadow.mapSize.set(1024,1024);
 Object.assign(L.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:24});L.shadow.bias=-.0006;L.shadow.radius=5;
 s.add(L,new THREE.HemisphereLight(0xffffff,0x887f6c,.5));
 const gr=mesh(new THREE.PlaneGeometry(40,40),new THREE.ShadowMaterial({opacity:.22}),[0,floor,0],s);gr.rotation.x=-Math.PI/2;
 const st={vis:true,mx:0,my:0},upd=build(s);
 const rz=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;r.setSize(w,h,false);c.aspect=w/h;c.zoom=Math.min(1,c.aspect/1.32)*(build===b3?.88:1);c.updateProjectionMatrix();wake()};
 new ResizeObserver(rz).observe(canvas);rz();

 if(!still)canvas.parentNode.addEventListener('pointermove',ev=>{const b=canvas.getBoundingClientRect();st.mx=(ev.clientX-b.left)/b.width-.5;st.my=(ev.clientY-b.top)/b.height-.5});
 canvas.parentNode.addEventListener('pointerleave',()=>{st.mx=st.my=0});
 st.draw=t=>{const p=still?.89:(t%PER)/PER;upd(t,p);c.position.set(cam[0]+st.mx*1.2,cam[1]-st.my*.8,cam[2]);c.lookAt(0,build===b3?-.92:0,0);r.render(s,c);return p};
 return st}

// 01 clipboard, lines fill in, stamp presses
function b1(s){
 const g=new THREE.Group();s.add(g);
 mesh(rr(2.3,3,.15,.14),new THREE.MeshPhysicalMaterial({color:0x1d1d1a,roughness:.35,clearcoat:1,clearcoatRoughness:.2}),[0,0,0],g);
 mesh(rr(1.9,2.55,.05,.03),paperM(),[0,-.05,.11],g);
 mesh(box(1,.34,.12),steel(),[0,1.38,.2],g);mesh(new THREE.TorusGeometry(.14,.035,12,24),steel(),[0,1.62,.2],g);
 const ink=inkM(),rows=[.8,.3,-.2,-.7].map((y,i)=>mesh(box(1.2,.11,.02),ink,[-.85,y,.15],g));
 const hand=M(0x7a5230,{roughness:.4}),stamp=new THREE.Group();g.add(stamp);
 mesh(new THREE.CylinderGeometry(.4,.4,.14,40),inkM(),[0,0,0],stamp).rotation.x=Math.PI/2;
 mesh(new THREE.CylinderGeometry(.16,.2,.55,24),hand,[0,0,.35],stamp).rotation.x=Math.PI/2;
 mesh(new THREE.SphereGeometry(.2,24,24),hand,[0,0,.65],stamp);
 const mark=new THREE.Group();mark.position.set(.42,-.82,.14);g.add(mark);
 mesh(new THREE.TorusGeometry(.36,.035,12,48),ink,[0,0,0],mark);mesh(box(.4,.1,.02),ink,[0,0,0],mark);
 return(t,p)=>{const out=1-win(p,.94,1);
  rows.forEach((m,i)=>{const k=Math.max(win(p,.08+.13*i,.2+.13*i)*out,.001);m.scale.x=k;m.position.x=-.85+.6*k});
  const d=win(p,.62,.7)-win(p,.74,.82);stamp.position.set(.42,-.82,.2+(1-d)*1.1);
  mark.scale.setScalar(Math.max(win(p,.7,.75)*out,.001));
  g.rotation.set(.05,-.3+Math.sin(t*.6)*.25,0)}}

// 02 glass magnifier scans two sheets, flags a mismatch
const KF=[[0,-1.5,.5],[.22,-1,-.5],[.45,.3,.5],[.62,.8,-.4],[.86,.8,-.4],[.95,-.6,.2],[1,-1.5,.5]];
function path(p){for(let i=1;i<KF.length;i++)if(p<=KF[i][0]){const a=KF[i-1],b=KF[i],k=ease((p-a[0])/(b[0]-a[0]));return[a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]}return[KF[0][1],KF[0][2]]}
function b2(s){
 const g=new THREE.Group();g.position.y=-.35;s.add(g);const grey=M(0xa19e92),ink=inkM();let bad;
 [-1.15,1.15].forEach((x,j)=>{const sh=new THREE.Group();sh.position.x=x;sh.rotation.y=j?-.22:.22;g.add(sh);
  mesh(rr(1.8,2.3,.05,.05),paperM(),[0,0,0],sh);mesh(box(.9,.14,.02),ink,[-.25,.85,.05],sh);
  [.4,0,-.4,-.8].forEach((y,i)=>{const isBad=j&&i===2,m=mesh(box(isBad?.7:1.3,.1,.02),isBad?ink:grey,[isBad?-.4:-.15,y,.05],sh);if(isBad)bad=m})});
 const flag=new THREE.Group();flag.position.set(.1,-.4,.06);bad.parent.add(flag);
 mesh(box(.04,.6,.04),ink,[0,.3,0],flag);const tri=mesh(new THREE.ConeGeometry(.17,.34,3),ink,[.17,.5,0],flag);tri.rotation.z=-Math.PI/2;
 const lens=new THREE.Group();g.add(lens);
 mesh(new THREE.TorusGeometry(.55,.07,20,64),steel(),[0,0,0],lens);
 mesh(new THREE.CylinderGeometry(.52,.52,.05,48),new THREE.MeshPhysicalMaterial({color:0xffffff,transmission:1,thickness:.6,roughness:0,ior:1.45}),[0,0,0],lens).rotation.x=Math.PI/2;
 mesh(new THREE.CylinderGeometry(.07,.09,1,20),M(0x1d1d1a,{roughness:.4}),[.74,-.74,0],lens).rotation.z=-Math.PI*.75;
 return(t,p)=>{const[x,y]=path(p);lens.position.set(x,y,.75);lens.rotation.set(Math.sin(t*1.2)*.08,Math.sin(t*.9)*.1,0);
  const f=Math.max(win(p,.62,.7)*(1-win(p,.9,.96)),.001);flag.scale.setScalar(f);bad.scale.y=1+f*.6*Math.sin(t*6)*.5;
  g.rotation.y=Math.sin(t*.5)*.12}}

// 03 copies fly to three recipients who confirm
function b3(s){
 const g=new THREE.Group();g.position.y=-1.35;s.add(g);const dark=M(0x1b1b17,{roughness:.35,metalness:.2});
 const stack=new THREE.Group();g.add(stack);
 [0,1,2].forEach(i=>{const m=mesh(rr(1.3,1.7,.05,.04),paperM(),[i*.02,.06+i*.05,-i*.03],stack);m.rotation.set(-Math.PI/2,0,(i-1)*.1)});
 const spots=[[0,-2.1],[-2.1,1.2],[2.1,1.2]],ticks=[],copies=[];
 spots.forEach(([x,z],i)=>{mesh(new THREE.CylinderGeometry(.62,.66,.2,48),dark,[x,.1,z],g);mesh(new THREE.CylinderGeometry(.5,.5,.03,48),M(0xe4e0d4),[x,.21,z],g);
  const tk=new THREE.Group();tk.position.set(x,.3,z);g.add(tk);
  mesh(new THREE.TorusGeometry(.4,.05,12,48),dark,[0,0,0],tk).rotation.x=Math.PI/2;
  const a=mesh(box(.12,.07,.32),dark,[-.1,0,.04],tk);a.rotation.y=Math.PI/4;const b=mesh(box(.12,.07,.55),dark,[.08,0,-.02],tk);b.rotation.y=-Math.PI/4;ticks.push(tk);
  const cp=mesh(rr(.7,.9,.03,.02),paperM(),[0,0,0],g);cp.rotation.x=-Math.PI/2;copies.push(cp)});
 const arrows=new THREE.Group();g.add(arrows);
 [0,1].forEach(j=>{const a=new THREE.Group();a.rotation.x=-Math.PI/2;const al=Math.PI*.7,R=3.1;
  mesh(new THREE.TorusGeometry(R,.05,12,80,al),steel(),[0,0,0],a);
  const h=mesh(new THREE.ConeGeometry(.14,.34,16),steel(),[R*Math.cos(al),R*Math.sin(al),0],a);h.rotation.z=al;
  const w=new THREE.Group();w.rotation.y=j*Math.PI;w.add(a);arrows.add(w)});
 arrows.position.y=.03;
 return(t,p)=>{const out=1-win(p,.94,1);
  copies.forEach((cp,i)=>{const a=.1+.2*i,k=win(p,a,a+.3),[x,z]=spots[i];cp.visible=k>0&&k<1;
   cp.position.set(x*k,.3+Math.sin(Math.PI*k)*1.5,z*k);cp.rotation.z=k*Math.PI*2;cp.rotation.x=-Math.PI/2+Math.sin(Math.PI*k)*.7;
   ticks[i].scale.setScalar(Math.max(win(p,a+.28,a+.38)*out,.001))});
  arrows.rotation.y=t*.45;g.rotation.y=Math.sin(t*.4)*.2}}

const defs=[['process-1',[0,.3,9.6],-1.5,b1],['process-2',[0,.3,9.8],-1.5,b2],['process-3',[0,4,8.4],-1.35,b3]],stages=[];
const bars=[...document.querySelectorAll('.process .bar i')];
let frame=0,last=0,time=0;
function wake(){
 if(!frame&&!document.hidden)frame=requestAnimationFrame(loop);
}
function loop(ms){
 frame=0;
 if(document.hidden||!stages.some(st=>st?.vis)){last=0;return}
 if(!still&&last&&ms-last<32){wake();return}
 if(last)time+=Math.min(ms-last,350)/1000;
 last=ms;
 stages.forEach((st,i)=>{
   if(!st?.vis)return;
   const p=st.draw(time);
   bars[i].style.transform='scaleX('+(.1+.9*p)+')';
 });
 if(!still)wake();
}
document.addEventListener('visibilitychange',wake);
defs.forEach(([id,cam,fl,fn],i)=>{
 const cv=document.getElementById(id);
 const observer=new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting&&!stages[i]){
     try{stages[i]=stage(cv,cam,fl,fn)}
     catch(err){
       observer.disconnect();
       cv.style.display='none';
       cv.nextElementSibling.style.position='static';
       cv.nextElementSibling.style.padding='18px 24px 0';
       bars[i].parentElement.hidden=true;
       console.warn('3D preview unavailable',err);
       return;
     }
   }
   if(stages[i])stages[i].vis=entry.isIntersecting;
   wake();
 });
 observer.observe(cv);
});
document.querySelectorAll('.process .c').forEach(c=>{if(still)return;
 c.onpointermove=e=>{const r=c.getBoundingClientRect();c.style.transform=`rotateY(${((e.clientX-r.left)/r.width-.5)*6}deg) rotateX(${-((e.clientY-r.top)/r.height-.5)*6}deg)`};
 c.onpointerleave=()=>c.style.transform=''});
