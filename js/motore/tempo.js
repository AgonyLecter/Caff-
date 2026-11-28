// Il tempo che lascia tracce: le vite cambiano (matrimoni, bambini, traslochi, viaggi, pensioni) e il locale se lo
// ricorda (foto di Gocce appese ai muri, targhette sui tavoli, il giornale sul bancone, la pagina «Il locale ricorda»).
// Le frasi sono in js/dati/tempo.js. Succede solo mentre si gioca, un giorno alla volta.

const tFill = (t, o) =>
  gX(t, o.X || '')
    .replace(/\{X\}/g, o.X || '')
    .replace(/\{Y\}/g, o.Y || '')
    .replace(/\{Ld\}/g, o.Ld || '')
    .replace(/\{L\}/g, o.L || '')
    .replace(/\{B\}/g, o.B || '')
    .replace(/\{C\}/g, o.C || '')
    .replace(/\{G\}/g, o.G || '')
    .replace(/\{n\}/g, String(o.n || ''));
function traccia(k, o) {
  st.tracce = st.tracce || [];
  st.tracce.unshift({ d: st.day, t: tFill(TEMPO_TRACCE[k], o) });
  if (st.tracce.length > 40) st.tracce.pop();
}

/* ---------- le vite che cambiano ---------- */
// le possibilità di oggi, ognuna con quanto è probabile
function tempoOpzioni() {
  const out = [],
    nm = id => regDi(id);
  for (const [k, R] of Object.entries(st.rel)) {
    const [A, B] = k.split('|').map(nm);
    if (!A || !B) continue;
    if (R.k === 'fidanzati' && st.day - (R.cd || R.d || 0) >= 6) out.push({ k: 'matrimonio', w: 3, A, B, R });
    if (R.k === 'sposati' && !R.bebe && st.day - (R.cd || R.d || 0) >= 10) out.push({ k: 'bebe', w: 1.5, A, B, R });
  }
  st.regs
    .filter(r => !r.key && r.v >= 10)
    .forEach(r => {
      if (!r.lontano && !r.via) out.push({ k: 'trasloco', w: 0.25, A: r });
      if (!r.via && !r.lontano) out.push({ k: 'partenza', w: 0.4, A: r });
      if (r.type === 'nonno' && !r.pens && r.v >= 15) out.push({ k: 'pensione', w: 0.8, A: r });
    });
  return out;
}
// ogni mattina, a volte, succede qualcosa nella vita di qualcuno
function tempoGiorno() {
  if (mondoOff) return;
  tempoTracce();
  if (st.day < 8 || Math.random() > 0.5) return;
  const L = tempoOpzioni().filter(o => !(st.tr || []).some(T => Object.values(T.cast).includes(o.A.id)));
  if (L.length) tempoEvento(wpick(L, o => o.w));
}
function tempoEvento(o) {
  const { k, A, B, R } = o;
  if (k === 'matrimonio') {
    R.k = 'sposati';
    R.cd = st.day;
    memo(A, 'matrimonio', { w: B.id, v: 2 });
    memo(B, 'matrimonio', { w: A.id, v: 2 });
    notizia('matrimonio', A, B);
    traccia('matrimonio', { X: A.n, Y: B.n });
    logB(`${A.n} e ${B.n} si sono sposati ♥`);
    toast(`${A.n} e ${B.n} si sono sposati! Si erano conosciuti qui. ♥`);
    st.hearts++;
  } else if (k === 'bebe') {
    R.bebe = { d: st.day, n: pick(TEMPO_BIMBI) };
    memo(A, 'bebe', { w: B.id, v: 2 });
    memo(B, 'bebe', { w: A.id, v: 2 });
    notizia('bebe', A, B);
    traccia('bebe', { X: A.n, Y: B.n, B: R.bebe.n });
    logB(`È nato ${R.bebe.n}, il bambino di ${A.n} e ${B.n}`);
    toast(`È nato ${R.bebe.n}, il bambino di ${A.n} e ${B.n}! ♥`);
    st.hearts++;
  } else if (k === 'trasloco') {
    A.lontano = 1;
    notizia('trasloco', A, A);
    traccia('trasloco', { X: A.n });
    logB(gO(`${A.n} si è trasferit{o} lontano`, A));
  } else if (k === 'partenza') {
    A.via = st.day + ri(5, 9);
    A.luogo = pick(TEMPO_LUOGHI);
    traccia('partenza', { X: A.n, L: A.luogo[0] });
    logB(gO(`${A.n} è partit{o} per ${A.luogo[0]}`, A));
    // se è nel locale, lo dice
    const c = inLocale(A);
    if (c) daDire(c, gO(tFill(scegli(TEMPO_FRASI.partenza, 'tpa', A), { L: A.luogo[0] }), A));
  } else if (k === 'pensione') {
    A.pens = 1;
    notizia('pensione', A, A);
    traccia('pensione', { X: A.n });
    logB(gO(`${A.n} è andat{o} in pensione`, A));
  }
  return o;
}
// all'arrivo: chi torna da un viaggio lo racconta, chi ha un bambino ne parla, chi abita lontano lo dice
function tempoArrivo(c, r) {
  if (mondoOff) return;
  if (r.via && st.day >= r.via) {
    r.via = 0;
    memo(r, 'viaggio', { v: 1 });
    notizia('ritorno', r, r);
    const lu = Array.isArray(r.luogo) ? r.luogo : [r.luogo || 'lontano', 'da lontano'];
    traccia('ritorno', { X: r.n, Ld: lu[1] });
    return daDire(c, gO(tFill(scegli(TEMPO_FRASI.ritorno, 'tri', r), { Ld: lu[1] }), r));
  }
  if (c.pq || Math.random() > 0.3) return;
  const bb = Object.entries(st.rel).find(([k, R]) => R.bebe && k.split('|').includes(r.id));
  if (bb) return daDire(c, gO(tFill(scegli(TEMPO_FRASI.bebe, 'tbb', r), { B: bb[1].bebe.n }), r));
  const sp = Object.entries(st.rel).find(([k, R]) => R.k === 'sposati' && k.split('|').includes(r.id) && st.day - (R.cd || 0) <= 5);
  if (sp) return daDire(c, gO(scegli(TEMPO_FRASI.sposati, 'tsp', r), r));
  if (r.lontano) return daDire(c, gO(scegli(TEMPO_FRASI.lontano, 'tlo', r), r));
  if (r.pens) return daDire(c, gO(scegli(TEMPO_FRASI.pensione, 'tpe', r), r));
}
// chi è via non viene; chi abita lontano viene più di rado (usata da regWeight)
const tempoPeso = r => (r.via && st.day < r.via ? 0 : r.lontano ? 0.35 : 1);

