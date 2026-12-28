(() => {
  const track = document.querySelector('.walk-track');
  const stage = track.querySelector('.hero');
  const media = track.querySelector('.walk-media');
  const canvas = media.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const frames = JSON.parse(media.dataset.frames);
  if (!ctx || !frames.length) return;

  const last = frames.length - 1;
  const economy = navigator.connection?.saveData;
  const mobile = matchMedia('(max-width: 600px)');
  const width = mobile.matches || economy ? 576 : 864;
  canvas.width = width;
  canvas.height = width * 1.25;
  const cache = new Map(), pending = new Set(), failures = new Map();
  const capacity = economy ? 7 : width === 576 ? 13 : 16;
  let visible = false, scheduled = false, dirty = true;
  let goal = 0, pose = 0, previous = 0, direction = 1, lastTime = 0;
  let painted = -1;

  function schedule() {
    if (scheduled || !visible || motion.matches || document.hidden) return;
    scheduled = true;
    requestAnimationFrame(render);
  }

  async function decode(index, urgent) {
    pending.add(index);
    const image = new Image();
    image.decoding = 'async';
    image.fetchPriority = urgent ? 'high' : 'low';
    image.src = 'assets/pose/' + width + '-' + frames[index] + '.webp';
    try {
      await image.decode();
      if (visible && !motion.matches && !document.hidden) cache.set(index, image);
    } catch {
      failures.set(index, (failures.get(index) || 0) + 1);
    } finally {
      pending.delete(index);
      schedule();
    }
  }

  // Prioritise the visible pose, the landing pose, then the predicted path.
  function plan(index, stride) {
    const next = new Set();
    function add(i) {
      if (i >= 0 && i <= last && next.size < capacity) next.add(i);
    }
    add(index);
    add(Math.round(goal));
    for (let i = 1; i <= 4; i++) add(index + direction * i * stride);
    add(index - direction);
    add(index - direction * 2);
    for (let i = 1; i <= capacity; i++) {
      add(index + direction * i);
      if (index + direction * i < 0 || index + direction * i > last) add(index - direction * i);
    }
    return next;
  }

  function render(now) {
    scheduled = false;
    if (!visible || motion.matches || document.hidden) return;
    if (dirty) {
      const box = track.getBoundingClientRect();
      const distance = box.height - stage.offsetHeight;
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      const progress = distance > 1 ? (top - box.top) / distance
        : (innerHeight - box.top) / (innerHeight + box.height);
      goal = Math.max(0, Math.min(1, progress)) * last;
      dirty = false;
    }
    const dt = Math.min(40, Math.max(1, now - lastTime));
    lastTime = now;
    const delta = (goal - pose) * (1 - Math.exp(-dt / 92));
    pose += delta;
    if (Math.abs(goal - pose) < .15) pose = goal;
    else schedule();
    const index = Math.round(pose);
    if (previous !== index) direction = Math.sign(index - previous);
    previous = index;
    const stride = Math.max(1, Math.min(12, Math.round(Math.abs(delta) * 20 / dt)));
    const wanted = plan(index, stride);
    // During a fast seek, display the closest decoded frame without flashing
    // the poster or stepping backwards. Keep the current image on the canvas.
    let best = painted;
    for (const i of cache.keys()) {
      if (best < 0 || Math.abs(index - i) < Math.abs(index - best)) best = i;
    }
    if (best >= 0 && best !== painted) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(cache.get(best), 0, 0);
      media.classList.add('painted');
      canvas.dataset.frame = String(frames[best]);
      painted = best;
    }
    for (const i of cache.keys()) if (!wanted.has(i)) cache.delete(i);
    for (const i of wanted) {
      if (pending.size >= (economy ? 2 : 4)) break;
      if (cache.has(i) || pending.has(i) || failures.get(i) >= 2) continue;
      decode(i, i === index || i === Math.round(goal));
    }
  }

  function update() { dirty = true; schedule(); }
  function layout() {
    track.style.setProperty('--stage', stage.offsetHeight + 'px');
    track.classList.toggle('scrub', !motion.matches);
    if (motion.matches) {
      media.classList.remove('painted');
      cache.clear();
      painted = -1;
    }
    update();
  }
  layout();
  new ResizeObserver(layout).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) update();
    else cache.clear();
  }, {rootMargin: '160px 0px'}).observe(track);
  addEventListener('scroll', update, {passive:true});
  addEventListener('resize', layout);
  addEventListener('online', () => { failures.clear(); update(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cache.clear();
    else update();
  });
  motion.addEventListener('change', layout);
})();
