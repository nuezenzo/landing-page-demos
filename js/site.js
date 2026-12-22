/* Shared behaviour: language, booking form to WhatsApp, open/closed status, motion. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const params = new URLSearchParams(location.search);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis;
if (!REDUCED && window.Lenis) {
  lenis = new Lenis({ lerp: .09 });
  (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })();
}

/* ---- opening hours: decimal 24h, null = closed, day 0 = Sunday ---- */
function hoursStatus(lang) {
  const H = window.HOURS; if (!H) return;
  const n = new Date(), d = n.getDay(), h = n.getHours() + n.getMinutes() / 60, today = H[d];
  const open = !!today && h >= today[0] && h < today[1];
  const f = x => Math.floor(x) + ':' + String(Math.round((x % 1) * 60)).padStart(2, '0');
  const names = lang === 'es' ? ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
    : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  let sub;
  if (open) sub = (lang === 'es' ? 'hasta las ' : 'until ') + f(today[1]);
  else if (today && h < today[0]) sub = (lang === 'es' ? 'hoy abrimos a las ' : 'opens today at ') + f(today[0]);
  else for (let i = 1; i < 8; i++) { const k = (d + i) % 7; if (H[k]) { sub = (lang === 'es' ? `abrimos el ${names[k]} a las ` : `opens ${names[k]} at `) + f(H[k][0]); break; } }
  const word = open ? (lang === 'es' ? 'Abierto ahora' : 'Open now') : (lang === 'es' ? 'Cerrado' : 'Closed');
  const stamp = $('#stamp'), st = $('#status');
  if (stamp) stamp.innerHTML = `<b>${word}</b><span>${sub}</span>`;
  if (st) { st.textContent = `${word}, ${sub}`; st.classList.toggle('on', open); }
  $$('[data-days]').forEach(e => e.classList.toggle('today', e.dataset.days.split(',').includes(String(d))));
}

/* ---- Spanish / English, plus ?cl for a Chilean version of the demo ---- */
function localize() {
  if (!params.has('cl') || !window.CL) return;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) for (const [a, b] of CL) if (w.currentNode.data.includes(a)) w.currentNode.data = w.currentNode.data.replaceAll(a, b);
  $$('a[href^="tel:"]').forEach(a => a.setAttribute('href', '#contacto'));
}
function setLang(l) {
  document.documentElement.lang = l;
  $$('[data-en]').forEach(e => { e.dataset.es ??= e.innerHTML; e.innerHTML = e.dataset[l]; });
  $$('[data-en-ph]').forEach(e => { e.dataset.esPh ??= e.placeholder; e.placeholder = l === 'en' ? e.dataset.enPh : e.dataset.esPh; });
  $$('.lang').forEach(b => b.textContent = l === 'es' ? 'English' : 'Español');
  localize(); hoursStatus(l);
}
$$('.lang').forEach(b => b.onclick = () => setLang(document.documentElement.lang === 'es' ? 'en' : 'es'));
setLang(params.get('lang') === 'en' ? 'en' : 'es');

/* ---- form: writes the WhatsApp message for the visitor ---- */
const form = $('#waForm');
if (form) {
  const date = form.querySelector('[type=date]');
  if (date) date.min = new Date().toLocaleDateString('sv');
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const lines = $$('input,select,textarea', form).filter(i => i.value.trim())
      .map(i => `${i.labels[0].firstChild.textContent.trim()}: ${i.value.trim()}`);
    /* On a real site, add the shop's number: wa.me/13055550142 */
    window.open('https://wa.me/?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  });
}

/* ---- navigation ---- */
const burger = $('#burger'), menu = $('#navLinks');
if (burger) burger.onclick = () => {
  const open = menu.classList.toggle('open');
  burger.classList.toggle('open', open); burger.setAttribute('aria-expanded', open);
};
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = $(a.getAttribute('href')); if (!t) return;
  e.preventDefault();
  if (menu && menu.classList.contains('open')) burger.click();
  lenis ? lenis.scrollTo(t, { offset: -70 }) : t.scrollIntoView({ behavior: 'smooth' });
}));
const top_ = $('.top.top--trans');
if (top_) { const f = () => top_.classList.toggle('scrolled', scrollY > 58); addEventListener('scroll', f, { passive: true }); f(); }

/* ---- gallery and services ---- */
const box = $('.lightbox');
if (box) {
  $$('.zoom').forEach(b => b.onclick = () => { const i = b.querySelector('img'); box.firstElementChild.src = i.dataset.big || i.src; box.firstElementChild.alt = i.alt; box.classList.add('open'); });
  box.onclick = () => box.classList.remove('open');
  addEventListener('keydown', e => e.key === 'Escape' && box.classList.remove('open'));
}
$$('#svcList a').forEach(a => a.addEventListener('mouseenter', () => {
  $$('#svcList a').forEach(x => x.classList.toggle('on', x === a));
  $$('#svcFig img').forEach(i => i.classList.toggle('on', i.id === a.dataset.fig));
}));

const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
$$('.reveal,.stag').forEach(e => REDUCED ? e.classList.add('in') : io.observe(e));
