// Instruments. Recorded ones load their samples on demand (see samples.js and SOURCES); the rest are synthesised.
// A stop: id, name, tone (see engine.js), footage (pitch), vol.
const s = (id, name, tone, footage, vol = 1) => ({ id, name, tone, footage, vol });
// A recorded stop: `pack` is "<sample set>/<rank>" (see samples.js); the tone is the synthesised stand-in
// heard while the recording loads. `at` shifts which recorded note plays, in semitones.
const r = (id, name, tone, footage, vol, pack, extra) => ({ ...s(id, name, tone, footage, vol), pack, ...extra });
// Stops of the two Bureå organs, at their recorded balance.
const b = (id, name, tone, footage, rank) => r(id, name, tone, footage, 1, `burea-church/${rank}`);
const c = (id, name, tone, footage, rank, extra) => r(id, name, tone, footage, 1, `burea-chapel/${rank}`, extra);
const nf = (id, name, tone, footage, rank) => r(id, name, tone, footage, 1, `norrfjarden/${rank}`);
const wv = (id, name, tone, footage, rank) => r(id, name, tone, footage, 1, `wildervank/${rank}`);
const vd = (id, name, tone, footage, rank) => r(id, name, tone, footage, 1, `veendam/${rank}`);
const nd = (id, name, tone, footage, rank) => r(id, name, tone, footage, 1, `notre-dame/${rank}`);
const pk = (id, name, tone, footage, rank, extra) => r(id, name, tone, footage, 1, `pekela/${rank}`, extra);
const gz = (id, name, tone, footage, rank) => r(id, name, tone, footage, 1, `goerlitz/${rank}`);
const lw = (id, name, tone, footage, rank) => r(id, name, tone, footage, 1, `luedingworth/${rank}`);
const nb = (id, name, tone, footage, rank) => r(id, name, tone, footage, 1, `noordbroek/${rank}`);
const cn = (id, name, tone, footage, rank) => r(id, name, tone, footage, 1, `caen/${rank}`);
const rd = (id, name, tone, footage, rank, extra) => r(id, name, tone, footage, 1, `rotterdam/${rank}`, extra);
const sj = (id, name, tone, footage, rank) => r(id, name, tone, footage, 1, `stralsund/01-dirmk2h-${rank}`);
const as = (id, name, tone, footage, rank, extra) => r(id, name, tone, footage, 1, `ashton/02-dir22-${rank}-att-se-sumem`, extra);

