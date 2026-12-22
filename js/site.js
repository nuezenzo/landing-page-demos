/* Shared behaviour: language, booking form to WhatsApp, open/closed status, motion. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const params = new URLSearchParams(location.search);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis;
if (!REDUCED && window.Lenis) {
  lenis = new Lenis({ lerp: .09 });
  (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })();
}

/* ---- WhatsApp: the number is set once per page, in window.WHATSAPP.
   Country code and digits only, e.g. '13055551234'. Empty = the visitor picks the chat. ---- */
const waLink = text => `https://wa.me/${window.WHATSAPP || ''}?text=${encodeURIComponent(text)}`;
const WA_TEXT = {
  es: ['¿Le ayudamos?', 'Escríbanos por WhatsApp', 'Hola, vi su página web y quiero hacer una consulta.'],
  en: ['Need a hand?', 'Message us on WhatsApp', 'Hi, I saw your website and have a question.'],
};
let waBtn;
if ('WHATSAPP' in window) {
  waBtn = document.createElement('a');
  waBtn.className = 'wa'; waBtn.target = '_blank'; waBtn.rel = 'noopener';
  waBtn.innerHTML = '<span class="wa-tip"><b></b><small></small></span><span class="wa-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg></span>';
  document.body.append(waBtn);
  setTimeout(() => waBtn.classList.add('show'), 1200);
  setTimeout(() => waBtn.classList.add('tip'), 3500);
  setTimeout(() => waBtn.classList.remove('tip'), 11000);
}
function labelWa(l) {
  if (!waBtn) return;
  const [a, b, msg] = WA_TEXT[l];
  waBtn.querySelector('b').textContent = a; waBtn.querySelector('small').textContent = b;
  waBtn.setAttribute('aria-label', b); waBtn.href = waLink(msg);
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
  localize(); hoursStatus(l); labelWa(l);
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
    window.open(waLink(lines.join('\n')), '_blank', 'noopener');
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
