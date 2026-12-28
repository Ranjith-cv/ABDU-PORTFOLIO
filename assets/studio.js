import * as T from './three.module.min.js';

// Bake the small repeating models once with the site's renderer. The carousel can
// then move all copies together without a WebGL draw call for every moving tile.
export function finishUI(renderer,mainScene){
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-1.62,1.62,1.62,-1.62,.1,30);
 camera.position.z=9;
 const key=new T.DirectionalLight(0xfff8ee,2.7),edge=new T.DirectionalLight(0xeaecf4,3.1);
 key.position.set(-4,7,5);edge.position.set(4,2,-3);
 scene.add(key,edge,new T.HemisphereLight(0xffffff,0xaa9db5,1.8));
 const env=new T.Scene();
 env.background=new T.Color(0x8b929d);
 for(const [x,y,z,w,h,intensity] of [[-4,4,2,4,6,5],[5,3,0,2,7,4],[0,5,-4,9,2,6],[1,-4,1,6,1,.18]]){
   const softbox=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color().setScalar(intensity)}));
   softbox.position.set(x,y,z);softbox.lookAt(0,0,0);env.add(softbox);
 }
 const pmrem=new T.PMREMGenerator(renderer);
 const reflection=pmrem.fromScene(env,.04,.1,30,{size:64});
 scene.environment=reflection.texture;
 const mat=(color,metalness=.22,roughness=.27)=>new T.MeshStandardMaterial({color,metalness,roughness,envMapIntensity:.58});
 const metal=mat(0xd4dfef,.88,.18),black=mat(0x162037,.56,.23),white=mat(0xfafaff,.16,.22),steel=mat(0xd2d3d7,.64,.24),glass=mat(0x132c49,.38,.14);
 const colors=Array.from(document.querySelectorAll('.strip-set .test-tile')).reduce((list,tile)=>{
   list[Number(tile.dataset.tool)]=tile.style.getPropertyValue('--dark').trim();
   return list;
 },[]);
 const group=new T.Group();
 scene.add(group);
 function add(geo,m,x=0,y=0,z=0){
   const o=new T.Mesh(geo,m);o.position.set(x,y,z);group.add(o);return o;
 }
 function plate(w,h,d,r,m,x=0,y=0,z=0){
   const shape=new T.Shape(),a=w/2,b=h/2;
   shape.moveTo(-a+r,-b);shape.lineTo(a-r,-b);shape.quadraticCurveTo(a,-b,a,-b+r);
   shape.lineTo(a,b-r);shape.quadraticCurveTo(a,b,a-r,b);shape.lineTo(-a+r,b);
   shape.quadraticCurveTo(-a,b,-a,b-r);shape.lineTo(-a,-b+r);shape.quadraticCurveTo(-a,-b,-a+r,-b);
   const bevel=Math.min(.065,r*.5,d*.4);
   return add(new T.ExtrudeGeometry(shape,{depth:d,bevelSize:bevel,bevelThickness:bevel,bevelSegments:4,curveSegments:10}),m,x,y,z-d/2);
 }
 function bead(r,m,x,y,z){return add(new T.SphereGeometry(r,24,16),m,x,y,z)}
 function ring(r,t,m,x=0,y=0,z=0,arc=2*Math.PI){return add(new T.TorusGeometry(r,t,14,60,arc),m,x,y,z)}
 function disc(r,d,m,x,y,z){const o=add(new T.CylinderGeometry(r,r,d,64),m,x,y,z);o.rotation.x=Math.PI/2;return o}
 function rod(x,y,X,Y,z,r,m){
   const o=add(new T.CylinderGeometry(r,r,Math.hypot(X-x,Y-y),16),m,(x+X)/2,(y+Y)/2,z);
   o.rotation.z=Math.atan2(Y-y,X-x)-Math.PI/2;
   bead(r,m,x,y,z);bead(r,m,X,Y,z);
 }
 function check(x,y,z,k,m){
   rod(x-.42*k,y,x-.12*k,y-.27*k,z,.098*k,m);
   rod(x-.12*k,y-.27*k,x+.46*k,y+.34*k,z,.098*k,m);
 }
 function model(i){
   const tint=mat(colors[i],.32,.21);
   group.rotation.set(.16,i%2?.34:-.34,i%2?-.09:.09);
   if(i===0||i===4){
     plate(1.88,2.28,.3,.12,tint);
     plate(1.65,2.06,.08,.06,white,0,0,.21);
     if(i===0){
       plate(1.47,.31,.055,.03,tint,0,.73,.29);
       for(const x of [-.67,-.24,.68])rod(x,-.81,x,.53,.31,.028,metal);
       for(const y of [-.81,-.47,-.14,.19,.53])rod(-.67,y,.68,y,.31,.03,metal);
     }else{
       for(const [x,y,X,Y] of [[-.65,-.8,.65,-.8],[.65,-.8,.65,.78],[.65,.78,-.65,.78],[-.65,.78,-.65,-.8],[-.65,.13,.16,.13],[.16,.13,.16,.78],[0,-.8,0,-.32],[0,-.32,.65,-.32]])rod(x,y,X,Y,.3,.04,tint);
     }
   }else if(i===1){
     for(const x of [-.82,.82]){
       rod(0,.65,x,-.6,0,.1,metal);rod(0,-.6,x,-.6,0,.1,metal);
       plate(.76,.76,.4,.2,tint,x,-.6,.1);disc(.18,.09,white,x,-.6,.4);
     }
     plate(.94,.94,.46,.24,black,0,.71,0);plate(.7,.7,.12,.15,tint,0,.71,.29);
     bead(.16,white,0,.71,.39);
   }else if(i===2){
     disc(1.17,.4,black,0,0,0);ring(1.08,.13,metal,0,0,.21);disc(.98,.07,glass,0,0,.24);
     for(let j=0;j<13;j++){
       const a=-.65+j*.37;
       rod(.78*Math.cos(a),.78*Math.sin(a),.9*Math.cos(a),.9*Math.sin(a),.32,.04,j<4?tint:white);
     }
     rod(-.12,-.18,.59,.55,.38,.065,tint);bead(.15,metal,0,-.06,.4);
   }else if(i===3){
     const shield=new T.Shape();shield.moveTo(0,1.14);shield.lineTo(1,.77);shield.bezierCurveTo(1,-.28,.88,-.79,0,-1.2);shield.bezierCurveTo(-.88,-.79,-1,-.28,-1,.77);shield.closePath();
     for(const [k,m,z] of [[1,metal,0],[.85,tint,.22]]){
       const o=add(new T.ExtrudeGeometry(shield,{depth:.18,bevelSize:.08,bevelThickness:.06,bevelSegments:5}),m,0,0,z);
       o.scale.set(k,k,1);
     }
     ring(.24,.066,white,0,.18,.51);plate(.72,.52,.14,.08,white,0,-.13,.52);bead(.085,black,0,-.13,.6);
   }else if(i===5){
     plate(2.34,1.64,.34,.13,tint);
     for(const s of [-1,1]){
       rod(0,-.15,s*1.02,.61,.24,.055,white);
       rod(s*.34,.04,s*1,-.61,.24,.04,white);
     }
     disc(.24,.12,steel,0,-.15,.31);
   }else if(i===9){
     if(i===9){
       plate(2.22,1.46,.19,.15,black,-.11,.27,0);
       plate(2.03,1.22,.06,.09,tint,-.11,.29,.15);
       plate(.28,.46,.14,.04,metal,-.18,-.65,0);
       plate(1.2,.12,.3,.05,metal,-.18,-.91,0);
     }
     const k=i===5?1:.61,x=i===5?0:.85,y=i===5?0:-.33;
     plate(1.35*k,2.41*k,.23,.25*k,metal,x,y,.36);
     plate(1.28*k,2.33*k,.12,.24*k,black,x,y,.53);
     plate(1.15*k,2.17*k,.04,.18*k,tint,x,y,.63);
     plate(.47*k,.1*k,.04,.05*k,black,x,y+.94*k,.7);
     rod(x-.19*k,y-.93*k,x+.19*k,y-.93*k,.7,.026,white);
     check(x,y,.72,k*.91,white);
   }else if(i===6){
     for(const a of [0,Math.PI]){
       const arc=ring(.89,.19,a?metal:tint,0,0,0,2.29);arc.rotation.z=a;
       const angle=a+2.29;
       const tip=add(new T.ConeGeometry(.39,.63,4),a?metal:tint,.89*Math.cos(angle),.89*Math.sin(angle),0);
       tip.rotation.z=angle;
     }
     bead(.29,tint,0,0,0);
   }else if(i===7){
     rod(.24,-.24,.98,-.98,0,.16,black);
     rod(.54,-.54,1,-1,0,.21,tint);
     disc(.74,.15,glass,-.28,.28,0);ring(.76,.135,metal,-.28,.28,.09);
     ring(.59,.035,tint,-.28,.28,.12);check(-.28,.28,.16,.79,mat(0x63ffbf));
   }else if(i===8){
     plate(1.75,2.13,.29,.18,tint);plate(1.47,1.82,.08,.1,white,0,0,.21);
     plate(.83,.27,.15,.1,metal,0,1,.32);
     for(const y of [.48,0,-.48]){
       check(-.43,y,.34,.33,mat(0x0bb573));rod(-.09,y,.47,y,.33,.05,black);
     }
   }else if(i===10){
     plate(2.04,1.57,1.26,.09,tint,0,-.16,0);
     plate(2.24,.38,1.45,.07,black,0,.74,0);
     plate(1.04,.48,.07,.04,white,0,.08,.72);
     rod(-.28,.1,.28,.1,.8,.05,metal);
   }else{
     disc(1.08,.38,tint,0,0,0);ring(1.04,.12,metal,0,0,.17);
     ring(.88,.035,white,0,0,.22);check(0,0,.31,1.29,white);
   }
 }
 const scratch=document.createElement('canvas');
 const context=scratch.getContext('2d');
 function capture(size){
   const n=Math.min(size,renderer.domElement.width,renderer.domElement.height);
   const units=n/renderer.getPixelRatio();
   renderer.setScissorTest(true);renderer.setViewport(0,0,units,units);renderer.setScissor(0,0,units,units);
   renderer.clear();renderer.render(scene,camera);
   scratch.width=scratch.height=n;
   context.drawImage(renderer.domElement,0,renderer.domElement.height-n,n,n,0,0,n,n);
   const url='url("'+scratch.toDataURL()+'")';
   group.children.forEach(o=>o.geometry.dispose());
   group.clear();
   return url;
 }
 const strip=document.querySelector('.testing-strip');
 const icons=new Map();
 function renderIcons(){
   for(let i=0;i<colors.length;i++){
     model(i);icons.set(i,capture(240));
   }
   const style=document.createElement('style');
   style.textContent=Array.from(icons,([i,url])=>'[data-tool="'+i+'"]{--object:'+url+'}').join('\n');
   document.head.append(style);
   strip.classList.add('studio-ready');
   group.rotation.set(0,0,0);
   for(const [name,hex] of [['onyx',0x18181b],['china',0xf9f6ee],['jade',0xa3f1cc],['graphite',0x303443],['green',0x12b765]]){
     plate(2.96,2.96,.42,1.45,mat(hex,.12,.31));
     document.documentElement.style.setProperty('--cap-'+name,capture(150));
   }
   document.documentElement.classList.add('enamel');
   mainScene.environment=reflection.texture;
   pmrem.dispose();
   env.children.forEach(o=>{o.geometry.dispose();o.material.dispose()});
   renderer.setScissorTest(false);
 }
 renderIcons();
}