export const INSTRUMENTS = [
  {
    id: 'burea-church', name: 'Bureå Church Organ', place: 'Bureå Church, Sweden', art: 'burea-church', type: 'Pipe organ',
    credit: 'Recorded pipe by pipe · 33 stops, 3 manuals and pedal', reverb: 0.06, sources: ['burea-church'],
    divisions: [
      { id: 'hv', name: 'Huvudverk (Great)', range: [36, 91], stops: [
        b('bc-hv-principal8', "Principal 8'", 'principal', 8, 'hvprincipal8'), b('bc-hv-gedakt8', "Gedakt 8'", 'gedackt', 8, 'hvgedakt8'),
        b('bc-hv-oktava4', "Oktava 4'", 'principal', 4, 'hvoktava4'), b('bc-hv-rorflojt4', "Rörflöjt 4'", 'flute', 4, 'hvrorflojt4'),
        b('bc-hv-oktava2', "Oktava 2'", 'principal', 2, 'hvoktava2'), b('bc-hv-sesquialtera', 'Sesquialtera II', 'mixture', 8 / 3, 'hvsesquialtera'),
        b('bc-hv-mixtur', 'Mixtur V', 'mixture', 2, 'hvmixtur'), b('bc-hv-trumpet8', "Trumpet 8'", 'trumpet', 8, 'hvtrumpet8')] },
      { id: 'sv', name: 'Svällverk (Swell)', range: [36, 91], enclosed: true, stops: [
        b('bc-sv-rorflojt8', "Rörflöjt 8'", 'flute', 8, 'svrorflojt8'), b('bc-sv-salicional8', "Salicional 8'", 'string', 8, 'svsalicional8'),
        b('bc-sv-principal4', "Principal 4'", 'principal', 4, 'svprincipal4'), b('bc-sv-halflojt4', "Hålflöjt 4'", 'flute', 4, 'svhalflojt4'),
        b('bc-sv-valdflojt2', "Waldflöjt 2'", 'flute', 2, 'svvaldflojt2'), b('bc-sv-nasat', "Nasat 1⅓'", 'flute', 4 / 3, 'svkvinta113'),
        b('bc-sv-ters', "Ters 1⅗'", 'flute', 8 / 5, 'svters135'), b('bc-sv-septima', "Septima 1 1/7'", 'flute', 8 / 7, 'svseptima117'),
        b('bc-sv-scharf', 'Scharf III', 'mixture', 1, 'svscharff'), b('bc-sv-skalmeja8', "Skalmeja 8'", 'oboe', 8, 'svskalmeja8')] },
      { id: 'bv', name: 'Bröstverk (Positive)', range: [36, 91], stops: [
        b('bc-bv-gedakt8', "Gedakt 8'", 'gedackt', 8, 'posgedakt8'), b('bc-bv-koppelflojt4', "Koppelflöjt 4'", 'flute', 4, 'poskoppelflojt4'),
        b('bc-bv-rorkvint', "Rörkvint 2⅔'", 'flute', 8 / 3, 'poskvinta223'), b('bc-bv-principal2', "Principal 2'", 'principal', 2, 'posprincipal2'),
        b('bc-bv-oktava1', "Oktava 1'", 'principal', 1, 'posoktava1'), b('bc-bv-cymbel', 'Cymbel II', 'mixture', 1 / 2, 'poscymbel'),
        b('bc-bv-krumhorn8', "Krumhorn 8'", 'oboe', 8, 'poskrummhorn8')] },
      { id: 'pedal', name: 'Pedal', range: [36, 65], pedal: true, stops: [
        b('bc-p-subbas16', "Subbas 16'", 'gedackt', 16, 'pedsubbas16'), b('bc-p-principal8', "Principal 8'", 'principal', 8, 'pedprincipal8'),
        b('bc-p-gedakt8', "Gedakt 8'", 'gedackt', 8, 'pedgedakt8'), b('bc-p-oktava4', "Oktava 4'", 'principal', 4, 'pedoktava4'),
        b('bc-p-nachthorn2', "Nachthorn 2'", 'flute', 2, 'pednachthorn2'), b('bc-p-rauschpfeife', 'Rauschpfeife IV', 'mixture', 8 / 3, 'pedrauschpfeife'),
        b('bc-p-basun16', "Basun 16'", 'trumpet', 16, 'pedbasun16'), b('bc-p-trumpet4', "Trumpet 4'", 'trumpet', 4, 'pedtrumpet4')] }
    ],
    couplers: [
      { id: 'bc-sv-hv', name: 'Svällverk to Huvudverk', from: 'hv', to: 'sv', shift: 0 },
      { id: 'bc-bv-hv', name: 'Bröstverk to Huvudverk', from: 'hv', to: 'bv', shift: 0 },
      { id: 'bc-hv-p', name: 'Huvudverk to Pedal', from: 'pedal', to: 'hv', shift: 0 },
      { id: 'bc-sv-p', name: 'Svällverk to Pedal', from: 'pedal', to: 'sv', shift: 0 },
      { id: 'bc-bv-p', name: 'Bröstverk to Pedal', from: 'pedal', to: 'bv', shift: 0 }
    ],
    defaults: ['bc-hv-principal8', 'bc-hv-gedakt8', 'bc-sv-rorflojt8', 'bc-bv-gedakt8', 'bc-p-subbas16', 'bc-p-principal8'],
    presets: {
      pp: ['bc-sv-rorflojt8', 'bc-bv-gedakt8', 'bc-p-subbas16'],
      mf: ['bc-hv-principal8', 'bc-hv-gedakt8', 'bc-hv-oktava4', 'bc-sv-rorflojt8', 'bc-sv-halflojt4', 'bc-bv-gedakt8', 'bc-bv-koppelflojt4', 'bc-p-subbas16', 'bc-p-principal8'],
      Hymn: ['bc-hv-principal8', 'bc-hv-gedakt8', 'bc-hv-oktava4', 'bc-hv-oktava2', 'bc-sv-rorflojt8', 'bc-sv-principal4', 'bc-bv-gedakt8', 'bc-bv-koppelflojt4',
        'bc-p-subbas16', 'bc-p-principal8', 'bc-p-oktava4', 'bc-sv-hv', 'bc-hv-p'],
      Plenum: ['bc-hv-principal8', 'bc-hv-oktava4', 'bc-hv-oktava2', 'bc-hv-mixtur', 'bc-bv-principal2', 'bc-bv-cymbel', 'bc-bv-gedakt8',
        'bc-p-subbas16', 'bc-p-principal8', 'bc-p-oktava4', 'bc-p-rauschpfeife', 'bc-hv-p'],
      Cornet: ['bc-sv-rorflojt8', 'bc-sv-halflojt4', 'bc-sv-nasat', 'bc-sv-ters', 'bc-hv-gedakt8', 'bc-p-subbas16', 'bc-p-gedakt8'],
      ff: ['bc-hv-principal8', 'bc-hv-oktava4', 'bc-hv-oktava2', 'bc-hv-mixtur', 'bc-hv-trumpet8', 'bc-sv-principal4', 'bc-sv-scharf', 'bc-sv-skalmeja8',
        'bc-bv-principal2', 'bc-bv-cymbel', 'bc-p-subbas16', 'bc-p-principal8', 'bc-p-oktava4', 'bc-p-basun16', 'bc-sv-hv', 'bc-bv-hv', 'bc-hv-p'],
      Tutti: '*'
    }
  },
  {
    id: 'burea-chapel', name: 'Bureå Chapel Organ', place: 'Bureå funeral chapel, Sweden', art: 'burea-chapel', type: 'Pipe organ',
    credit: 'Recorded pipe by pipe · 6 stops, manual and pedal', reverb: 0.1, sources: ['burea-chapel'],
    divisions: [
      { id: 'manual', name: 'Manual', range: [36, 91], enclosed: true, stops: [
        c('ch-gedackt8', "Gedackt 8'", 'gedackt', 8, 'gedackt8'),
        c('ch-salicional8', "Salicional 8'", 'string', 8, 'salicional8', { below: [60, 'burea-chapel/gedackt8'] }),
        c('ch-celeste8', "Voix Céleste 8'", 'celeste', 8, 'voixceleste8', { from: 48 }),
        c('ch-rorflojt4', "Rörflöjt 4'", 'flute', 4, 'rorflojt4'),
        c('ch-principal2', "Principal 2'", 'principal', 2, 'principal2')] },
      { id: 'pedal', name: 'Pedal', range: [36, 62], pedal: true, stops: [c('ch-subbas16', "Subbas 16'", 'gedackt', 16, 'subbas16')] }
    ],
    couplers: [{ id: 'ch-man-p', name: 'Manual to Pedal', from: 'pedal', to: 'manual', shift: 0 }],
    defaults: ['ch-gedackt8', 'ch-rorflojt4', 'ch-subbas16'],
    presets: {
      pp: ['ch-gedackt8', 'ch-subbas16'], Strings: ['ch-salicional8', 'ch-celeste8', 'ch-subbas16'],
      mf: ['ch-gedackt8', 'ch-rorflojt4', 'ch-subbas16', 'ch-man-p'], ff: ['ch-gedackt8', 'ch-salicional8', 'ch-rorflojt4', 'ch-principal2', 'ch-subbas16', 'ch-man-p'], Tutti: '*'
    }
  },
  {
    id: 'norrfjarden', name: 'Norrfjärden Church Organ', place: 'Norrfjärden Church, Sweden', art: 'norrfjarden', type: 'Pipe organ',
    credit: 'Recorded pipe by pipe · 36 stops, 3 manuals and pedal', reverb: 0.06, sources: ['norrfjarden'],
    divisions: [
      { id: 'hw', name: 'Hauptwerck (Great)', range: [36, 96], stops: [
        nf('nf-hw-quintadena16', "Quintadena 16'", 'gedackt', 16, 'hvq16'), nf('nf-hw-principal8', "Principal 8'", 'principal', 8, 'hvp8'),
        nf('nf-hw-gedackt8', "Gedackt Flött 8'", 'gedackt', 8, 'hvg8'), nf('nf-hw-spielflote8', "Grosse Spielflöte 8'", 'flute', 8, 'hvgspfl8'),
        nf('nf-hw-octava4', "Octava 4'", 'principal', 4, 'hvo4'), nf('nf-hw-spitzflott4', "Spitzflött 4'", 'flute', 4, 'hvsp4'),
        nf('nf-hw-qvinta3', "Qvinta 3'", 'principal', 8 / 3, 'hvq3'), nf('nf-hw-octava2', "Octava 2'", 'principal', 2, 'hvo2'),
        nf('nf-hw-mixtur', 'Mixtur VI', 'mixture', 2, 'hvmix'), nf('nf-hw-dussanen16', "Dulzian 16'", 'oboe', 16, 'hvd16'),
        nf('nf-hw-trommeten8', "Trommeten 8'", 'trumpet', 8, 'hvtr8'), nf('nf-hw-regal8', "Regal 8'", 'oboe', 8, 'regal8')] },
      { id: 'rp', name: 'Rückpositiv (Positive)', range: [36, 96], stops: [
        nf('nf-rp-flott8', "Flött 8'", 'gedackt', 8, 'rpfl8'), nf('nf-rp-principal4', "Principal 4'", 'principal', 4, 'rpp4'),
        nf('nf-rp-flott4', "Flött 4'", 'flute', 4, 'rpfl4'), nf('nf-rp-octava2', "Octava 2'", 'principal', 2, 'rpo2'),
        nf('nf-rp-waltpfeife2', "Waltpfeife 2'", 'flute', 2, 'rpfl2'), nf('nf-rp-sesquialtera', 'Sesquialtera II', 'mixture', 8 / 3, 'rpsesq'),
        nf('nf-rp-cimbel', 'Cimbel III', 'mixture', 1, 'rpcimb'), nf('nf-rp-dulcian16', "Dulcian 16'", 'oboe', 16, 'rpdul16'),
        nf('nf-rp-krummhorn8', "Krummhorn 8'", 'oboe', 8, 'rpkh8'), nf('nf-rp-geigenregal4', "Geigen Regal 4'", 'oboe', 4, 'rpgeigen4')] },
      { id: 'ow', name: 'Oberwerck', range: [36, 96], stops: [
        nf('nf-ow-quintadena8', "Quintadena 8'", 'gedackt', 8, 'ovq8'), nf('nf-ow-zapflote4', "Zapfenflöte 4'", 'flute', 4, 'ovz4'),
        nf('nf-ow-nasat3', "Nasat 3'", 'flute', 8 / 3, 'ovn3'), nf('nf-ow-octava2', "Octava 2'", 'principal', 2, 'ovo2'),
        nf('nf-ow-spitzquinte', "Spitzquinte 1½'", 'flute', 4 / 3, 'ovspq'), nf('nf-ow-zimbel', 'Zimbel II', 'mixture', 1, 'ovzim'),
        nf('nf-ow-schalmei8', "Schalmei 8'", 'oboe', 8, 'ovsch8')] },
      { id: 'pedal', name: 'Pedal', range: [36, 67], pedal: true, stops: [
        nf('nf-p-unterbass16', "Unterbass 16'", 'gedackt', 16, 'pedub16'), nf('nf-p-gedackt8', "Gedackter Bass 8'", 'gedackt', 8, 'pedg8'),
        nf('nf-p-octava4', "Octava Bass 4'", 'principal', 4, 'pedo4'), nf('nf-p-posaune16', "Posaunen Bass 16'", 'trumpet', 16, 'pedpos16'),
        nf('nf-p-trommeten8', "Trommeten Bass 8'", 'trumpet', 8, 'pedtr8'), nf('nf-p-dulzian8', "Dulzian Bass 8'", 'oboe', 8, 'pedd8'),
        nf('nf-p-cornet4', "Cornet Bass 4'", 'trumpet', 4, 'pedcor4')] }
    ],
    couplers: [
      { id: 'nf-rp-hw', name: 'Rückpositiv to Hauptwerck', from: 'hw', to: 'rp', shift: 0 },
      { id: 'nf-ow-hw', name: 'Oberwerck to Hauptwerck', from: 'hw', to: 'ow', shift: 0 },
      { id: 'nf-hw-p', name: 'Hauptwerck to Pedal', from: 'pedal', to: 'hw', shift: 0 },
      { id: 'nf-rp-p', name: 'Rückpositiv to Pedal', from: 'pedal', to: 'rp', shift: 0 }
    ],
    defaults: ['nf-hw-principal8', 'nf-hw-gedackt8', 'nf-rp-flott8', 'nf-ow-quintadena8', 'nf-p-unterbass16', 'nf-p-gedackt8'],
    presets: {
      pp: ['nf-rp-flott8', 'nf-ow-quintadena8', 'nf-p-unterbass16'],
      mf: ['nf-hw-principal8', 'nf-hw-gedackt8', 'nf-hw-octava4', 'nf-rp-flott8', 'nf-rp-flott4', 'nf-p-unterbass16', 'nf-p-gedackt8'],
      Hymn: ['nf-hw-principal8', 'nf-hw-gedackt8', 'nf-hw-octava4', 'nf-hw-octava2', 'nf-rp-flott8', 'nf-rp-principal4', 'nf-p-unterbass16', 'nf-p-gedackt8',
        'nf-p-octava4', 'nf-rp-hw', 'nf-hw-p'],
      Plenum: ['nf-hw-principal8', 'nf-hw-octava4', 'nf-hw-qvinta3', 'nf-hw-octava2', 'nf-hw-mixtur', 'nf-rp-principal4', 'nf-rp-octava2', 'nf-rp-cimbel',
        'nf-p-unterbass16', 'nf-p-octava4', 'nf-p-posaune16', 'nf-hw-p'],
      Cornet: ['nf-rp-flott8', 'nf-rp-flott4', 'nf-rp-sesquialtera', 'nf-hw-gedackt8', 'nf-p-unterbass16', 'nf-p-gedackt8'],
      Reeds: ['nf-rp-krummhorn8', 'nf-rp-flott8', 'nf-ow-schalmei8', 'nf-ow-quintadena8', 'nf-hw-gedackt8', 'nf-p-unterbass16', 'nf-p-dulzian8'],
      ff: ['nf-hw-principal8', 'nf-hw-octava4', 'nf-hw-octava2', 'nf-hw-mixtur', 'nf-hw-trommeten8', 'nf-rp-principal4', 'nf-rp-cimbel', 'nf-rp-dulcian16',
        'nf-p-unterbass16', 'nf-p-octava4', 'nf-p-posaune16', 'nf-p-trommeten8', 'nf-rp-hw', 'nf-hw-p'],
      Tutti: '*'
    }
  },
  {
    id: 'wildervank', name: 'Walcker Organ, Wildervank', place: 'Grote Kerk, Wildervank, Netherlands', art: 'wildervank', type: 'Pipe organ',
    credit: 'Recorded pipe by pipe · Romantic organ of 1913, 2 manuals and pedal', reverb: 0.06, sources: ['wildervank'],
    divisions: [
      { id: 'hw', name: 'Hauptwerk (Great)', range: [36, 91], stops: [
        wv('wv-hw-bourdon16', "Bourdon 16'", 'gedackt', 16, 'bourdon16'), wv('wv-hw-principal8', "Principal 8'", 'principal', 8, 'principal8'),
        wv('wv-hw-doppelflote8', "Doppelflöte 8'", 'flute', 8, 'doppelflute8'), wv('wv-hw-dolce8', "Dolce 8'", 'string', 8, 'dolce8'),
        wv('wv-hw-oktave4', "Oktave 4'", 'principal', 4, 'octave4'), wv('wv-hw-oktave2', "Oktave 2'", 'principal', 2, 'octave2'),
        wv('wv-hw-mixtur', 'Mixtur IV', 'mixture', 2, 'mixtur'), wv('wv-hw-trompete8', "Trompete 8'", 'trumpet', 8, 'trompete8')] },
      { id: 'sw', name: 'Schwellwerk (Swell)', range: [36, 91], enclosed: true, stops: [
        wv('wv-sw-geigenprincipal8', "Geigenprincipal 8'", 'principal', 8, 'geigenprinzipal8'), wv('wv-sw-lieblich8', "Lieblich Gedeckt 8'", 'gedackt', 8, 'lieblichgedeckt8'),
        wv('wv-sw-viola8', "Viola 8'", 'string', 8, 'viola8'), wv('wv-sw-synthematophon8', "Synthematophon 8'", 'principal', 8, 'synthematophon8'),
        wv('wv-sw-salicet4', "Salicet 4'", 'string', 4, 'salicet4'), wv('wv-sw-flute4', "Flûte Harmonique 4'", 'flute', 4, 'fluteharmonique4'),
        wv('wv-sw-quinte', "Quinte 2⅔'", 'flute', 8 / 3, 'quinte2-2-3'), wv('wv-sw-gemshorn2', "Gemshorn 2'", 'flute', 2, 'gemshorn2'),
        wv('wv-sw-cornett', 'Cornett IV', 'mixture', 8 / 3, 'cornett'), wv('wv-sw-scharff', 'Scharff', 'mixture', 1, 'scherp'),
        wv('wv-sw-echotrompete8', "Echo Trompete 8'", 'trumpet', 8, 'echotrompete8')] },
      { id: 'pedal', name: 'Pedal', range: [36, 67], pedal: true, stops: [
        wv('wv-p-contrabass16', "Contrabass 16'", 'principal', 16, 'contrabass16'), wv('wv-p-subbass16', "Subbass 16'", 'gedackt', 16, 'subbass16'),
        wv('wv-p-octavbass8', "Oktavbass 8'", 'principal', 8, 'octavbass8'), wv('wv-p-gedeckt8', "Gedeckt 8'", 'gedackt', 8, 'gedecktbass8'),
        wv('wv-p-posaune16', "Posaunenbass 16'", 'trumpet', 16, 'posaunenbass16'), wv('wv-p-fagott32', "Fagottbass 32'", 'trumpet', 32, 'fagot32')] }
    ],
    couplers: [
      { id: 'wv-sw-hw', name: 'Schwellwerk to Hauptwerk', from: 'hw', to: 'sw', shift: 0 },
      { id: 'wv-hw-p', name: 'Hauptwerk to Pedal', from: 'pedal', to: 'hw', shift: 0 },
      { id: 'wv-sw-p', name: 'Schwellwerk to Pedal', from: 'pedal', to: 'sw', shift: 0 }
    ],
    defaults: ['wv-hw-principal8', 'wv-hw-doppelflote8', 'wv-sw-lieblich8', 'wv-p-subbass16', 'wv-p-octavbass8'],
    presets: {
      pp: ['wv-sw-lieblich8', 'wv-sw-viola8', 'wv-p-subbass16'],
      Strings: ['wv-sw-viola8', 'wv-sw-salicet4', 'wv-hw-dolce8', 'wv-p-subbass16', 'wv-sw-p'],
      mf: ['wv-hw-principal8', 'wv-hw-doppelflote8', 'wv-hw-oktave4', 'wv-sw-lieblich8', 'wv-sw-flute4', 'wv-p-subbass16', 'wv-p-octavbass8', 'wv-hw-p'],
      Hymn: ['wv-hw-bourdon16', 'wv-hw-principal8', 'wv-hw-doppelflote8', 'wv-hw-oktave4', 'wv-hw-oktave2', 'wv-sw-geigenprincipal8', 'wv-sw-lieblich8',
        'wv-p-contrabass16', 'wv-p-subbass16', 'wv-p-octavbass8', 'wv-sw-hw', 'wv-hw-p'],
      ff: ['wv-hw-bourdon16', 'wv-hw-principal8', 'wv-hw-oktave4', 'wv-hw-oktave2', 'wv-hw-mixtur', 'wv-hw-trompete8', 'wv-sw-geigenprincipal8',
        'wv-sw-cornett', 'wv-p-contrabass16', 'wv-p-subbass16', 'wv-p-octavbass8', 'wv-p-posaune16', 'wv-sw-hw', 'wv-hw-p'],
      Tutti: '*'
    }
  },
  {
    id: 'veendam', name: 'Kaat & Tijhuis Organ, Veendam', place: 'De Kandelaar, Veendam, Netherlands', art: 'veendam', type: 'Pipe organ',
    credit: 'Recorded pipe by pipe · French baroque style, 2 manuals and pedal', reverb: 0.06, sources: ['veendam'],
    divisions: [
      { id: 'go', name: 'Grand Orgue', range: [36, 89], stops: [
        vd('vd-go-bourdon16', "Bourdon 16'", 'gedackt', 16, 'bourdon16'), vd('vd-go-montre8', "Montre 8'", 'principal', 8, 'montre8'),
        vd('vd-go-bourdon8', "Bourdon 8'", 'gedackt', 8, 'bourdon8'), vd('vd-go-prestant4', "Prestant 4'", 'principal', 4, 'go-prestant4'),
        vd('vd-go-flute4', "Flûte 4'", 'flute', 4, 'flute4'), vd('vd-go-doublette2', "Doublette 2'", 'principal', 2, 'doublette2'),
        vd('vd-go-fourniture', 'Fourniture IV', 'mixture', 2, 'fourniture'), vd('vd-go-cymbale', 'Cymbale II', 'mixture', 1, 'cymbale'),
        { ...vd('vd-go-cornet', 'Cornet V', 'mixture', 8, 'cornet'), from: 55 },
        vd('vd-go-trompette8', "Trompette 8'", 'trumpet', 8, 'go-trompette8'), vd('vd-go-clairon4', "Clairon 4'", 'trumpet', 4, 'clairon4')] },
      { id: 'pos', name: 'Positif', range: [36, 89], stops: [
        vd('vd-pos-bourdon8', "Bourdon 8'", 'gedackt', 8, 'pos-bourdon8'), vd('vd-pos-prestant4', "Prestant 4'", 'principal', 4, 'pos-prestant4'),
        vd('vd-pos-flute4', "Flûte à cheminée 4'", 'flute', 4, 'flutechem4'), vd('vd-pos-nasard', "Nasard 2⅔'", 'flute', 8 / 3, 'nasard'),
        vd('vd-pos-doublette2', "Doublette 2'", 'principal', 2, 'pos-doublette2'), vd('vd-pos-tierce', "Tierce 1⅗'", 'flute', 8 / 5, 'tierce'),
        vd('vd-pos-fourniture', 'Fourniture III', 'mixture', 1, 'pos-fourniture'), vd('vd-pos-cromorne8', "Cromorne 8'", 'oboe', 8, 'cromorne8')] },
      { id: 'pedal', name: 'Pédale', range: [36, 62], pedal: true, stops: [
        vd('vd-p-soubasse16', "Soubasse 16'", 'gedackt', 16, 'soubasse16'), vd('vd-p-octave8', "Octave 8'", 'principal', 8, 'octave8'),
        vd('vd-p-prestant4', "Prestant 4'", 'principal', 4, 'prestant4'), vd('vd-p-bombarde16', "Bombarde 16'", 'trumpet', 16, 'bombarde16'),
        vd('vd-p-trompette8', "Trompette 8'", 'trumpet', 8, 'trompette8'), vd('vd-p-trompette4', "Trompette 4'", 'trumpet', 4, 'trompette4')] }
    ],
    couplers: [
      { id: 'vd-pos-go', name: 'Positif to Grand Orgue', from: 'go', to: 'pos', shift: 0 },
      { id: 'vd-go-p', name: 'Grand Orgue to Pédale', from: 'pedal', to: 'go', shift: 0 }
    ],
    defaults: ['vd-go-montre8', 'vd-go-bourdon8', 'vd-pos-bourdon8', 'vd-p-soubasse16', 'vd-p-octave8'],
    presets: {
      pp: ['vd-pos-bourdon8', 'vd-go-bourdon8', 'vd-p-soubasse16'],
      mf: ['vd-go-montre8', 'vd-go-bourdon8', 'vd-go-prestant4', 'vd-pos-bourdon8', 'vd-pos-flute4', 'vd-p-soubasse16', 'vd-p-octave8'],
      'Plein jeu': ['vd-go-bourdon16', 'vd-go-montre8', 'vd-go-bourdon8', 'vd-go-prestant4', 'vd-go-doublette2', 'vd-go-fourniture', 'vd-go-cymbale',
        'vd-p-soubasse16', 'vd-p-octave8', 'vd-p-prestant4', 'vd-go-p'],
      'Grand jeu': ['vd-go-bourdon8', 'vd-go-prestant4', 'vd-go-cornet', 'vd-go-trompette8', 'vd-go-clairon4', 'vd-pos-bourdon8', 'vd-pos-cromorne8',
        'vd-p-soubasse16', 'vd-p-bombarde16', 'vd-p-trompette8'],
      'Tierce en taille': ['vd-pos-bourdon8', 'vd-pos-prestant4', 'vd-pos-nasard', 'vd-pos-doublette2', 'vd-pos-tierce', 'vd-go-bourdon8', 'vd-p-soubasse16', 'vd-p-octave8'],
      Cromorne: ['vd-pos-cromorne8', 'vd-pos-bourdon8', 'vd-go-bourdon8', 'vd-go-flute4', 'vd-p-soubasse16', 'vd-p-octave8'],
      Tutti: '*'
    }
  },
  {
    id: 'notre-dame', name: 'Notre-Dame Grand Orgue', place: 'Notre-Dame de Paris, France', art: 'notre-dame', type: 'Pipe organ',
    credit: 'Recorded pipe by pipe · 28 stops, 5 manuals and pedal', reverb: 0.04, sources: ['notre-dame'],
    divisions: [
      { id: 'go', name: 'Grand-Orgue', range: [36, 91], stops: [
        nd('nd-go-montre8', "Montre 8'", 'principal', 8, 'montre8'), nd('nd-go-flute8', "Flûte harmonique 8'", 'flute', 8, 'fluteharmonique8'),
        nd('nd-go-prestant4', "Prestant 4'", 'principal', 4, 'go-prestant4'), nd('nd-go-chamade8', "Chamade 8'", 'trumpet', 8, 'chamadego8')] },
      { id: 'pos', name: 'Positif', range: [36, 91], stops: [
        nd('nd-pos-bourdon16', "Bourdon 16'", 'gedackt', 16, 'bourdon16'), nd('nd-pos-clarinette8', "Clarinette 8'", 'oboe', 8, 'cromorne8')] },
      { id: 'rec', name: 'Récit', range: [36, 91], enclosed: true, stops: [
        nd('nd-rec-principal8', "Principal 8'", 'principal', 8, 'principal8'), nd('nd-rec-prestant4', "Prestant 4'", 'principal', 4, 'res-prestant4'),
        nd('nd-rec-larigot', "Larigot 1⅓'", 'flute', 4 / 3, 'larigot113'), nd('nd-rec-fourniture', 'Fourniture III', 'mixture', 2, 'fourniture'),
        nd('nd-rec-cymbale', 'Cymbale III', 'mixture', 1, 'cymbale'), nd('nd-rec-bombarde16', "Bombarde 16'", 'trumpet', 16, 'bombarde16'),
        nd('nd-rec-trompette8', "Trompette 8'", 'trumpet', 8, 'rec-trompette8'), nd('nd-rec-clairon4', "Clairon 4'", 'trumpet', 4, 'clairon4')] },
      { id: 'solo', name: 'Solo', range: [36, 91], stops: [
        nd('nd-solo-principal16', "Principal 16'", 'principal', 16, 'principal16'), nd('nd-solo-flute8', "Flûte harmonique 8'", 'flute', 8, 'solo-fluteharmonique8'),
        nd('nd-solo-tierce', "Tierce 3⅕'", 'flute', 16 / 5, 'tierce315'), nd('nd-solo-fourniture', 'Fourniture V', 'mixture', 2, 'fourniture2')] },
      { id: 'gc', name: 'Grand-Chœur', range: [36, 91], stops: [
        nd('nd-gc-bourdon8', "Bourdon 8'", 'gedackt', 8, 'bourdon8'), nd('nd-gc-prestant4', "Prestant 4'", 'principal', 4, 'prestant4'),
        nd('nd-gc-quinte', "Quinte 2⅔'", 'flute', 8 / 3, 'nasard223'), nd('nd-gc-doublette2', "Doublette 2'", 'principal', 2, 'doublette2'),
        nd('nd-gc-tierce', "Tierce 1⅗'", 'flute', 8 / 5, 'tierce135'), nd('nd-gc-trompette8', "Trompette 8'", 'trumpet', 8, 'trompette8')] },
      { id: 'pedal', name: 'Pédale', range: [36, 67], pedal: true, stops: [
        nd('nd-p-contrebasse16', "Contrebasse 16'", 'principal', 16, 'contrebasse16'), nd('nd-p-flute8', "Flûte 8'", 'flute', 8, 'flute8'),
        nd('nd-p-quinte', "Quinte 5⅓'", 'flute', 16 / 3, 'quinte513'), nd('nd-p-basson16', "Basson 16'", 'trumpet', 16, 'bassoon16')] }
    ],
    couplers: [
      { id: 'nd-pos-go', name: 'Positif to Grand-Orgue', from: 'go', to: 'pos', shift: 0 },
      { id: 'nd-rec-go', name: 'Récit to Grand-Orgue', from: 'go', to: 'rec', shift: 0 },
      { id: 'nd-gc-go', name: 'Grand-Chœur to Grand-Orgue', from: 'go', to: 'gc', shift: 0 },
      { id: 'nd-go-p', name: 'Grand-Orgue to Pédale', from: 'pedal', to: 'go', shift: 0 },
      { id: 'nd-rec-p', name: 'Récit to Pédale', from: 'pedal', to: 'rec', shift: 0 }
    ],
    defaults: ['nd-go-montre8', 'nd-go-flute8', 'nd-p-contrebasse16', 'nd-p-flute8'],
    presets: {
      pp: ['nd-gc-bourdon8', 'nd-p-flute8'],
      mf: ['nd-go-montre8', 'nd-go-flute8', 'nd-go-prestant4', 'nd-p-contrebasse16', 'nd-p-flute8', 'nd-go-p'],
      Fonds: ['nd-go-montre8', 'nd-go-flute8', 'nd-rec-principal8', 'nd-solo-principal16', 'nd-solo-flute8', 'nd-pos-bourdon16',
        'nd-p-contrebasse16', 'nd-p-flute8', 'nd-rec-go', 'nd-go-p'],
      Cornet: ['nd-gc-bourdon8', 'nd-gc-prestant4', 'nd-gc-quinte', 'nd-gc-doublette2', 'nd-gc-tierce', 'nd-p-flute8'],
      Plenum: ['nd-go-montre8', 'nd-go-prestant4', 'nd-rec-principal8', 'nd-rec-prestant4', 'nd-rec-fourniture', 'nd-rec-cymbale',
        'nd-p-contrebasse16', 'nd-p-flute8', 'nd-rec-go', 'nd-go-p'],
      'Grand chœur': ['nd-go-montre8', 'nd-go-prestant4', 'nd-go-chamade8', 'nd-rec-bombarde16', 'nd-rec-trompette8', 'nd-rec-clairon4',
        'nd-gc-trompette8', 'nd-p-contrebasse16', 'nd-p-basson16', 'nd-rec-go', 'nd-gc-go', 'nd-go-p', 'nd-rec-p'],
      Tutti: '*'
    }
  },
  {
    id: 'pekela', name: 'Van Oeckelen Organ, Oude Pekela', place: 'Wedderwegkerk, Oude Pekela, Netherlands', art: 'pekela', type: 'Pipe organ',
    credit: 'Recorded pipe by pipe · organ of 1865, 2 manuals and pedal', reverb: 0.08, sources: ['pekela'],
    divisions: [
      { id: 'hw', name: 'Hoofdwerk (Great)', range: [36, 91], stops: [
        pk('pk-hw-bourdon16', "Bourdon 16'", 'gedackt', 16, 'bourdon16'), pk('pk-hw-praestant8', "Praestant 8'", 'principal', 8, 'prestant8'),
        pk('pk-hw-holpijp8', "Holpijp 8'", 'gedackt', 8, 'holpijp8'), pk('pk-hw-octaaf4', "Octaaf 4'", 'principal', 4, 'octaaf4'),
        pk('pk-hw-speelfluit4', "Speelfluit 4'", 'flute', 4, 'speelfluit4'), pk('pk-hw-quint3', "Quint 3'", 'principal', 8 / 3, 'quint3'),
        pk('pk-hw-octaaf2', "Octaaf 2'", 'principal', 2, 'octaaf2'),
        pk('pk-hw-mixtuur', 'Mixtuur', 'mixture', 2, 'mixtd', { below: [60, 'pekela/mixtb'] }),
        pk('pk-hw-trompet8', "Trompet 8'", 'trumpet', 8, 'trompet8d', { below: [60, 'pekela/trompet8b'] })] },
      { id: 'bw', name: 'Bovenwerk (Swell)', range: [36, 91], stops: [
        pk('pk-bw-praestant8', "Praestant 8'", 'principal', 8, 'bw-prestant8'), pk('pk-bw-gedakt8', "Gedakt 8'", 'gedackt', 8, 'gedakt8'),
        pk('pk-bw-gamba8', "Viola di Gamba 8'", 'string', 8, 'violadigamba8'), pk('pk-bw-fluit4', "Fluit 4'", 'flute', 4, 'fluit4'),
        pk('pk-bw-woudfluit2', "Woudfluit 2'", 'flute', 2, 'woudfluit2'), pk('pk-bw-clarinet8', "Clarinet 8'", 'oboe', 8, 'clarinet8')] },
      { id: 'pedal', name: 'Pedaal', range: [36, 62], pedal: true, stops: [
        pk('pk-p-subbas16', "Subbas 16'", 'gedackt', 16, 'subbas16'), pk('pk-p-violon8', "Violon 8'", 'string', 8, 'violon8'),
        pk('pk-p-bazuin16', "Bazuin 16'", 'trumpet', 16, 'bazuin16'), pk('pk-p-trombone8', "Trombone 8'", 'trumpet', 8, 'trombone8')] }
    ],
    couplers: [
      { id: 'pk-bw-hw', name: 'Bovenwerk to Hoofdwerk', from: 'hw', to: 'bw', shift: 0 },
      { id: 'pk-hw-p', name: 'Hoofdwerk to Pedaal', from: 'pedal', to: 'hw', shift: 0 }
    ],
    defaults: ['pk-hw-praestant8', 'pk-hw-holpijp8', 'pk-bw-gedakt8', 'pk-p-subbas16', 'pk-p-violon8'],
    presets: {
      pp: ['pk-bw-gedakt8', 'pk-bw-fluit4', 'pk-p-subbas16'],
      Strings: ['pk-bw-gamba8', 'pk-bw-gedakt8', 'pk-p-subbas16', 'pk-p-violon8'],
      mf: ['pk-hw-praestant8', 'pk-hw-holpijp8', 'pk-hw-octaaf4', 'pk-bw-gedakt8', 'pk-bw-fluit4', 'pk-p-subbas16', 'pk-p-violon8'],
      Hymn: ['pk-hw-bourdon16', 'pk-hw-praestant8', 'pk-hw-holpijp8', 'pk-hw-octaaf4', 'pk-hw-octaaf2', 'pk-bw-praestant8', 'pk-bw-gedakt8',
        'pk-p-subbas16', 'pk-p-violon8', 'pk-bw-hw', 'pk-hw-p'],
      ff: ['pk-hw-bourdon16', 'pk-hw-praestant8', 'pk-hw-octaaf4', 'pk-hw-quint3', 'pk-hw-octaaf2', 'pk-hw-mixtuur', 'pk-hw-trompet8',
        'pk-bw-praestant8', 'pk-p-subbas16', 'pk-p-violon8', 'pk-p-bazuin16', 'pk-bw-hw', 'pk-hw-p'],
      Tutti: '*'
    }
  },
  {
    id: 'goerlitz', name: 'Görlitz Sun Organ', place: 'St. Peter and Paul, Görlitz, Germany', art: 'goerlitz', type: 'Pipe organ',
    credit: 'Recorded pipe by pipe · 10 stops of the demo set, 2 manuals and pedal', reverb: 0.04, sources: ['goerlitz'],
    divisions: [
      { id: 'hw', name: 'Hauptwerk', range: [36, 93], stops: [
        gz('gz-hw-grossoctava8', "Gross-Octava 8'", 'principal', 8, '03-lr-grossoct8'), gz('gz-hw-hohlflote8', "Hohl-Flöt 8'", 'flute', 8, '03-lr-hohlflet8'),
        gz('gz-hw-octava4', "Octava 4'", 'principal', 4, '03-lr-octav4'), gz('gz-hw-trompet8', "Trompet 8'", 'trumpet', 8, '03-lr-trompet8')] },
      { id: 'bw', name: 'Brustwerk', range: [36, 93], stops: [
        gz('gz-bw-gedackt8', "Gedackt 8'", 'gedackt', 8, '03-lr-gedeckt8'), gz('gz-bw-fleut4', "Gedackte Fleut doux 4'", 'flute', 4, '03-lr-flet4'),
        gz('gz-bw-nassat3', "Nassat 3'", 'flute', 8 / 3, '03-lr-nasat3'), gz('gz-bw-gemsshorn2', "Gemss-Horn 2'", 'flute', 2, '03-lr-gemshorn2')] },
      { id: 'pedal', name: 'Pedal', range: [36, 67], pedal: true, stops: [
        gz('gz-p-subbass16', "Sub-Bass 16'", 'gedackt', 16, '04-lrint-subbass16'), gz('gz-p-fagotti16', "Fagotti 16'", 'trumpet', 16, '04-lrint-fagotti')] }
    ],
    couplers: [
      { id: 'gz-bw-hw', name: 'Brustwerk to Hauptwerk', from: 'hw', to: 'bw', shift: 0 },
      { id: 'gz-hw-p', name: 'Hauptwerk to Pedal', from: 'pedal', to: 'hw', shift: 0 }
    ],
    defaults: ['gz-hw-grossoctava8', 'gz-hw-hohlflote8', 'gz-bw-gedackt8', 'gz-p-subbass16'],
    presets: {
      pp: ['gz-bw-gedackt8', 'gz-p-subbass16'],
      mf: ['gz-hw-grossoctava8', 'gz-hw-hohlflote8', 'gz-hw-octava4', 'gz-bw-gedackt8', 'gz-bw-fleut4', 'gz-p-subbass16', 'gz-hw-p'],
      Cornet: ['gz-bw-gedackt8', 'gz-bw-fleut4', 'gz-bw-nassat3', 'gz-bw-gemsshorn2', 'gz-hw-hohlflote8', 'gz-p-subbass16'],
      ff: ['gz-hw-grossoctava8', 'gz-hw-octava4', 'gz-hw-trompet8', 'gz-bw-gedackt8', 'gz-bw-fleut4', 'gz-bw-gemsshorn2',
        'gz-p-subbass16', 'gz-p-fagotti16', 'gz-bw-hw', 'gz-hw-p'],
      Tutti: '*'
    }
  },
  {
    id: 'caen', name: 'Caen Saint-Étienne Organ', place: 'Abbaye aux Hommes, Caen, France', art: 'caen', type: 'Pipe organ',
    credit: 'Recorded pipe by pipe · 17 stops of the demo set, 3 manuals and pedal', reverb: 0.03, sources: ['caen'],
    divisions: [
      { id: 'go', name: 'Grand Orgue', range: [36, 96], stops: [
        cn('cn-go-montre8', "Montre 8'", 'principal', 8, 'montre8'), cn('cn-go-bourdon8', "Bourdon 8'", 'gedackt', 8, 'bourdon8'),
        cn('cn-go-flute8', "Flûte harmonique 8'", 'flute', 8, 'fluteharmonique8'), cn('cn-go-gambe8', "Gambe 8'", 'string', 8, 'gambe8'),
        cn('cn-go-bombarde16', "Bombarde 16'", 'trumpet', 16, 'bombarde16'), cn('cn-go-trompette8', "Trompette 8'", 'trumpet', 8, 'trompette8')] },
      { id: 'pos', name: 'Positif', range: [36, 96], stops: [
        cn('cn-pos-bourdon16', "Bourdon 16'", 'gedackt', 16, 'bourdon16'), cn('cn-pos-cordenuit8', "Cor de nuit 8'", 'flute', 8, 'cordenuit8'),
        cn('cn-pos-salicional8', "Salicional 8'", 'string', 8, 'salicional8')] },
      { id: 'rec', name: 'Récit', range: [36, 96], enclosed: true, stops: [
        cn('cn-rec-diapason8', "Diapason 8'", 'principal', 8, 'diapason8l'), cn('cn-rec-flute4', "Flûte octaviante 4'", 'flute', 4, 'fluteoctaviante4l'),
        cn('cn-rec-nasard', "Nasard 2⅔'", 'flute', 8 / 3, 'nasardl'), cn('cn-rec-octavin2', "Octavin 2'", 'flute', 2, 'octavin2l'),
        cn('cn-rec-cornet', 'Cornet II-IV', 'mixture', 8 / 3, 'cornetl'), cn('cn-rec-basson8', "Basson-hautbois 8'", 'oboe', 8, 'bassonhautbois8l')] },
      { id: 'pedal', name: 'Pédale', range: [36, 67], pedal: true, stops: [
        cn('cn-p-contrebasse16', "Contrebasse 16'", 'principal', 16, 'contrebasse16'), cn('cn-p-grosseflute8', "Grosse flûte 8'", 'flute', 8, 'grosseflute8')] }
    ],
    couplers: [
      { id: 'cn-pos-go', name: 'Positif to Grand Orgue', from: 'go', to: 'pos', shift: 0 },
      { id: 'cn-rec-go', name: 'Récit to Grand Orgue', from: 'go', to: 'rec', shift: 0 },
      { id: 'cn-rec-pos', name: 'Récit to Positif', from: 'pos', to: 'rec', shift: 0 },
      { id: 'cn-go-p', name: 'Grand Orgue to Pédale', from: 'pedal', to: 'go', shift: 0 }
    ],
    defaults: ['cn-go-montre8', 'cn-go-bourdon8', 'cn-p-contrebasse16'],
    presets: {
      pp: ['cn-pos-cordenuit8', 'cn-p-grosseflute8'],
      mf: ['cn-go-montre8', 'cn-go-bourdon8', 'cn-go-flute8', 'cn-rec-diapason8', 'cn-rec-flute4', 'cn-p-contrebasse16', 'cn-p-grosseflute8', 'cn-rec-go', 'cn-go-p'],
      Cornet: ['cn-rec-flute4', 'cn-rec-nasard', 'cn-rec-octavin2', 'cn-rec-cornet', 'cn-rec-diapason8', 'cn-p-grosseflute8'],
      ff: ['cn-go-montre8', 'cn-go-bourdon8', 'cn-go-flute8', 'cn-go-gambe8', 'cn-go-bombarde16', 'cn-go-trompette8', 'cn-rec-basson8',
        'cn-rec-cornet', 'cn-p-contrebasse16', 'cn-p-grosseflute8', 'cn-rec-go', 'cn-pos-go', 'cn-go-p'],
      Tutti: '*'
    }
  },
  {
    id: 'rotterdam', name: 'Rotterdam Laurenskerk Organ', place: 'Laurenskerk, Rotterdam, Netherlands', art: 'rotterdam', type: 'Pipe organ',
    credit: 'Recorded pipe by pipe · 24 stops of the demo set, 4 manuals and pedal', reverb: 0.03, sources: ['rotterdam'],
    divisions: [
      { id: 'rw', name: 'Rugwerk (I)', range: [36, 93], stops: [
        rd('rd-rw-holpijp8', "Holpijp 8'", 'gedackt', 8, 'ab-holpijp8'), rd('rd-rw-octaaf4', "Octaaf 4'", 'principal', 4, 'ab-octava4-l'),
        rd('rd-rw-woudfluit2', "Woudfluit 2'", 'flute', 2, 'ab-waudflaut2'), rd('rd-rw-mixtuur', 'Mixtuur', 'mixture', 1, 'ab-mixtur'),
        rd('rd-rw-kromhoorn8', "Kromhoorn 8'", 'oboe', 8, 'ab-krumhorn8')] },
      { id: 'hw', name: 'Hoofdwerk (II)', range: [36, 93], stops: [
        rd('rd-hw-octaaf8', "Octaaf 8'", 'principal', 8, 'ab-octaf8'), rd('rd-hw-octaaf4', "Octaaf 4'", 'principal', 4, 'ab-octaf4'),
        rd('rd-hw-octaaf2', "Octaaf 2'", 'principal', 2, 'ab-octaf2'), rd('rd-hw-scherp', 'Scherp', 'mixture', 1, 'ab-scherp'),
        rd('rd-hw-trompet16', "Trompet 16'", 'trumpet', 16, 'ab-trumpet16')] },
      { id: 'bw', name: 'Bovenwerk (III)', range: [36, 93], stops: [
        rd('rd-bw-roerfluit8', "Roerfluit 8'", 'flute', 8, 'ab-roerfluit8'), rd('rd-bw-gamba8', "Viola di Gamba 8'", 'string', 8, 'ab-gamba8-1-l'),
        rd('rd-bw-openfluit4', "Open fluit 4'", 'flute', 4, 'ab-openfluit4-l'), rd('rd-bw-roerquint', "Roerquint 2⅔'", 'flute', 8 / 3, 'ab-roerquint223-l'),
        rd('rd-bw-terts', "Terts 1⅗'", 'flute', 8 / 5, 'ab-terz135-l'), rd('rd-bw-voixhumaine8', "Voix humaine 8'", 'oboe', 8, 'ab-voxhumana8')] },
      { id: 'bo', name: 'Borstwerk (IV)', range: [36, 93], stops: [
        rd('rd-bo-blokfluit4', "Blokfluit 4'", 'flute', 4, 'ab-blockfluit4'), rd('rd-bo-octaaf2', "Octaaf 2'", 'principal', 2, 'ab-octaaf2-l')] },
      { id: 'ch', name: 'Chamadewerk', range: [36, 93], stops: [
        rd('rd-ch-clarin4', "Clarin fuerte 4' (bass)", 'trumpet', 4, 'ab-fuerte4'),
        rd('rd-ch-batalla8', "Trompeta de batalla 8' (treble)", 'trumpet', 8, 'ab-tr-batalla8', { from: 61 })] },
      { id: 'pedal', name: 'Pedaal', range: [36, 67], pedal: true, stops: [
        rd('rd-p-subbas16', "Open Subbas 16'", 'gedackt', 16, 'ab-subbas16'), rd('rd-p-octaaf8', "Octaaf 8'", 'principal', 8, 'ab-oktava8'),
        rd('rd-p-dwarsfluit1', "Dwarsfluit 1'", 'flute', 1, 'ab-dwarfluit1'), rd('rd-p-bazuin16', "Bazuin 16'", 'trumpet', 16, 'ab-basuin16')] }
    ],
    couplers: [
      { id: 'rd-rw-hw', name: 'Rugwerk to Hoofdwerk', from: 'hw', to: 'rw', shift: 0 },
      { id: 'rd-bw-hw', name: 'Bovenwerk to Hoofdwerk', from: 'hw', to: 'bw', shift: 0 },
      { id: 'rd-bo-hw', name: 'Borstwerk to Hoofdwerk', from: 'hw', to: 'bo', shift: 0 },
      { id: 'rd-hw-p', name: 'Hoofdwerk to Pedaal', from: 'pedal', to: 'hw', shift: 0 }
    ],
    defaults: ['rd-hw-octaaf8', 'rd-rw-holpijp8', 'rd-p-subbas16'],
    presets: {
      pp: ['rd-rw-holpijp8', 'rd-p-subbas16'],
      mf: ['rd-hw-octaaf8', 'rd-hw-octaaf4', 'rd-bw-roerfluit8', 'rd-rw-holpijp8', 'rd-p-subbas16', 'rd-p-octaaf8', 'rd-hw-p'],
      Cornet: ['rd-bw-roerfluit8', 'rd-bw-openfluit4', 'rd-bw-roerquint', 'rd-bw-terts', 'rd-p-subbas16'],
      ff: ['rd-hw-octaaf8', 'rd-hw-octaaf4', 'rd-hw-octaaf2', 'rd-hw-scherp', 'rd-hw-trompet16', 'rd-rw-octaaf4', 'rd-rw-mixtuur',
        'rd-p-subbas16', 'rd-p-octaaf8', 'rd-p-bazuin16', 'rd-rw-hw', 'rd-hw-p'],
      Tutti: '*'
    }
  },
  {
    id: 'stralsund', name: 'Stralsund St. Jakobi Organ', place: 'St. Jakobi, Stralsund, Germany', art: 'stralsund', type: 'Pipe organ',
    credit: 'Recorded pipe by pipe · 51 stops of the demo set, 3 manuals and pedal', reverb: 0.03, sources: ['stralsund'],
    divisions: [
      { id: 'uw', name: 'Unterwerk (I)', range: [36, 91], stops: [
        sj('sj-uw-principal8', "Principal 8'", 'principal', 8, 'uw-principal8'), sj('sj-uw-gedackt8', "Gedackt 8'", 'gedackt', 8, 'uw-gedackt8'),
        sj('sj-uw-quintadena8', "Quintadena 8'", 'gedackt', 8, 'uw-quintadena8'), sj('sj-uw-octave4', "Octave 4'", 'principal', 4, 'uw-octave4'),
        sj('sj-uw-fugara4', "Fugara 4'", 'string', 4, 'uw-fugara4'), sj('sj-uw-traversflote4', "Traversflöte 4'", 'flute', 4, 'uw-traversflote4'),
        sj('sj-uw-nasard3', "Nasard 3'", 'flute', 8 / 3, 'uw-nasard3'), sj('sj-uw-gemshorn2', "Gemshorn 2'", 'flute', 2, 'uw-gemshorn2'),
        sj('sj-uw-tertia', "Tertia 1⅗'", 'flute', 8 / 5, 'uw-tertia135'), sj('sj-uw-quinte', "Quinte 1⅓'", 'flute', 4 / 3, 'uw-quinte113'),
        sj('sj-uw-mixtur', 'Mixtur III', 'mixture', 1, 'uw-mixtur'), sj('sj-uw-hautbois8', "Hautbois 8'", 'oboe', 8, 'uw-hautbois8')] },
      { id: 'hw', name: 'Hauptwerk (II)', range: [36, 91], stops: [
        sj('sj-hw-principal16', "Principal 16'", 'principal', 16, 'hw-principal16'), sj('sj-hw-octave8', "Octave 8'", 'principal', 8, 'hw-octava8'),
        sj('sj-hw-gemshorn8', "Gemshorn 8'", 'flute', 8, 'hw-gemshorn8'), sj('sj-hw-rohrflote8', "Rohrflöte 8'", 'flute', 8, 'hw-rohrflote8'),
        sj('sj-hw-gamba8', "Viola di Gamba 8'", 'string', 8, 'hw-gamba8'), sj('sj-hw-quinte6', "Quinte 6'", 'principal', 16 / 3, 'hw-quinte6'),
        sj('sj-hw-octave4', "Octave 4'", 'principal', 4, 'hw-octave4'), sj('sj-hw-spitzflote4', "Spitzflöte 4'", 'flute', 4, 'hw-spitzfl4'),
        sj('sj-hw-quinte3', "Quinte 3'", 'principal', 8 / 3, 'hw-quinte3'), sj('sj-hw-octave2', "Octave 2'", 'principal', 2, 'hw-octave2'),
        sj('sj-hw-cornet', 'Cornet V', 'mixture', 8 / 3, 'hw-cornet'), sj('sj-hw-mixtur', 'Mixtur V', 'mixture', 2, 'hw-mixtur'),
        sj('sj-hw-cimbel', 'Cimbel III', 'mixture', 1, 'hw-zimbel'), sj('sj-hw-trompete16', "Trompete 16'", 'trumpet', 16, 'hw-tromp16')] },
      { id: 'ow', name: 'Oberwerk (III)', range: [36, 91], stops: [
        sj('sj-ow-quintadena16', "Quintadena 16'", 'gedackt', 16, 'ow-quintadena16'), sj('sj-ow-principal8', "Principal 8'", 'principal', 8, 'ow-principal8'),
        sj('sj-ow-flote8', "Flöte 8'", 'flute', 8, 'ow-flote8'), sj('sj-ow-salicional8', "Salicional 8'", 'string', 8, 'ow-salicional8'),
        sj('sj-ow-lamento8', "Lamento 8'", 'string', 8, 'ow-lamento8'), sj('sj-ow-octave4', "Octave 4'", 'principal', 4, 'ow-octava4'),
        sj('sj-ow-gedackt4', "Gedackt 4'", 'gedackt', 4, 'ow-gedeckt4'), sj('sj-ow-octave2', "Octave 2'", 'principal', 2, 'ow-octava2'),
        sj('sj-ow-sesquialtera', 'Sesquialtera', 'mixture', 8 / 3, 'ow-sesquialtera'), sj('sj-ow-mixtur', 'Mixtur IV', 'mixture', 2, 'ow-mixtur'),
        sj('sj-ow-trompete8', "Trompete 8'", 'trumpet', 8, 'ow-trompete8'), sj('sj-ow-voxhumana8', "Vox humana 8'", 'oboe', 8, 'ow-voxhumana8')] },
      { id: 'pedal', name: 'Pedal', range: [36, 65], pedal: true, stops: [
        sj('sj-p-principal32', "Principal 32'", 'principal', 32, 'ped-principalbass32'), sj('sj-p-principal16', "Principal 16'", 'principal', 16, 'ped-princip16'),
        sj('sj-p-offenbass16', "Offenbaß 16'", 'flute', 16, 'ped-offenbass16'), sj('sj-p-subbass16', "Subbaß 16'", 'gedackt', 16, 'ped-subbass16'),
        sj('sj-p-octave8', "Octave 8'", 'principal', 8, 'ped-octave8'), sj('sj-p-bassflote8', "Bassflöte 8'", 'flute', 8, 'ped-bassfloete8'),
        sj('sj-p-octave4', "Octave 4'", 'principal', 4, 'ped-octave4'), sj('sj-p-mixtur', 'Mixtur V', 'mixture', 2, 'ped-mixtur'),
        sj('sj-p-contraposaune32', "Contraposaune 32'", 'trumpet', 32, 'ped-contrapos32'), sj('sj-p-posaune16', "Posaune 16'", 'trumpet', 16, 'ped-posaune16'),
        sj('sj-p-fagott16', "Fagott 16'", 'oboe', 16, 'ped-fagot16'), sj('sj-p-trompete8', "Trompete 8'", 'trumpet', 8, 'ped-trompete8'),
        sj('sj-p-schalmey4', "Schalmey 4'", 'oboe', 4, 'ped-schalmey4')] }
    ],
    couplers: [
      { id: 'sj-uw-hw', name: 'Unterwerk to Hauptwerk', from: 'hw', to: 'uw', shift: 0 },
      { id: 'sj-ow-hw', name: 'Oberwerk to Hauptwerk', from: 'hw', to: 'ow', shift: 0 },
      { id: 'sj-ow-uw', name: 'Oberwerk to Unterwerk', from: 'uw', to: 'ow', shift: 0 },
      { id: 'sj-hw-p', name: 'Hauptwerk to Pedal', from: 'pedal', to: 'hw', shift: 0 }
    ],
    defaults: ['sj-hw-octave8', 'sj-uw-gedackt8', 'sj-p-subbass16'],
    presets: {
      pp: ['sj-uw-gedackt8', 'sj-p-subbass16'],
      mf: ['sj-hw-octave8', 'sj-hw-rohrflote8', 'sj-hw-octave4', 'sj-uw-gedackt8', 'sj-uw-traversflote4', 'sj-p-subbass16', 'sj-p-octave8', 'sj-hw-p'],
      Cornet: ['sj-hw-cornet', 'sj-hw-rohrflote8', 'sj-uw-gedackt8', 'sj-uw-nasard3', 'sj-uw-tertia', 'sj-p-subbass16'],
      ff: ['sj-hw-principal16', 'sj-hw-octave8', 'sj-hw-octave4', 'sj-hw-quinte3', 'sj-hw-octave2', 'sj-hw-mixtur', 'sj-hw-cimbel', 'sj-hw-trompete16',
        'sj-ow-principal8', 'sj-ow-octave4', 'sj-ow-octave2', 'sj-ow-mixtur', 'sj-ow-trompete8', 'sj-p-principal32', 'sj-p-principal16', 'sj-p-subbass16',
        'sj-p-octave8', 'sj-p-octave4', 'sj-p-mixtur', 'sj-p-posaune16', 'sj-p-trompete8', 'sj-ow-hw', 'sj-hw-p'],
      Tutti: '*'
    }
  },
  {
    id: 'ashton', name: 'Ashton-under-Lyne Albion Church Organ', place: 'Albion Church, Ashton-under-Lyne, England', art: 'ashton', type: 'Pipe organ',
    credit: 'Recorded pipe by pipe · all 47 stops of the demo set, 4 manuals and pedal', reverb: 0.03, sources: ['ashton'],
    divisions: [
      { id: 'ch', name: 'Choir (I)', range: [36, 96], stops: [
        as('as-ch-gedeckt8', "Lieblich Gedeckt 8'", 'gedackt', 8, 'ch-liebged8'), as('as-ch-salicional8', "Salicional 8'", 'string', 8, 'ch-salic8'),
        as('as-ch-dulciana8', "Dulciana 8'", 'string', 8, 'ch-dulciana8'), as('as-ch-traverso4', "Flauto Traverso 4'", 'flute', 4, 'ch-fltrav4'),
        as('as-ch-piccolo2', "Harmonic Piccolo 2'", 'flute', 2, 'ch-pic2')] },
      { id: 'go', name: 'Great (II)', range: [36, 96], stops: [
        as('as-go-double16', "Double Open Diapason 16'", 'principal', 16, 'gt-dbopdiap'), as('as-go-diapason1', "Open Diapason I 8'", 'principal', 8, 'gt-opendiap8-i'),
        as('as-go-diapason2', "Open Diapason II 8'", 'principal', 8, 'gt-opendiap8-ii'), as('as-go-flute8', "Harmonic Flute 8'", 'flute', 8, 'gt-harmfl8'),
        as('as-go-octave4', "Octave 4'", 'principal', 4, 'gt-oct4'), as('as-go-flute4', "Harmonic Flute 4'", 'flute', 4, 'gt-hrmfl4'),
        as('as-go-twelfth', "Twelfth 2⅔'", 'principal', 8 / 3, 'gt-twelfth2'), as('as-go-fifteenth2', "Fifteenth 2'", 'principal', 2, 'gt-fifteenth2'),
        as('as-go-mixture', 'Mixture IV', 'mixture', 2, 'gt-mixtiv'), as('as-go-trumpet8', "Trumpet 8'", 'trumpet', 8, 'gt-trump8'),
        as('as-go-clarion4', "Clarion 4'", 'trumpet', 4, 'gt-clairon4'), as('as-go-tuba8', "Tuba 8'", 'trumpet', 8, 'so-tubapodruhe')] },
      { id: 'sw', name: 'Swell (III)', range: [36, 96], enclosed: true, stops: [
        as('as-sw-bourdon16', "Lieblich Bourdon 16'", 'gedackt', 16, 'sw-burdon16'), as('as-sw-diapason8', "Geigen Diapason 8'", 'principal', 8, 'sw-geigendiap8'),
        as('as-sw-rohrflote8', "Rohr Flöte 8'", 'flute', 8, 'sw-rohrfl8'), as('as-sw-salicional8', "Echo Salicional 8'", 'string', 8, 'sw-echosalic8'),
        as('as-sw-gamba8', "Viole de Gamba 8'", 'string', 8, 'sw-violagamba8'), as('as-sw-celestes8', "Voix Celestes 8'", 'celeste', 8, 'sw-voixcel8', { from: 48 }),
        as('as-sw-principal4', "Geigen Principal 4'", 'principal', 4, 'sw-geigenprinc4'), as('as-sw-flautina2', "Flautina 2'", 'flute', 2, 'sw-flaut2'),
        as('as-sw-mixture', 'Mixture III', 'mixture', 2, 'sw-mixt'), as('as-sw-trumpet16', "Double Trumpet 16'", 'trumpet', 16, 'sw-doubletr16'),
        as('as-sw-horn8', "Horn 8'", 'trumpet', 8, 'sw-horn8'), as('as-sw-oboe8', "Oboe 8'", 'oboe', 8, 'sw-oboe8'),
        as('as-sw-clarion4', "Clarion 4'", 'trumpet', 4, 'sw-clairon4')] },
      { id: 'solo', name: 'Solo (IV)', range: [36, 96], enclosed: true, stops: [
        as('as-so-flute8', "Harmonic Flute 8'", 'flute', 8, 'so-flharm8'), as('as-so-flute4', "Concert Flute 4'", 'flute', 4, 'so-concf4'),
        as('as-so-clarinet8', "Clarinet 8'", 'oboe', 8, 'so-clarinet8'), as('as-so-oboe8', "Orchestral Oboe 8'", 'oboe', 8, 'so-orchoboe8'),
        as('as-so-coranglais8', "Cor Anglais 8'", 'oboe', 8, 'so-corangl8'), as('as-so-voxhumana8', "Vox Humana 8'", 'oboe', 8, 'so-voxhum8'),
        as('as-so-tuba8', "Tuba 8'", 'trumpet', 8, 'so-tubapodruhe')] },
      { id: 'pedal', name: 'Pedal', range: [36, 67], pedal: true, stops: [
        as('as-p-acousticbass32', "Acoustic Bass 32'", 'gedackt', 32, 'ped-akustik'), as('as-p-openwood1', "Open Wood I 16'", 'flute', 16, 'ped-openwood1'),
        as('as-p-openwood2', "Open Wood II 16'", 'flute', 16, 'ped-openwood2'), as('as-p-violone16', "Violone 16'", 'string', 16, 'ped-violone16'),
        as('as-p-subbass16', "Sub Bass 16'", 'gedackt', 16, 'ped-subbass16'), as('as-p-octave8', "Octave 8'", 'principal', 8, 'ped-octave8'),
        as('as-p-bassflute8', "Bass Flute 8'", 'flute', 8, 'ped-basflute8'), as('as-p-trombone16', "Trombone 16'", 'trumpet', 16, 'ped-trombone'),
        as('as-p-tromba8', "Tromba 8'", 'trumpet', 8, 'ped-tromba8'), as('as-p-tuba4', "Tuba 4'", 'trumpet', 4, 'so-tubapodruhe', { at: 12 })] }
    ],
    couplers: [
      { id: 'as-so-sw', name: 'Solo to Swell', from: 'sw', to: 'solo', shift: 0 },
      { id: 'as-so-go', name: 'Solo to Great', from: 'go', to: 'solo', shift: 0 },
      { id: 'as-so-ch', name: 'Solo to Choir', from: 'ch', to: 'solo', shift: 0 },
      { id: 'as-sw-go', name: 'Swell to Great', from: 'go', to: 'sw', shift: 0 },
      { id: 'as-ch-go', name: 'Choir to Great', from: 'go', to: 'ch', shift: 0 },
      { id: 'as-sw-ch', name: 'Swell to Choir', from: 'ch', to: 'sw', shift: 0 },
      { id: 'as-so-p', name: 'Solo to Pedal', from: 'pedal', to: 'solo', shift: 0 },
      { id: 'as-sw-p', name: 'Swell to Pedal', from: 'pedal', to: 'sw', shift: 0 },
      { id: 'as-go-p', name: 'Great to Pedal', from: 'pedal', to: 'go', shift: 0 },
      { id: 'as-ch-p', name: 'Choir to Pedal', from: 'pedal', to: 'ch', shift: 0 },
      { id: 'as-ch-oct', name: 'Choir Octave', from: 'ch', to: 'ch', shift: 12 },
      { id: 'as-ch-sub', name: 'Choir Sub Octave', from: 'ch', to: 'ch', shift: -12 },
      { id: 'as-sw-oct', name: 'Swell Octave', from: 'sw', to: 'sw', shift: 12 },
      { id: 'as-sw-sub', name: 'Swell Sub Octave', from: 'sw', to: 'sw', shift: -12 },
      { id: 'as-so-oct', name: 'Solo Octave', from: 'solo', to: 'solo', shift: 12 },
      { id: 'as-so-sub', name: 'Solo Sub Octave', from: 'solo', to: 'solo', shift: -12 }
    ],
    defaults: ['as-go-diapason2', 'as-go-flute8', 'as-ch-gedeckt8', 'as-p-subbass16'],
    presets: {
      pp: ['as-ch-gedeckt8', 'as-ch-dulciana8', 'as-p-bassflute8'],
      mf: ['as-go-diapason2', 'as-go-flute8', 'as-go-octave4', 'as-sw-diapason8', 'as-sw-rohrflote8', 'as-sw-principal4', 'as-sw-oboe8',
        'as-p-subbass16', 'as-p-octave8', 'as-sw-go', 'as-go-p'],
      ff: ['as-go-double16', 'as-go-diapason1', 'as-go-diapason2', 'as-go-flute8', 'as-go-octave4', 'as-go-twelfth', 'as-go-fifteenth2', 'as-go-mixture',
        'as-go-trumpet8', 'as-go-clarion4', 'as-sw-bourdon16', 'as-sw-diapason8', 'as-sw-principal4', 'as-sw-flautina2', 'as-sw-mixture',
        'as-sw-trumpet16', 'as-sw-horn8', 'as-sw-clarion4', 'as-p-openwood1', 'as-p-violone16', 'as-p-subbass16', 'as-p-octave8', 'as-p-trombone16',
        'as-sw-go', 'as-go-p', 'as-sw-p'],
      // Every stop and manual coupler, without the octave couplers.
      Tutti: [
        'as-ch-gedeckt8', 'as-ch-salicional8', 'as-ch-dulciana8', 'as-ch-traverso4', 'as-ch-piccolo2', 'as-go-double16', 'as-go-diapason1',
        'as-go-diapason2', 'as-go-flute8', 'as-go-octave4', 'as-go-flute4', 'as-go-twelfth', 'as-go-fifteenth2', 'as-go-mixture',
        'as-go-trumpet8', 'as-go-clarion4', 'as-go-tuba8', 'as-sw-bourdon16', 'as-sw-diapason8', 'as-sw-rohrflote8', 'as-sw-salicional8',
        'as-sw-gamba8', 'as-sw-celestes8', 'as-sw-principal4', 'as-sw-flautina2', 'as-sw-mixture', 'as-sw-trumpet16', 'as-sw-horn8',
        'as-sw-oboe8', 'as-sw-clarion4', 'as-so-flute8', 'as-so-flute4', 'as-so-clarinet8', 'as-so-oboe8', 'as-so-coranglais8',
        'as-so-voxhumana8', 'as-so-tuba8', 'as-p-acousticbass32', 'as-p-openwood1', 'as-p-openwood2', 'as-p-violone16', 'as-p-subbass16',
        'as-p-octave8', 'as-p-bassflute8', 'as-p-trombone16', 'as-p-tromba8', 'as-p-tuba4', 'as-so-sw', 'as-so-go', 'as-so-ch', 'as-sw-go',
        'as-ch-go', 'as-sw-ch', 'as-so-p', 'as-sw-p', 'as-go-p', 'as-ch-p']
    }
  },
  {
    id: 'luedingworth', name: 'Lüdingworth Organ', place: 'St. Jacobi, Lüdingworth, Germany', art: 'luedingworth', type: 'Pipe organ',
    credit: 'Recorded pipe by pipe · 5 stops of the demo set, Rückpositiv and pedal', reverb: 0.04, sources: ['luedingworth'],
    divisions: [
      { id: 'rp', name: 'Rückpositiv', range: [36, 89], stops: [
        lw('lw-rp-gedackt8', "Gedackt 8'", 'gedackt', 8, '03-ortf-rp-gedackt8'), lw('lw-rp-spitzflote4', "Spitzflöte 4'", 'flute', 4, '03-ortf-rp-spitzfl4'),
        lw('lw-rp-waldflote2', "Waldflöte 2'", 'flute', 2, '03-ortf-rp-waldfl2'), lw('lw-rp-sesquialtera', 'Sesquialtera II', 'mixture', 8 / 3, '03-ortf-rp-sesquialt2')] },
      { id: 'pedal', name: 'Pedal', range: [36, 65], pedal: true, stops: [
        lw('lw-p-gedackt16', "Gedackt 16'", 'gedackt', 16, '03-ortf-ped-gedacht16')] }
    ],
    couplers: [],
    defaults: ['lw-rp-gedackt8', 'lw-rp-spitzflote4', 'lw-p-gedackt16'],
    presets: {
      pp: ['lw-rp-gedackt8', 'lw-p-gedackt16'],
      mf: ['lw-rp-gedackt8', 'lw-rp-spitzflote4', 'lw-rp-waldflote2', 'lw-p-gedackt16'],
      Sesquialtera: ['lw-rp-gedackt8', 'lw-rp-spitzflote4', 'lw-rp-sesquialtera', 'lw-p-gedackt16'],
      Tutti: '*'
    }
  },
  {
    id: 'noordbroek', name: 'Schnitger Organ, Noordbroek', place: 'Noordbroek Church, Netherlands', art: 'noordbroek', type: 'Pipe organ',
    credit: 'Recorded pipe by pipe · 4 stops of the demo set, one manual', reverb: 0.04, sources: ['noordbroek'],
    divisions: [
      { id: 'hw', name: 'Manuaal', range: [36, 89], stops: [
        nb('nb-hw-quintadena16', "Quintadena 16'", 'gedackt', 16, '03-ortf-hw-quintadena16'), nb('nb-hw-speelfluit4', "Speelfluit 4'", 'flute', 4, '03-ortf-hw-speelfluit4'),
        nb('nb-hw-quint3', "Quint 3'", 'principal', 8 / 3, '03-ortf-hw-quinta'), nb('nb-hw-trompet8', "Trompet 8'", 'trumpet', 8, '03-ortf-hw-tromp8')] }
    ],
    couplers: [],
    defaults: ['nb-hw-quintadena16', 'nb-hw-speelfluit4'],
    presets: {
      pp: ['nb-hw-speelfluit4'],
      mf: ['nb-hw-quintadena16', 'nb-hw-speelfluit4'],
      ff: ['nb-hw-quintadena16', 'nb-hw-speelfluit4', 'nb-hw-quint3', 'nb-hw-trompet8'],
      Tutti: '*'
    }
  },
  {
    id: 'timber-hall', name: 'Timber Hall Organ', place: 'Concert hall', art: 'hall', type: 'Pipe organ',
    credit: 'Synthesised · 3 manuals and pedal', reverb: 0.35,
    divisions: [
      { id: 'great', name: 'Great', range: [36, 96], stops: [
        s('g-bourdon', "Bourdon 16'", 'gedackt', 16, 0.7), s('g-principal', "Principal 8'", 'principal', 8),
        s('g-flute', "Rohrflöte 8'", 'flute', 8, 0.8), s('g-octave', "Octave 4'", 'principal', 4, 0.7),
        s('g-fifteenth', "Fifteenth 2'", 'principal', 2, 0.5), s('g-mixture', 'Mixture IV', 'mixture', 8, 0.35),
        s('g-trumpet', "Trumpet 8'", 'trumpet', 8, 0.7)] },
      { id: 'swell', name: 'Swell', range: [36, 96], enclosed: true, stops: [
        s('s-gedackt', "Gedackt 8'", 'gedackt', 8), s('s-gamba', "Viola da Gamba 8'", 'string', 8, 0.65),
        s('s-celeste', 'Voix Céleste 8\'', 'celeste', 8, 0.5), s('s-flute', "Flauto 4'", 'flute', 4, 0.6),
        s('s-nazard', "Nazard 2⅔'", 'flute', 8 / 3, 0.35), s('s-piccolo', "Piccolo 2'", 'flute', 2, 0.35),
        s('s-oboe', "Oboe 8'", 'oboe', 8, 0.6)] },
      { id: 'positive', name: 'Positive', range: [36, 96], stops: [
        s('pos-gedackt', "Holzgedackt 8'", 'gedackt', 8, 0.8), s('pos-principal', "Principal 4'", 'principal', 4, 0.55),
        s('pos-flute', "Koppelflöte 4'", 'flute', 4, 0.6), s('pos-octave', "Octave 2'", 'principal', 2, 0.4),
        s('pos-larigot', "Larigot 1⅓'", 'flute', 4 / 3, 0.25), s('pos-cromorne', "Cromorne 8'", 'oboe', 8, 0.5)] },
      { id: 'pedal', name: 'Pedal', range: [36, 67], pedal: true, stops: [
        s('p-subbass', "Subbass 16'", 'gedackt', 16, 1.2), s('p-principal', "Principalbass 8'", 'principal', 8, 0.9),
        s('p-choral', "Choralbass 4'", 'principal', 4, 0.55), s('p-trombone', "Posaune 16'", 'trumpet', 16, 0.65)] }
    ],
    couplers: [
      { id: 'sw-gt', name: 'Swell to Great', from: 'great', to: 'swell', shift: 0 },
      { id: 'sw-gt-16', name: "Swell to Great 16'", from: 'great', to: 'swell', shift: -12 },
      { id: 'sw-gt-4', name: "Swell to Great 4'", from: 'great', to: 'swell', shift: 12 },
      { id: 'pos-gt', name: 'Positive to Great', from: 'great', to: 'positive', shift: 0 },
      { id: 'sw-pos', name: 'Swell to Positive', from: 'positive', to: 'swell', shift: 0 },
      { id: 'gt-pd', name: 'Great to Pedal', from: 'pedal', to: 'great', shift: 0 },
      { id: 'pos-pd', name: 'Positive to Pedal', from: 'pedal', to: 'positive', shift: 0 },
      { id: 'sw-pd', name: 'Swell to Pedal', from: 'pedal', to: 'swell', shift: 0 }
    ],
    defaults: ['g-principal', 'g-flute', 'g-octave', 's-gedackt', 'p-subbass', 'p-principal'],
    presets: {
      pp: ['s-gedackt', 'p-subbass'],
      mf: ['g-principal', 'g-flute', 'g-octave', 's-gedackt', 's-flute', 'pos-gedackt', 'pos-flute', 'p-subbass', 'p-principal'],
      Hymn: ['g-principal', 'g-flute', 'g-octave', 'g-fifteenth', 's-gedackt', 's-flute', 'pos-gedackt', 'pos-principal', 'p-subbass', 'p-principal', 'p-choral', 'sw-gt', 'gt-pd'],
      ff: ['g-bourdon', 'g-principal', 'g-octave', 'g-fifteenth', 'g-mixture', 's-gedackt', 's-oboe', 'pos-principal', 'pos-octave', 'p-subbass', 'p-principal', 'p-choral', 'sw-gt', 'pos-gt'],
      Tutti: '*'
    }
  },
  {
    id: 'chapel', name: 'Chapel Positive', place: 'Small chapel', art: 'chapel', type: 'Pipe organ',
    credit: 'Synthesised · 2 divisions', reverb: 0.22,
    divisions: [
      { id: 'manual', name: 'Manual', range: [36, 96], stops: [
        s('c-gedackt', "Gedackt 8'", 'gedackt', 8), s('c-flute', "Chimney Flute 4'", 'flute', 4, 0.7),
        s('c-principal', "Principal 2'", 'principal', 2, 0.5), s('c-quint', "Quint 1⅓'", 'principal', 4 / 3, 0.3),
        s('c-regal', "Regal 8'", 'oboe', 8, 0.5)] },
      { id: 'pedal', name: 'Pedal', range: [36, 67], pedal: true, stops: [
        s('c-bass', "Bourdon 16'", 'gedackt', 16, 1.1), s('c-pflute', "Bass Flute 8'", 'flute', 8, 0.8)] }
    ],
    couplers: [{ id: 'man-pd', name: 'Manual to Pedal', from: 'pedal', to: 'manual', shift: 0 }],
    defaults: ['c-gedackt', 'c-flute', 'c-bass'],
    presets: { pp: ['c-gedackt'], mf: ['c-gedackt', 'c-flute', 'c-bass'], Hymn: ['c-gedackt', 'c-flute', 'c-principal', 'c-bass', 'man-pd'], ff: ['c-gedackt', 'c-flute', 'c-principal', 'c-quint', 'c-bass', 'c-pflute'], Tutti: '*' }
  },
  {
    id: 'harpsichord', name: 'Harpsichord Studio', place: 'Studio', art: 'harpsichord', type: 'Harpsichord',
    credit: 'Synthesised · 2 manuals', reverb: 0.15,
    divisions: [
      { id: 'lower', name: 'Lower manual', range: [36, 89], stops: [
        s('h-8', "Back 8'", 'harpsi', 8), s('h-4', "Octave 4'", 'harpsi', 4, 0.6)] },
      { id: 'upper', name: 'Upper manual', range: [36, 89], stops: [
        s('h-u8', "Front 8'", 'harpsiBright', 8, 0.85), s('h-lute', 'Buff stop', 'lute', 8, 0.9)] }
    ],
    couplers: [{ id: 'up-lo', name: 'Upper to Lower', from: 'lower', to: 'upper', shift: 0 }],
    defaults: ['h-8', 'h-u8'],
    presets: { pp: ['h-lute'], mf: ['h-8'], ff: ['h-8', 'h-4', 'h-u8', 'up-lo'], Tutti: '*' }
  },
  {
    id: 'grand', name: 'Studio Grand Piano', place: 'Studio', art: 'piano', type: 'Piano',
    credit: 'Recorded Yamaha C5 grand · sustain pedal', reverb: 0.12, sustain: true, sources: ['salamander'],
    divisions: [{ id: 'keys', name: 'Keyboard', range: [36, 96], stops: [
      r('pn-grand', 'Grand', 'piano', 8, 1, 'salamander/v8', { damp: 0.3 }),
      r('pn-air', 'Octave shimmer', 'piano', 4, 0.3, 'salamander/v8', { at: 12, damp: 0.3 })] }],
    couplers: [],
    defaults: ['pn-grand'],
    presets: { mf: ['pn-grand'], ff: ['pn-grand', 'pn-air'] }
  },
  {
    id: 'tonewheel', name: 'Tonewheel Organ', place: 'Club stage', art: 'tonewheel', type: 'Tonewheel organ',
    credit: 'Synthesised · nine drawbars', reverb: 0.18,
    // Drawbars are sine-like ranks at the classic footages; the Swell pedal is the expression pedal.
    divisions: [
      { id: 'upper', name: 'Upper', range: [36, 96], enclosed: true, stops: [
        s('tw-16', "16'", 'flute', 16, 0.7), s('tw-513', "5⅓'", 'flute', 16 / 3, 0.5), s('tw-8', "8'", 'flute', 8, 0.8),
        s('tw-4', "4'", 'flute', 4, 0.6), s('tw-223', "2⅔'", 'flute', 8 / 3, 0.45), s('tw-2', "2'", 'flute', 2, 0.4),
        s('tw-135', "1⅗'", 'flute', 8 / 5, 0.3), s('tw-113', "1⅓'", 'flute', 4 / 3, 0.3), s('tw-1', "1'", 'flute', 1, 0.28)] },
      { id: 'lower', name: 'Lower', range: [36, 96], enclosed: true, stops: [
        s('tl-16', "16'", 'flute', 16, 0.6), s('tl-8', "8'", 'flute', 8, 0.75), s('tl-4', "4'", 'flute', 4, 0.55),
        s('tl-223', "2⅔'", 'flute', 8 / 3, 0.35), s('tl-2', "2'", 'flute', 2, 0.35)] },
      { id: 'bass', name: 'Bass', range: [36, 60], pedal: true, stops: [
        s('tb-16', "16'", 'flute', 16, 1), s('tb-8', "8'", 'flute', 8, 0.7)] }
    ],
    couplers: [],
    defaults: ['tw-16', 'tw-8', 'tw-513', 'tl-8', 'tl-4', 'tb-16'],
    presets: {
      Gospel: ['tw-16', 'tw-513', 'tw-8', 'tw-4', 'tw-223', 'tw-2', 'tw-135', 'tw-113', 'tw-1', 'tl-8', 'tl-4', 'tb-16', 'tb-8'],
      Jazz: ['tw-16', 'tw-513', 'tw-8', 'tl-8', 'tl-4', 'tb-16'],
      Ballad: ['tw-8', 'tw-4', 'tl-8', 'tb-16'],
      Full: '*'
    }
  },
  {
    id: 'electric-piano', name: 'Electric Piano', place: 'Studio', art: 'epiano', type: 'Electric piano',
    credit: 'Synthesised · sustain pedal', reverb: 0.2, sustain: true,
    divisions: [{ id: 'keys', name: 'Keyboard', range: [36, 96], stops: [
      s('ep-tine', 'Tine', 'piano', 8, 0.85), s('ep-bell', 'Bell', 'lute', 4, 0.35), s('ep-soft', 'Soft body', 'lute', 8, 0.5)] }],
    couplers: [],
    defaults: ['ep-tine', 'ep-bell'],
    presets: { pp: ['ep-soft'], mf: ['ep-tine', 'ep-bell'], ff: ['ep-tine', 'ep-bell', 'ep-soft'] }
  },
  {
    id: 'vintage-synth', name: 'Vintage Synth', place: 'Virtual', art: 'synth', type: 'Synthesizer',
    credit: 'Synthesised · analogue style', reverb: 0.25,
    divisions: [
      { id: 'lead', name: 'Upper', range: [36, 96], stops: [
        s('v-saw', 'Saw lead', 'saw', 8, 0.7), s('v-square', 'Square', 'square', 8, 0.5),
        s('v-pad', 'Warm pad', 'pad', 8, 0.7), s('v-high', "Sparkle 4'", 'square', 4, 0.25)] },
      { id: 'bass', name: 'Bass', range: [36, 67], pedal: true, stops: [
        s('v-sub', 'Sub bass', 'sub', 16, 1.1), s('v-bsaw', 'Saw bass', 'saw', 8, 0.6)] }
    ],
    couplers: [{ id: 'lead-bass', name: 'Upper to Bass', from: 'bass', to: 'lead', shift: 0 }],
    defaults: ['v-saw', 'v-pad', 'v-sub'],
    presets: { pp: ['v-pad'], mf: ['v-saw', 'v-pad', 'v-sub'], ff: ['v-saw', 'v-square', 'v-high', 'v-sub', 'v-bsaw'] }
  }
];

