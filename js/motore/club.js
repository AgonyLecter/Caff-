// Club e compagnie che nascono da soli: chi ha la stessa passione si ritrova un giorno fisso della settimana,
// i club crescono e perdono membri, e ogni tanto ti chiedono di ospitare una serata. Frasi in js/dati/club.js.
// st.club = [{ id (passione), n, m: [id], f (fondatore), d, g (giorno della settimana 0-6), riun, sera, chiesto }]

const clubDi = id => (st.club || []).find(c => c.id === id);
const clubF = (t, cl, o) =>
  gX(t, (o && o.X) || '')
    .replace(/\{C\}/g, cl ? CLUB_TIPI[cl.id].n : '')
    .replace(/\{G\}/g, cl ? WD[cl.g] : '')
    .replace(/\{S\}/g, cl ? CLUB_TIPI[cl.id].sera : '')
    .replace(/\{X\}/g, (o && o.X) || '')
    .replace(/\{Y\}/g, (o && o.Y) || '');
const clubDiChi = r => (st.club || []).filter(c => c.m.includes(r.id));
// ogni mattina: nasce un club, qualcuno entra o esce, e il giorno della serata il locale si anima
function clubGiorno() {
  if (mondoOff) return;
  st.club = st.club || [];
  // un club nuovo: almeno tre appassionati, e almeno due che si conoscono già
  if (st.club.length < 4 && st.day >= 6 && Math.random() < 0.35) {
    const tipi = Object.keys(CLUB_TIPI).filter(k => !clubDi(k));
    const cand = tipi
      .map(k => ({ k, L: st.regs.filter(r => !r.via && interessi(r).includes(k)) }))
      .filter(x => x.L.length >= 3 && x.L.some(a => x.L.some(b => a !== b && st.rel[relKey(a, b)])));
    if (cand.length) {
      const { k, L } = pick(cand);
      const F = L.slice().sort((a, b) => pers(b).soc - pers(a).soc)[0];
      const m = [F.id].concat(
        L.filter(r => r !== F)
          .sort((a, b) => (st.rel[relKey(b, F)] ? 1 : 0) - (st.rel[relKey(a, F)] ? 1 : 0) || pers(b).soc - pers(a).soc)
          .slice(0, 4)
          .map(r => r.id)
      );
      const cl = { id: k, m, f: F.id, d: st.day, g: (st.day + m.length) % 7, riun: 0, sera: 0 };
      st.club.push(cl);
      notizia('club', F, F);
      const N = st.news[st.news.length - 1];
      if (N) N.t = CLUB_TIPI[k].n;
      m.forEach(id => memo(regDi(id), 'club', { v: 1 }));
      traccia('club', { X: F.n, C: CLUB_TIPI[k].n, G: WD[cl.g] });
      logB(`${F.n} ha fondato ${CLUB_TIPI[k].n}`);
      toast(`${F.n} ha fondato ${CLUB_TIPI[k].n}: si ritrovano qui il ${WD[cl.g]}`);
      const c = inLocale(F);
      if (c) daDire(c, gO(clubF(scegli(CLUB_FRASI.fonda, 'clf', F), cl), F));
    }
  }
  for (const cl of st.club) {
    // entra chi ha la passione ed è amico di un membro
    const nuovo = st.regs.find(
      r =>
        !cl.m.includes(r.id) &&
        interessi(r).includes(cl.id) &&
        cl.m.some(id => {
          const R = st.rel[relKey(r, { id })];
          return R && CLOSE.includes(R.k);
        })
    );
    if (nuovo && cl.m.length < 6 && Math.random() < 0.3) {
      cl.m.push(nuovo.id);
      memo(nuovo, 'club', { v: 1 });
      logB(`${nuovo.n} è entrat{o} in ${CLUB_TIPI[cl.id].n}`.replace('{o}', donna(nuovo) ? 'a' : 'o'));
    }
    // se tra due membri c'è troppa tensione, uno dei due se ne va (per un po')
    for (const a of cl.m)
      for (const b of cl.m) {
        const R = a < b && st.rel[a + '|' + b];
        if (R && rv(R).te >= 55 && cl.m.length > 2 && Math.random() < 0.3) {
          const va = b === cl.f ? a : b,
            V = regDi(va);
          cl.m = cl.m.filter(x => x !== va);
          if (V) logB(`${V.n} ha lasciato ${CLUB_TIPI[cl.id].n}`);
        }
      }
    // la serata promessa arriva il giorno dopo il sì
    if (cl.sera && cl.sera === st.day) {
      const F = regDi(cl.f);
      if (F) {
        notizia('serata', F, F);
        const N = st.news[st.news.length - 1];
        if (N) N.t = CLUB_TIPI[cl.id].sera;
        traccia('serata', { C: CLUB_TIPI[cl.id].sera });
        toast(`Stasera al caffè c'è ${CLUB_TIPI[cl.id].sera}! (+5 Atmosfera)`);
        logB(`Al caffè: ${CLUB_TIPI[cl.id].sera}`);
        cl.m.forEach(id => memo(regDi(id), 'serata', { v: 1.5 }));
        st.hearts++;
      }
    }
  }
  st.club = st.club.filter(cl => cl.m.length >= 2);
}
// l'Atmosfera in più la sera di una festa del club (usata da perkAtm)
const clubAtm = () => ((st.club || []).some(cl => cl.sera && cl.sera === st.day) ? 5 : 0);
// nel giorno del club (e nella serata) i membri vengono più spesso (usata da regWeight)
function clubPeso(r) {
  let w = 1;
  for (const cl of st.club || [])
    if (cl.m.includes(r.id)) {
      if ((st.day - 1) % 7 === cl.g) w *= 2.2;
      if (cl.sera && cl.sera === st.day) w *= 3;
    }
  return w;
}
// all'arrivo, un membro a volte saluta il club o ci pensa; il fondatore, dopo qualche riunione, chiede la serata
function clubArrivo(c, r) {
  if (mondoOff) return;
  const L = clubDiChi(r);
  if (!L.length) return;
  const cl = L[0];
  if ((st.day - 1) % 7 === cl.g && cl.oggi !== st.day) {
    cl.oggi = st.day;
    cl.riun++;
    // chi del club è già nel locale diventa un po' più amico
    cl.m.forEach(id => {
      if (id === r.id || !inLocale(regDi(id))) return;
      const R = st.rel[relKey(r, { id })];
      if (R) {
        rv(R);
        R.a = clamp(R.a + 4, 0, 100);
        R.ld = st.day;
      } else relCresce(r, regDi(id), { a: 8 });
    });
    if (!c.pq) daDire(c, gO(clubF(scegli(CLUB_TIPI[cl.id].fa.concat(CLUB_FRASI.saluto), 'clfa:' + cl.id, r), cl), r));
  } else if (!c.pq && Math.random() < 0.25) daDire(c, gO(clubF(scegli(CLUB_FRASI.pensa, 'clp', r), cl), r));
}
// il fondatore chiede di ospitare una serata (una scelta per te): in onSit
function clubChiede(c) {
  if (mondoOff || !c.reg || !regiaFree() || !momOk('trama')) return false;
  const cl = (st.club || []).find(x => x.f === c.reg.id && x.riun >= 3 && !x.chiesto);
  if (!cl) return false;
  cl.chiesto = st.day;
  const key = 'club_' + cl.id,
    F = c.reg;
  momCount('trama');
  startScene(
    [c],
    [
      [0, gO(clubF(scegli(CLUB_FRASI.chiede, 'clch', F), cl), F)],
      {
        c: {
          q: clubF('{X} ti chiede di ospitare {S}.', cl, { X: F.n }),
          o: [
            { t: '«Ma certo! Il caffè è vostro.»', f: key + '=si', r: [[0, gO(scegli(CLUB_FRASI.si, 'clsi', F), F)]] },
            { t: '«Questa settimana non posso, mi dispiace.»', f: key + '=no', r: [[0, gO(scegli(CLUB_FRASI.no, 'clno', F), F)]] }
          ]
        }
      }
    ],
    {
      story: 'trama',
      mood: 'chat',
      onEnd: () => {
        const v = st.flags[key];
        delete st.flags[key];
        if (v === 'si') {
          cl.sera = st.day + 1;
          F.f = Math.min(10, F.f + 1);
        } else {
          cl.chiesto = 0; // ci riproveranno tra qualche incontro
          cl.riun = 0;
        }
      }
    }
  );
  return true;
}
// nel Diario, nella pagina dei Legami
function clubHTML() {
  const L = st.club || [];
  if (!L.length) return '';
  return `<div class="card2"><h3>Club e compagnie<small>${L.length}</small></h3>${L.map(cl => {
    const T = CLUB_TIPI[cl.id],
      M = cl.m.map(regDi).filter(Boolean);
    return `<div class="rev"><b>${esc(T.n.charAt(0).toUpperCase() + T.n.slice(1))}</b> <small>· il ${WD[cl.g]} · fondato da ${esc(nomeDi(cl.f) || '?')} · ${cl.riun} incontri${
      cl.sera && cl.sera >= st.day ? ' · serata in arrivo!' : ''
    }</small><br>${M.map(r => `<img alt="" style="height:22px;image-rendering:pixelated;vertical-align:middle" src="${portrait(r.look)}"> ${esc(r.n)}`).join(' · ')}</div>`;
  }).join('')}</div>`;
}
