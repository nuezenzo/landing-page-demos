/* Cabins demo: the plan, the date search and the WhatsApp message. Loaded after site.js. */
const img = (id, w) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;

/* Everything the owner may want to change is here. Prices per night in Chilean pesos. */
const CABINS = {
  punta: {
    max: 2, low: 62000, high: 78000, out: 'photo-1604609165678-096d20fab1ad', in: 'photo-1795204789041-dc04891d19b9',
    es: ['La Punta', 'La más chica y la que está más cerca del agua. El ventanal da al lago, así que se ve desde la cama.', '1 matrimonial', '15 metros', 'Pellet'],
    en: ['La Punta', 'The smallest one, and the closest to the water. The big window faces the lake, so you can see it from bed.', '1 double', '15 metres', 'Pellet stove'],
  },
  quila: {
    max: 4, low: 76000, high: 95000, out: 'photo-1537197518227-a36efeafd477', in: 'photo-1795460115288-029becd0e7ac',
    es: ['La Quila', 'Metida en el bosque, con corredor techado. Cuando llueve es la mejor de las cuatro.', '1 matrimonial y 1 camarote', '120 metros por sendero', 'Leña'],
    en: ['La Quila', 'Set in the woods, with a covered porch. When it rains, this is the best of the four.', '1 double and 1 bunk bed', '120 metres by footpath', 'Wood stove'],
  },
  alto: {
    max: 4, low: 80000, high: 99000, out: 'photo-1772454697149-4ead43f7a218', in: 'photo-1727706572437-4fcda0cbd66f',
    es: ['El Alto', 'Arriba de la loma, con vista a todo el lago. Se sube caminando los últimos 80 metros, así que conviene viajar liviano.', '1 matrimonial y 2 de una plaza', '300 metros, en bajada', 'Leña'],
    en: ['El Alto', 'Up on the hill, looking over the whole lake. The last 80 metres are on foot, so pack light.', '1 double and 2 singles', '300 metres, downhill', 'Wood stove'],
  },
  grande: {
    max: 7, low: 118000, high: 148000, out: 'photo-1628620801061-51e05d0ad917', in: 'photo-1631630259742-c0f0b17c6c10',
    es: ['La Grande', 'Para dos familias o un grupo de amigos. Tiene mesa para ocho y el auto llega hasta la puerta.', '2 matrimoniales y 3 de una plaza', '40 metros', 'Leña y pellet'],
    en: ['La Grande', 'For two families or a group of friends. It has a table for eight, and you can park at the door.', '2 doubles and 3 singles', '40 metres', 'Wood and pellet stoves'],
  },
};
const T = {
  es: { max: 'Capacidad', people: 'personas', beds: 'Camas', shore: 'Hasta el lago', heat: 'Calefacción', price: 'La noche', from: 'temporada baja', to: 'alta', ask: 'Consultar por', inside: 'interior',
    order: 'La salida tiene que ser después de la llegada.', min: 'La estadía mínima es de 2 noches.', none: 'Para más de 7 personas hay que arrendar dos cabañas. Escríbenos y vemos la combinación.',
    fits: (n, p) => `Para ${p === 1 ? '1 persona' : p + ' personas'} y ${n} noches te sirven: `, and: ' y ', tail: 'Falta confirmar que estén libres: pregúntanos por WhatsApp.',
    msg: (c, s) => `Hola, quiero consultar por la cabaña ${c}${s ? `, del ${s.a} al ${s.b} (${s.n} noches), ${s.p === 1 ? '1 persona' : s.p + ' personas'}` : ''}.` },
  en: { max: 'Sleeps', people: 'people', beds: 'Beds', shore: 'To the lake', heat: 'Heating', price: 'Per night', from: 'low season', to: 'high', ask: 'Ask about', inside: 'inside',
    order: 'The departure date has to be after the arrival.', min: 'The minimum stay is 2 nights.', none: 'For more than 7 people you need two cabins. Message us and we will find the right pair.',
    fits: (n, p) => `For ${p === 1 ? '1 person' : p + ' people'} and ${n} nights, these fit: `, and: ' and ', tail: 'We still need to confirm they are free: ask us on WhatsApp.',
    msg: (c, s) => `Hi, I would like to ask about the cabin ${c}${s ? `, from ${s.a} to ${s.b} (${s.n} nights), ${s.p === 1 ? '1 person' : s.p + ' people'}` : ''}.` },
};
const lang = () => document.documentElement.lang === 'en' ? 'en' : 'es';
const clp = n => '$' + n.toLocaleString('es-CL');
const day = s => new Date(s + 'T12:00');
const nice = s => day(s).toLocaleDateString(lang() === 'es' ? 'es-CL' : 'en-GB', { day: 'numeric', month: 'long' });
/* High season: 15 December to 15 March, and July. */
const isHigh = d => { const k = (d.getMonth() + 1) * 100 + d.getDate(); return k >= 1215 || k <= 315 || (k >= 701 && k <= 731); };