export const findInstrument = (id) => INSTRUMENTS.find((i) => i.id === id) || INSTRUMENTS[0];
export const allIds = (inst) => [...inst.divisions.flatMap((d) => d.stops.map((x) => x.id)), ...inst.couplers.map((c) => c.id)];

// Where the recordings come from, and their licences. Shown on the instrument page and the credits page.
export const SOURCES = {
  'burea-church': {
    name: 'Bureå Church organ sample set', author: 'Lars Palo', licence: 'CC BY-SA 2.5 SE', shareAlike: true,
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/2.5/se/', url: 'https://familjenpalo.se/vpo/download/',
    note: 'Hammarberg organ of 1967 in Bureå Church, Sweden, recorded pipe by pipe in 2010 (updated 2023). Pipewell uses every third pipe of each of the 33 stops, shortened and converted to MP3, and retunes the nearest pipe for the notes between.'
  },
  'burea-chapel': {
    name: 'Bureå Funeral Chapel organ sample set', author: 'Lars Palo', licence: 'CC BY-SA 2.5 SE', shareAlike: true,
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/2.5/se/', url: 'https://familjenpalo.se/vpo/download/',
    note: 'Menzel organ of 1990 in the funeral chapel of Bureå, Sweden, recorded in 2009. Converted the same way as the church organ.'
  },
  norrfjarden: {
    name: 'Norrfjärden Church organ sample set', author: 'Lars Palo', licence: 'CC BY-SA 4.0', shareAlike: true,
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', url: 'https://familjenpalo.se/vpo/download/',
    note: 'Grönlunds Orgelbyggeri organ of 1997 in Norrfjärden Church, Sweden, built in the north German baroque style, recorded in 2011 (updated 2023). Converted the same way as the Bureå organs.'
  },
  wildervank: {
    name: 'Walcker Wildervank sample set', author: 'Dirk Swama and Jaap Plaisier (virtual-organs.nl)', licence: 'CC BY-NC-SA 3.0', shareAlike: true, nonCommercial: true,
    licenceUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/', url: 'http://mictes.de/sampleset-walcker-wildervank/',
    note: 'E. F. Walcker organ of 1913 in the Grote Kerk of Wildervank, Netherlands, restored by De Wit in 2001. GrandOrgue version by Michael Teske. Pipewell uses every third pipe of each stop, shortened and converted to MP3.'
  },
  veendam: {
    name: 'Kaat & Tijhuis Veendam sample set', author: 'Dirk Swama and Jaap Plaisier (virtual-organs.nl)', licence: 'CC BY-NC-SA 3.0', shareAlike: true, nonCommercial: true,
    licenceUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/', url: 'https://github.com/GrandOrgue/grandorgue/wiki/Sample-Sets',
    note: 'Kaat & Tijhuis organ in the French baroque style, built around 1990 for De Kandelaar church in Veendam, Netherlands. Converted the same way as the other organs.'
  },
  'notre-dame': {
    name: 'Notre Dame VR demo sample set', url: 'https://treflefinland.com/', permission: true,
    licence: 'treflefinland.com', licenceUrl: 'https://treflefinland.com/',
    note: 'A free demo set of 28 stops of the Cavaillé-Coll Grand Orgue of Notre-Dame de Paris. Pipewell uses every third pipe of each stop, voiced and balanced as the demo set specifies, converted to MP3. These samples may not be copied or reused.'
  },
  pekela: {
    name: 'Pekela sample set', author: 'Dirk Swama (virtual-organs.nl)', licence: 'CC BY-NC-SA 3.0', shareAlike: true, nonCommercial: true,
    licenceUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/', url: 'https://github.com/GrandOrgue/grandorgue/wiki/Sample-Sets',
    note: 'P. van Oeckelen & Zn. organ of 1865 in the Wedderwegkerk, Oude Pekela, Netherlands, restored by Mense Ruiter in 1991 to 1993 and recorded in 2010. Converted the same way as the other organs.'
  },
  goerlitz: {
    name: 'Görlitz Sun Organ demo sample set', url: 'https://www.sonusparadisi.cz/en/organs/germany/goerlitz-sonnenorgel.html', permission: true,
    licence: 'sonusparadisi.cz', licenceUrl: 'https://www.sonusparadisi.cz/en/organs/germany/goerlitz-sonnenorgel.html',
    note: 'A free demo set of 10 stops of the Sun Organ in St. Peter and Paul, Görlitz. Pipewell uses the front direct recording of every third pipe of each stop, converted to mono MP3. These samples may not be copied or reused.'
  },
  caen: {
    name: 'Caen Saint-Étienne demo sample set', url: 'https://www.sonusparadisi.cz/en/organs/france/caen-st-etienne.html', permission: true,
    licence: 'sonusparadisi.cz', licenceUrl: 'https://www.sonusparadisi.cz/en/organs/france/caen-st-etienne.html',
    note: 'A free demo set of 17 stops of the organ of 1885 in the Abbaye aux Hommes (Saint-Étienne), Caen. Pipewell uses the front recording of every third pipe of each stop, from whichever of the two microphones hears it better, retuned to A=440, in mono MP3. These samples may not be copied or reused.'
  },
  rotterdam: {
    name: 'Rotterdam Laurenskerk demo sample set', url: 'https://www.sonusparadisi.cz/en/organs/netherlands/rotterdam-laurenskerk-main-organ.html', permission: true,
    licence: 'sonusparadisi.cz', licenceUrl: 'https://www.sonusparadisi.cz/en/organs/netherlands/rotterdam-laurenskerk-main-organ.html',
    note: 'A free demo set of 24 stops of the main organ of 1973 in the Laurenskerk, Rotterdam. Pipewell uses the front recording of every third pipe of each stop, from whichever of the two microphones hears it better (and the first rank of the double principals), converted to mono MP3. These samples may not be copied or reused.'
  },
  stralsund: {
    name: 'Stralsund St. Jakobi demo sample set', url: 'https://www.sonusparadisi.cz/', permission: true,
    licence: 'sonusparadisi.cz', licenceUrl: 'https://www.sonusparadisi.cz/',
    note: 'A free demo set of the organ of 2020 in St. Jakobi, Stralsund, built in its Baroque case of 1741. Pipewell uses the front direct recording of every third pipe of all 51 stops, retuned to A=440, in mono MP3. These samples may not be copied or reused.'
  },
  ashton: {
    name: 'Ashton-under-Lyne Albion Church demo sample set', url: 'https://www.sonusparadisi.cz/', permission: true,
    licence: 'sonusparadisi.cz', licenceUrl: 'https://www.sonusparadisi.cz/',
    note: 'A free demo set of the organ of 1895 in Albion Church, Ashton-under-Lyne, England, with its console of 1953. Pipewell uses the front direct recording of every third pipe of all 47 stops, retuned to A=440, in mono MP3. These samples may not be copied or reused.'
  },
  luedingworth: {
    name: 'Lüdingworth demo sample set', url: 'https://www.sonusparadisi.cz/', permission: true,
    licence: 'sonusparadisi.cz', licenceUrl: 'https://www.sonusparadisi.cz/',
    note: 'A free demo set of the organ in St. Jacobi, Lüdingworth. Pipewell uses the front direct recording of every third pipe of 5 stops, retuned from the organ\'s high pitch to A=440, in mono MP3. These samples may not be copied or reused.'
  },
  noordbroek: {
    name: 'Noordbroek demo sample set', url: 'https://www.sonusparadisi.cz/', permission: true,
    licence: 'sonusparadisi.cz', licenceUrl: 'https://www.sonusparadisi.cz/',
    note: 'A free demo set of the Arp Schnitger organ of 1696 in Noordbroek. Pipewell uses the front direct recording of every third pipe of 4 stops, retuned from the organ\'s high pitch to A=440, in mono MP3. These samples may not be copied or reused.'
  },
  salamander: {
    name: 'Salamander Grand Piano V3', author: 'Alexander Holm', licence: 'CC BY 3.0',
    licenceUrl: 'https://creativecommons.org/licenses/by/3.0/', url: 'https://archive.org/details/SalamanderGrandPianoV3',
    note: 'Yamaha C5 grand piano, one velocity layer, re-encoded and trimmed for the web.'
  }
};
