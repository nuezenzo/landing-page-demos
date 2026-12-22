/* Verde Sur: the lawn you can mow, and the price calculator. Loaded after site.js. */
const CL_MODE = params.has('cl');

/* ---- the lawn ---- */
(() => {
  const hero = $('.lawn'), cv = $('#grass'), mower = $('.mower'), ctx = cv.getContext('2d');
  let W, H, S, cut, last, angle = 0, busy = true, raf;
  const blades = (c, n, tones, len) => {
    c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const x = Math.random() * W, y = Math.random() * H, l = len * (.6 + Math.random() * .8);
      c.strokeStyle = tones[i % tones.length]; c.lineWidth = 1 + Math.random() * 1.6;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (Math.random() - .5) * 5, y - l * .6, x + (Math.random() - .5) * l * .9, y - l); c.stroke();
    }
  };
  function mowedLayer() {
    const o = document.createElement('canvas'); o.width = W; o.height = H; const c = o.getContext('2d');
    for (let x = 0, i = 0; x < W; x += S, i++) { c.fillStyle = i % 2 ? '#3d8a34' : '#317a2b'; c.fillRect(x, 0, S + 1, H); }
    c.globalAlpha = .28; blades(c, W * H / 420, ['#58a548', '#235f20', '#6db75a'], 5);
    return o;
  }
  const stroke = (a, b) => { ctx.strokeStyle = cut; ctx.lineCap = 'round'; ctx.lineWidth = S * 1.04; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x + .01, b.y); ctx.stroke(); };
  const place = p => { mower.style.transform = `translate(${p.x}px,${p.y}px) rotate(${angle}deg)`; };
  function go(p) {
    if (last) { const dx = p.x - last.x, dy = p.y - last.y; if (Math.hypot(dx, dy) > 3) angle = Math.atan2(dy, dx) * 180 / Math.PI + 90; stroke(last, p); }
    last = p; place(p);
  }
  function setup() {
    cancelAnimationFrame(raf);
    const r = hero.getBoundingClientRect(); W = Math.round(r.width); H = Math.round(r.height); S = W < 700 ? 58 : 84;
    cv.width = W; cv.height = H; ctx.fillStyle = '#23611f'; ctx.fillRect(0, 0, W, H);
    blades(ctx, W * H / 130, ['#1a4f18', '#2f7427', '#3f8a30', '#174315', '#4f9a3c'], 17);
    for (let i = 0; i < W * H / 9000; i++) { ctx.fillStyle = i % 3 ? '#fff' : '#ffd84d'; ctx.beginPath(); ctx.arc(Math.random() * W, Math.random() * H, 2.6, 0, 7); ctx.fill(); }
    cut = ctx.createPattern(mowedLayer(), 'no-repeat'); last = null;
    /* the mower does the part behind the text; the rest is left for the visitor */
    const cols = W < 700 ? Math.ceil(W / S) : Math.ceil(W * .64 / S), end = W < 700 ? H - 96 : H + S;
    const path = []; for (let i = 0; i < cols; i++) { const x = i * S + S / 2; path.push(...(i % 2 ? [[x, end], [x, -S]] : [[x, -S], [x, end]])); }
    const finish = () => { busy = false; last = null; angle = 0; place({ x: W < 700 ? W - 60 : W * .8, y: W < 700 ? H - 50 : H * .46 }); };
    if (REDUCED) { path.slice(1).forEach((p, i) => stroke({ x: path[i][0], y: path[i][1] }, { x: p[0], y: p[1] })); finish(); return; }
    /* the headline must be readable from the first frame, so its columns start mowed */
    let seg = 0, pos = 0; const speed = (cols * (end + S)) / 95;
    ctx.globalAlpha = 1; busy = true;
    (function step() {
      let left = speed;
      while (left > 0 && seg < path.length - 1) {
        const [x1, y1] = path[seg], [x2, y2] = path[seg + 1], L = Math.hypot(x2 - x1, y2 - y1), adv = Math.min(left, L - pos); pos += adv; left -= adv;
        go({ x: x1 + (x2 - x1) * pos / L, y: y1 + (y2 - y1) * pos / L });
        if (pos >= L - .01) { seg++; pos = 0; }
      }
      if (seg < path.length - 1) raf = requestAnimationFrame(step); else finish();
    })();
  }
  cv.addEventListener('pointermove', e => {
    if (busy) return;
    const r = cv.getBoundingClientRect(); hero.classList.add('used'); go({ x: e.clientX - r.left, y: e.clientY - r.top });
  });
  cv.addEventListener('pointerdown', e => { if (!busy) { const r = cv.getBoundingClientRect(); last = null; const p = { x: e.clientX - r.left, y: e.clientY - r.top }; go(p); stroke(p, p); } });
  cv.addEventListener('pointerleave', () => { last = null; });
  let w0 = innerWidth, t; addEventListener('resize', () => { if (innerWidth === w0) return; w0 = innerWidth; clearTimeout(t); t = setTimeout(setup, 200); });
  setup();
})();