/* ---------- il locale che ricorda ---------- */
// ogni mattina: le foto più amate vanno al muro, e chi si siede sempre allo stesso tavolo può avere la sua targhetta
function tempoTracce() {
  st.muro = st.muro || [];
  const posti = muroPosti().length;
  const cand = ((st.so && st.so.posts) || []).filter(
    p => p.img && p.like.length + (p.pl ? 1 : 0) >= 3 && !st.muro.some(m => m.id === p.id)
  );
  if (cand.length && posti) {
    const p = cand.sort((a, b) => b.like.length - a.like.length)[0],
      A = regDi(p.a);
    if (A) {
      st.muro.unshift({ id: p.id, img: p.img, a: p.a, cap: p.cap, d: st.day });
      while (st.muro.length > Math.min(3, posti)) st.muro.pop();
      memo(A, 'muro', { v: 1.5 });
      traccia('foto', { X: A.n, C: p.cap });
      toast(`La foto di ${A.n} è così amata che ora è appesa al muro del caffè`);
    }
  }
  st.targhe = st.targhe || {};
  for (const r of st.regs) {
    if (r.v < 30 || !r.tb || Object.values(st.targhe).includes(r.id)) continue;
    const ft = typeof favTable === 'function' ? favTable(r) : -1;
    if (ft < 0 || ft >= st.tables || st.targhe[ft] || (r.tb[ft] || 0) < 12) continue;
    st.targhe[ft] = r.id;
    memo(r, 'targa', { v: 1.5 });
    traccia('targa', { X: r.n, n: ft + 1 });
    toast(`Sul tavolo ${ft + 1} adesso c’è una targhetta: «Il tavolo di ${r.n}»`);
    break;
  }
}
// i posti liberi sui muri per le foto (quelli senza insegne al neon, abbastanza grandi)
function muroPosti() {
  if (typeof wallSlots !== 'function') return [];
  const at = st.neonAt || {};
  return wallSlots().filter(S => !at[S.id] && S.w >= 14 && S.h >= 12);
}
const MURO_IMG = {};
function drawMuro() {
  const P = muroPosti();
  (st.muro || []).forEach((m, i) => {
    const S = P[i];
    if (!S) return;
    let im = MURO_IMG[m.id];
    if (!im) {
      im = MURO_IMG[m.id] = new Image();
      im.src = m.img;
    }
    const x = Math.round(S.x + S.w / 2 - 7),
      y = Math.round(S.y + S.h / 2 - 6);
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(x + 1, y + 1, 14, 12);
    g.fillStyle = '#e8dcc0';
    g.fillRect(x, y, 14, 12);
    if (im.complete && im.naturalWidth) {
      g.imageSmoothingEnabled = false;
      g.drawImage(im, 8, 6, 48, 36, x + 1, y + 1, 12, 9);
    }
    g.fillStyle = '#8a5a3a';
    g.fillRect(x + 6, y - 2, 2, 2); // il chiodo
  });
}
// la targhetta sul bordo del tavolo
function drawTarga(sl) {
  const i = slots.indexOf(sl);
  if (!st.targhe || !st.targhe[i]) return;
  g.fillStyle = '#c9922a';
  g.fillRect(sl.x - 3, sl.y - 9, 6, 2);
  g.fillStyle = '#ffd166';
  g.fillRect(sl.x - 2, sl.y - 9, 4, 1);
}
// il giornale di Corrado appeso al fronte del bancone, come nella sua storia
function drawGiornaleBancone() {
  if (!st.gz || !st.gz.n) return;
  const x = counterX + 6,
    y = 104;
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.fillRect(x + 1, y + 1, 8, 10);
  g.fillStyle = '#f4f1de';
  g.fillRect(x, y, 8, 10);
  g.fillStyle = '#2b2d42';
  g.fillRect(x + 1, y + 1, 6, 1);
  g.fillStyle = '#9a9aa8';
  for (let k = 0; k < 3; k++) g.fillRect(x + 1, y + 4 + k * 2, k === 2 ? 4 : 6, 1);
  g.fillStyle = '#e63946';
  g.fillRect(x + 3, y - 1, 2, 2); // la puntina
}
// nel Diario, in cima alle Vite: il locale ricorda
function tempoHTML() {
  const T = st.tracce || [],
    M = st.muro || [],
    G = Object.entries(st.targhe || {});
  if (!T.length && !M.length && !G.length) return '';
  return `<div class="card2"><h3>Il locale ricorda<small>${T.length}</small></h3>${M.map(
    m =>
      `<div class="rev"><img class="sofoto" style="max-width:120px;display:inline-block;vertical-align:middle;margin:2px 8px 2px 0" alt="" src="${m.img}">Al muro: la foto di ${esc(nomeDi(m.a) || '?')} <small>«${esc(m.cap)}»</small></div>`
  ).join('')}${G.map(([t, id]) => `<div class="rev">Tavolo ${+t + 1}: «Il tavolo di ${esc(nomeDi(id) || '?')}»</div>`).join('')}${T.slice(
    0,
    12
  )
    .map(x => `<div class="rev">${esc(x.t)} <small>· giorno ${x.d}</small></div>`)
    .join('')}</div>`;
}
