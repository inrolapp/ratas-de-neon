/* Ratas de Neón, el juego de cartas. Motor de reglas y máquina rival. Sin interfaz. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./data.js'));
  else root.RN = factory(root.RN_DATA);
})(typeof self !== 'undefined' ? self : this, function (D) {
  'use strict';
  var CARDS = D.CARDS, SITES = D.SITES, T = D.TUNE, MAXROW = 4, MAXHAND = 7;

  /* ---------- azar con semilla (el estado se puede copiar) ---------- */
  function rnd(S) {
    S.seed = (S.seed + 0x6D2B79F5) | 0;
    var t = S.seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function pick(S, a) { return a[Math.floor(rnd(S) * a.length)]; }
  function shuffle(S, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(S) * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

  /* ---------- utilidades ---------- */
  function nm(c) { return CARDS[c.key].name + (c.mote ? ' «' + c.mote + '»' : ''); }
  function sname(S, i) { return SITES[S.sites[i].key].name; }
  /* para los textos cortos de la crónica: el jugador 0 es la persona */
  function OTRO(o) { return o === 0 ? 'las cartas del rival' : 'tus cartas'; }
  function board(S) {
    var out = [];
    for (var i = 0; i < 3; i++) for (var p = 0; p < 2; p++) { var r = S.sites[i].rows[p]; for (var k = 0; k < r.length; k++) out.push(r[k]); }
    out.sort(function (a, b) { return a.seq - b.seq; });
    return out;
  }
  function ownBoard(S, p) { return board(S).filter(function (c) { return c.o === p; }); }
  function eff(S, c) {
    if (c.site < 0) return c.pow;
    var p = c.pow, d = CARDS[c.key], site = S.sites[c.site], row = site.rows[c.o], k;
    if (d.fac === 'O') for (k = 0; k < row.length; k++) if (row[k] !== c && row[k].key === 'rapero') p += 1;
    if (c.key === 'libreta') p += T.libreta * S.P[c.o].dead;
    if (c.key === 'nido') { var n = 0; for (var i = 0; i < 3; i++) n += S.sites[i].rows[c.o].length; p += T.nido * (n - 1); }
    if (c.key === 'madre') for (k = 0; k < row.length; k++) if (row[k] !== c && CARDS[row[k].key].fac === 'O') p += T.madre;
    if (d.fac === 'O' && c.key !== 'pintada') for (var j = 0; j < 3; j++) if (j !== c.site) { var rr = S.sites[j].rows[c.o]; for (k = 0; k < rr.length; k++) if (rr[k].key === 'pintada') p += 1; }
    if (site.key === 'nutri') p += S.deaths;
    return p;
  }
  function sitePow(S, i, p) { var r = S.sites[i].rows[p], t = 0; for (var k = 0; k < r.length; k++) t += eff(S, r[k]); return t; }
  /* ventaja del jugador p en el sitio i (positiva = va ganando) */
  function margin(S, i, p) {
    var a = sitePow(S, i, p), b = sitePow(S, i, 1 - p);
    if (S.sites[i].key === 'pozo') {
      var na = S.sites[i].rows[p].length, nb = S.sites[i].rows[1 - p].length;
      if (!na && !nb) return 0; if (!na) return -3; if (!nb) return 3; return b - a;
    }
    return a - b;
  }
  function standing(S) {
    var w = [0, 0], m = 0, per = [];
    for (var i = 0; i < 3; i++) { var x = margin(S, i, 0); per.push(x > 0 ? 0 : x < 0 ? 1 : -1); if (x > 0) w[0]++; else if (x < 0) w[1]++; m += x; }
    return { wins: w, margin: m, per: per };
  }
  function snapshot(S) {
    return { sites: S.sites.map(function (s) { return { closed: s.closed, rows: s.rows.map(function (r) { return r.map(function (c) { return { uid: c.uid, key: c.key, o: c.o, p: eff(S, c), mote: c.mote }; }); }) }; }) };
  }
  /* NORMA DE ESCRITURA de las frases cortas: todo cambio de fuerza o de Voltios va con su signo («−2 de fuerza», «+1 Voltio»)
     y la frase empieza por quién actúa: «El Saltadientes: −2 de fuerza al Pagaré». Aquí se pasa cada frase a esa forma. */
  function signo(t) {
    return t.split('\n').map(function (l) {
      return l
        .replace(/: quitan? (\d+) de fuerza /g, ': −$1 de fuerza ')
        .replace(/ se quita (\d+) de fuerza a sí mismo/g, ': −$1 de fuerza a sí mismo')
        .replace(/ (?:le )?quitan? (\d+) de fuerza (al?) /g, ': −$1 de fuerza $2 ')
        .replace(/ ganan? (\d+) de fuerza: (.)/g, function (m, n, c) { return ': +' + n + ' de fuerza. ' + c.toUpperCase(); })
        .replace(/ ganan? (\d+) de fuerza por /g, ': +$1 de fuerza por ')
        .replace(/ dan? (\d+) de fuerza (al?) /g, ': +$1 de fuerza $2 ')
        .replace(/ pierden? (\d+) de fuerza: (.)/g, function (m, n, c) { return ': −' + n + ' de fuerza. ' + c.toUpperCase(); })
        .replace(/ pierden? (\d+) de fuerza por /g, ': −$1 de fuerza por ')
        .replace(/ con (\d+) menos de fuerza/g, ' con −$1 de fuerza')
        .replace(/^Cobras (\d+ Voltios?) extra el turno siguiente: /, '+$1 para ti el turno siguiente: ')
        .replace(/^El rival cobra (\d+ Voltios?) extra el turno siguiente: /, '+$1 para el rival el turno siguiente: ')
        .replace(/ te da (\d+ Voltios?) extra: (.)/g, function (m, n, c) { return ': +' + n + ' para ti. ' + c.toUpperCase(); })
        .replace(/ te da (\d+ Voltios?) extra por /g, ': +$1 para ti, por ')
        .replace(/ da (\d+ Voltios?) extra al rival: (.)/g, function (m, n, c) { return ': +' + n + ' para el rival. ' + c.toUpperCase(); })
        .replace(/ da (\d+ Voltios?) extra al rival por /g, ': +$1 para el rival, por ')
        .replace(/El turno siguiente tienes (\d+ Voltios?) menos\./g, 'El turno siguiente: −$1 para ti.')
        .replace(/El turno siguiente, el rival tiene (\d+ Voltios?) menos\./g, 'El turno siguiente: −$1 para el rival.');
    }).join('\n');
  }
  /* el otro bando (el jugador 1, visto por la persona) se llama por su facción: «los Orcos». Si los dos llevan la misma, «los otros Orcos» */
  function rivalNom(S) { var a = S.P[0].fac, b = S.P[1].fac; return (a === b ? 'los otros ' : 'los ') + D.FACTIONS[b].name; }
  function bando(t, R) {
    var Rm = R.charAt(0).toUpperCase() + R.slice(1);
    return t.split('\n').map(function (l) {
      return l
        .replace(/para el rival el turno siguiente: La Cepa le paga/g, 'para ' + R + ' el turno siguiente: La Cepa les paga')
        .replace(/^El rival roba /, Rm + ' roban ')
        .replace(/El rival manda en /g, Rm + ' mandan en ')
        .replace(/ manda el rival/g, ' mandan ' + R)
        .replace(/ tiene el rival/g, ' tienen ' + R)
        .replace(/el rival ya tiene /g, R + ' ya tienen ')
        .replace(/al rival aún no se le ha muerto/g, 'a ' + R + ' aún no se les ha muerto')
        .replace(/del rival/g, 'de ' + R).replace(/al rival/g, 'a ' + R).replace(/El rival/g, Rm).replace(/el rival/g, R);
    }).join('\n');
  }
  function ev(S, who, site, text, hl, kind, key, corto) {
    if (S.quiet) return;
    S.log.push({ turn: S.turn, who: who, site: site, text: D.apoda(text), hl: hl || [], kind: kind || '', key: key || '', corto: corto ? bando(signo(D.apoda(corto)), rivalNom(S)) : '', snap: snapshot(S) });
    if (S._mud && S._mud.length) {
      var ms = S._mud; S._mud = null;
      for (var q = 0; q < ms.length; q++) if (ms[q].c.site >= 0) ev(S, ms[q].c.o, ms[q].c.site, nm(ms[q].c) + ' cobra el porte de la mudanza de ' + ms[q].de + ': 2 más de fuerza.', [ms[q].c.uid], '', ms[q].c.key, nm(ms[q].c) + ' gana 2 de fuerza: ' + ms[q].de + ' ha cambiado de sitio.');
    }
  }

  /* ---------- costes y legalidad ---------- */
  function costOf(S, p, key, i) {
    var d = CARDS[key], site = S.sites[i], c = d.cost, r = site.rows[1 - p];
    if (site.key === 'esclusa') c += 1;
    for (var k = 0; k < r.length; k++) if (r[k].key === 'cobrador') c += 1;
    if (site.key === 'nido' && d.fac === 'C') c -= 1;
    return Math.max(1, c);
  }
  /* devuelve '' si se puede, o el motivo por el que no */
  function whyNot(S, p, key, i, extra) {
    var site = S.sites[i];
    if (site.closed) return 'La compuerta está echada. Ya no entra nadie.';
    if (site.rows[p].length + (extra || 0) >= MAXROW) return 'Aquí no cabe nadie más de los tuyos.';
    if (site.key === 'muelles' && CARDS[key].cost < 3) return 'A los muelles solo entran cartas de coste 3 o más.';
    if (CARDS[key].cost <= 2) { var er = site.rows[1 - p]; for (var z = 0; z < er.length; z++) if (er[z].key === 'zapas') return 'Hay zapatillas colgadas: con coste 2 o menos no entras.'; }
    return '';
  }

  /* ---------- daño y muerte ---------- */
  function shielded(S, c, src) {
    if (src === null || src === undefined || src === c.o || c.site < 0) return false;
    var r = S.sites[c.site].rows[c.o];
    for (var k = 0; k < r.length; k++) if (r[k].key === 'malnegocio') return true;
    return false;
  }
  function ESCUDO(S, c) { return c.key === 'malnegocio' ? 'Iban a por Nicanor el Nadie, pero las cartas rivales no pueden tocar a ninguna de las suyas en ' + sname(S, c.site) + ', y él es el primero. Nadie gasta una bala en el Nadie.' : 'Iban a por ' + nm(c) + ', pero Nicanor el Nadie está en ' + sname(S, c.site) + ' y, mientras siga ahí, las cartas rivales no pueden tocar a las suyas. Nadie gasta una bala al lado del Nadie.'; }
  function damage(S, c, n, src, why) {
    if (c.site < 0) return false;
    if (shielded(S, c, src)) { ev(S, c.o, c.site, ESCUDO(S, c), [c.uid], '', '', (c.key === 'malnegocio' ? 'El Nadie se protege a sí mismo: las cartas ' + (c.o === 0 ? 'del rival' : 'tuyas') + ' no pueden hacerle nada.' : 'El Nadie protege a ' + nm(c) + ': las cartas ' + (c.o === 0 ? 'del rival' : 'tuyas') + ' no pueden hacerle nada.')); return false; }
    c.pow -= n; c.why = why || ''; c.golpe = n;
    if (S.sites[c.site].key === 'zoco') while (eff(S, c) < 1) c.pow++;
    return true;
  }
  /* el porqué de cada muerte, en corto, para la crónica enfocada del teléfono */
  var CAUSA = {
    rodillos: 'Los rodillos de la Picadora: era la carta más floja.', revienta: 'Ha reventado.', apoderado: 'Tony el Rata le vende.',
    acido: 'El ácido: −{n} de fuerza. Se queda a 0.', frio: 'El Termostato: −{n} de fuerza. Se queda a 0.', caza: 'El Deportista le da caza.', subasta: 'El Tasador le remata.',
    dientes: 'El Saltadientes: −{n} de fuerza. Se queda a 0.', bloque: 'El Bloque: entró con fuerza 2 o menos.', risa: 'Entra después del Carnes: −{n} de fuerza. Se queda a 0.',
    esporas: 'Las esporas del Sumidero: −{n} de fuerza. Se queda a 0.', salpica: 'El reventón de al lado: −{n} de fuerza. Se queda a 0.', quema: 'El Bidón: −{n} de fuerza. Se queda a 0.', sacude: 'La Sacudidas: −{n} de fuerza. Se queda a 0.'
  };
  /* la causa con su número, si la muerte vino de un golpe; si no se sabe cuánto fue, sin número */
  function causa(why, n) {
    var t = CAUSA[why] || 'Se queda sin fuerza.';
    return n ? t.replace('{n}', n) : t.replace(/: −\{n\} de fuerza\. Se queda a 0\./, ': se queda a 0.');
  }
  var DEATH = {
    rodillos: ' se va por los rodillos. El público, de pie.',
    revienta: ' revienta. Hay trozos hasta en la grada.',
    apoderado: ' no lo ve venir: Tony el Rata lo acaba de vender. Ya no debe nada.',
    acido: ' se deshace en un charco de ácido ajeno.',
    frio: ' se queda tieso de frío.',
    caza: ' echa a correr. El Deportista lo caza por deporte.',
    subasta: ' sale a subasta por piezas. La rodilla, once Voltios.',
    dientes: ' pierde los dientes y, ya puestos, todo lo demás.',
    bloque: ' entra en el Bloque con cara de pringao. No sale.',
    risa: ' se ríe del Carnes. Era lo último que le quedaba por hacer.',
    esporas: ' respira hondo donde no debía.',
    salpica: ' estaba demasiado cerca cuando reventó el otro.',
    quema: ' se arrima al bidón y sale ardiendo.',
    sacude: ' se queda sin nada que sacudirle.'
  };
  function die(S, c, why) {
    var i = c.site, row = S.sites[i].rows[c.o], P = S.P[c.o], d = CARDS[c.key];
    row.splice(row.indexOf(c), 1); c.site = -1;
    S.deaths++; P.dead++; P.grave.push(c.key);
    var tail, mas = [];
    if (d.fac === 'O') tail = ' Los Orcos se llevan a su muerto: La Cepa se queda a dos velas.';
    else {
      var amt = (c.key === 'novato' ? 2 : 1) * (S.sites[i].key === 'tolva' ? 2 : 1); P.bonus += amt;
      tail = S.turn >= S.maxTurn ? ' La Cepa paga el muerto, pero ya no queda turno donde gastarlo.' : ' La Cepa paga el muerto: ' + amt + (amt > 1 ? ' Voltios' : ' Voltio') + ' el turno siguiente.';
      if (S.turn < S.maxTurn) mas.push((c.o === 0 ? 'Cobras ' : 'El rival cobra ') + amt + (amt > 1 ? ' Voltios extra' : ' Voltio extra') + ' el turno siguiente: La Cepa ' + (c.o === 0 ? 'te' : 'le') + ' paga el muerto' + (amt > 1 ? (c.key === 'novato' ? ', por el Pagaré paga doble' : '') + (S.sites[i].key === 'tolva' ? (c.key === 'novato' ? ', y en este sitio también' : ', y en este sitio paga doble') : '') : '') + '.');
    }
    var bs = board(S), k, b, hl = [], extra = '';
    for (k = 0; k < bs.length; k++) {
      b = bs[k];
      if (b.key === 'buitres') { b.pow += T.buitre; hl.push(b.uid); extra += ' ' + nm(b) + ' se relame: ' + T.buitre + ' más de fuerza.'; mas.push(CARDS[b.key].name + ' gana ' + T.buitre + ' de fuerza: los gana cada vez que muere una carta.'); }
      if (b.key === 'puri' && b.o === c.o && P.deck.length && P.hand.length < MAXHAND) { P.hand.push(P.deck.shift()); hl.push(b.uid); tail += ' La Viuda se lleva lo suyo: su bando roba una carta.'; mas.push(c.o === 0 ? 'Robas una carta: te la da La Viuda cuando muere una carta tuya.' : 'El rival roba una carta: se la da La Viuda cuando muere una carta suya.'); }
      if (b.key === 'orquillo' && b.o !== c.o && b.site === i) { b.pow += 2; b.mote = pick(S, D.MOTES); hl.push(b.uid); extra += ' El Orquillo gana 2 de fuerza y desde hoy se hace llamar «' + b.mote + '».'; mas.push('El Orquillo gana 2 de fuerza: los gana cada vez que muere una carta ' + (b.o === 0 ? 'del rival' : 'tuya') + ' en su sitio.'); }
      if (b.key === 'velatorio' && d.fac === 'O' && b.o === c.o) {
        var own = ownBoard(S, b.o);
        for (var q = 0; q < own.length; q++) if (CARDS[own[q].key].fac === 'O') own[q].pow += 1;
        hl.push(b.uid); extra += ' La del velatorio se pone a ello: cada Orco suyo de la mesa gana 1 de fuerza.'; mas.push(b.o === 0 ? 'Tus cartas ganan 1 de fuerza: se lo da La del velatorio cuando muere una de las tuyas.' : 'Las cartas del rival ganan 1 de fuerza: se lo da La del velatorio cuando muere una de las suyas.');
      }
    }
    ev(S, c.o, i, nm(c) + (DEATH[why] || ' palma.') + tail + extra, hl, 'muerte', c.key, causa(why, c.porDano ? c.golpe : 0) + (mas.length ? '\n' + mas.join('\n') : ''));
    if (!S.quiet && S.log.length) { var ult = S.log[S.log.length - 1]; ult.muerto = c.uid; ult.dano = c.porDano ? (c.golpe || 0) : 0; }
  }
  function kill(S, c, src, why) {
    if (c.site < 0) return false;
    if (S.sites[c.site].key === 'zoco') { ev(S, c.o, c.site, 'En el Zoco no muere nadie. ' + nm(c) + ' se queda mirando mal.', [c.uid], '', '', 'El Zoco de Pólvora salva a ' + nm(c) + ': aquí no muere nadie.'); return false; }
    if (shielded(S, c, src)) { ev(S, c.o, c.site, ESCUDO(S, c), [c.uid], '', '', (c.key === 'malnegocio' ? 'El Nadie se protege a sí mismo: las cartas ' + (c.o === 0 ? 'del rival' : 'tuyas') + ' no pueden hacerle nada.' : 'El Nadie protege a ' + nm(c) + ': las cartas ' + (c.o === 0 ? 'del rival' : 'tuyas') + ' no pueden hacerle nada.')); return false; }
    die(S, c, why); return true;
  }
  function reap(S) {
    for (var guard = 0; guard < 60; guard++) {
      var bs = board(S), found = null;
      for (var k = 0; k < bs.length; k++) {
        var c = bs[k];
        if (eff(S, c) <= 0) {
          if (S.sites[c.site].key === 'zoco') { while (eff(S, c) < 1) c.pow++; continue; }
          found = c; break;
        }
      }
      if (!found) return;
      found.porDano = true; die(S, found, found.why);
    }
  }
  function revienta(S, c) {
    var i = c.site, o = c.o;
    if (!kill(S, c, null, 'revienta')) return;
    var all = S.sites[i].rows[0].concat(S.sites[i].rows[1]);
    for (var k = 0; k < all.length; k++) damage(S, all[k], T.splash, o, 'salpica');
    reap(S);
  }
  function move(S, c, to) {
    var from = c.site;
    if (from < 0 || from === to || S.sites[from].closed || S.sites[to].closed) return false;
    if (S.sites[to].rows[c.o].length >= MAXROW) return false;
    var r = S.sites[from].rows[c.o]; r.splice(r.indexOf(c), 1);
    S.sites[to].rows[c.o].push(c); c.site = to; c.llego = S.turn; c.vino = from;
    var ob = ownBoard(S, c.o); S._mud = [];
    for (var q = 0; q < ob.length; q++) if (ob[q].key === 'mudanzas' && ob[q] !== c) { ob[q].pow += 2; S._mud.push({ c: ob[q], de: nm(c) }); }
    return true;
  }
  function weakest(S, a) { var b = null, bp = 1e9; for (var k = 0; k < a.length; k++) { var p = eff(S, a[k]); if (p < bp) { bp = p; b = a[k]; } } return b; }
  /* en un empate entre las más fuertes (o las más flojas), manda la que señaló el jugador al bajar la carta */
  function senalada(S, c, a, fuerte) {
    var ref = fuerte ? strongest(S, a) : weakest(S, a), w = c.want; delete c.want;
    if (!ref || w === undefined || w === null) return ref;
    for (var k = 0; k < a.length; k++) if (a[k].uid === w && eff(S, a[k]) === eff(S, ref)) return a[k];
    if (ref.uid !== w) ev(S, c.o, c.site, nm(c) + ' traía a otra carta apuntada, pero al jugar ya no hay empate: va a por ' + nm(ref) + ', que es la que toca.', [ref.uid], '', c.key, 'Ya no hay empate: va a por ' + nm(ref) + '.');
    return ref;
  }
  /* a quién puede apuntar cada carta que apunta sola: la lista y si busca a la más fuerte o a la más floja */
  function objetivos(S, o, key, site, yo, extra) {
    var R = 1 - o, mias = ownBoard(S, o).concat(extra || []), a = null, fuerte = true;
    if (key === 'sacudidas' || key === 'veterana') a = S.sites[site].rows[R];
    else if (key === 'saltadientes') { a = S.sites[site].rows[R]; fuerte = false; }
    else if (key === 'subastador') { a = S.sites[site].rows[R].filter(function (x) { return eff(S, x) <= 3; }); fuerte = false; }
    else if (key === 'cazador') { a = ownBoard(S, R).filter(function (x) { return eff(S, x) <= 3 && S.sites[x.site].key !== 'zoco' && !shielded(S, x, o); }); fuerte = false; }
    else if (key === 'fiador') a = mias.filter(function (x) { return x !== yo && x.site === site; });
    else if (key === 'jeta') a = mias.filter(function (x) { return x !== yo && x.site >= 0 && x.site !== site && !S.sites[x.site].closed; });
    return a ? { a: a, fuerte: fuerte } : null;
  }
  function dudas(S, o, key, site, extra) {
    var q = objetivos(S, o, key, site, null, extra); if (!q) return [];
    return empatadas(S, q.a, q.fuerte).map(function (x) { return { uid: x.uid, key: x.key, p: eff(S, x), site: x.site }; });
  }
  function apunta(S, c) { var q = objetivos(S, c.o, c.key, c.site, c); return senalada(S, c, q.a, q.fuerte); }
  function empatadas(S, a, fuerte) {
    var ref = fuerte ? strongest(S, a) : weakest(S, a); if (!ref) return [];
    return a.filter(function (x) { return eff(S, x) === eff(S, ref); });
  }
  function strongest(S, a) { var b = null, bp = -1e9; for (var k = 0; k < a.length; k++) { var p = eff(S, a[k]); if (p > bp) { bp = p; b = a[k]; } } return b; }

  /* ---------- efectos al destaparse ---------- */
  var REVEAL = {
    chato: function (S, c) {
      var P = S.P[c.o];
      if (!P.grave.length) { ev(S, c.o, c.site, 'El Remiendos llega con la grapadora y no hay a quién grapar: todavía no se te ha muerto nadie.', [c.uid], '', '', 'El Remiendos no devuelve a nadie: ' + (c.o === 0 ? 'aún no se te ha muerto ninguna carta.' : 'al rival aún no se le ha muerto ninguna carta.')); return; }
      if (S.sites[c.site].rows[c.o].length >= MAXROW) { ev(S, c.o, c.site, 'El Remiendos trae un muerto para grapar, pero en ' + sname(S, c.site) + ' ya no cabe ni uno más de los tuyos. El muerto se queda muerto.', [c.uid], '', '', 'El Remiendos no devuelve a nadie: en este sitio ya no cabe.'); return; }
      var key = P.grave.pop(), z = mk(S, key, c.o); z.pow = 1; z.site = c.site; z.turn = S.turn; z.seq = S.seq++;
      S.sites[c.site].rows[c.o].push(z);
      ev(S, c.o, c.site, 'El Remiendos devuelve a la mesa a ' + nm(z) + ', grapado y con fuerza 1. Huele regular.', [z.uid], '', '', 'Chato el Remiendos devuelve a la mesa a ' + nm(z) + ', con fuerza 1.');
    },
    kilo: function (S, c) {
      if (!S.deaths) return; c.pow += T.kilo * S.deaths;
      ev(S, c.o, c.site, 'La Desguaces hace cuentas: ' + S.deaths + (S.deaths > 1 ? ' muertos' : ' muerto') + ', ' + (T.kilo * S.deaths) + ' más de fuerza.', [c.uid], '', '', 'Kika la Desguaces gana ' + (T.kilo * S.deaths) + ' de fuerza: ' + T.kilo + ' por cada carta que ha muerto.');
    },
    sacudidas: function (S, c) {
      var t = apunta(S, c); if (!t) return;
      if (!damage(S, t, 2, c.o, 'sacude')) return;
      c.pow += 2; ev(S, c.o, c.site, 'La Sacudidas pone boca abajo a ' + nm(t) + ': le saca 2 de fuerza y se los queda.', [t.uid, c.uid], '', '', 'Toñi la Sacudidas le quita 2 de fuerza a ' + nm(t) + ' y se los queda.'); reap(S);
    },
    familia: function (S, c) {
      var own = ownBoard(S, c.o), n = 0;
      for (var k = 0; k < own.length; k++) if (own[k] !== c && CARDS[own[k].key].fac === 'O') { own[k].pow += 1; n++; }
      if (n) ev(S, c.o, c.site, 'Llega la Familia entera. Cada Orco de la mesa se crece: 1 más de fuerza.', [c.uid], '', '', 'La Familia da 1 de fuerza a ' + (c.o === 0 ? 'todas tus otras cartas.' : 'todas las otras cartas del rival.'));
    },
    jeta: function (S, c) {
      var t = apunta(S, c); if (!t) return;
      if (move(S, t, c.site)) ev(S, c.o, c.site, 'El Salpicaduras se trae a ' + nm(t) + ' de paquete. Llega con barro hasta en las muelas.', [t.uid, c.uid], '', '', 'Chispa el Salpicaduras se trae aquí a ' + nm(t) + '.');
    },
    fiador: function (S, c) {
      var t = apunta(S, c); if (!t) return;
      t.pow += T.fia;
      if (S.turn < S.maxTurn) { S.P[c.o].resaca += 1; ev(S, c.o, c.site, 'El Fiador le fía ' + T.fia + ' de fuerza a ' + nm(t) + '. Mañana pasa a cobrar: 1 Voltio.', [t.uid], '', '', 'Arturo el Fiador da ' + T.fia + ' de fuerza a ' + nm(t) + '. ' + (c.o === 0 ? 'El turno siguiente tienes 1 Voltio menos.' : 'El turno siguiente, el rival tiene 1 Voltio menos.')); }
      else ev(S, c.o, c.site, 'El Fiador le fía ' + T.fia + ' de fuerza a ' + nm(t) + '. Es el último turno: a ver quién le paga ahora.', [t.uid], '', '', 'Arturo el Fiador da ' + T.fia + ' de fuerza a ' + nm(t) + '. Último turno: no se paga.');
    },
    apoderado: function (S, c) {
      var cand = ownBoard(S, c.o).filter(function (x) { return x !== c && x.site >= 0; }), t = null;
      if (c.want !== undefined && c.want !== null) for (var w = 0; w < cand.length; w++) if (cand[w].uid === c.want) t = cand[w];
      var plantado = c.want !== undefined && c.want !== null && !t;
      delete c.want;
      var wk = weakest(S, cand.filter(function (x) { return x.site === c.site; })) || weakest(S, cand);
      if (plantado) ev(S, c.o, c.site, wk ? 'A quien Tony traía apalabrado ya no está en la mesa. Le da igual: vende al más flojo que pilla.' : 'A quien Tony traía apalabrado ya no está en la mesa, y no queda nadie más que vender. Baja con lo puesto.', [c.uid], '', '', wk ? 'La carta que Tony iba a vender ya no está: vende a la más floja.' : 'La carta que Tony iba a vender ya no está, y no queda otra.');
      if (!wk) return;
      if (!t) t = wk;
      var f = Math.max(0, eff(S, t));
      if (kill(S, t, c.o, 'apoderado')) { c.pow += 2 * f; ev(S, c.o, c.site, 'Tony lo ha vendido bien: se queda con el doble de lo que valía, ' + (2 * f) + ' más de fuerza.', [c.uid], '', '', 'Tony el Rata gana ' + (2 * f) + ' de fuerza: el doble de lo que valía la carta vendida.'); }
    },
    subastador: function (S, c) {
      var t = apunta(S, c); if (!t) return;
      if (kill(S, t, c.o, 'subasta')) { S.P[c.o].bonus += 1; ev(S, c.o, c.site, 'El Tasador se lleva su parte: 1 Voltio el turno siguiente.', [c.uid], '', '', (c.o === 0 ? 'El Tasador te da 1 Voltio extra por la subasta.' : 'El Tasador da 1 Voltio extra al rival por la subasta.')); }
    },
    veterana: function (S, c) {
      var t = apunta(S, c); if (!t) return;
      if (shielded(S, t, c.o)) return;
      var dest = [0, 1, 2].filter(function (i) { return i !== c.site && !S.sites[i].closed && S.sites[i].rows[t.o].length < MAXROW; });
      if (!dest.length) return;
      var to = pick(S, dest);
      if (move(S, t, to)) ev(S, c.o, to, 'La camarera echa a ' + nm(t) + ' con el brazo de echar borrachos. Aparece en ' + sname(S, to) + ' sin saber cómo.', [t.uid], '', '', 'Loli, la camarera, manda a ' + nm(t) + ' a ' + sname(S, to) + '.');
    },
    saltadientes: function (S, c) {
      var t = apunta(S, c); if (!t) return;
      if (!damage(S, t, 2, c.o, 'dientes')) return;
      reap(S);
      if (t.site < 0) { c.pow += 2; ev(S, c.o, c.site, 'El Saltadientes se guarda los dientes en el bolsillo: 2 más de fuerza.', [c.uid], '', '', 'Chema el Saltadientes gana 2 de fuerza por matar a su presa.'); }
      else ev(S, c.o, c.site, 'El Saltadientes le quita 2 de fuerza a ' + nm(t) + '. Y un par de muelas.', [t.uid], '', '', 'Chema el Saltadientes le quita 2 de fuerza a ' + nm(t) + '.');
    },
    cazador: function (S, c) {
      var t = apunta(S, c); if (!t) { ev(S, c.o, c.site, 'El Deportista sale a cazar, pero hoy no hay nadie lo bastante flojo. Se aburre.', [c.uid], '', '', 'Rubén el Deportista no caza a nadie: no hay carta con fuerza 3 o menos.'); return; }
      kill(S, t, c.o, 'caza');
    },
    termostato: function (S, c) {
      var es = ownBoard(S, 1 - c.o), n = 0;
      for (var k = 0; k < es.length; k++) if (damage(S, es[k], 1, c.o, 'frio')) n++;
      ev(S, c.o, c.site, 'Alguien apaga la calefacción. ' + (n ? 'Todas las cartas del otro bando pierden 1 de fuerza.' : 'No hay nadie a quien congelar.'), [c.uid], '', '', n ? 'La mano en el termostato quita 1 de fuerza a ' + OTRO(c.o) + ' de toda la mesa.' : 'La mano en el termostato no tiene a quién quitarle fuerza.');
      reap(S);
    }
  };

  function enter(S, c, i) {
    var enemy = S.sites[i].rows[1 - c.o], n = 0, k;
    for (k = 0; k < enemy.length; k++) if (enemy[k].key === 'carne') n++;
    c.site = i; c.turn = S.turn; c.seq = S.seq++;
    S.sites[i].rows[c.o].push(c);
    ev(S, c.o, i, nm(c) + ' baja a ' + sname(S, i) + '.', [c.uid], 'baja', c.key);
    if (S.sites[i].key === 'bloque' && CARDS[c.key].fac !== 'O' && eff(S, c) <= 2) { if (kill(S, c, null, 'bloque')) { reap(S); return; } }
    if (n && damage(S, c, n, 1 - c.o, 'risa')) { reap(S); if (c.site < 0) return; ev(S, c.o, i, nm(c) + ' se ríe del Carnes. Error: pierde ' + n + ' de fuerza.', [c.uid], '', '', nm(c) + ' pierde ' + n + ' de fuerza por entrar después de El Carnes.'); }
    if (T.dosisFinal && CARDS[c.key].dosis && S.turn >= S.maxTurn && !S.sites[i].rows[c.o].concat(ownBoard(S, c.o)).some(function (x) { return x.key === 'jessi'; })) {
      if (damage(S, c, T.dosisFinal, null, 'revienta')) { ev(S, c.o, i, 'Último turno: ya no hay mañana para pagarle la dosis a ' + nm(c) + '. La paga el cuerpo: entra con ' + T.dosisFinal + ' menos de fuerza.', [c.uid], '', '', nm(c) + ' entra con ' + T.dosisFinal + ' menos de fuerza: es el último turno y va sin dosis.'); reap(S); if (c.site < 0) return; }
    }
    if (REVEAL[c.key]) REVEAL[c.key](S, c);
    reap(S);
  }

  /* ---------- turnos ---------- */
  function startTurn(S) {
    S.turn++;
    for (var p = 0; p < 2; p++) {
      var P = S.P[p];
      if (P.deck.length && P.hand.length < MAXHAND) P.hand.push(P.deck.shift());
      P.voltio = Math.max(0, Math.min(S.turn, T.vmax) + P.bonus - P.resaca);
      P.got = P.bonus; P.owed = P.resaca; P.bonus = 0; P.resaca = 0; P.sobreNow = false; P.dosis = 0;
      var own = ownBoard(S, p), gratis = own.some(function (x) { return x.key === 'jessi'; });
      for (var k = 0; k < own.length; k++) {
        var c = own[k]; if (!CARDS[c.key].dosis || c.site < 0 || gratis) continue;
        if (P.voltio >= 1) { P.voltio -= 1; P.dosis += 1; }
        else { ev(S, p, c.site, 'No hay Voltio para la dosis de ' + nm(c) + '.', [c.uid], '', '', 'No hay Voltio para la dosis de ' + nm(c) + ': revienta.'); revienta(S, c); }
      }
    }
    reap(S);
    S.first = initiative(S);
  }

  function initiative(S) {
    var st = standing(S);
    S.tie = false;
    if (st.wins[0] !== st.wins[1]) return st.wins[0] > st.wins[1] ? 0 : 1;
    if (st.margin !== 0) return st.margin > 0 ? 0 : 1;
    S.tie = true;
    return rnd(S) < 0.5 ? 0 : 1;
  }

  /* plan = { cards: [{uid, site}], sobre: bool } */
  function resolveTurn(S, plan0, plan1, opt) {
    var plans = [plan0 || { cards: [] }, plan1 || { cards: [] }], p, k;
    var first = S.first === 0 || S.first === 1 ? S.first : initiative(S), order = [first, 1 - first];
    for (p = 0; p < 2; p++) {
      var P = S.P[p];
      if (plans[p].sobre && !P.sobreUsed) {
        P.sobreUsed = true; P.sobreNow = true; P.voltio += 2;
        ev(S, p, -1, 'SOBREVOLTAJE. Dos Voltios de más por la vena. Los ojos, rojos. La boca, a pila.', [], '', '', (p === 0 ? 'Sobrevoltaje: +2 Voltios para ti este turno. ' + (S.turn < S.maxTurn ? 'El turno siguiente: −2 Voltios.' : 'Es el último turno: lo paga con −3 de fuerza tu carta más fuerte de las que bajes ahora.') : 'Sobrevoltaje del rival: +2 Voltios este turno. ' + (S.turn < S.maxTurn ? 'El turno siguiente: −2 Voltios.' : 'Es el último turno: lo paga con −3 de fuerza su carta más fuerte de las que bajen ahora.')));
      }
    }
    for (var o = 0; o < 2; o++) {
      p = order[o]; var Pp = S.P[p], cs = plans[p].cards || [];
      /* el chute: Voltio por la vena a una carta propia que ya está en la mesa */
      var chs = T.chute ? (plans[p].chutes || []) : [], cnt = {}, quien = [];
      for (k = 0; k < chs.length; k++) {
        var tc = null, mesaP = ownBoard(S, p);
        for (var q2 = 0; q2 < mesaP.length; q2++) if (mesaP[q2].uid === chs[k]) tc = mesaP[q2];
        if (!tc || Pp.voltio < T.chute || (T.chuteMax && k >= T.chuteMax)) continue;
        Pp.voltio -= T.chute; tc.pow += 1;
        if (!cnt[tc.uid]) { cnt[tc.uid] = 0; quien.push(tc); } cnt[tc.uid]++;
      }
      for (k = 0; k < quien.length; k++) ev(S, p, quien[k].site, nm(quien[k]) + ' se mete un chute de ' + (T.chute * cnt[quien[k].uid]) + ' Voltios por la vena: ' + cnt[quien[k].uid] + ' más de fuerza.', [quien[k].uid], 'chute', quien[k].key, 'Chute: +' + cnt[quien[k].uid] + ' de fuerza para ' + nm(quien[k]) + '.');
      for (k = 0; k < cs.length; k++) {
        var idx = -1;
        for (var h = 0; h < Pp.hand.length; h++) if (Pp.hand[h].uid === cs[k].uid) idx = h;
        if (idx < 0) continue;
        var c = Pp.hand[idx], i = cs[k].site;
        var wn = whyNot(S, p, c.key, i, 0);
        if (wn) {
          var mot = /zapatillas/.test(wn) ? 'el otro bando ha colgado allí las zapatillas y no deja entrar cartas de coste 2 o menos' : /compuerta/.test(wn) ? 'la compuerta ya está echada' : /cabe/.test(wn) ? 'ya no cabe nadie más de su bando' : 'ahí no puede entrar';
          var culpa = [], colada = null;
          if (/cabe/.test(wn)) {
            S.sites[i].rows[p].forEach(function (x) { if (x.llego === S.turn && x.vino !== undefined && x.vino !== i) colada = x; });
            if (colada) { mot = 'el último hueco se lo acaba de quitar ' + nm(colada) + ', que ha llegado este mismo turno desde ' + sname(S, colada.vino) + '. Ya hay cuatro de su bando y no cabe nadie más'; culpa.push(colada.uid); }
            else mot = 'ya hay cuatro cartas de su bando y no cabe nadie más';
          }
          if (/zapatillas/.test(wn)) S.sites[i].rows[1 - p].forEach(function (x) { if (x.key === 'zapas') culpa.push(x.uid); });
          ev(S, p, i, nm(c) + ' iba a bajar a ' + sname(S, i) + ', pero ' + mot + '. Se vuelve a la mano de su dueño: no gasta Voltios, pero pierde la jugada.', culpa, 'veto', c.key, /zapatillas/.test(wn) ? 'Las Zapatillas no dejan entrar ahí cartas de coste 2 o menos.' : /compuerta|cerr/i.test(wn) ? 'La compuerta está echada.' : /muelles|coste 3/i.test(wn) ? 'Aquí solo entra coste 3 o más.' : (p === 0 ? 'Ya no cabe: ya tienes cuatro cartas en ese sitio.' : 'Ya no cabe: el rival ya tiene cuatro cartas en ese sitio.'));
          continue;
        }
        var cost = costOf(S, p, c.key, i);
        if (cost > Pp.voltio) {
          ev(S, p, i, nm(c) + ' se queda en la mano: bajar a ' + sname(S, i) + ' cuesta ahora ' + cost + ' y solo quedan ' + Pp.voltio + '. Alguien ha subido el precio.', [], 'veto', c.key, 'Ahora cuesta ' + cost + ' y solo quedan ' + Pp.voltio + ' Voltios.');
          continue;
        }
        Pp.voltio -= cost; Pp.hand.splice(idx, 1);
        if (cs[k].target !== undefined && cs[k].target !== null) c.want = cs[k].target;
        enter(S, c, i);
      }
    }
    for (p = 0; p < 2; p++) {
      var Q = S.P[p];
      if (!Q.sobreNow) continue;
      if (S.turn < S.maxTurn) Q.resaca += 2;
      else {
        var mine = ownBoard(S, p).filter(function (x) { return x.turn === S.turn; });
        var t = strongest(S, mine);
        if (t && damage(S, t, 3, null, 'acido')) { ev(S, p, t.site, 'No hay mañana para pagar el sobrevoltaje. Lo paga ' + nm(t) + ': escupe ácido y pierde 3 de fuerza.', [t.uid], '', '', nm(t) + ': −3 de fuerza. ' + (p === 0 ? 'Así pagas el sobrevoltaje en el último turno: le toca a tu carta más fuerte de las que has bajado ahora.' : 'Así se paga el sobrevoltaje del rival en el último turno: le toca a su carta más fuerte de las que han bajado ahora.')); reap(S); }
      }
      Q.sobreNow = false;
    }
    endOfTurn(S);
    if (opt && opt.noAdvance) return S;
    if (S.turn >= S.maxTurn) finish(S); else startTurn(S);
    return S;
  }

  function endOfTurn(S) {
    var i, p, k;
    for (i = 0; i < 3; i++) {
      var site = S.sites[i], r0 = site.rows[0], r1 = site.rows[1];
      if (site.key === 'picadora' && r0.length && r1.length) {
        var all = r0.concat(r1), low = 1e9, ties = [];
        for (k = 0; k < all.length; k++) { var e = eff(S, all[k]); if (e < low) { low = e; ties = [all[k]]; } else if (e === low) ties.push(all[k]); }
        ev(S, -1, i, 'El público pide rodillos. Las planchas se abren.', [], '', '', 'La Picadora abre los rodillos: se lleva a la carta más floja de aquí.');
        kill(S, pick(S, ties), null, 'rodillos'); reap(S);
      }
      if (site.key === 'sumidero') {
        var per = [], hlS = [];
        for (p = 0; p < 2; p++) { var s = strongest(S, site.rows[p]); if (s && damage(S, s, 1, null, 'esporas')) { per.push(nm(s)); hlS.push(s.uid); } }
        if (per.length) ev(S, -1, i, 'Nube de esporas en el Sumidero: se ceba con el más fuerte de cada bando. ' + per.join(' pierde 1 de fuerza y ') + ' pierde 1 de fuerza.', hlS, '', '', 'Las esporas quitan 1 de fuerza a la carta más fuerte de cada bando (' + per.join(' y ') + ').');
        reap(S);
      }
      if (site.key === 'esclusa' && S.turn === T.cierre && !site.closed) {
        site.closed = true;
        ev(S, -1, i, 'Cae la compuerta de la esclusa. El que está dentro, dentro. El que está fuera, a pagar a otra parte.', [], '', '', 'La Esclusa se cierra: aquí ya no entra nadie más.');
      }
    }
    var bs = board(S);
    for (k = 0; k < bs.length; k++) {
      var c = bs[k]; if (c.site < 0) continue;
      if (c.key === 'estiron') {
        c.pow += 1;
        if (eff(S, c) < T.burst) ev(S, c.o, c.site, 'El Estirón pega otro estirón: ya va por ' + eff(S, c) + '. A 7, revienta.', [c.uid], '', c.key, 'Kevin el Estirón gana 1 de fuerza: ya tiene ' + eff(S, c) + '. Con ' + T.burst + ', revienta.');
        if (eff(S, c) >= T.burst) {
          ev(S, c.o, c.site, 'El Estirón llega a ' + eff(S, c) + ' sin una mala inyección. Se le oye crujir.', [c.uid], '', '', 'Kevin el Estirón llega a ' + eff(S, c) + ' y revienta: quita ' + T.splash + ' de fuerza a todas las cartas de aquí.');
          var donde = c.site, amo = c.o; revienta(S, c);
          if (T.animo && c.site < 0) {
            var crecidos = ownBoard(S, amo).filter(function (x) { return x.site >= 0 && x.site !== donde; });
            if (crecidos.length) {
              crecidos.forEach(function (x) { x.pow += T.animo; });
              ev(S, amo, donde, 'El Estirón se ha sacrificado por los suyos. Sin querer, pero cuenta. Los de su bando en los otros sitios se vienen arriba: ' + T.animo + ' más de fuerza cada uno.', crecidos.map(function (x) { return x.uid; }), '', 'estiron', 'El reventón da ' + T.animo + ' de fuerza a ' + (amo === 0 ? 'tus cartas' : 'las cartas del rival') + ' de los otros sitios.');
            }
          }
        }
      } else if (c.key === 'sobrevoltado') {
        var pool = S.sites[c.site].rows[0].concat(S.sites[c.site].rows[1]);
        var t = pick(S, pool);
        if (damage(S, t, 1, t === c ? null : c.o, 'acido')) ev(S, c.o, c.site, t === c ? 'El Sobrevoltado escupe ácido hacia arriba. Le cae encima: 1 menos de fuerza.' : 'El Sobrevoltado escupe ácido. Le da a ' + nm(t) + ': 1 menos de fuerza.', [t.uid], '', '', t === c ? 'Rayo el Sobrevoltado se quita 1 de fuerza a sí mismo con su ácido.' : 'Rayo el Sobrevoltado le quita 1 de fuerza a ' + nm(t) + ' con su ácido.');
        reap(S);
      } else if (c.key === 'blas') {
        if (S.turn < S.maxTurn && margin(S, c.site, c.o) < 0) { S.P[c.o].bonus += 1; ev(S, c.o, c.site, 'El Recibos pasa el recibo en ' + sname(S, c.site) + ': 1 Voltio extra el turno siguiente.', [c.uid], '', '', (c.o === 0 ? 'El Recibos te da 1 Voltio extra: en su sitio manda el rival.' : 'El Recibos da 1 Voltio extra al rival: en su sitio mandas tú.')); }
      } else if (c.key === 'sole') {
        if (margin(S, c.site, c.o) > 0) { c.pow += 1; ev(S, c.o, c.site, 'Sole la Apostadora acierta: su bando manda en ' + sname(S, c.site) + ' y ella gana 1 de fuerza. Dice que lo sabía.', [c.uid], '', c.key, 'La Apostadora gana 1 de fuerza: ' + (c.o === 0 ? 'mandas en su sitio.' : 'el rival manda en su sitio.')); }
      } else if (c.key === 'bidon') {
        var en = S.sites[c.site].rows[1 - c.o].slice(), hit = 0;
        for (var b2 = 0; b2 < en.length; b2++) if (damage(S, en[b2], 1, c.o, 'quema')) hit++;
        if (hit) ev(S, c.o, c.site, 'El bidón de la esquina calienta a quien no debía arrimarse: 1 menos de fuerza a cada carta del otro bando.', [c.uid], '', '', 'El bidón de la esquina quita 1 de fuerza a ' + OTRO(c.o) + ' de ' + sname(S, c.site) + '.');
        reap(S);
      } else if (c.key === 'perro') {
        if (S.sites[c.site].closed) continue;
        var best = c.site, bp = 1e9, opts = [];
        for (i = 0; i < 3; i++) {
          if (i !== c.site && (S.sites[i].closed || S.sites[i].rows[c.o].length >= MAXROW)) continue;
          var mine = sitePow(S, i, c.o) - (i === c.site ? eff(S, c) : 0);
          if (mine < bp) { bp = mine; opts = [i]; } else if (mine === bp) opts.push(i);
        }
        best = opts.indexOf(c.site) >= 0 ? c.site : pick(S, opts);
        if (best !== c.site && move(S, c, best)) ev(S, c.o, best, 'El Revisor se muda él solo a ' + sname(S, best) + '. Nadie se lo ha pedido.', [c.uid], '', '', 'El Revisor se muda solo a ' + sname(S, best) + ', donde ' + (c.o === 0 ? 'menos fuerza tienes.' : 'menos fuerza tiene el rival.'));
      }
    }
    reap(S);
  }

  function finish(S) {
    var st = standing(S), w = -1;
    if (st.wins[0] !== st.wins[1]) w = st.wins[0] > st.wins[1] ? 0 : 1;
    else if (st.margin !== 0) w = st.margin > 0 ? 0 : 1;
    S.over = true; S.result = { winner: w, wins: st.wins, per: st.per, margin: st.margin, byMargin: st.wins[0] === st.wins[1] && w >= 0 };
  }

  function mk(S, key, p) { return { uid: S.uid++, key: key, o: p, pow: CARDS[key].pow, site: -1, mote: '', turn: 0, seq: 0, why: '' }; }
  function newGame(o) {
    var S = { seed: (o.seed | 0) || 1, turn: 0, maxTurn: T.turnos, over: false, uid: 1, seq: 1, deaths: 0, sites: [], P: [], log: [], result: null, quiet: !!o.quiet };
    var keys = o.sites ? o.sites.slice() : shuffle(S, Object.keys(SITES)).slice(0, 3);
    S.sites = keys.map(function (k) { return { key: k, closed: false, rows: [[], []] }; });
    for (var p = 0; p < 2; p++) {
      var ks;
      if (o.mazos) ks = o.mazos[p].slice();
      else {
        /* para que el primer turno no sea de trámite: en la mano inicial va siempre una carta de coste 1 */
        var todas = shuffle(S, D.DECKS[o.factions[p]].slice()), i1 = -1, q;
        ks = todas.slice(0, T.mazo);
        for (q = 0; q < ks.length; q++) if (CARDS[ks[q]].cost === 1) { i1 = q; break; }
        if (i1 < 0) for (q = T.mazo; q < todas.length; q++) if (CARDS[todas[q]].cost === 1) { ks[ks.length - 1] = todas[q]; i1 = ks.length - 1; break; }
        if (i1 > 2) { var tmp = ks[2]; ks[2] = ks[i1]; ks[i1] = tmp; }
      }
      var deck = ks.map(function (k) { return mk(S, k, p); });
      S.P.push({ fac: o.factions[p], deck: deck, hand: deck.splice(0, 3 + ((o.extra && o.extra[p]) || 0)), voltio: 0, bonus: 0, resaca: 0, got: 0, owed: 0, dosis: 0, sobreUsed: false, sobreNow: false, dead: 0, grave: [] });
    }
    startTurn(S);
    return S;
  }

  /* ---------- copia rápida del estado (para que la máquina pruebe jugadas) ---------- */
  function cc(c) { return { uid: c.uid, key: c.key, o: c.o, pow: c.pow, site: c.site, mote: c.mote, turn: c.turn, seq: c.seq, why: c.why }; }
  function clone(S) {
    return { seed: S.seed, first: S.first, turn: S.turn, maxTurn: S.maxTurn, over: S.over, uid: S.uid, seq: S.seq, deaths: S.deaths, log: [], result: null, quiet: true,
      sites: S.sites.map(function (s) { return { key: s.key, closed: s.closed, rows: [s.rows[0].map(cc), s.rows[1].map(cc)] }; }),
      P: S.P.map(function (P) { return { fac: P.fac, deck: [], grave: P.grave.slice(), hand: P.hand.map(cc), voltio: P.voltio, bonus: P.bonus, resaca: P.resaca, got: 0, owed: 0, dosis: 0, sobreUsed: P.sobreUsed, sobreNow: P.sobreNow, dead: P.dead }; }) };
  }

  /* ---------- la máquina ---------- */
  function score(Tt, p) {
    var fin = Tt.turn >= Tt.maxTurn, tot = 0, wins = 0, loss = 0, msum = 0, P = Tt.P[p];
    for (var i = 0; i < 3; i++) {
      var m = margin(Tt, i, p); msum += m;
      tot += Math.tanh(m / (fin ? 4 : 6));
      if (m > 0) wins++; else if (m < 0) loss++;
    }
    if (fin) tot += (wins >= 2 ? 1.2 : 0) - (loss >= 2 ? 1.2 : 0) + msum * 0.01;
    else {
      var left = Tt.maxTurn - Tt.turn, up = 0, own = ownBoard(Tt, p);
      for (var k = 0; k < own.length; k++) if (CARDS[own[k].key].dosis) up++;
      tot += 0.2 * P.bonus - 0.3 * P.resaca - 0.16 * up * Math.min(left, 3) + 0.05 * (wins - loss);
    }
    return tot;
  }
  function aiPlan(S, p, o) {
    o = o || {};
    var P = S.P[p], hand = P.hand.slice().sort(function (a, b) { return (CARDS[a.key].ord || 0) - (CARDS[b.key].ord || 0) || CARDS[a.key].cost - CARDS[b.key].cost; });
    var best = { cards: [], sobre: false }, bestScore = -1e9, n = 0, noise = o.noise === undefined ? 0.04 : o.noise;
    var salt = (S.seed ^ 0x51ED270B) | 0;
    var mundos = o.mundos || [S], vsL = o.vsList || [o.vs || { cards: [] }];
    function simula(mine, seed) {
      var t = 0;
      for (var j = 0; j < mundos.length; j++) { var Tt = clone(mundos[j]); Tt.seed = seed; resolveTurn(Tt, p === 0 ? mine : vsL[j], p === 0 ? vsL[j] : mine, { noAdvance: true }); t += score(Tt, p); }
      return t / mundos.length;
    }
    function evalPlan(cards, sobre) {
      var sc = simula({ cards: cards.slice(), sobre: sobre }, (salt + (n++) * 7919) | 0) + (noise ? (rnd(S) - 0.5) * noise : 0) - (sobre ? (S.turn < 5 ? 0.6 : 0.15) : 0);
      if (sc > bestScore) { bestScore = sc; best = { cards: cards.slice(), sobre: sobre }; }
    }
    function rec(idx, cards, left, added, spent, sobre) {
      if (idx === hand.length) { if (!sobre || spent > P.voltio) evalPlan(cards, sobre); return; }
      rec(idx + 1, cards, left, added, spent, sobre);
      if (cards.length >= 4) return;
      var c = hand[idx];
      for (var i = 0; i < 3; i++) {
        if (whyNot(S, p, c.key, i, added[i])) continue;
        var cost = costOf(S, p, c.key, i);
        if (cost > left) continue;
        cards.push({ uid: c.uid, site: i }); added[i]++;
        rec(idx + 1, cards, left - cost, added, spent + cost, sobre);
        if (!o.sinElegir && c.key !== 'apoderado') {
          var antes = [];
          if (c.key === 'fiador' || c.key === 'jeta') for (var y = 0; y < cards.length - 1; y++) for (var hh = 0; hh < P.hand.length; hh++) if (P.hand[hh].uid === cards[y].uid) antes.push({ uid: P.hand[hh].uid, key: P.hand[hh].key, o: p, pow: P.hand[hh].pow, site: cards[y].site, mote: '', turn: S.turn, seq: 0, why: '' });
          var em = dudas(S, p, c.key, i, antes);
          for (var z = 1; z < em.length && z < 3; z++) { cards[cards.length - 1] = { uid: c.uid, site: i, target: em[z].uid }; rec(idx + 1, cards, left - cost, added, spent + cost, sobre); }
        }
        if (c.key === 'apoderado' && !o.sinElegir) {
          var ts = ownBoard(S, p).map(function (x) { return x.uid; });
          for (var q = 0; q < cards.length - 1; q++) ts.push(cards[q].uid);
          for (var w = 0; w < ts.length; w++) { cards[cards.length - 1] = { uid: c.uid, site: i, target: ts[w] }; rec(idx + 1, cards, left - cost, added, spent + cost, sobre); }
        }
        cards.pop(); added[i]--;
      }
    }
    rec(0, [], P.voltio, [0, 0, 0], 0, false);
    if (!P.sobreUsed && !o.sinSobre) rec(0, [], P.voltio + 2, [0, 0, 0], 0, true);
    /* con lo que sobre, chutes: de uno en uno, al que más mejore la cosa */
    if (T.chute && !o.sinChute) {
      var gasto = 0; best.cards.forEach(function (c) { for (var h = 0; h < P.hand.length; h++) if (P.hand[h].uid === c.uid) gasto += costOf(S, p, P.hand[h].key, c.site); });
      var cabe = Math.min(T.chuteMax || 8, Math.floor((P.voltio + (best.sobre ? 2 : 0) - gasto) / T.chute)), mesaMia = ownBoard(S, p), puestos = [];
      var prueba = function (chutes) { return simula({ cards: best.cards, sobre: best.sobre, chutes: chutes }, salt); };
      for (var r = 0; r < cabe; r++) {
        var mejor = prueba(puestos) + 0.004, cual = null;
        for (var m = 0; m < mesaMia.length; m++) { var sc = prueba(puestos.concat([mesaMia[m].uid])); if (sc > mejor) { mejor = sc; cual = mesaMia[m].uid; } }
        if (cual === null) break;
        puestos.push(cual);
      }
      best.chutes = puestos;
    }
    return best;
  }

  /* la máquina cabrona: no te mira la mano, pero se imagina varias manos que podrías llevar (de las cartas tuyas que
     aún no ha visto), calcula qué bajarías con cada una y elige lo que mejor le sale contra todas */
  function aiListo(S, p, o) {
    o = o || {};
    var R = 1 - p, k = o.muestras || 3, vistas = {}, mundos = [], vs = [];
    ownBoard(S, R).forEach(function (c) { vistas[c.key] = 1; });
    S.P[R].grave.forEach(function (key) { vistas[key] = 1; });
    var pool = D.DECKS[S.P[R].fac].filter(function (key) { return !vistas[key]; }), nh = S.P[R].hand.length;
    if (!nh || !pool.length) return aiPlan(S, p, { noise: 0 });
    for (var j = 0; j < k; j++) {
      var W = clone(S); W.seed = (S.seed ^ ((j + 1) * 0x9E3779B1)) | 0;
      var bar = pool.slice(), mano = [];
      for (var q = 0; q < nh && bar.length; q++) mano.push(mk(W, bar.splice(Math.floor(rnd(W) * bar.length), 1)[0], R));
      W.P[R].hand = mano;
      vs.push(aiPlan(W, R, { noise: 0 })); mundos.push(W);
    }
    return aiPlan(S, p, { noise: 0, mundos: mundos, vsList: vs });
  }

  return { newGame: newGame, resolveTurn: resolveTurn, aiPlan: aiPlan, aiListo: aiListo, dudas: dudas, costOf: costOf, whyNot: whyNot, eff: eff, margin: margin, sitePow: sitePow, standing: standing, snapshot: snapshot, clone: clone, MAXROW: MAXROW, DATA: D };
});
