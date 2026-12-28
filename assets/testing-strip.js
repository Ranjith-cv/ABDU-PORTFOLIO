(() => {
 const strip=document.querySelector('.testing-strip');
 const toggle=strip.querySelector('.strip-toggle');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=motion.matches,visible=false,frame=0,last=0;
 const rows=[...strip.querySelectorAll('.strip-window')].map((view,index)=>{
   const track=view.firstElementChild,group=track.firstElementChild;
   const row={track,group,width:0,x:null,hover:false,drag:null,direction:index?-1:1};
   function measure(){
     const width=group.getBoundingClientRect().width;
     if(!width)return;
     row.x=row.width?row.x*width/row.width:width/12*(index?.55:.15);
     row.width=width;
     const copies=Math.ceil(view.clientWidth/width)+1;
     while(track.children.length<copies){
       const clone=group.cloneNode(true);
       clone.setAttribute('aria-hidden','true');
       track.append(clone);
     }
     paint(row);
   }
   new ResizeObserver(measure).observe(view);
   new ResizeObserver(measure).observe(group);
   measure();
   view.addEventListener('pointerenter',e=>{row.hover=e.pointerType==='mouse'});
   view.addEventListener('pointerleave',()=>row.hover=false);
   view.addEventListener('pointerdown',e=>{
     if(!e.isPrimary||e.button!==0)return;
     row.drag={id:e.pointerId,start:e.clientX,offset:row.x};
     view.setPointerCapture(e.pointerId);
   });
   view.addEventListener('pointermove',e=>{
     if(row.drag?.id!==e.pointerId)return;
     row.x=row.drag.offset+row.drag.start-e.clientX;
     paint(row);
   });
   view.addEventListener('lostpointercapture',()=>row.drag=null);
   return row;
 });
 function paint(row){
   if(!row.width)return;
   row.x=((row.x%row.width)+row.width)%row.width;
   row.track.style.transform='translate3d('+(-row.x)+'px,0,0)';
 }
 function tick(now){
   const seconds=last?Math.min((now-last)/1000,.08):0;
   last=now;
   for(const row of rows){
     if(row.drag||row.hover)continue;
     row.x+=row.direction*seconds*Math.min(43,row.width/12*.18);
     paint(row);
   }
   frame=requestAnimationFrame(tick);
 }
 function sync(){
   cancelAnimationFrame(frame);
   last=0;
   const hidden=!visible||document.hidden;
   strip.classList.toggle('offscreen',hidden);
   strip.classList.toggle('paused',paused);
   toggle.setAttribute('aria-label',paused?'Play service slides':'Pause service slides');
   toggle.querySelector('path').setAttribute('d',paused?'M6 4l9 6-9 6Z':'M7 5v10m6-10v10');
   if(!paused&&!hidden)frame=requestAnimationFrame(tick);
 }
 toggle.onclick=()=>{paused=!paused;sync()};
 motion.addEventListener('change',()=>{paused=motion.matches;sync()});
 document.addEventListener('visibilitychange',sync);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(strip);
 sync();
})();
