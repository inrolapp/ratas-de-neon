/* Ratas de Neón: Bronca. Prototipo 0.1: reglas y máquina rival.
   Funciona igual en el navegador y en node (para medir el equilibrio).
   Mesa de cada banda: 6 huecos. 0,1,2 = delantera (izquierda a derecha) · 3,4,5 = trasera. */
(function (root) {
  var D = root.BRONCA_DATOS || (typeof require !== 'undefined' ? (require('./datos.js'), root.BRONCA_DATOS) : null);
  var C = D.CARTAS, AJ = D.AJUSTE, FACS = D.FACS;

  function fila(i) { return i < 3 ? 0 : 1; }
  function col(i) { return i % 3; }
  /* huecos pegados a uno, en la mesa de su banda: los lados y el de delante o detrás */
  function vecinas(i) { var r = fila(i), c = col(i), o = []; if (c > 0) o.push(r * 3 + c - 1); if (c < 2) o.push(r * 3 + c + 1); o.push((1 - r) * 3 + c); return o; }

  /* ---------- azar con semilla (solo para barajar) ---------- */
  function azar(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function baraja(arr, rnd) { for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }

  /* ---------- nombres dentro de las frases ---------- */
  function nomC(X) { return X.mote || C[X.id].nom; }
  function al(n) { if (/^El /.test(n)) return 'al ' + n.slice(3); if (/^La /.test(n)) return 'a la ' + n.slice(3); if (/^Las /.test(n)) return 'a las ' + n.slice(4); if (/^Los /.test(n)) return 'a los ' + n.slice(4); return 'a ' + n; }
  function del(n) { if (/^El /.test(n)) return 'del ' + n.slice(3); if (/^La /.test(n)) return 'de la ' + n.slice(3); if (/^Las /.test(n)) return 'de las ' + n.slice(4); if (/^Los /.test(n)) return 'de los ' + n.slice(4); return 'de ' + n; }
  function min(n) { if (/^(El|La|Las|Los) /.test(n)) return n.charAt(0).toLowerCase() + n.slice(1); return n; }
  function lista(a) { if (a.length < 2) return a.join(''); return a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1]; }
  /* en el modo historia la otra banda trae nombre y jefe propios (P.banda); si no, los de su facción */
  function bandaDe(S, p) { return S.P[p].banda || FACS[S.P[p].fac]; }
  function jefe(S, p) { return bandaDe(S, p).jefe; }
  function los(S, p) { return bandaDe(S, p).los; }
  function Los(S, p) { return bandaDe(S, p).Los; }
  function soy(S, p) { return S.yo === p; }
  function varios(n) { return /^(Los|Las) /.test(n); }
  function volts(n) { return n + (n === 1 ? ' Voltio' : ' Voltios'); }

  /* ---------- foto de la mesa (para pintar y para la jugada paso a paso) ---------- */
  function fotoC(X) { return X ? { u: X.u, id: X.id, peg: X.peg, vida: X.vida, max: X.max, ch: X.ch, mote: X.mote, n: X.n, trato: X.trato, ya: X.ya, esq: X.esq } : null; }
  function foto(S) {
    return { ronda: S.ronda, ini: S.ini, cur: S.cur, fin: S.fin, P: S.P.map(function (P) {
      return { fac: P.fac, banda: P.banda || null, jv: P.jefe.vida, jm: P.jefe.max, volt: P.volt, mano: P.mano.length, mazo: P.mazo.length, jefada: P.jefada, colleja: P.colleja, mesa: P.mesa.map(fotoC) };
    }) };
  }
  function ev(S, k, p, de, txt, mas) {
    var e = { k: k, p: p, de: de, txt: txt, t: S.ronda, snap: foto(S) };
    if (mas) for (var x in mas) e[x] = mas[x];
    S.ev.push(e);
  }

  /* ---------- copia rápida (para que la máquina piense) ---------- */
  function copiaC(X) { return X ? { u: X.u, id: X.id, peg: X.peg, vida: X.vida, max: X.max, ch: X.ch, mote: X.mote, nm: X.nm, pg: X.pg, boom: X.boom, vend: X.vend, n: X.n, trato: X.trato, ya: X.ya, esq: X.esq } : null; }
  function copia(S) {
    return { v: S.v, ronda: S.ronda, ini: S.ini, cur: S.cur, fin: S.fin, yo: S.yo, uid: S.uid, muertes: S.muertes, mudo: true, norma: S.norma || null, ev: [],
      P: S.P.map(function (P) { return { fac: P.fac, banda: P.banda || null, jefe: { vida: P.jefe.vida, max: P.jefe.max }, mano: P.mano.slice(), mazo: P.mazo.slice(), muertos: P.muertos.slice(), mesa: P.mesa.map(copiaC),
        volt: P.volt, guarda: P.guarda, extra: P.extra, debe: P.debe, movs: P.movs, chute: P.chute, jefada: P.jefada, colleja: P.colleja, robR: P.robR || 0, llam: P.llam || 0, viu: P.viu || 0, baj: P.baj || 0, kin: !!P.kin }; }) };
  }

  /* ---------- consultas ---------- */
  function cuantas(S, p) { var n = 0, m = S.P[p].mesa; for (var i = 0; i < 6; i++) if (m[i]) n++; return n; }
  function tiene(S, p, id) { var m = S.P[p].mesa; for (var i = 0; i < 6; i++) if (m[i] && m[i].id === id && m[i].vida > 0) return true; return false; }
  function intocable(S, q, X) { return X.id === 'malnegocio' && cuantas(S, q) > 1; }
  /* primera carta de la banda q en la columna c a la que se le puede pegar: delantera y, si no, trasera */
  function primera(S, q, c) { var m = S.P[q].mesa; for (var z = 0; z < 6; z++) if (m[z] && m[z].id === 'chungo' && m[z].vida > 0 && Math.abs(col(z) - c) <= 1) return z; if (m[c] && !intocable(S, q, m[c])) return c; if (m[3 + c] && !intocable(S, q, m[3 + c])) return 3 + c; return -1; }
  function tapada(S, p, i) { var m = C[S.P[p].mesa[i].id].modo; return (m === 'F' || m === 'D' || m === 'B') && fila(i) === 1 && !!S.P[p].mesa[col(i)]; }
  /* a quién pegaría ahora mismo la carta del hueco i de la banda p: huecos de la otra banda, y 'J' si le toca al jefe */
  function dianas(S, p, i) {
    var X = S.P[p].mesa[i]; if (!X) return [];
    var m = C[X.id].modo, q = 1 - p, c = col(i), out = [], aJefe = false, t;
    if (m === 'N' || tapada(S, p, i)) return [];
    function una(cc) { var t2 = primera(S, q, cc); if (t2 >= 0) { if (out.indexOf(t2) < 0) out.push(t2); } else aJefe = true; }
    if (m === 'F') una(c);
    else if (m === 'D') { if (c > 0) una(c - 1); if (c < 2) una(c + 1); }
    else if (m === 'B') { if (c > 0) una(c - 1); una(c); if (c < 2) una(c + 1); }
    else if (m === 'L') { t = S.P[q].mesa[3 + c]; if (t && !intocable(S, q, t)) out.push(3 + c); else aJefe = true; }
    else if (m === 'C') { var best = -1, bv = 1e9, me = S.P[q].mesa; for (var k = 0; k < 6; k++) if (me[k] && !intocable(S, q, me[k]) && me[k].vida < bv) { bv = me[k].vida; best = k; } if (best >= 0) out.push(best); else aJefe = true; }
    else if (m === 'R') { var mejor = -1, mp = -1, mv = 1e9, mr = S.P[q].mesa; for (var z = 0; z < 6; z++) if (mr[z] && !intocable(S, q, mr[z])) { var pz = pegada(S, q, z); if (pz > mp || (pz === mp && mr[z].vida < mv)) { mp = pz; mv = mr[z].vida; mejor = z; } } if (mejor >= 0) out.push(mejor); else aJefe = true; }
    if (aJefe) out.push('J');
    return out;
  }
  /* la norma del piso (modo torre): vale para las dos bandas. Los textos, en D.TORRE.normas */
  function chuteC(S) { return S.norma === 'chutes' ? 1 : AJ.chute; }
  function calor(S) { return Math.max(0, S.ronda - AJ.calor + 1) + (S.norma === 'horno' && S.ronda >= 5 ? 1 : 0); }   /* lo que pierden los dos jefes al empezar la ronda */
  function pegada(S, p, i) {
    var P = S.P[p], X = P.mesa[i]; if (!X) return 0; if (C[X.id].modo === 'N') return 0;
    var n = X.peg + (X.ch || 0) + P.colleja, v = vecinas(i);
    for (var k = 0; k < v.length; k++) { var Y = P.mesa[v[k]]; if (Y && Y.id === 'rapero') n++; }
    if (X.id === 'nido') n += cuantas(S, p) - 1;
    if (X.id === 'chupa') n += Math.min(4, Math.max(0, P.volt));
    if (X.id === 'catador') { var Qm = S.P[1 - p].mesa, cc = col(i); if (Qm[cc]) n++; if (Qm[3 + cc]) n++; }
    return n < 0 ? 0 : n;
  }
  function movsMax(S, p) { return 1 + (tiene(S, p, 'mudanzas') ? 1 : 0); }
  function coste(S, p, id, celda) {
    var n = C[id].coste, q = 1 - p, c = col(celda), m = S.P[q].mesa;
    if (tiene(S, p, 'accionista')) n = Math.max(1, n - 1);
    if (m[c] && m[c].id === 'cobrador') n++; if (m[3 + c] && m[3 + c].id === 'cobrador') n++;
    return n;
  }
  function vetada(S, p, id, celda) { var q = 1 - p, c = col(celda), m = S.P[q].mesa; return C[id].coste <= 2 && ((m[c] && m[c].id === 'zapas') || (m[3 + c] && m[3 + c].id === 'zapas')); }

  var PUTADA = ['Vaya putada.', 'Mal asunto.', 'Esto duele.', 'A La Cepa de cabeza.', 'Con lo que te costó.'], TOMA = ['Toma ya.', 'A cascarla.', 'Uno menos.', 'Que le aproveche a La Cepa.', 'Ni las gracias ha dado.'];
  var QUEJA = { tony: ['«¡La cara no, que vivo de ella!»', '«Eso me lo apunto.»', '«Con la barba no se juega.»', '«He tenido resacas peores.»'], madre: ['«¿Eso es pegar? Mi pequeño pega más.»', '«A mí me levantas la mano una vez.»', '«Te vas a acordar, flaco.»', '«Me has movido una rasta.»'],
    primero: ['«Tomo nota.»', '«Qué valiente vienes.»', '«Esto va a constar.»', '«¿Y hoy qué tiempo hace?»'] };
  /* ---------- robar, morir, ganar ---------- */
  function roba(S, p) {
    var P = S.P[p]; if (P.mano.length >= AJ.manoMax) return false;
    /* se acabó el mazo: los que palmaron vuelven a él, barajados */
    if (!P.mazo.length && AJ.recicla && P.muertos.length) { P.mazo = baraja(P.muertos.splice(0), azar(S.ronda * 131 + S.uid * 17 + p + 1)); P.vuelta = true; }
    if (!P.mazo.length) return false;
    P.mano.push(P.mazo.shift()); return true;
  }
  /* lo que se roba al empezar la ronda: lo de siempre y, si hace falta, lo que falte para tener la mano mínima */
  function precioLlamar(S, p) { return AJ.robaCuesta + (AJ.robaSube ? AJ.robaSube * (S.P[p].llam || 0) : 0); }
  function robaRonda(S, p) { var P = S.P[p], n = 0, base = S.ronda >= AJ.robaDesde ? AJ.roba2 : AJ.roba; for (var k = 0; k < base; k++) if (roba(S, p)) n++; while (!S.guion && P.mano.length < (S.norma === 'gentio' ? 4 : AJ.manoMin) && roba(S, p)) n++; return n; }
  function mira(S) {
    if (S.fin !== null) return;
    var a = S.P[0].jefe.vida <= 0, b = S.P[1].jefe.vida <= 0;
    if (!a && !b) return;
    /* si caen los dos a la vez gana quien haya quedado menos hundido; si ni eso, empate (2) */
    S.fin = a && b ? (S.P[0].jefe.vida > S.P[1].jefe.vida ? 0 : S.P[1].jefe.vida > S.P[0].jefe.vida ? 1 : 2) : a ? 1 : 0;
    if (!S.mudo) {
      var g = S.fin;
      if (g === 2) ev(S, 'fin', null, null, 'Los dos jefes al suelo a la vez. Empate, y a ver quién lo cuenta mejor.');
      else ev(S, 'fin', g, null, jefe(S, 1 - g).corto + ' cae. ' + (soy(S, g) ? 'La bronca es tuya.' : Los(S, g) + ' ganan la bronca.'));
    }
  }
  function muere(S, p, i) {
    var P = S.P[p], q = 1 - p, X = P.mesa[i], n = nomC(X), fr = [], k, Y, tocadas = [];
    /* el Medio Muerto: la primera vez cuenta como muerto y se levanta · el Sustituto vuelve a la mano · el Petardo revienta */
    var revive = X.id === 'medio' && !X.ya, vuelve = X.id === 'sustituto' && P.mano.length < AJ.manoMax;
    if (X.id === 'petardo') X.boom = true;
    P.mesa[i] = null; if (vuelve) P.mano.push(X.id); else if (!revive) P.muertos.push(X.id); S.muertes++;
    if (X.vend) fr.push(jefe(S, p).corto + ' vende ' + al(n) + ': +' + volts(AJ.venta) + ' ya' + (soy(S, p) ? ' para ti.' : ' para ' + los(S, p) + '.'));
    else if (X.boom) fr.push(n + (varios(n) ? ' revientan.' : ' revienta.'));
    else if (revive) fr.push(n + ' palma. Y se levanta, con 1 de vida: no era para tanto.');
    else if (vuelve) fr.push(n + ' palma. Mandan a otro igual: vuelve a ' + (soy(S, p) ? 'tu mano.' : 'la mano de ' + los(S, p) + '.'));
    else fr.push(n + (varios(n) ? ' palman.' : ' palma.') + (S.mudo ? '' : ' ' + (soy(S, p) ? PUTADA : TOMA)[S.muertes % 5]));
    if (revive && X.vend) fr.push('Y se levanta, con 1 de vida: vendido y todo.');
    if (X.boom) {
      var ids = vecinas(i), quien = [];
      for (k = 0; k < ids.length; k++) { Y = P.mesa[ids[k]]; if (Y && Y.vida > 0) { Y.vida -= AJ.boom; quien.push(nomC(Y)); tocadas.push(Y.u); } }
      var cs = [col(i), 3 + col(i)];
      for (k = 0; k < 2; k++) { Y = S.P[q].mesa[cs[k]]; if (Y && Y.vida > 0) { Y.vida -= AJ.boom; quien.push(nomC(Y)); tocadas.push(Y.u); } }
      fr.push(quien.length ? 'La onda: −' + AJ.boom + ' de vida ' + lista(quien.map(al)) + '.' : 'No pilla a nadie cerca.');
    }
    if (X.id === 'paseo' && roba(S, p)) fr.push('Consta como baja voluntaria: ' + (soy(S, p) ? 'robas' : los(S, p) + ' roban') + ' una carta.');
    if (P.fac === 'C' || S.norma === 'cepa') { var paga = (P.fac === 'C' ? (X.id === 'novato' ? 2 : 1) : 0) + (S.norma === 'cepa' ? 1 : 0); P.extra += paga; fr.push('La Cepa ' + (soy(S, p) ? 'te paga' : 'les paga') + ' el muerto: +' + volts(paga) + ' la ronda siguiente.'); }
    for (k = 0; k < 6; k++) {
      Y = P.mesa[k]; if (!Y || Y.vida <= 0) continue;
      if (Y.id === 'puri' && !(AJ.viuda && (S.P[p].viu || 0) >= AJ.viuda)) { if (roba(S, p) && ((S.P[p].viu = (S.P[p].viu || 0) + 1), true)) fr.push('La Viuda cobra por el difunto: ' + (soy(S, p) ? 'robas' : los(S, p) + ' roban') + ' una carta.'); }
      else if (Y.id === 'libreta') { S.P[q].jefe.vida -= 2; fr.push('La Cuentas se lo apunta: −2 de vida ' + jefe(S, q).a + '.'); tocadas.push('j' + q); }
      else if (Y.id === 'velatorio') { for (var z = 0; z < 6; z++) if (P.mesa[z] && P.mesa[z].vida > 0 && C[P.mesa[z].id].modo !== 'N') P.mesa[z].peg++; fr.push('La del velatorio jura venganza: +1 de pegada a todas las cartas ' + (soy(S, p) ? 'tuyas.' : 'de ' + los(S, p) + '.')); }
    }
    for (k = 0; k < 6; k++) { Y = S.P[q].mesa[k]; if (Y && Y.vida > 0 && Y.id === 'apuestas') { S.P[q].extra++; fr.push('El Apuestas cobra la apuesta: +1 Voltio para ' + (soy(S, q) ? 'ti' : los(S, q)) + ' la ronda siguiente.'); } }
    for (var pp = 0; pp < 2; pp++) for (k = 0; k < 6; k++) { Y = S.P[pp].mesa[k]; if (!Y || Y.vida <= 0) continue;
      if (Y.id === 'kilo') { Y.peg++; Y.vida++; Y.max++; fr.push('La Desguaces lo despieza: +1 de pegada, +1 de vida.'); }
      else if (Y.id === 'directo' && S.P[pp].jefe.vida < S.P[pp].jefe.max) { S.P[pp].jefe.vida++; tocadas.push('j' + pp); fr.push('Sube la audiencia del Directo: +1 de vida ' + jefe(S, pp).a + '.'); } }
    if (revive) { X.ya = true; X.vida = 1; X.vend = false; X.boom = false; P.mesa[i] = X; if (!S.mudo) ev(S, 'efecto', p, X.u, fr.join(' '), { a: tocadas.concat([X.u]) }); return; }
    if (!S.mudo) ev(S, X.boom ? 'boom' : 'muere', p, X.u, fr.join(' '), { a: tocadas, muerto: X.id });
  }
  /* Kinetik: una vez por ronda, la carta suya que iba a morir vuelve a la mano y le debe 1 Voltio (no vale con las vendidas ni con la primera muerte del Medio Muerto) */
  function salva(S, p, i) {
    var P = S.P[p], X = P.mesa[i], K = null, k;
    if (P.kin || X.vend || X.id === 'kinetik' || (X.id === 'medio' && !X.ya) || P.mano.length >= AJ.manoMax) return false;
    for (k = 0; k < 6; k++) if (P.mesa[k] && P.mesa[k].id === 'kinetik' && P.mesa[k].vida > 0) K = P.mesa[k];
    if (!K) return false;
    P.kin = true; P.mesa[i] = null; P.mano.push(X.id); P.extra++;
    if (!S.mudo) ev(S, 'echa', p, K.u, 'Kinetik saca de ahí ' + al(nomC(X)) + ' antes de que palme: vuelve a ' + (soy(S, p) ? 'tu mano.' : 'la mano de ' + los(S, p) + '.') + ' «Me debes una»: +1 Voltio para ' + (soy(S, p) ? 'ti' : los(S, p)) + ' la ronda siguiente.', { a: [X.u], echada: X.u });
    return true;
  }
  function limpia(S) {
    var hubo = true, g = 0;
    while (hubo && g++ < 30) { hubo = false; for (var p = 0; p < 2; p++) for (var i = 0; i < 6; i++) { var X = S.P[p].mesa[i]; if (X && X.vida <= 0) { hubo = true; if (!salva(S, p, i)) muere(S, p, i); } } }
    mira(S);
  }

  /* ---------- pegar ---------- */
  /* X (de la banda p, en el hueco i) pega a los objetivos dados. Devuelve si ha matado. */
  function pegaA(S, p, i, X, objetivos, pw, repite) {
    var P = S.P[p], q = 1 - p, Q = S.P[q], mato = false, a = [], nX = nomC(X), k, golpes = [], extra = [];
    for (k = 0; k < objetivos.length; k++) {
      if (objetivos[k] === 'J') {
        var n = pw, G = null, kk; for (kk = 0; kk < 6; kk++) if (Q.mesa[kk] && Q.mesa[kk].id === 'guardia' && Q.mesa[kk].vida > 0) { G = Q.mesa[kk]; break; }
        if (G) { if (Q.fac === 'A' && AJ.tope && n > AJ.tope) n = AJ.tope; G.vida -= n; a.push(G.u); golpes.push([n, al(nomC(G))]); extra.push('Iba para ' + jefe(S, q).corto + ': el Guardia Blanco se pone en medio.'); continue; }
        if (tiene(S, q, 'pintada')) n = Math.max(0, n - 1);
        Q.jefe.vida -= n; a.push('j' + q); golpes.push([n, jefe(S, q).a]);
        if (n < pw) extra.push('La Pintada le quita 1 al golpe.');
        if (n > 0) for (kk = 0; kk < 6; kk++) if (Q.mesa[kk] && Q.mesa[kk].id === 'hijo' && Q.mesa[kk].vida > 0) { Q.mesa[kk].peg++; extra.push('«¡A mi madre, ni tocarla!» El Niño de Mamá: +1 de pegada.'); }
        if (X.id === 'dedos' && n > 0) { P.extra++; Q.debe++; extra.push('La Dedos le roba 1 Voltio: la ronda siguiente, 1 menos para ' + (soy(S, q) ? 'ti' : los(S, q)) + ' y 1 más para ' + (soy(S, p) ? 'ti.' : los(S, p) + '.')); }
        if (n >= 4 && !S.mudo && Q.jefe.vida > 0) { var qj = QUEJA[jefe(S, q).id]; if (qj) extra.push(jefe(S, q).corto + ': ' + qj[(S.ronda + Q.jefe.vida) % qj.length]); }
      } else {
        var T = objetivos[k]; if (!T) continue;
        var viva = T.vida > 0, m = pw; if (X.id === 'buitres' && T.vida < T.max) m += 2;
        if (T.id === 'jax' && !T.esq && viva) { T.esq = 1; a.push(T.u); extra.push('Jax esquiva el golpe ' + del(nX) + '. El siguiente ya no.'); continue; }
        if (T.id === 'chapas' && m > 0) { m -= 1; extra.push('Al Chapas le quita 1 menos.'); }
        if (T.id === 'holo' && m > AJ.holo) { m = AJ.holo; extra.push('Al Holotraje le resbala: solo −' + AJ.holo + '.'); }
        else if (Q.fac === 'A' && AJ.tope && m > AJ.tope) { m = AJ.tope; extra.push('El holotraje aguanta: solo −' + AJ.tope + '.'); }
        T.vida -= m; a.push(T.u); golpes.push([m, al(nomC(T))]);
        if (T.id === 'carne') { X.vida -= 1; extra.push('El Carnes la devuelve: −1 de vida ' + al(nX) + '.'); }
        if (T.id === 'blas' && (T.pg || 0) < 3) { T.pg = (T.pg || 0) + 1; Q.extra++; extra.push('El Recibos cobra el golpe: +1 Voltio para ' + (soy(S, q) ? 'ti' : los(S, q)) + ' la ronda siguiente.'); }
        if (X.id === 'sacudidas' && T.peg > 0) { T.peg--; X.peg++; extra.push('Le roba 1 de pegada.'); }
        if (viva && T.vida <= 0) {
          mato = true;
          if (X.id === 'orquillo') { X.peg++; X.vida++; X.max++; X.nm = (X.nm || 0) + 1; X.mote = D.MOTES[(X.nm - 1) % D.MOTES.length]; extra.push('Mata y se gana un mote: desde hoy es «' + X.mote + '». +1 de pegada, +1 de vida.'); }
          if (X.id === 'machaca' && T.vida < 0) { var sob = -T.vida; Q.jefe.vida -= sob; a.push('j' + q); extra.push('Lo que sobra del golpe, −' + sob + ' de vida ' + jefe(S, q).a + '.'); }
          if (X.id === 'subastador') { P.extra += 2; extra.push('Lo subasta por piezas: +2 Voltios para ' + (soy(S, p) ? 'ti' : los(S, p)) + ' la ronda siguiente.'); }
        }
      }
    }
    if (X.id === 'sobrevoltado' && fila(i) === 0) { var B = P.mesa[3 + col(i)]; if (B && B.vida > 0) { B.vida -= 1; a.push(B.u); extra.push('Escupe ácido: −1 de vida ' + al(nomC(B)) + ', que estaba detrás.'); } }
    if (!S.mudo && (golpes.length || extra.length)) {
      var igual = golpes.every(function (g) { return g[0] === golpes[0][0]; }), fr;
      if (!golpes.length) fr = '';
      else if (igual) fr = (repite ? 'Ha matado y repite. ' : '') + nX + ': −' + golpes[0][0] + ' de vida ' + lista(golpes.map(function (g) { return g[1]; })) + '.';
      else fr = (repite ? 'Ha matado y repite. ' : '') + nX + ': ' + lista(golpes.map(function (g) { return '−' + g[0] + ' de vida ' + g[1]; })) + '.';
      var unicos = []; extra.forEach(function (x) { if (unicos.indexOf(x) < 0) unicos.push(x); });
      ev(S, 'pega', p, X.u, (fr ? [fr] : []).concat(unicos).join(' '), { a: a });
    }
    return mato;
  }
  /* el choque: todas las cartas de las dos bandas pegan a la vez. La que muere en el choque también da su golpe. */
  function choque(S) {
    var a = S.ini, b = 1 - a, orden = [], plan = [], k, r, c;
    for (r = 0; r < 2; r++) for (c = 0; c < 3; c++) { orden.push([a, r * 3 + c]); orden.push([b, r * 3 + c]); }
    for (k = 0; k < orden.length; k++) {
      var p = orden[k][0], i = orden[k][1], X = S.P[p].mesa[i]; if (!X) continue;
      var ds = dianas(S, p, i), pw = pegada(S, p, i); if (!ds.length || pw <= 0) continue;
      plan.push({ p: p, i: i, X: X, pw: pw, obj: ds.map(function (d) { return d === 'J' ? 'J' : S.P[1 - p].mesa[d]; }), mato: false });
    }
    if (!S.mudo) ev(S, 'choque', null, null, plan.length ? '¡A hostias! Pegan todas a la vez.' : 'Nadie tiene a quién pegar esta ronda.');
    for (k = 0; k < plan.length; k++) plan[k].mato = pegaA(S, plan[k].p, plan[k].i, plan[k].X, plan[k].obj, plan[k].pw, false);
    limpia(S);
    /* el Saltadientes: si ha matado y sigue en pie, repite (hasta dos veces) */
    for (var rep = 0; rep < 2 && S.fin === null; rep++) {
      var alguno = false;
      for (k = 0; k < plan.length; k++) {
        var pl = plan[k]; if (pl.X.id !== 'saltadientes' || !pl.mato || S.P[pl.p].mesa[pl.i] !== pl.X) continue;
        var ds2 = dianas(S, pl.p, pl.i), pw2 = pegada(S, pl.p, pl.i); pl.mato = false; if (!ds2.length || pw2 <= 0) continue;
        pl.mato = pegaA(S, pl.p, pl.i, pl.X, ds2.map(function (d) { return d === 'J' ? 'J' : S.P[1 - pl.p].mesa[d]; }), pw2, true); alguno = true;
      }
      if (!alguno) break; limpia(S);
    }
  }
  function cierre(S) {
    var ps = [S.ini, 1 - S.ini], i, k, Y;
    if (S.norma === 'esporas') { var to = []; for (k = 0; k < 2; k++) for (i = 0; i < 3; i++) { Y = S.P[k].mesa[i]; if (Y && Y.vida > 0) { Y.vida--; to.push(Y.u); } } if (to.length && !S.mudo) ev(S, 'efecto', null, null, 'Esporas en el aire: −1 de vida a todas las cartas de delante.', { a: to }); }
    for (var n = 0; n < 2 && S.fin === null; n++) {
      var p = ps[n], P = S.P[p], q = 1 - p, Q = S.P[q];
      for (i = 0; i < 6 && S.fin === null; i++) {
        var X = P.mesa[i]; if (!X || X.vida <= 0) continue;
        if (X.id === 'bidon') {
          var quema = [], cura = [], a = [], cs = [col(i), 3 + col(i)], v = vecinas(i);
          for (k = 0; k < 2; k++) { Y = Q.mesa[cs[k]]; if (Y && Y.vida > 0) { Y.vida -= 1; quema.push(al(nomC(Y))); a.push(Y.u); } }
          for (k = 0; k < v.length; k++) { Y = P.mesa[v[k]]; if (Y && Y.vida > 0 && Y.vida < Y.max) { Y.vida += 1; cura.push(al(nomC(Y))); a.push(Y.u); } }
          if (!S.mudo && (quema.length || cura.length)) ev(S, 'efecto', p, X.u, 'El Bidón' + (quema.length ? ' quema su columna: −1 de vida ' + lista(quema) + '.' : '') + (cura.length ? (quema.length ? ' Y' : '') + ' calienta a los suyos: +1 de vida ' + lista(cura) + '.' : ''), { a: a });
          limpia(S);
        } else if (X.id === 'sole') {
          if (P.jefe.vida > Q.jefe.vida) { X.peg++; if (!S.mudo) ev(S, 'efecto', p, X.u, 'La Apostadora va ganando: +1 de pegada.', { a: [X.u] }); }
        }
      }
    }
    for (var tp = 0; tp < 2 && S.fin === null; tp++) for (i = 0; i < 6; i++) { Y = S.P[tp].mesa[i]; if (Y && Y.vida > 0 && Y.trato && S.ronda >= Y.trato) { Y.vida = 0; if (!S.mudo) ev(S, 'efecto', 1 - tp, null, 'Se cumple el trato: ' + min(nomC(Y)) + (varios(nomC(Y)) ? ' ya estaban muertos y no lo sabían.' : ' ya estaba muerto y no lo sabía.'), { a: [Y.u] }); } }
    limpia(S);
    for (var pp = 0; pp < 2; pp++) { var PP = S.P[pp]; PP.guarda = Math.min(AJ.guarda, PP.volt); PP.colleja = 0; for (i = 0; i < 6; i++) if (PP.mesa[i]) PP.mesa[i].ch = 0; }
  }

  /* ---------- principio de ronda ---------- */
  function inicioDe(S, p) {
    var P = S.P[p], q = 1 - p, Q = S.P[q], i, X, Y, k;
    /* el Revisor tapa huecos él solo */
    for (i = 3; i < 6; i++) {
      X = P.mesa[i]; if (!X || X.id !== 'perro') continue;
      var c = col(i), dest = -1;
      if (!P.mesa[c]) dest = c; else { for (k = 0; k < 3; k++) if (!P.mesa[k]) { dest = k; break; } }
      if (dest >= 0) { P.mesa[dest] = X; P.mesa[i] = null; if (!S.mudo) ev(S, 'mueve', p, X.u, 'El Revisor se va él solo a tapar el hueco de delante.'); }
    }
    /* la Farmacia cura a quien tiene delante */
    for (i = 3; i < 6; i++) {
      X = P.mesa[i]; if (!X || X.id !== 'jessi') continue;
      Y = P.mesa[col(i)]; if (Y && Y.vida < Y.max) { var antes = Y.vida; Y.vida = Math.min(Y.max, Y.vida + 2); if (!S.mudo) ev(S, 'efecto', p, X.u, 'La Farmacia cura ' + al(nomC(Y)) + ': +' + (Y.vida - antes) + ' de vida.', { a: [Y.u] }); }
    }
    /* el Estirón crece */
    for (i = 0; i < 6; i++) {
      X = P.mesa[i]; if (!X || X.id !== 'estiron') continue;
      X.peg++; X.vida++; X.max++;
      if (X.peg >= AJ.estiron) { X.boom = true; X.vida = 0; if (!S.mudo) ev(S, 'efecto', p, X.u, 'El Estirón crece hasta ' + X.peg + ' de pegada y ya no cabe en su cuerpo.', { a: [X.u] }); limpia(S); }
      else if (!S.mudo) ev(S, 'efecto', p, X.u, 'El Estirón crece: +1 de pegada, +1 de vida.' + (X.peg === AJ.estiron - 1 ? ' La ronda que viene revienta.' : ''), { a: [X.u] });
    }
    /* el Termostato */
    for (i = 0; i < 6 && S.fin === null; i++) {
      X = P.mesa[i]; if (!X || X.id !== 'termostato') continue;
      var a = []; for (k = 0; k < 6; k++) { Y = Q.mesa[k]; if (Y && Y.vida > 0) { Y.vida -= 1; a.push(Y.u); } }
      if (a.length) { if (!S.mudo) ev(S, 'efecto', p, X.u, 'El Termostato sube la calefacción: −1 de vida a todas ' + (soy(S, q) ? 'tus cartas.' : 'las cartas de ' + los(S, q) + '.'), { a: a }); limpia(S); }
    }
    /* Aether: Mantenimiento corta el aire en la fila de delante, el agua limpia da Voltio, el de la prueba se la juega y el Escudo come */
    for (i = 0; i < 6 && S.fin === null; i++) {
      X = P.mesa[i]; if (!X || X.vida <= 0) continue;
      if (X.id === 'manten') {
        var am = []; for (k = 0; k < 6; k++) { Y = Q.mesa[k]; if (Y && Y.vida >= AJ.gordo) { Y.vida -= 1; am.push(Y.u); } }
        if (am.length) { if (!S.mudo) ev(S, 'efecto', p, X.u, 'La de Mantenimiento baja el aire: −1 de vida a ' + (soy(S, q) ? 'tus cartas' : 'las cartas de ' + los(S, q)) + ' con ' + AJ.gordo + ' o más de vida. Los grandes respiran más.', { a: am }); limpia(S); }
      } else if (X.id === 'agua') {
        P.volt++; if (!S.mudo) ev(S, 'efecto', p, X.u, 'La del Agua trafica con agua limpia: +1 Voltio para ' + (soy(S, p) ? 'ti.' : los(S, p) + '.'), { a: [X.u] });
      } else if (X.id === 'prueba') {
        if ((S.ronda * 7 + X.u * 13 + P.jefe.vida + Q.jefe.vida) % 2 === 0) { X.peg += 2; if (!S.mudo) ev(S, 'efecto', p, X.u, 'El implante del de la Prueba funciona: +2 de pegada.', { a: [X.u] }); }
        else { X.vida -= 1; if (!S.mudo) ev(S, 'efecto', p, X.u, 'El implante del de la Prueba da un chispazo: −1 de vida' + (X.vida <= 0 ? '. Lo subastan por piezas.' : '.'), { a: [X.u] }); limpia(S); }
      } else if (C[X.id].come) {
        if (P.volt > 0) { P.volt--; if (!S.mudo) ev(S, 'efecto', p, X.u, nomC(X) + ' come Voltio: −1 Voltio para ' + (soy(S, p) ? 'ti.' : los(S, p) + '.'), { a: [X.u] }); }
        else { X.vida = 0; if (!S.mudo) ev(S, 'efecto', p, X.u, 'No hay Voltio para ' + min(nomC(X)) + ': se apaga.', { a: [X.u] }); limpia(S); }
      }
    }
    /* la dosis */
    for (i = 0; i < 6 && S.fin === null; i++) {
      X = P.mesa[i]; if (!X || !C[X.id].dosis || X.vida <= 0) continue;
      if (tiene(S, p, 'jessi')) continue;
      if (P.volt > 0) { P.volt--; if (!S.mudo) ev(S, 'efecto', p, X.u, nomC(X) + ' cobra su dosis: −1 Voltio para ' + (soy(S, p) ? 'ti.' : los(S, p) + '.'), { a: [X.u] }); }
      else { X.boom = true; X.vida = 0; if (!S.mudo) ev(S, 'efecto', p, X.u, 'No hay Voltio para la dosis ' + del(nomC(X)) + '.', { a: [X.u] }); limpia(S); }
    }
  }
  function inicio(S) {
    S.ronda++; S.cur = S.ini;
    var ps = [S.ini, 1 - S.ini], n, p, P, i, partes = [], robos = [];
    for (n = 0; n < 2; n++) {
      p = ps[n]; P = S.P[p];
      var base = Math.min(S.ronda, S.norma === 'apagon' ? 4 : AJ.voltMax) + (S.norma === 'sobrado' ? 1 : 0), v = base + P.guarda + P.extra - P.debe, pt = [base + ' de la ronda'];
      if (P.guarda) pt.push('+' + P.guarda + ' guardado'); if (P.extra) pt.push('+' + P.extra + ' cobrados'); if (P.debe) pt.push('−' + P.debe + ' que ' + (soy(S, p) ? 'debías' : 'debían'));
      if (v < 0) v = 0;
      P.volt = v; P.guarda = 0; P.extra = 0; P.debe = 0; P.movs = 0; P.chute = false; P.colleja = 0; P.robR = 0; P.viu = 0; P.baj = 0; P.kin = false;
      for (i = 0; i < 6; i++) if (P.mesa[i]) { P.mesa[i].ch = 0; P.mesa[i].pg = 0; P.mesa[i].esq = 0; }
      robos[p] = robaRonda(S, p); partes[p] = volts(v) + (pt.length > 1 ? ' (' + pt.join(', ') + ')' : '');
    }
    if (!S.mudo) {
      var yo = S.yo, t = 'Ronda ' + S.ronda + '. ';
      if (yo === 0 || yo === 1) t += 'Tienes ' + partes[yo] + '. ' + Los(S, 1 - yo) + ', ' + partes[1 - yo] + '.' + (robos[yo] === 1 ? ' Robas una carta.' : robos[yo] > 1 ? ' Robas ' + robos[yo] + ' cartas.' : '') + (S.P[yo].vuelta ? ' Se te acabó el mazo: los que palmaron vuelven a él.' : '') + (S.P[1 - yo].vuelta ? ' ' + Los(S, 1 - yo) + ' vuelven a barajar a sus muertos.' : '');
      else t += partes[0] + ' / ' + partes[1];
      ev(S, 'ronda', null, null, t);
    }
    S.P[0].vuelta = false; S.P[1].vuelta = false;
    if (calor(S) > 0) { S.P[0].jefe.vida -= calor(S); S.P[1].jefe.vida -= calor(S); if (!S.mudo) ev(S, 'efecto', null, null, (S.ronda < AJ.calor ? 'El horno aprieta: −' + calor(S) + ' de vida a los dos jefes.' : 'La bronca se alarga y aquí ya no aguanta nadie: −' + calor(S) + ' de vida a los dos jefes. La ronda que viene, más.'), { a: ['j0', 'j1'] }); mira(S); }
    for (n = 0; n < 2 && S.fin === null; n++) inicioDe(S, ps[n]);
    mira(S);
    if (!S.mudo && S.fin === null) ev(S, 'coloca', S.cur, null, soy(S, S.cur) ? 'Colocas tú primero: ' + los(S, 1 - S.cur) + ' verán lo tuyo antes de colocar.' : Los(S, S.cur) + ' colocan primero: tú colocas después, viendo lo suyo.');
  }

  /* ---------- «listo»: pasa a colocar el otro o, si ya han colocado los dos, se pegan ---------- */
  function listo(S, soloChoque) {
    if (S.fin !== null) return;
    if (S.cur === S.ini && !soloChoque) { S.cur = 1 - S.ini; return; }
    choque(S);
    if (S.fin === null) { cierre(S); limpia(S); }
    if (S.fin === null && !soloChoque) { S.ini = 1 - S.ini; inicio(S); }
  }

  /* ---------- acciones del turno ---------- */
  /* por qué no se puede (o '' si se puede) */
  function porque(S, a) {
    var p = S.cur, P = S.P[p], X;
    if (S.fin !== null) return 'La bronca ya ha terminado.';
    if (a.t === 'baja') {
      var id = P.mano[a.i]; if (!id) return 'Esa carta no está en la mano.';
      if (a.a < 0 || a.a > 5 || P.mesa[a.a]) return 'Ese hueco está ocupado.';
      if (vetada(S, p, id, a.a)) return 'Las Zapatillas cuelgan en esa columna: ahí no entra una carta de coste 2 o menos.';
      if (S.norma === 'esclusa' && (P.baj || 0) >= 2) return 'Aquí se pasa de dos en dos: ya has bajado 2 cartas esta ronda.';
      var c = coste(S, p, id, a.a); if (c > P.volt) return 'Ahí cuesta ' + volts(c) + ' y tienes ' + P.volt + '.';
      return '';
    }
    if (a.t === 'mueve') {
      X = P.mesa[a.de]; if (!X) return 'Ahí no hay carta tuya.';
      if (vecinas(a.de).indexOf(a.a) < 0) return 'Solo se mueve al hueco de al lado, de delante o de detrás.';
      if (tiene(S, 1 - p, 'portero')) return 'El Portero está en la mesa: por aquí no se mueve nadie.';
      if (P.movs >= movsMax(S, p)) return movsMax(S, p) > 1 ? 'Ya has movido dos cartas esta ronda.' : 'Ya has movido una carta esta ronda.';
      return '';
    }
    if (a.t === 'chute') {
      X = P.mesa[a.a]; if (!X) return 'Ahí no hay carta tuya.';
      if (P.chute) return 'Un chute por ronda.';
      if (P.volt < chuteC(S)) return 'El chute cuesta ' + volts(chuteC(S)) + '.';
      if (C[X.id].modo === 'N') return C[X.id].nom + ' no pega: el chute no le sirve.';
      return '';
    }
    if (a.t === 'roba') {
      if (!AJ.robaCuesta) return 'Aquí no se roba pagando.';
      if (AJ.robaVeces && (P.robR || 0) >= AJ.robaVeces) return 'Ya has llamado a uno más esta ronda.';
      if (P.volt < precioLlamar(S, p)) return 'Llamar a uno más te cuesta ' + volts(precioLlamar(S, p)) + '.';
      if (P.mano.length >= AJ.manoMax) return 'No te caben más cartas en la mano.';
      if (!P.mazo.length && !(AJ.recicla && P.muertos.length)) return 'No queda nadie a quien llamar: ni en el mazo ni entre los que palmaron.';
      return '';
    }
    if (a.t === 'jefada') {
      if (!P.jefada) return 'La jefada es una vez por partida.';
      if (P.fac === 'C') { if (a.a === undefined || !P.mesa[a.a]) return 'Elige a quién vende ' + jefe(S, p).corto + '.'; }
      return '';
    }
    return '';
  }
  function pon(S, p, id, celda) {
    var X = { u: ++S.uid, id: id, peg: C[id].peg, vida: C[id].vida, max: C[id].vida, ch: 0, n: 1 }; S.P[p].mesa[celda] = X;
    if (S.norma === 'chapa') { X.vida++; X.max++; } if (S.norma === 'armados' && C[id].modo !== 'N') X.peg++;
    return X;
  }
  function entra(S, p, celda) {
    var P = S.P[p], q = 1 - p, Q = S.P[q], X = P.mesa[celda], c = col(celda), r = fila(celda), k, Y, n = nomC(X);
    if (X.id === 'jeta') {
      var A = Q.mesa[c], B = Q.mesa[3 + c];
      if (A || B) { Q.mesa[c] = B; Q.mesa[3 + c] = A; if (!S.mudo) ev(S, 'mueve', p, X.u, 'El Salpicaduras da la vuelta a la columna' + (A && B ? ': ' + min(nomC(A)) + ' pasa atrás y ' + min(nomC(B)) + ', delante.' : A ? ': ' + min(nomC(A)) + ' acaba detrás.' : ': ' + min(nomC(B)) + ' acaba delante.'), { a: [A ? A.u : 0, B ? B.u : 0] }); }
      else if (!S.mudo) ev(S, 'efecto', p, X.u, 'El Salpicaduras derrapa, pero enfrente no hay nadie a quien liar.');
    } else if (X.id === 'fiador') {
      Y = P.mesa[(1 - r) * 3 + c];
      if (Y) { Y.peg += 2; Y.vida += 2; Y.max += 2; P.debe += 1; if (!S.mudo) ev(S, 'efecto', p, X.u, 'El Fiador fía ' + al(nomC(Y)) + ': +2 de pegada, +2 de vida. ' + (soy(S, p) ? 'Te lo cobra' : 'Se lo cobra') + ': −1 Voltio la ronda siguiente.', { a: [Y.u] }); }
      else if (!S.mudo) ev(S, 'efecto', p, X.u, 'El Fiador no tiene a nadie en su columna a quien fiar. No cobra.');
    } else if (X.id === 'veterana') {
      var t = primera(S, q, c);
      if (t >= 0) { Y = Q.mesa[t]; Q.mesa[t] = null; Q.mano.push(Y.id); if (!S.mudo) ev(S, 'echa', p, X.u, 'La Camarera echa a la calle ' + al(nomC(Y)) + ': vuelve a ' + (soy(S, q) ? 'tu mano.' : 'la mano de ' + los(S, q) + '.'), { a: [Y.u], echada: Y.u }); }
      else if (!S.mudo) ev(S, 'efecto', p, X.u, 'La Camarera no tiene a nadie enfrente a quien echar.');
    } else if (X.id === 'chato') {
      var idx = P.muertos.length - 1, dest = -1;
      if (idx >= 0) { var o = [(1 - r) * 3 + c, 0, 1, 2, 3, 4, 5]; for (k = 0; k < o.length; k++) if (!P.mesa[o[k]]) { dest = o[k]; break; } }
      if (idx >= 0 && dest >= 0) { var id = P.muertos.splice(idx, 1)[0]; Y = { u: ++S.uid, id: id, peg: C[id].peg, vida: 1, max: C[id].vida, ch: 0, n: 1 }; P.mesa[dest] = Y; if (!S.mudo) ev(S, 'efecto', p, X.u, 'El Remiendos grapa ' + al(C[id].nom) + ': vuelve a la mesa con 1 de vida.', { a: [Y.u] }); }
      else if (!S.mudo) ev(S, 'efecto', p, X.u, idx < 0 ? 'El Remiendos no tiene ningún muerto que grapar.' : 'El Remiendos no tiene hueco donde dejar al muerto.');
    } else if (X.id === 'piropo') {
      var tp = -1, tpw = 0; for (k = 0; k < 6; k++) if (Q.mesa[k] && pegada(S, q, k) > tpw) { tpw = pegada(S, q, k); tp = k; }
      if (tp >= 0) { Y = Q.mesa[tp]; var baja = Math.min(AJ.piropo, Y.peg); Y.peg -= baja; if (!S.mudo) ev(S, 'efecto', p, X.u, 'La Piropos le suelta un «te veo descansada» ' + al(nomC(Y)) + ': −' + baja + ' de pegada.', { a: [Y.u] }); }
      else if (!S.mudo) ev(S, 'efecto', p, X.u, 'La Piropos no encuentra a nadie a quien hundir con un piropo.');
    } else if (X.id === 'ascenso') {
      var ta = -1, tv = 3; for (k = 0; k < 6; k++) if (Q.mesa[k] && Q.mesa[k].vida < tv) { tv = Q.mesa[k].vida; ta = k; }
      if (ta >= 0) { Y = Q.mesa[ta]; Q.mesa[ta] = null; if (!S.mudo) ev(S, 'borra', p, X.u, 'El del Ascenso se lleva arriba ' + al(nomC(Y)) + '. De ahí no ha llamado nadie a casa.', { a: [Y.u] }); }
      else if (!S.mudo) ev(S, 'efecto', p, X.u, 'El del Ascenso no ve a nadie lo bastante flojo para subirlo.');
    } else if (X.id === 'noche') {
      var tn = -1, nv = 1e9; for (k = 0; k < 6; k++) if (P.mesa[k] && P.mesa[k] !== X && P.mesa[k].vida < nv) { nv = P.mesa[k].vida; tn = k; }
      if (tn >= 0) { Y = P.mesa[tn]; Y.vida = 0; if (!S.mudo) ev(S, 'efecto', p, X.u, 'La Noche Colmena se va de las manos: ' + min(nomC(Y)) + (varios(nomC(Y)) ? ' cesan.' : ' cesa.'), { a: [Y.u] }); }
      else if (!S.mudo) ev(S, 'efecto', p, X.u, 'La Noche Colmena, y esta vez no cesa nadie. De milagro.');
    } else if (X.id === 'trato') {
      var tt = -1, tw = -1; for (k = 0; k < 6; k++) if (Q.mesa[k] && !Q.mesa[k].trato && pegada(S, q, k) > tw) { tw = pegada(S, q, k); tt = k; }
      if (tt >= 0) { Y = Q.mesa[tt]; Y.trato = S.ronda + 1; if (!S.mudo) ev(S, 'efecto', p, X.u, 'El del Trato sonríe y cierra un trato con ' + min(nomC(Y)) + ': ' + (varios(nomC(Y)) ? 'palman' : 'palma') + ' al acabar la ronda que viene.', { a: [Y.u] }); }
      else if (!S.mudo) ev(S, 'efecto', p, X.u, 'El del Trato sonríe, pero no hay nadie con quien cerrar nada.');
    } else if (X.id === 'fregonas') {
      var fs = [], fu = []; [c, 3 + c].forEach(function (z) { if (Q.mesa[z]) { fs.push(nomC(Q.mesa[z])); fu.push(Q.mesa[z].u); Q.mesa[z] = null; } });
      if (fs.length) { if (!S.mudo) ev(S, 'borra', p, X.u, 'Suena música de ascensor. Los Fregonas limpian la columna: ni rastro ' + lista(fs.map(del)) + '. Huele a limón.', { a: fu }); }
      else if (!S.mudo) ev(S, 'efecto', p, X.u, 'Suena música de ascensor, pero enfrente de los Fregonas no hay nadie que limpiar.');
    } else if (X.id === 'l713') {
      var bajan = [], hue = [(1 - r) * 3 + c, 0, 1, 2, 3, 4, 5], bi, hz;
      for (k = 0; k < P.mazo.length && bajan.length < 2; k++) if (C[P.mazo[k]].coste <= 2) {
        hz = -1; for (bi = 0; bi < hue.length; bi++) if (!P.mesa[hue[bi]]) { hz = hue[bi]; break; } if (hz < 0) break;
        var idb = P.mazo.splice(k, 1)[0]; k--; Y = pon(S, p, idb, hz); bajan.push([Y, hz]);
      }
      if (!S.mudo) ev(S, 'efecto', p, X.u, bajan.length ? 'La 713 abre las puertas y ' + (bajan.length > 1 ? 'bajan ' : 'baja ') + lista(bajan.map(function (b) { return min(nomC(b[0])); })) + ', sin pagar.' : 'La 713 abre las puertas y no baja nadie: ' + (P.mazo.length ? 'no hay hueco.' : 'el mazo está vacío.'), { a: bajan.map(function (b) { return b[0].u; }) });
      for (k = 0; k < bajan.length; k++) if (P.mesa[bajan[k][1]] === bajan[k][0]) entra(S, p, bajan[k][1]);
    } else if (X.id === 'sinfrenos') {
      var sd = dianas(S, p, celda), sw = pegada(S, p, celda);
      if (sd.length && sw > 0) pegaA(S, p, celda, X, sd.map(function (d) { return d === 'J' ? 'J' : Q.mesa[d]; }), sw, false);
      else if (!S.mudo) ev(S, 'efecto', p, X.u, 'El Sinfrenos entra a toda hostia, pero ahí no tiene a quién pegar.');
    } else if (X.id === 'chivato') {
      var ci = -1, cc2 = -1; for (k = 0; k < Q.mano.length; k++) if (C[Q.mano[k]].coste > cc2) { cc2 = C[Q.mano[k]].coste; ci = k; }
      if (ci >= 0) { var idc = Q.mano.splice(ci, 1)[0]; Q.mazo.push(idc); if (!S.mudo) ev(S, 'efecto', p, X.u, 'El Chivato se va de la lengua: ' + min(C[idc].nom) + (varios(C[idc].nom) ? ' vuelven' : ' vuelve') + ' al fondo ' + (soy(S, q) ? 'de tu mazo.' : 'del mazo de ' + los(S, q) + '.'), { a: [] }); }
      else if (!S.mudo) ev(S, 'efecto', p, X.u, 'El Chivato no tiene nada que contar: ' + (soy(S, q) ? 'no te quedan cartas en la mano.' : los(S, q) + ' no tienen cartas en la mano.'));
    } else if (X.id === 'abuela') {
      var antesJ = P.jefe.vida; P.jefe.vida = Math.max(P.jefe.vida, Math.min(P.jefe.max, P.jefe.vida + 4));
      if (!S.mudo) ev(S, 'efecto', p, X.u, P.jefe.vida > antesJ ? 'La Abuela le pone un plato ' + jefe(S, p).a + ': +' + (P.jefe.vida - antesJ) + ' de vida.' : 'La Abuela mira ' + jefe(S, p).a + ' y no le ve mala cara.', { a: ['j' + p] });
    } else if (X.id === 'campeon') {
      var cr = -1, cw = -1; for (k = 0; k < 6; k++) if (Q.mesa[k] && !intocable(S, q, Q.mesa[k]) && pegada(S, q, k) > cw) { cw = pegada(S, q, k); cr = k; }
      if (cr >= 0) { Y = Q.mesa[cr]; var mio = pegada(S, p, celda);
        if (!S.mudo) ev(S, 'efecto', p, X.u, 'El Campeón reta ' + al(nomC(Y)) + '. Se pegan ahí mismo.', { a: [Y.u] });
        if (mio > 0) pegaA(S, p, celda, X, [Y], mio, false); if (cw > 0) pegaA(S, q, cr, Y, [X], cw, false); }
      else if (!S.mudo) ev(S, 'efecto', p, X.u, 'El Campeón busca a quién retar y no hay nadie.');
    } else if (X.id === 'retoque') {
      var rt = null; for (k = 0; k < 6; k++) { Y = P.mesa[k]; if (Y && Y !== X && Y.vida < Y.max && (!rt || Y.max - Y.vida > rt.max - rt.vida)) rt = Y; }
      if (rt) { var sube = rt.max - rt.vida; rt.vida = rt.max; if (!S.mudo) ev(S, 'efecto', p, X.u, 'La del Retoque deja como ' + (/^(La|Las) /.test(nomC(rt)) ? 'nueva ' : 'nuevo ') + al(nomC(rt)) + ': +' + sube + ' de vida.', { a: [rt.u] }); }
      else if (!S.mudo) ev(S, 'efecto', p, X.u, 'La del Retoque no encuentra a nadie a quien retocar.');
    } else if (X.id === 'corte') {
      Q.debe += 2; if (!S.mudo) ev(S, 'efecto', p, X.u, '«Corte por mantenimiento.» ' + (soy(S, q) ? 'Tienes' : Los(S, q) + ' tienen') + ' 2 Voltios menos la ronda siguiente. «Disculpen las molestias.»');
    } else if (X.id === 'rrhh') {
      var ar = []; for (k = 0; k < 6; k++) { Y = Q.mesa[k]; if (Y && Y.peg > 0 && C[Y.id].modo !== 'N') { Y.peg--; ar.push(Y.u); } }
      if (!S.mudo) ev(S, 'efecto', p, X.u, ar.length ? 'El de Personal convoca una reunión: −1 de pegada a todas ' + (soy(S, q) ? 'tus cartas.' : 'las cartas de ' + los(S, q) + '.') : 'El de Personal convoca una reunión, pero no viene nadie.', { a: ar });
    } else if (X.id === 'desinf') {
      var ad = []; for (var dp = 0; dp < 2; dp++) for (k = 0; k < 6; k++) { Y = S.P[dp].mesa[k]; if (Y && Y !== X && Y.vida > 0) { Y.vida -= AJ.desinf; ad.push(Y.u); } }
      if (!S.mudo) ev(S, 'efecto', p, X.u, ad.length ? 'La Desinfección fumiga el barrio: −' + AJ.desinf + ' de vida a todas las demás cartas. Luego preguntan si había alguien.' : 'La Desinfección fumiga un barrio vacío.', { a: ad });
    } else if (X.id === 'familia') {
      var a = []; for (k = 0; k < 6; k++) { Y = P.mesa[k]; if (Y && Y !== X) { if (C[Y.id].modo !== 'N') Y.peg++; Y.vida++; Y.max++; a.push(Y.u); } }
      if (!S.mudo) ev(S, 'efecto', p, X.u, a.length ? 'La Familia entera: +1 de pegada y +1 de vida a todas las otras cartas ' + (soy(S, p) ? 'tuyas.' : 'de ' + los(S, p) + '.') : 'La Familia entera llega y no hay nadie más a quien animar.', { a: a });
    }
  }
  function haz(S, a) {
    var err = porque(S, a); if (err) return err;
    var p = S.cur, P = S.P[p], X, Y;
    if (a.t === 'baja') {
      var id = P.mano[a.i], c = coste(S, p, id, a.a);
      P.volt -= c; P.mano.splice(a.i, 1);
      X = pon(S, p, id, a.a); P.baj = (P.baj || 0) + 1;
      if (!S.mudo) ev(S, 'baja', p, X.u, (soy(S, p) ? 'Bajas ' : Los(S, p) + ' bajan ') + al(C[id].nom) + (fila(a.a) === 0 ? ', delante.' : ', detrás.'));
      entra(S, p, a.a); limpia(S);
    } else if (a.t === 'mueve') {
      X = P.mesa[a.de]; Y = P.mesa[a.a]; P.mesa[a.a] = X; P.mesa[a.de] = Y; P.movs++;
      if (!S.mudo) ev(S, 'mueve', p, X.u, Y ? (soy(S, p) ? 'Cambias de sitio ' : Los(S, p) + ' cambian de sitio ') + al(nomC(X)) + ' y ' + al(nomC(Y)) + '.' : (soy(S, p) ? 'Mueves ' : Los(S, p) + ' mueven ') + al(nomC(X)) + (fila(a.a) === 0 ? ' delante.' : ' detrás.'), { a: Y ? [Y.u] : [] });
    } else if (a.t === 'chute') {
      X = P.mesa[a.a]; X.ch = AJ.chuteDa; P.chute = true; P.volt -= chuteC(S);
      if (!S.mudo) ev(S, 'chute', p, X.u, 'Chute para ' + min(nomC(X)) + ': +' + AJ.chuteDa + ' de pegada esta ronda.', { a: [X.u] });
    } else if (a.t === 'roba') {
      var pr = precioLlamar(S, p); P.volt -= pr; roba(S, p); P.robR = (P.robR || 0) + 1; P.llam = (P.llam || 0) + 1;
      if (!S.mudo) ev(S, 'roba', p, null, (soy(S, p) ? 'Llamas a uno más: robas una carta por ' : Los(S, p) + ' llaman a uno más: roban una carta por ') + volts(pr) + '.' + (P.vuelta ? (soy(S, p) ? ' Se te acabó el mazo: los que palmaron vuelven a él.' : ' Vuelven a barajar a sus muertos.') : ''));
      P.vuelta = false;
    } else if (a.t === 'jefada') {
      P.jefada = false;
      if (P.fac === 'C') { X = P.mesa[a.a]; X.vend = true; X.vida = 0; P.volt += AJ.venta; limpia(S); }
      else if (P.fac === 'A') {
        var QJ = S.P[1 - p], aj = []; for (var kj = 0; kj < 6; kj++) { Y = QJ.mesa[kj]; if (Y && Y.vida > 1) { Y.vida = Math.ceil(Y.vida / 2); aj.push(Y.u); } }
        if (!S.mudo) ev(S, 'jefada', p, null, jefe(S, p).el + ' corta el aire: ' + (soy(S, 1 - p) ? 'tus cartas' : 'las cartas de ' + los(S, 1 - p)) + ' se quedan con la mitad de la vida. «Disculpen las molestias.»', { a: aj });
        limpia(S);
      }
      else { P.colleja = AJ.colleja; if (!S.mudo) ev(S, 'jefada', p, null, jefe(S, p).el + ' reparte collejas: todas las cartas ' + (soy(S, p) ? 'tuyas' : 'de ' + los(S, p)) + ' pegan con +' + AJ.colleja + ' esta ronda.'); }
    } else if (a.t === 'listo') { listo(S); }
    return '';
  }

  /* ---------- partida nueva ---------- */
  function nueva(o) {
    o = o || {};
    var rnd = azar(o.semilla === undefined ? Math.floor(Math.random() * 1e9) : o.semilla);
    var facs = o.facs || ['C', 'O'];
    var S = { v: 2, ronda: 0, ini: 0, cur: 0, fin: null, yo: o.yo === undefined ? 0 : o.yo, uid: 0, muertes: 0, mudo: !!o.mudo, guion: !!o.guion, norma: o.norma || null, ev: [], P: [] };
    for (var p = 0; p < 2; p++) {
      var bnd = (o.bandas && o.bandas[p]) || null, J = (bnd || FACS[facs[p]]).jefe, fijo = o.mazos && o.mazos[p], k;
      /* o.solo: el mazo es exactamente el que se pasa, barajado (modo historia); sin él, el orden fijo del tutorial y detrás el resto de la facción */
      var mz = fijo ? (o.solo ? baraja(fijo.slice(), rnd) : fijo.concat(baraja(D.mazo(facs[p]).filter(function (c) { return fijo.indexOf(c) < 0; }), rnd))) : baraja(D.mazo(facs[p]), rnd);
      if (o.solo) fijo = null;
      /* que la mano de salida no sea un atasco: una carta de coste 1 entre las 4 primeras y otra de coste 2 o menos entre las 5 */
      function sube(tope, hasta) { hasta = Math.min(hasta, mz.length); for (k = 0; k < hasta; k++) if (C[mz[k]].coste <= tope && !mz[k + '_']) { } var ok = 0, j; for (k = 0; k < hasta; k++) if (C[mz[k]].coste <= tope) ok++; return ok; }
      if (!fijo && sube(1, 4) < 1) { for (k = 4; k < mz.length; k++) if (C[mz[k]].coste <= 1) { var j1 = Math.floor(rnd() * 4), t1 = mz[j1]; mz[j1] = mz[k]; mz[k] = t1; break; } }
      if (!fijo && sube(2, 5) < 2) { for (k = 5; k < mz.length; k++) if (C[mz[k]].coste <= 2) { var j2 = 4, t2 = mz[j2]; mz[j2] = mz[k]; mz[k] = t2; break; } }
      var vidaJ = J.vida + ((o.vidaMas && o.vidaMas[p]) || 0), nMano = AJ.mano + ((o.cartasMas && o.cartasMas[p]) || 0);
      S.P.push({ fac: facs[p], banda: bnd, jefe: { vida: vidaJ, max: vidaJ }, mano: mz.splice(0, nMano), mazo: mz, muertos: [], mesa: [null, null, null, null, null, null],
        volt: 0, guarda: 0, extra: 0, debe: 0, movs: 0, chute: false, jefada: o.norma !== 'calma', colleja: 0, baj: 0 });
    }
    S.ini = o.primero === undefined ? (rnd() < 0.5 ? 0 : 1) : o.primero;
    inicio(S);
    return S;
  }

  /* ---------- la máquina ---------- */
  var PESO = { chungo: 1.5, apuestas: 2.2, directo: 2.2, guardia: 2.5, accionista: 2.5, portero: 0.8, kinetik: 2.5, hijo: 0.8, dedos: 1.5, chapas: 1, jax: 1.2, sustituto: 1, petardo: 0.3, manten: 3, agua: 2.5, miron: 0.4, holo: 1, escudo: -0.6, termostato: 4, libreta: 2.5, puri: 2, jessi: 1.5, pintada: 2.5, bidon: 3, rapero: 1.2, mudanzas: 0.6, zapas: 1.2, cobrador: 0.8, velatorio: 1.5, kilo: 1.5, blas: 1, malnegocio: 0.8, estiron: -0.5 };
  var GUARDA = { C: 3.5, O: 8, A: 7 };   /* lo que vale tener la jefada sin gastar */
  function valora(S, p) {
    if (S.fin !== null) return S.fin === 2 ? 0 : S.fin === p ? 1e5 : -1e5;
    var q = 1 - p, s = 0, i, X, me = S.P[p], en = S.P[q];
    function vj(v) { return 3 * v - (v <= 7 ? (8 - v) * 3 : 0); }
    s += vj(me.jefe.vida) - vj(en.jefe.vida);
    for (i = 0; i < 6; i++) {
      X = me.mesa[i]; if (X) s += 1.5 + 1.1 * Math.min(pegada(S, p, i), 9) + 0.7 * Math.min(X.vida, 10) + (PESO[X.id] || 0) + (X.id === 'medio' && !X.ya ? 1.5 : 0) + (fila(i) === 1 && tapada(S, p, i) ? -1.2 : 0) + (fila(i) === 0 && 'FDB'.indexOf(C[X.id].modo) >= 0 ? 0.25 : 0) + (fila(i) === 1 && 'LCRN'.indexOf(C[X.id].modo) >= 0 ? 0.25 : 0);
      X = en.mesa[i]; if (X) s -= (X.trato ? 0.4 : 1) * (1.5 + 1.1 * Math.min(pegada(S, q, i), 9) + 0.7 * Math.min(X.vida, 10) + (PESO[X.id] || 0));
    }
    s += 0.6 * (me.mano.length - en.mano.length) + 0.8 * (me.extra - me.debe) - 0.8 * (en.extra - en.debe) + 0.5 * Math.min(1, me.volt) + (me.jefada ? GUARDA[me.fac] : 0) - (en.jefada ? GUARDA[en.fac] : 0);
    return s;
  }
  /* cómo queda la cosa si el choque fuera ahora mismo, con lo que hay en la mesa */
  function prueba(S, p) {
    var T = copia(S); listo(T, true);
    return valora(T, p);
  }
  function acciones(S) {
    var p = S.cur, P = S.P[p], out = [], i, k, vistos = {};
    for (i = 0; i < P.mano.length; i++) { if (vistos[P.mano[i]]) continue; vistos[P.mano[i]] = 1; for (k = 0; k < 6; k++) { var a = { t: 'baja', i: i, a: k }; if (!porque(S, a)) out.push(a); } }
    if (P.movs < movsMax(S, p)) for (i = 0; i < 6; i++) if (P.mesa[i]) { var v = vecinas(i); for (k = 0; k < v.length; k++) if (!(P.mesa[v[k]] && v[k] < i)) out.push({ t: 'mueve', de: i, a: v[k] }); }
    if (AJ.robaCuesta && !(AJ.robaNo && AJ.robaNo.indexOf(P.fac) >= 0) && !porque(S, { t: 'roba' })) out.push({ t: 'roba' });
    if (!P.chute && P.volt >= chuteC(S)) for (i = 0; i < 6; i++) if (P.mesa[i] && C[P.mesa[i].id].modo !== 'N' && dianas(S, p, i).length) out.push({ t: 'chute', a: i });
    if (P.jefada) { if (P.fac === 'C') { for (i = 0; i < 6; i++) if (P.mesa[i]) out.push({ t: 'jefada', a: i }); } else if (P.fac === 'A') { if (cuantas(S, 1 - p) >= 3) out.push({ t: 'jefada' }); } else { var pegan = 0; for (i = 0; i < 6; i++) if (P.mesa[i] && C[P.mesa[i].id].modo !== 'N' && dianas(S, p, i).length) pegan++; if (pegan >= 3) out.push({ t: 'jefada' }); } }
    return out;
  }
  /* devuelve la lista de acciones que hará la máquina esta ronda (sin el «fin») */
  function ia(S, nivel) {
    var p = S.cur, W = copia(S), plan = [], facil = nivel === 'facil', tope = facil ? 3 : 14, base = prueba(W, p);
    for (var n = 0; n < tope && W.fin === null; n++) {
      var acs = acciones(W), best = null, bs = base + 0.05, bReal = base;
      for (var k = 0; k < acs.length; k++) {
        var a = acs[k]; if (facil && (a.t === 'jefada' || a.t === 'chute' || a.t === 'mueve')) continue;
        var T = copia(W); if (haz(T, a)) continue;
        var real = prueba(T, p), sc = real + (facil ? Math.random() * 7 : 0);
        if (sc > bs) { bs = sc; best = a; bReal = real; }
      }
      if (!best) break;
      haz(W, best); plan.push(best); base = bReal;
    }
    return plan;
  }

  root.BRONCA = { nueva: nueva, haz: haz, porque: porque, listo: listo, ia: ia, foto: foto, copia: copia, dianas: dianas, pegada: pegada, coste: coste, vetada: vetada, tapada: tapada,
    movsMax: movsMax, vecinas: vecinas, fila: fila, col: col, calor: calor, chuteC: chuteC, tiene: tiene, cuantas: cuantas, intocable: intocable, valora: valora, acciones: acciones, al: al, del: del, min: min, nomC: nomC };
})(typeof window !== 'undefined' ? window : globalThis);
