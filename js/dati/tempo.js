// Il tempo che lascia tracce (il motore è in js/motore/tempo.js).
// Le vite cambiano: chi è fidanzato si sposa, alle coppie sposate arriva un bambino, qualcuno trasloca lontano e passa
// più di rado, qualcuno parte per un po' e torna con un racconto, chi è avanti con gli anni va in pensione.
// E il locale se lo ricorda: le foto più amate di Gocce appese ai muri, una targhetta sul tavolo di chi ci si siede
// da sempre, il giornale sul bancone, e nel Diario la pagina «Il locale ricorda».
// Segnaposti: {X} {Y} persone, {o} «o/a» di chi parla, {L} un luogo, {B} il nome di un bambino.

// i luoghi dove si parte (e da dove si torna)
// i luoghi dove si parte (e da dove si torna): [per…, da…]
const TEMPO_LUOGHI = [
  ['Lisbona', 'da Lisbona'],
  ['il mare', 'dal mare'],
  ['la montagna', 'dalla montagna'],
  ['casa dei nonni', 'da casa dei nonni'],
  ['un paesino in Sicilia', 'da un paesino in Sicilia'],
  ['Berlino', 'da Berlino'],
  ['un corso in un’altra città', 'da un corso in un’altra città'],
  ['Kyoto', 'da Kyoto'],
  ['il lago', 'dal lago']
];
// i nomi dei bambini che nascono
const TEMPO_BIMBI = ['Pietro', 'Viola', 'Tommaso', 'Gaia', 'Leone', 'Bianca', 'Nina', 'Elia', 'Sole', 'Matteo'];

// cosa dicono, nei vari momenti
const TEMPO_FRASI = {
  partenza: ['Domani parto per {L}. Mi mancherà questo posto.', 'Starò via un po’: {L}. Tenetemi il tavolo.'],
  ritorno: [
    'Sono tornat{o} {Ld}! Quanto mi era mancato questo caffè.',
    'Eccomi, di ritorno {Ld}. Vi ho portato dei biscotti. Pochi. Li ho mangiati in treno.'
  ],
  lontano: ['Adesso abito lontano, ma quando posso passo. Questo posto è casa.', 'Mezz’ora di autobus per un caffè. Ne vale la pena.'],
  sposati: ['Mi sono sposat{o}. Mi viene ancora da ridere quando lo dico.', '*gira la fede al dito, sorridendo*'],
  bebe: ['Non dormo da tre settimane. Ma guardate che bello {B}.', 'Il piccolo {B} ha sorriso stamattina. A me! Credo.'],
  pensione: ['Primo giorno di pensione. Ho messo la sveglia per sbaglio.', 'Adesso ho tutto il tempo del mondo. E lo passo qui.']
};

// le notizie (si raccontano nelle chiacchiere e finiscono sul giornale)
Object.assign(NOTIZIE, {
  matrimonio: {
    a: ['{X} e {Y} si sono sposati! Una festa piccola, con tanta pioggia e tanta gioia.', 'Hai saputo? {X} e {Y}: sposati. Ufficiale.'],
    io: ['Io e {Y} ci siamo sposati. Non ci credo ancora.']
  },
  bebe: {
    a: ['È nato il bambino di {X} e {Y}! Pare abbia già i loro occhi.', '{X} e {Y} sono diventati genitori. Che notizia!'],
    io: ['Io e {Y} siamo diventati genitori. Ho il telefono pieno di foto, vuoi vederle? Tutte?']
  },
  trasloco: {
    a: [
      '{X} si è trasferit{X:o} lontano. Passa ancora, ma più di rado.',
      'Lo sapevi che {X} ha cambiato casa? Dall’altra parte della città.'
    ],
    io: ['Ho traslocato. Lontano. Ma qui ci torno, eh.']
  },
  ritorno: {
    a: ['È tornat{X:o} {X}! Era via da giorni.', '{X} è di nuovo in città. Ha un sacco di cose da raccontare.'],
    io: ['Sono tornat{o}! Ti devo raccontare tutto.']
  },
  pensione: {
    a: ['{X} è andat{X:o} in pensione! Adesso viene qui anche di mattina.', 'Pensione per {X}. Dice che adesso ha più tempo per il caffè.'],
    io: ['Sono in pensione! Da oggi il tempo è tutto mio.']
  }
});
// e sul giornale di Corrado
Object.assign(GZ_PEZZI, {
  matrimonio: {
    t: ['Fiori d’arancio: {X} e {Y} sposi', 'Si sono detti sì: {X} e {Y}'],
    x: ['Si sono conosciuti qui, tra un caffè e l’altro. Auguri dalla redazione e dal gatto.']
  },
  bebe: {
    t: ['Fiocco azzurro e rosa: benvenuto al bimbo di {X} e {Y}', 'Un nuovo piccolo cliente: il figlio di {X} e {Y}'],
    x: ['Per ora ordina solo latte. Ma ha gusto.']
  },
  trasloco: {
    t: ['{X} cambia casa', 'Arrivederci, non addio: {X} si trasferisce'],
    x: ['Più lontano, ma ancora dei nostri: il tavolo resta lì.'],
    solo: 1
  },
  ritorno: {
    t: ['Bentornat{X:o}, {X}!', '{X} è di nuovo tra noi'],
    x: ['Torna con una valigia piena di racconti. Fatevi offrire un caffè, ne vale la pena.'],
    solo: 1
  },
  pensione: {
    t: ['{X} va in pensione', 'Una nuova vita per {X}: la pensione'],
    x: ['Al posto della sveglia, il profumo del caffè. Una buona sostituzione.'],
    solo: 1
  }
});
Object.assign(GZ_PESO, { matrimonio: 9, bebe: 8, ritorno: 4, trasloco: 3, pensione: 3 });

// le tracce nel locale (nel Diario: «Il locale ricorda»)
const TEMPO_TRACCE = {
  matrimonio: 'Il matrimonio di {X} e {Y}: tutto è cominciato a un tavolo di questo caffè.',
  bebe: 'È nato {B}, il bambino di {X} e {Y}.',
  foto: 'Al muro c’è la foto di {X}: «{C}»',
  targa: 'Sul tavolo {n} c’è una targhetta: «Il tavolo di {X}».',
  partenza: '{X} è partit{X:o} per {L}.',
  ritorno: '{X} è tornat{X:o} {Ld}.',
  trasloco: '{X} si è trasferit{X:o} lontano, ma torna ancora.',
  pensione: '{X} è andat{X:o} in pensione.'
};
// i ricordi di queste cose
Object.assign(PENSA.ric, {
  matrimonio: ['Mi sono sposat{o} con {X}. A volte mi giro e me lo ripeto.'],
  bebe: ['*sorride guardando una foto sul telefono: il bambino*'],
  viaggio: ['Ogni tanto ripenso al viaggio. Ma tornare qui è stato bellissimo.'],
  targa: ['C’è una targhetta col mio nome sul mio tavolo. Non so se ridere o commuovermi.'],
  muro: ['La mia foto è appesa al muro del caffè. La guardo ogni volta che entro.']
});
Object.assign(RIC_N, {
  matrimonio: 'il matrimonio con {X}',
  bebe: 'la nascita del suo bambino',
  viaggio: 'il viaggio e il ritorno',
  targa: 'la targhetta sul suo tavolo',
  muro: 'la sua foto appesa al muro'
});
