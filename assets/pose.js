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
  const capacity = economy ? 5 : width === 576 ? 9 : 12;
  const tile = width === 576 ? 240 : 352;
  const preview = new Image();
  preview.decoding = 'async';
  let ready = false, previewPainted = false;
  let start = 0, distance = 0, velocity = 0;
  const poster = media.querySelector('img');

  function warmPreview() {
    if (preview.src || motion.matches || document.hidden) return;
    preview.fetchPriority = economy ? 'low' : 'high';
    preview.src = 'assets/pose/preview-' + tile + '.webp';
    preview.decode().then(() => { ready = true; schedule(); }).catch(() => {
      // Individual frames remain available if a sheet fails to load.
    });
  }

  // Add the two weighted alpha images on a clear canvas. This keeps
  // transparent edges soft without making the body translucent.
  function drawPreview(position) {
    const at = position * 80 / last;
    const left = Math.floor(at), blend = at - left;
    const height = tile * 1.25;
    function draw(i, alpha) {
      ctx.globalAlpha = alpha;
      ctx.drawImage(preview, i % 9 * tile, Math.floor(i / 9) * height,
        tile, height, 0, 0, canvas.width, canvas.height);
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    draw(left, 1 - blend);
    if (blend > 0 && left < 80) {
      ctx.globalCompositeOperation = 'lighter';
      draw(left + 1, blend);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.globalAlpha = 1;
  }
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
    // During rapid movement avoid flooding the connection with stale requests.
    if (ready && stride > 1) {
      // Fetch the landing pose only once the destination stops changing.
      if (goal === lastGoal) add(Math.round(goal));
      return next;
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

  let lastGoal = -1;
  function render(now) {
    scheduled = false;
    if (!visible || motion.matches || document.hidden) return;
    if (dirty) {
      const progress = distance > 1 ? (scrollY - start) / distance
        : (innerHeight - track.getBoundingClientRect().top) / (innerHeight + track.offsetHeight);
      goal = Math.max(0, Math.min(1, progress)) * last;
      dirty = false;
    }
    // A slow device may skip multiple refreshes. Use elapsed time while
    // moving so the portrait catches up instead of playing in slow motion.
    const elapsed = Math.max(1, now - lastTime);
    const dt = velocity === 0 && elapsed > 70 ? 32 : Math.min(500, elapsed);
    lastTime = now;
    // Critically damped spring, integrated in milliseconds for 60/120 Hz displays.
    const speed = 1 / 55;
    const offset = pose - goal;
    const v = velocity + speed * offset;
    const decay = Math.exp(-speed * dt);
    const before = pose;
    pose = Math.max(0, Math.min(last, goal + (offset + v * dt) * decay));
    velocity = (velocity - speed * v * dt) * decay;
    if (Math.abs(goal - pose) < .05 && Math.abs(velocity) < .002) {
      pose = goal;
      velocity = 0;
    } else schedule();
    const delta = pose - before;
    const index = Math.round(pose);
    if (previous !== index) direction = Math.sign(index - previous);
    previous = index;
    const stride = Math.max(1, Math.min(12, Math.round(Math.abs(delta) * 20 / dt)));
    const wanted = plan(index, stride);
    lastGoal = goal;
    // During a fast seek, display the closest decoded frame without flashing
    // the poster or stepping backwards. Keep the current image on the canvas.
    let best = painted;
    for (const i of cache.keys()) {
      if (best < 0 || Math.abs(index - i) < Math.abs(index - best)) best = i;
    }
    const movingFast = Math.abs(velocity) > (previewPainted ? .027 : .075);
    const usePreview = ready && (movingFast || !cache.has(index)) && !(index === 0 && poster.naturalWidth && !movingFast);
    if (usePreview && (!previewPainted || pose !== before)) {
      drawPreview(pose);
      previewPainted = true;
      painted = index;
    } else if (!usePreview && index === 0 && poster.naturalWidth) {
      media.classList.remove('painted');
      previewPainted = false;
      painted = 0;
    } else if (!usePreview && best >= 0 && cache.has(best) && (best !== painted || previewPainted)) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(cache.get(best), 0, 0);
      previewPainted = false;
      painted = best;
    }
    if (painted >= 0 && (painted > 0 || previewPainted || !poster.naturalWidth)
        && !media.classList.contains('painted')) media.classList.add('painted');
    if (painted >= 0 && canvas.dataset.frame !== String(frames[painted])) {
      canvas.dataset.frame = String(frames[painted]);
    }
    for (const i of cache.keys()) if (!wanted.has(i) && cache.size > capacity - 2) cache.delete(i);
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
    const box = track.getBoundingClientRect();
    start = scrollY + box.top - (parseFloat(getComputedStyle(stage).top) || 0);
    distance = box.height - stage.offsetHeight;
    if (motion.matches) {
      velocity = 0;
      previewPainted = false;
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
    if (visible) { warmPreview(); update(); }
    else cache.clear();
  }, {rootMargin: '160px 0px'}).observe(track);
  addEventListener('scroll', update, {passive:true});
  addEventListener('resize', layout);
  addEventListener('online', () => { failures.clear(); update(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cache.clear();
    else { if (visible) warmPreview(); update(); }
  });
  motion.addEventListener('change', () => { layout(); if (visible) warmPreview(); });
})();
