/* Portfolio home: shows each sample running inside the page. Loaded after site.js. */
const DEMOS = {
  cabins: { color: '#12343f', es: 'El huésped elige su cabaña en un plano del terreno, pone las fechas y ve el total.', en: 'Guests pick a cabin on a map of the property, set their dates and see the total.' },
  'auto-repair': { color: '#b3241c', es: 'El cliente cuenta qué le pasa al auto y pide hora. El mensaje llega escrito a tu WhatsApp.', en: 'Customers say what the car is doing and book a visit. The message reaches your WhatsApp already written.' },
  barbershop: { color: '#33201a', es: 'Precios a la vista, galería de cortes, y avisa si la barbería está abierta en este momento.', en: 'Prices up front, a gallery of cuts, and it says whether the shop is open right now.' },
  landscaping: { color: '#236320', es: 'El cliente mueve una barra con el tamaño de su jardín y sabe cuánto le va a costar.', en: 'Customers slide to the size of their yard and find out what it will cost.' },
};
const pick = $('#pick'), screen_ = $('.screen'), frame = $('.screen iframe'), LG = () => document.documentElement.lang === 'en' ? 'en' : 'es';
let phone = false;
const small = () => innerWidth <= 800;
const src = id => `${id}.html?${LG() === 'en' ? 'lang=en' : 'cl'}`;
function fit() {
  const mobile = phone || small(), box = small() ? screen_.clientWidth : phone ? 390 : $('.stage .hold').clientWidth;
  const w = mobile ? box : 1360, k = box / w, h = mobile ? Math.min(720, innerHeight * .8) : Math.min(box * .56, innerHeight * .82);
  screen_.style.setProperty('--h', h + 'px');
  Object.assign(frame.style, { width: w + 'px', height: h / k + 'px', transform: `scale(${k})` });
}
function show(id) {
  const d = DEMOS[id]; document.documentElement.style.setProperty('--c', d.color);
  $('#about').textContent = d[LG()]; $('.full').href = src(id);
  screen_.classList.remove('live');
  if (frame.dataset.src !== src(id)) { frame.dataset.src = src(id); frame.contentWindow.location.replace(src(id)); }
}
pick.addEventListener('change', () => { if (pick.value === 'other') { $('#hablemos').scrollIntoView(); pick.value = Object.keys(DEMOS).find(k => frame.dataset.src.startsWith(k)); return; } show(pick.value); });
$('.try').addEventListener('click', () => { screen_.classList.add('live'); frame.focus(); });
/* leaving the sample gives the scroll back to this page */
screen_.addEventListener('mouseleave', () => screen_.classList.remove('live'));
$$('.view button').forEach(b => b.addEventListener('click', () => {
  phone = b.dataset.v === 'phone'; screen_.classList.toggle('phone', phone);
  $$('.view button').forEach(x => x.setAttribute('aria-pressed', x === b)); fit();
}));
addEventListener('resize', fit);
$$('.lang').forEach(b => b.addEventListener('click', () => { links(); show(pick.value); }));
function links() { $$('.rows a').forEach(a => a.href = src(a.dataset.d)); }
links(); fit(); show(pick.value);
