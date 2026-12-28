document.documentElement.classList.add('js');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const loader = document.querySelector('.loader');
const counter = document.querySelector('#load-count');
const started = performance.now();
function loadFrame(now) {
  const progress = Math.min(100, Math.round((now - started) / 12));
  counter.textContent = String(progress).padStart(2, '0');
  if (progress < 100 && !reduced) requestAnimationFrame(loadFrame);
  else { loader.classList.add('loaded'); setTimeout(() => loader.remove(), 900); }
}
requestAnimationFrame(loadFrame);
// Always release the introduction, including on slow or interrupted devices.
setTimeout(() => loader.remove(), 3500);
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('nav');
function closeMenu() { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
}), { threshold: .08 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach(item => {
    item.classList.toggle('active', item === button);
    item.setAttribute('aria-pressed', String(item === button));
  });
  document.querySelectorAll('.project').forEach(project => {
    project.hidden = button.dataset.filter !== 'all' && button.dataset.filter !== project.dataset.category;
  });
}));
const cases = JSON.parse(document.querySelector('#case-data').textContent);
const dialog = document.querySelector('#case-dialog');
document.querySelectorAll('.open-case').forEach(button => button.addEventListener('click', () => {
  const item = cases.find(item => item[0] === button.dataset.case);
  document.querySelector('#case-title').textContent = item[2].replaceAll('\\n', '\n');
  document.querySelector('#case-description').textContent = item[5];
  const list = document.querySelector('#case-steps');
  list.replaceChildren(...item[6].map(text => { const li = document.createElement('li'); li.textContent = text; return li; }));
  dialog.showModal();
}));
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
document.querySelector('#dialog-contact').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
if (!reduced && matchMedia('(pointer:fine)').matches) {
  const hero = document.querySelector('.hero');
  const name = document.querySelector('.hero-name');
  hero.addEventListener('pointermove', event => {
    const box = hero.getBoundingClientRect();
    name.style.translate = `${(event.clientX - box.left - box.width / 2) * .015}px ${(event.clientY - box.top - box.height / 2) * .01}px`;
  });
  hero.addEventListener('pointerleave', () => { name.style.translate = '0 0'; });
}