let current = 'punta', stay = null;

function total(c) {
  let sum = 0;
  for (let i = 0; i < stay.n; i++) { const d = day(stay.from); d.setDate(d.getDate() + i); sum += isHigh(d) ? c.high : c.low; }
  return sum;
}
function show(id) {
  current = id;
  const c = CABINS[id], l = lang(), t = T[l], [name, text, beds, shore, heat] = c[l];
  const s = stay && { a: nice(stay.from), b: nice(stay.to), n: stay.n, p: stay.p };
  $('#sheet').innerHTML = `<div class="sheet-img"><img src="${img(c.out, 900)}" alt="${name}"><img src="${img(c.in, 700)}" alt="${name}, ${t.inside}"></div>
    <h3>${name}</h3><p>${text}</p>
    <dl><div><dt>${t.max}</dt><dd>${c.max} ${t.people}</dd></div><div><dt>${t.beds}</dt><dd>${beds}</dd></div><div><dt>${t.shore}</dt><dd>${shore}</dd></div><div><dt>${t.heat}</dt><dd>${heat}</dd></div>
    <div><dt>${t.price}</dt><dd>${clp(c.low)} ${t.from}, ${clp(c.high)} ${t.to}</dd></div></dl>
    <a class="btn" target="_blank" rel="noopener" href="${waLink(t.msg(name, s))}">${t.ask} ${name}</a>`;
  $$('.cab').forEach(g => g.classList.toggle('on', g.dataset.c === id));
  $$('.pick button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === id));
}
function labels() {
  const l = lang();
  $$('.pick button').forEach(b => { const c = CABINS[b.dataset.c]; b.innerHTML = `${c[l][0]}<small>${c.max} ${T[l].people}</small>`; });
}
function answer() {
  const out = $('#answer'), t = T[lang()], p = +$('#people').value, from = $('#from').value, to = $('#to').value;
  const mark = f => $$('.cab,.pick button').forEach(e => e.classList.toggle('small', f(e.dataset.c)));
  stay = null; mark(() => false);
  if (!from || !to) { out.textContent = ''; return; }
  const n = Math.round((day(to) - day(from)) / 864e5);
  if (n < 1) { out.textContent = t.order; return; }
  if (n < 2) { out.textContent = t.min; return; }
  const ok = Object.keys(CABINS).filter(k => CABINS[k].max >= p);
  if (!ok.length) { out.textContent = t.none; return; }
  stay = { from, to, n, p };
  mark(k => CABINS[k].max < p);
  const list = ok.map(k => `${CABINS[k][lang()][0]} (${clp(total(CABINS[k]))})`);
  out.textContent = t.fits(n, p) + (list.length > 1 ? list.slice(0, -1).join(', ') + t.and + list.at(-1) : list[0]) + '. ' + t.tail;
  if (!ok.includes(current)) current = ok[0];
}

const today = new Date().toLocaleDateString('sv');
$('#from').min = $('#to').min = today;
$('#from').addEventListener('change', e => { $('#to').min = e.target.value || today; });
$('#stay').addEventListener('submit', e => {
  e.preventDefault(); answer(); show(current);
  if (stay) $('#cabanas').scrollIntoView();
});
$$('.cab,.pick button').forEach(b => b.addEventListener('click', () => show(b.dataset.c)));
$$('.lang').forEach(b => b.addEventListener('click', () => { labels(); if (stay) answer(); show(current); year(); }));

/* month names, with the current one marked */
function year() {
  const f = new Intl.DateTimeFormat(lang() === 'es' ? 'es-CL' : 'en-GB', { month: 'short' });
  $$('#months th').slice(1).forEach((th, i) => { th.textContent = f.format(new Date(2026, i, 5)).replace('.', '').slice(0, 3); th.classList.toggle('now', i === new Date().getMonth()); });
  $$('.cal tbody tr').forEach(r => $$('td', r).forEach((td, i) => td.dataset.m = f.format(new Date(2026, i, 5))[0].toUpperCase()));
}
labels(); show(current); year();