/* ---- price: everything the owner may want to change ---- */
const PRICE = CL_MODE
  ? { min: 40, max: 1000, step: 10, start: 200, unit: 'm²', perSqm: 55, base: 14000, trim: 12000, haul: 8000, round: 1000, fmt: n => '$' + n.toLocaleString('es-CL') }
  : { min: 500, max: 10000, step: 100, start: 2500, unit: 'ft²', perSqm: .1, base: 28, trim: 25, haul: 15, round: 1, fmt: n => '$' + n.toLocaleString('en-US'), sqft: true };
const VISITS = { week: 4, two: 2, once: 1 }, OFF = { week: .85, two: 1, once: 1.25 };
const TX = {
  es: { visit: 'por visita', month: (p, n) => `${p} al mes, con ${n} visitas.`, once: 'Un corte suelto, sin compromiso.', size: ['Como un patio chico', 'Como media cancha de tenis', 'Más o menos una cancha de tenis', 'Como dos canchas de tenis', 'Terreno grande: conviene ir a verlo'], freq: { week: 'cada semana', two: 'cada dos semanas', once: 'una vez' }, trim: 'poda', haul: 'retiro de restos', msg: (s, f, x, p) => `Hola, tengo un jardín de ${s} y quiero corte ${f}${x ? ' con ' + x : ''}. La página me calculó ${p} por visita.` },
  en: { visit: 'per visit', month: (p, n) => `${p} a month, with ${n} visits.`, once: 'A single cut, no commitment.', size: ['A small yard', 'About half a tennis court', 'About one tennis court', 'About two tennis courts', 'A big lot: we should come and see it'], freq: { week: 'every week', two: 'every two weeks', once: 'once' }, trim: 'trimming', haul: 'hauling', msg: (s, f, x, p) => `Hi, my yard is ${s} and I would like mowing ${f}${x ? ' with ' + x : ''}. Your website estimated ${p} per visit.` },
};
const sz = $('#size'); Object.assign(sz, { min: PRICE.min, max: PRICE.max, step: PRICE.step }); sz.value = PRICE.start;
function price() {
  const t = TX[document.documentElement.lang === 'en' ? 'en' : 'es'], v = +sz.value, m2 = PRICE.sqft ? v * .0929 : v, f = $('[name=freq]:checked').value, a = $('#trim').checked, b = $('#haul').checked;
  let p = (PRICE.base + m2 * PRICE.perSqm) * OFF[f] + (a ? PRICE.trim : 0) + (b ? PRICE.haul : 0);
  p = Math.round(p / PRICE.round) * PRICE.round;
  const size = v.toLocaleString(CL_MODE ? 'es-CL' : 'en-US') + ' ' + PRICE.unit;
  $('#sizeOut').textContent = size;
  $('#like').textContent = t.size[m2 < 90 ? 0 : m2 < 190 ? 1 : m2 < 360 ? 2 : m2 < 600 ? 3 : 4];
  $('#each').textContent = PRICE.fmt(p); $('#eachL').textContent = t.visit;
  $('#month').textContent = f === 'once' ? t.once : t.month(PRICE.fmt(p * VISITS[f]), VISITS[f]);
  $('#send').href = waLink(t.msg(size, t.freq[f], [a && t.trim, b && t.haul].filter(Boolean).join(document.documentElement.lang === 'en' ? ' and ' : ' y '), PRICE.fmt(p)));
}
$('#quote').addEventListener('input', price); $$('.lang').forEach(b => b.addEventListener('click', price)); price();
