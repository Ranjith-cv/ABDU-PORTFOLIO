(() => {
 const $ = s => document.querySelector(s);
 const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

 const makeModel = (el, shape, icon) => {
   const slot = document.createElement('span');
   slot.className = 'model mini';
   slot.dataset.shape = shape;
   slot.setAttribute('aria-hidden','true');
   slot.textContent = icon;
   el.append(slot);
 };

 document.querySelectorAll('.test-visual').forEach((el,i)=>makeModel(el,['sheet','cycle','folder'][i],['✓','⟳','◇'][i]));
 document.querySelectorAll('.text-link span, .outline span').forEach(el=>{
   el.dataset.shape='arrow';
   el.classList.add('model','arrow');
   el.setAttribute('aria-hidden','true');
 });
 const bar = document.createElement('div');
 bar.className = 'reading';
 document.body.append(bar);
 let queued = false;
 function update(){
   queued = false;
   const height = innerHeight;
   bar.style.transform = 'scaleX('+ scrollY/Math.max(1,document.documentElement.scrollHeight-height)+')';

 }
 function queue(){ if(!queued){queued=true;requestAnimationFrame(update);} }
 addEventListener('scroll',queue,{passive:true});
 addEventListener('resize',queue);
 new ResizeObserver(queue).observe(document.body);
 update();
 if(!reduced && matchMedia('(pointer:fine)').matches){
   document.querySelectorAll('.button, .filters button, .nav-contact, .test-visual, .skill-pill, .dock button, .dock a, .contact-top, .hero-visual, .service-list summary, .text-link, .suggestions button').forEach(el=>{
     el.addEventListener('pointermove', e=>{
       const r=el.getBoundingClientRect();
       const amount=el.matches('.hero-visual')?8:17;
       el.style.setProperty('--rx', (0.5-(e.clientY-r.top)/r.height)*amount+'deg');
       el.style.setProperty('--ry', ((e.clientX-r.left)/r.width-.5)*amount+'deg');
     });
     el.addEventListener('pointerleave',()=>{el.style.removeProperty('--rx');el.style.removeProperty('--ry');});
   });
 }
 const chat=$('#chat'), launch=$('.launch'), input=chat.querySelector('input'), log=$('.messages'), form=chat.querySelector('form');
 // Safari resizes the visual viewport when its keyboard appears.
 const viewport=window.visualViewport;
 function fitChat(){
   if(!viewport || viewport.scale!==1)return;
   chat.style.setProperty('--visible-height',viewport.height+'px');
   chat.style.setProperty('--keyboard-gap',Math.max(0,innerHeight-viewport.height-viewport.offsetTop)+'px');
   chat.classList.toggle('compact',viewport.height<425);
 }
 viewport?.addEventListener('resize',fitChat);
 viewport?.addEventListener('scroll',fitChat);
 const dock=$('.dock'), narrow=matchMedia('(max-width:600px)');
 const controls=[...document.querySelectorAll('.filters,.process .c,.svc summary,.service-end,.orbit-options,.qa-time,.actions')];
 let checking=false;
 function clearControls(){
   if(checking)return;
   checking=true;
   requestAnimationFrame(()=>{
     checking=false;
     dock.classList.toggle('obstructing',narrow.matches && chat.hidden && controls.some(el=>{
       const r=el.getBoundingClientRect();
       return r.right>innerWidth-76 && r.bottom>innerHeight-150 && r.top<innerHeight;
     }));
   });
 }
 addEventListener('scroll',clearControls,{passive:true});
 addEventListener('resize',clearControls);
 new ResizeObserver(clearControls).observe(document.body);
 function show(open){
   fitChat();
   chat.hidden=!open;
   launch.setAttribute('aria-expanded',String(open));
   (open?input:launch).focus({preventScroll:true});
 }
 launch.onclick=()=>show(chat.hidden);
 $('.chat-head button').onclick=()=>show(false);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!chat.hidden)show(false)});
 function bubble(text,cls=''){
   const p=document.createElement('p');
   p.className=cls;
   p.textContent=text;
   log.append(p);
   log.scrollTop=log.scrollHeight;
   return p;
 }
 let busy=false;
 async function send(text,quick=false){
   if(busy || !text.trim())return;
   busy=true;
   bubble(text,'mine');
   input.value='';
   const reply=bubble('Thinking…');
   chat.classList.add('thinking');
   chat.querySelectorAll('form button,.suggestions button').forEach(b=>b.disabled=true);
   try{
     const result=await fetch(form.action,{method:'POST',body:new URLSearchParams({message:text,quick:quick?'1':'0'}),signal:AbortSignal.timeout(33000)});
     const data=await result.json();
     reply.textContent=data.text;
     log.scrollTop+=reply.getBoundingClientRect().top-log.getBoundingClientRect().top-12;
     if(data.mode==='ai')$('.chat-head small').textContent='Powered by Gemini';
     if(['work','about','services','contact'].includes(data.link)){
       const link=document.createElement('a');
       link.href='#'+data.link; link.textContent='View '+data.link+' ↗';
       link.onclick=()=>show(false);reply.append(link);
     }
   }catch{reply.textContent='I couldn’t connect. Please try again in a moment.'}
   finally{
     busy=false;chat.classList.remove('thinking');
     chat.querySelectorAll('form button,.suggestions button').forEach(b=>b.disabled=false);
   }
 }
 form.onsubmit=e=>{e.preventDefault();send(input.value)};
 chat.querySelectorAll('.suggestions button').forEach(b=>b.onclick=()=>send(b.textContent,true));
 const wa=$('button.whats');
 if(wa)wa.onclick=()=>{show(true);send('WhatsApp',true)};
})();
