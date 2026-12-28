import * as T from './three.module.min.js';

// Adapted from the supplied abdulla-qa-4d.html. Share the site's renderer.
export function createQA(invalidate, webgl) {
  const canvas=document.querySelector('#qa-model');
  const slider=document.querySelector('#qa-range');
  const output=document.querySelector('.qa-time output');
  const cards=[...document.querySelectorAll('.process button')];
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const names=['a document','a magnifying glass','a check mark'];
  const ctx=webgl?null:canvas.getContext('2d');
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(40,1,.1,100);
  const count=700, vector=(...xyz)=>new T.Vector3(...xyz), random=()=>Math.random()-.5;
  function shape(mode,i) {
    const u=i/count,a=i*2.39996;
    if(mode===0){
      const t=(i%100)/99;
      if(i<200)return vector((i<100?-1:1)*1.85,5*t-2.5,random()*.24);
      if(i<400)return vector(t*3.7-1.85,(i<300?-1:1)*2.5,random()*.24);
      return vector((i%60)/59*2.5-1.25,1.55-Math.floor((i-400)/60)*.77,random()*.24);
    }
    if(mode===1){
      if(u<.75){
        const t=u/.75*Math.PI*2,q=i*1.7,r=1.8+Math.cos(q)*.35;
        return vector(Math.cos(t)*r-.6,Math.sin(t)*r+.6,Math.sin(q)*.35);
      }
      const s=(u-.75)/.25;
      return vector(.85+s*2+Math.cos(a)*.22,-.85-s*2+Math.cos(a)*.22,Math.sin(a)*.25);
    }
    const t=u<.36?u/.36:(u-.36)/.64;
    return vector((u<.36?-2.3+1.6*t:-.7+3*t)+random()*.48,(u<.36?-.2-1.5*t:-1.7+3.6*t)+random()*.48,random()*.5);
  }
  const targets=names.map((_,m)=>Array.from({length:count},(_,i)=>shape(m,i)));
  const dots=targets[0].map((v,i)=>({
    home:v.clone(),chaos:vector(random()*7,random()*7,random()*5),
    pending:i%17===0 && i<680 ? (i/17+1)/40 : 0,k:Math.random()
  }));
  const balls=new T.InstancedMesh(new T.SphereGeometry(.085,10,8),
    new T.MeshStandardMaterial({roughness:.3,metalness:.2}),count);
  balls.instanceMatrix.setUsage(T.DynamicDrawUsage);
  balls.frustumCulled=false;
  const brand=new T.Color(0xf02c1a),dark=new T.Color(0x3a3c32),pale=new T.Color(0xb8b4a4);
  const ring=new T.Mesh(new T.TorusGeometry(3.3,.025,8,100),new T.MeshBasicMaterial({color:brand}));
  ring.rotation.x=Math.PI/2;
  const light=new T.DirectionalLight(0xffffff,2.4);
  light.position.set(4,6,8);
  scene.add(balls,ring,light,new T.HemisphereLight(0xffffff,0x999988,1.8));
  const dot=new T.Object3D(), projection=new T.Vector3();
  let mode=0,auto=!still,p=still?1:0,yaw=0,drag=null,last=0,time=0,active=false;
  function label(){
    const value=Math.round(100*p);
    slider.value=String(value);
    const n=Math.ceil((100-value)*.4);
    const text=n+(n===1?' file pending':' files pending');
    if(output.textContent!==text)output.textContent=text;
    slider.setAttribute('aria-valuetext',value+'% reviewed, '+text);
  }
  label();
  slider.oninput=()=>{auto=false;p=slider.valueAsNumber/100;label();invalidate()};
  cards.forEach((card,i)=>{
    card.onclick=()=>{
      mode=i;
      cards.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
      canvas.setAttribute('aria-label','3D particle model of '+names[i]+'. Drag or use the left and right arrows to rotate.');
      if(p<.6){p=1;auto=false;label()}
      const rect=canvas.getBoundingClientRect();
      if(rect.bottom<rect.height*.55)canvas.scrollIntoView({block:'center',behavior:still?'instant':'smooth'});
      invalidate();
    };
  });
  canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(drag!==null){yaw+=(e.clientX-drag)*.01;drag=e.clientX;invalidate()}};
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>drag=null;
  canvas.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();yaw+=e.key==='ArrowLeft'?-.18:.18;invalidate();
  };
  new IntersectionObserver(([entry])=>{
    active=entry.isIntersecting;last=0;invalidate();
  },{threshold:.15}).observe(canvas);
  return function draw(renderer,now){
    if(!active)return;
    const r=canvas.getBoundingClientRect(),w=r.width,h=r.height;
    if(!w||!h||r.bottom<0||r.top>innerHeight)return;
    const dt=last?Math.min((now-last)/1000,.05):0;last=now;
    if(!still)time+=dt;
    if(auto){p=Math.min(1,p+dt/5);label();if(p===1)auto=false}
    const ease=p*p*(3-2*p),scan=Math.sin(time*.9)*2.8;
    camera.aspect=w/h;camera.position.z=Math.max(11,10/camera.aspect);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    balls.rotation.y=yaw+Math.sin(time*.35)*.5;
    ring.position.y=scan;ring.visible=!still&&p<1;
    if(ctx){
      if(canvas.width!==Math.round(w)||canvas.height!==Math.round(h)){
        canvas.width=Math.round(w);canvas.height=Math.round(h);
      }
      ctx.clearRect(0,0,w,h);
    }
    const blend=still?1:1-Math.exp(-dt*6);
    dots.forEach((d,i)=>{
      d.home.lerp(targets[mode][i],blend);
      dot.position.copy(d.chaos).lerp(d.home,ease);
      dot.position.y+=Math.sin(time*2+d.k*9)*.04*(1+(1-ease)*5);
      const pending=d.pending>p, color=pending?dark:d.k<p?brand:pale;
      const scale=pending?1.9+Math.sin(time*5+i)*.4:Math.abs(dot.position.y-scan)<.25&&!still?1.6:1;
      if(ctx){
        projection.copy(dot.position).applyEuler(balls.rotation).project(camera);
        ctx.fillStyle='#'+color.getHexString();
        ctx.beginPath();ctx.arc((projection.x+1)*w/2,(1-projection.y)*h/2,scale*Math.min(w,h)/100,0,Math.PI*2);ctx.fill();
      }else{
        dot.scale.setScalar(scale);dot.updateMatrix();
        balls.setMatrixAt(i,dot.matrix);balls.setColorAt(i,color);
      }
    });
    if(ctx){if(!still)invalidate();return}
    balls.instanceMatrix.needsUpdate=true;
    balls.instanceColor.needsUpdate=true;
    const y=renderer.domElement.clientHeight-r.bottom;
    renderer.setViewport(r.left,y,w,h);renderer.setScissor(r.left,y,w,h);
    renderer.clearDepth();renderer.render(scene,camera);
  };
}
