// Club e compagnie che nascono da soli (il motore è in js/motore/club.js).
// Quando nel quartiere ci sono abbastanza persone con la stessa passione (argomenti di TEMI) e qualcuna già si conosce,
// la più socievole fonda un club. Ogni club ha il suo giorno della settimana, i suoi membri (che cambiano), le sue
// piccole liti, e ogni tanto ti chiede di ospitare una serata al caffè.
// Segnaposti: {X} {Y} persone, {C} il nome del club, {o} «o/a» di chi parla, {G} il giorno della settimana.

// un club per ogni passione: nome, cosa fanno quando si vedono (fa), la serata che organizzano (sera)
const CLUB_TIPI = {
  libri: {
    n: 'il gruppo di lettura',
    fa: [
      'Allora, a che capitolo siete arrivati?',
      'Il finale mi ha fatto piangere in autobus.',
      'Il prossimo libro lo scelgo io. Niente gialli, giuro.'
    ],
    sera: 'la serata di letture ad alta voce'
  },
  giochi: {
    n: 'il circolo degli scacchi',
    fa: ['Pedone in e4. Classico.', 'Mi hai mangiato la regina. Di nuovo.', 'La rivincita, subito.'],
    sera: 'il torneo di scacchi'
  },
  musica: {
    n: 'il coro della domenica',
    fa: ['Proviamo dal secondo ritornello?', 'Eri stonat{o}. Ma con passione.', 'La prossima volta portiamo la chitarra.'],
    sera: 'il concerto del coro'
  },
  sport: {
    n: 'il club della corsa',
    fa: ['Domenica dieci chilometri. Chi c’è?', 'Ho le gambe di legno da martedì.', 'Dopo la corsa, cornetto. È la regola.'],
    sera: 'la festa dopo la corsa'
  },
  arte: {
    n: 'il circolo del disegno',
    fa: ['Oggi disegniamo la pioggia sul vetro.', 'Mi presti il carboncino?', 'Hai fatto il gatto più bello del quartiere.'],
    sera: 'la mostra dei disegni'
  },
  viaggi: {
    n: 'gli esploratori del giovedì',
    fa: [
      'Ho trovato un treno che va in un paese di dodici abitanti.',
      'La prossima gita la organizzo io.',
      'Mi è rimasta la sabbia nelle scarpe da agosto.'
    ],
    sera: 'la serata delle foto di viaggio'
  },
  cibo: {
    n: 'le cene del quartiere',
    fa: ['Questa volta porto le polpette di mia zia.', 'La torta di ieri era una meraviglia.', 'Chi fa il dolce, stavolta?'],
    sera: 'la cena del quartiere'
  },
  stelle: {
    n: 'gli osservatori del tetto',
    fa: [
      'Stanotte si vede Giove, se le nuvole ci lasciano.',
      'Ho portato il cannocchiale di mio padre.',
      'Nuvole. Di nuovo. Allora caffè.'
    ],
    sera: 'la notte delle stelle'
  },
  film: {
    n: 'il cineforum',
    fa: ['Il film di stasera dura tre ore. Ho portato i biscotti.', 'Il finale l’avete capito?', 'Il prossimo lo scelgo io: una commedia.'],
    sera: 'la proiezione sotto le stelle'
  },
  animali: {
    n: 'gli amici dei cani',
    fa: ['Il mio ha mangiato un calzino. Intero.', 'Passeggiata al parco sabato?', 'Il gatto del bancone ci giudica tutti.'],
    sera: 'la festa dei cani'
  },
  studio: {
    n: 'il tavolo dello studio',
    fa: ['Silenzio, ripasso.', 'Facciamo una pausa di cinque minuti. Va bene, venti.', 'Chi mi interroga?'],
    sera: 'la festa di fine esami'
  },
  ricordi: {
    n: 'quelli di una volta',
    fa: ['Ve lo ricordate il cinema all’angolo?', 'Una volta qui c’era una latteria.', 'Avevamo vent’anni e nessun ombrello.'],
    sera: 'la serata delle vecchie foto'
  },
  pettegolezzi: {
    n: 'il salotto del bancone',
    fa: ['Avete sentito l’ultima?', 'Non lo dico a nessuno. Solo a voi.', 'Questa la sapevo già. Ma raccontala lo stesso.'],
    sera: 'la serata delle storie del quartiere'
  },
  calcio: {
    n: 'la curva del bar',
    fa: ['Domenica si vince. Forse.', 'Quel rigore lo sogno ancora.', 'Ai miei tempi il calcio era un’altra cosa.'],
    sera: 'la partita sul grande schermo'
  },
  lavoro: {
    n: 'il caffè dei nuovi inizi',
    fa: ['Ho mandato tre curriculum. Uno mi ha risposto!', 'Ci si aiuta, qui. Funziona così.', 'Il colloquio è andato. Vi racconto.'],
    sera: 'la serata dei nuovi inizi'
  },
  amore: {
    n: 'il club dei cuori',
    fa: [
      'Stasera parliamo d’amore. Come sempre.',
      'Ho scritto una lettera. Non la spedisco.',
      'Il colpo di fulmine esiste. Ne ho le prove.'
    ],
    sera: 'la serata delle lettere d’amore'
  }
};
const CLUB_FRASI = {
  fonda: ['Ho un’idea: fondiamo {C}! Ci vediamo qui, il {G}.', 'Da oggi c’è {C}. Il {G}, qui al caffè. Chi viene?'],
  entra: ['Posso entrare anch’io in {C}? Mi piacerebbe tanto.', 'Ho saputo di {C}. Mi prendete?'],
  esce: ['Per un po’ non vengo più a {C}. Ci sono troppe tensioni.', 'Lascio {C}. Non ce l’ho con nessuno. Quasi.'],
  saluto: ['Eccoci, puntuali come sempre.', 'Il {G} è il giorno più bello della settimana.', 'Mancava solo il caffè. Ora c’è.'],
  pensa: ['Il {G} c’è {C}. Non vedo l’ora.', 'Chissà cosa faremo stavolta a {C}.', 'Da quando c’è {C} ho più amici di prima.'],
  chiede: [
    'Ti posso chiedere una cosa? {C} vorrebbe organizzare {S}. Qui, da te.',
    'Saremmo onorati di fare {S} nel tuo caffè. Ci ospiti?'
  ],
  si: ['Grazie! Lo dico a tutti. Sarà bellissimo.', 'Davvero? Allora domani sera. Portiamo tutto noi.'],
  no: ['Capisco. Magari un’altra volta.', 'Va bene, la faremo al parco. Grazie lo stesso.'],
  serata: ['Che serata! Grazie per averci ospitato.', 'Non dimenticheremo questa sera. Il caffè era perfetto.']
};
// notizie e giornale
Object.assign(NOTIZIE, {
  club: {
    a: ['{X} ha fondato un club! Ci vediamo qui una volta a settimana.', 'Hai saputo? C’è un club nuovo, l’ha fondato {X}.'],
    io: ['Ho fondato un club! Vieni anche tu?']
  },
  serata: {
    a: ['Che serata ieri, al caffè! L’aveva organizzata il club di {X}.', 'Eri alla serata del club di {X}? Bellissima.'],
    io: ['La nostra serata al caffè è stata un successo!']
  }
});
Object.assign(GZ_PEZZI, {
  club: {
    t: ['Nasce {T}: l’idea è di {X}', 'Un club nuovo al caffè: {T}'],
    x: ['Ritrovo una volta a settimana. Si accettano nuovi membri e biscotti.'],
    solo: 1
  },
  serata: {
    t: ['Serata speciale al caffè: {T}', 'Il quartiere in festa con {T}'],
    x: ['Tavoli pieni, risate, e un barista che ha sorriso tutta la sera.'],
    solo: 1
  }
});
Object.assign(GZ_PESO, { club: 5, serata: 6 });
Object.assign(TEMPO_TRACCE, {
  club: '{X} ha fondato {C}: il {G}, al caffè.',
  serata: 'Una serata speciale al caffè: {C}.'
});
Object.assign(PENSA.ric, {
  club: ['Grazie al club ho conosciuto un sacco di gente. Chi l’avrebbe detto.'],
  serata: ['Quella serata al caffè... la ricorderò a lungo.']
});
Object.assign(RIC_N, { club: 'quando è entrat{o} nel club', serata: 'la serata del club al caffè' });
