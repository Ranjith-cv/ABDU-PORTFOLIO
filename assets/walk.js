(() => {
  const track = document.querySelector('.walk-track');
  const stage = track.querySelector('.hero');
  const media = track.querySelector('.walk-media');
  const canvas = media.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const frames = JSON.parse(media.dataset.frames).filter((id,i,all)=>id!==all[i-1]);
  if (!ctx || !frames.length) return;

  const small = matchMedia('(max-width:600px)').matches || navigator.connection?.saveData;
  const width = small ? 460 : 736;
  canvas.width = width;
  canvas.height = small ? 675 : 1080;
  ctx.imageSmoothingQuality = 'high';
  const cache = new Map(), pending = new Set(), failed = new Set();
  const limit = small ? 13 : 18;
  let goal=0, pose=0, lastTime=0, dirty=true, previous=0;
  let target = 0, direction = 1, painted = -1, visible = false, scheduled = false;

  // Prioritize the requested pose, then decode a short window in the scroll direction.
  function windowIds() {
    const ids = new Set([frames[target],frames[Math.round(goal)]]);
    if(Math.abs(goal-target)>3) ids.add(frames[target+direction*2]);
    for (let n=1; n<frames.length && ids.size<limit; n++) {
      const next = frames[target + n*direction];
      if (next !== undefined) ids.add(next);
      if (n<=4 || next===undefined) {
        const prev = frames[target - n*direction];
        if (prev !== undefined) ids.add(prev);
      }
    }
    return ids;
  }
  async function load(id) {
    pending.add(id);
    const img = new Image();
    img.decoding = 'async';
    img.fetchPriority = id===frames[target] ? 'high' : 'low';
    img.src = 'assets/walk/'+width+'-'+id+'.webp';
    try {
      await img.decode();
      if (visible && !motion.matches) cache.set(id,img);
    } catch {
      failed.add(id);
    } finally {
      pending.delete(id);
      schedule();
    }
  }
  function render(time) {
    scheduled = false;
    if (motion.matches || !visible) return;
    if(dirty){
      const box = track.getBoundingClientRect();
      const distance = box.height - stage.offsetHeight;
      const offset = parseFloat(getComputedStyle(stage).top) || 0;
      goal = Math.max(0,Math.min(1,(offset-box.top)/Math.max(1,distance)))*(frames.length-1);
      dirty=false;
    }
    const dt=Math.min(32,Math.max(0,time-lastTime));
    lastTime=time;
    pose+=(goal-pose)*(1-Math.exp(-dt/76));
    if(Math.abs(goal-pose)<.08) pose=goal;
    else schedule();
    const index = Math.round(pose);
    if (index!==target) direction = Math.sign(index-target);
    target = index;
    const ids = windowIds();
    let nearest = target;
    if (!cache.has(frames[target])) {
      // During a fling, show the closest ready pose only if it advances the animation.
      const step = Math.sign(previous-target);
      while (nearest!==previous && !cache.has(frames[nearest])) nearest+=step;
    }
    const wanted = frames[nearest];
    // Keep the last good frame on screen during fast seeks and slow downloads.
    if (painted!==wanted && cache.has(wanted)) {
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(cache.get(wanted),0,0);
      media.classList.add('painted');
      painted=wanted;
      previous=nearest;
      canvas.dataset.frame=String(nearest+1);
    }
    for (const id of cache.keys()) if (!ids.has(id)) cache.delete(id);
    for (const id of ids) {
      if (pending.size>=3) break;
      if (!pending.has(id) && !failed.has(id) && !cache.has(id)) load(id);
    }
  }
  function schedule() {
    if (!scheduled && visible && !motion.matches) {
      scheduled=true;
      requestAnimationFrame(render);
    }
  }
  function layout() {
    dirty=true;
    track.style.setProperty('--stage',stage.offsetHeight+'px');
    track.classList.toggle('scrub',!motion.matches);
    if (motion.matches) {
      media.classList.remove('painted');
      cache.clear();
      painted=-1;
    }
    schedule();
  }
  layout();
  new ResizeObserver(layout).observe(stage);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if (visible) {dirty=true;schedule();}
    else cache.clear();
  },{rootMargin:'180px 0px'}).observe(track);
  addEventListener('scroll',()=>{dirty=true;schedule()},{passive:true});
  addEventListener('resize',layout);
  motion.addEventListener('change',layout);
})();
