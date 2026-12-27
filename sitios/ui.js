/* Ratas de Neón, el juego de cartas. Pantalla: tú abajo (jugador 0), la máquina arriba (jugador 1). */
(function () {
  'use strict';
  var D = RN_DATA, C = D.CARDS, SI = D.SITES, F = D.FACTIONS, NT = D.TUNE.turnos;
  var app = document.getElementById('app');
  var st = { screen: 'inicio', fac: 'C', riv: 'O', dif: 'normal', G: null, pend: [], chute: null, chuteando: false, sobre: false, sel: null, ficha: null, msg: '', play: null, modal: null, zoom: null, match: { yo: 0, el: 0, n: 1, fin: false } };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* versión para invitados: sin diario ni guardado en la base de datos; y si las imágenes vienen dentro del archivo, se usan esas */
  var INV = !!window.RN_INVITADO, IMG = window.RN_IMG || null;
  /* página pública: cada manga terminada se apunta, sin nombres, en la dirección RN_APUNTA */
  var APUNTA = window.RN_APUNTA || null;
  /* la versión y lo que ha cambiado en cada una, lo último arriba: se enseña desde la pantalla de inicio */
  var VERSION = '0.28';
  var NOVEDADES = [
    { v: '0.28', cuando: '27 de diciembre · 14:45', que: [
      ['Tony el Rata, con tope', 'Sigue ganando el doble de la fuerza de la carta que vende, pero como mucho +8. Guardárselo para el final ya no gana la manga él solo.'],
      ['Reajuste', 'Para compensar a los Correcables contra los Orcos: El Carnes baja a fuerza 2.']
    ] },
    { v: '0.27', cuando: '27 de diciembre · 14:35', que: [
      ['Los Fregonas, con el tiempo justo', 'En el último turno ya no limpian el sitio entero: solo se llevan a las 2 cartas más fuertes de cada bando. Antes del último turno siguen limpiándolo todo.']
    ] },
    { v: '0.26', cuando: '27 de diciembre · 13:20', que: [
      ['«Más detalles», a la izquierda', 'La lupa de la explicación pasa al lado izquierdo de la tarjeta, para no pulsarla sin querer al tocar para seguir.']
    ] },
    { v: '0.25', cuando: '27 de diciembre · 13:15', que: [
      ['El Mirón enseña las cartas', 'Con tu Mirón en la mesa, las 2 cartas más caras de la mano del otro bando salen a la vista encima de tu mano. Tócalas para verlas en grande.']
    ] },
    { v: '0.24', cuando: '27 de diciembre · 05:15', que: [
      ['Llega Aether', 'Tercera facción: pocos, caros y limpios. El Mirón te ve las 2 cartas más caras de la mano, Mantenimiento castiga un sitio entero y los Fregonas lo dejan vacío. Sus dibujos son provisionales.'],
      ['Un Voltio se guarda', 'Si te sobra Voltio al acabar el turno, 1 pasa al turno siguiente. El resto se pierde.'],
      ['Reajuste', 'Para compensar: El Fiador da +5 de fuerza y El Sobrevoltado tiene fuerza 7.']
    ] },
    { v: '0.23', cuando: '27 de diciembre · 03:25', que: [
      ['Correcables y Orcos, más igualados', 'Ocho cartas de los Correcables llevan +1 de fuerza y Todo el Nido pasa a +1 de fuerza por cada otra carta tuya. Así la manga ya no depende de que te toque él.'],
      ['Mazos mejor repartidos', 'En cada manga te tocan siempre cartas baratas, medias y caras, y en los dos primeros turnos siempre hay algo que bajar.'],
      ['El Zoco, en paz', 'Allí sigue sin morir nadie y, además, ninguna carta le quita fuerza a otra.']
    ] },
    { v: '0.22', cuando: '27 de diciembre · 02:02', que: [
      ['El final de la manga, de un vistazo', 'Quién se la lleva en grande, el marcador de mangas, los tres sitios como en la mesa y el titular del barrio.']
    ] },
    { v: '0.21', cuando: '27 de diciembre · 01:55', que: [
      ['La lupa se lee entera', 'Con «Más detalles» puesto, si la explicación no cabe se arrastra con el dedo, y el botón «Menos» se queda siempre a la vista.']
    ] },
    { v: '0.20', cuando: '27 de diciembre · 01:40', que: [
      ['Suena', 'Efectos al bajar cartas, en los golpes, las muertes, los reventones y el Voltio, y al ganar o perder la manga.'],
      ['Música de fondo', 'Una canción bajita mientras juegas. Sonido y música se quitan desde el inicio o desde el Menú, y el juego lo recuerda.']
    ] },
    { v: '0.19', cuando: '27 de diciembre · 00:50', que: [
      ['Siempre hay jugada en el turno 1', 'En tu mano inicial va siempre una carta de coste 1. Se acabó empezar la manga pasando.'],
      ['El titular del turno', 'Al acabar cada turno, Tony cuenta lo más sonado en una frase y te dice cómo vas. Fuera la cuenta de Voltios, que ya la ves al empezar el turno.'],
      ['El parte del barrio', 'Al acabar la manga, un titular con lo que se va a contar mañana en el bar.']
    ] },
    { v: '0.18', cuando: '27 de diciembre · 00:15', que: [
      ['Tus cartas, en lista y con su texto', 'En el teléfono la mano es una lista: cada carta lleva escrito lo que hace, con lo importante en negrita.'],
      ['Orcos y Correcables, por su nombre', 'El juego ya no dice «el rival»: dice «los Orcos» o «los Correcables», también en el marcador.'],
      ['Menos texto al jugar', 'Cuando bajas una carta tuya ya no se repite lo que hace: solo se explica lo del otro bando y lo que pasa entre cartas.']
    ] },
    { v: '0.17', cuando: '26 de diciembre · 23:28', que: [
      ['Los números, con su signo y su color', 'Todo lo que quita va como «−3 de fuerza», en rojo, y todo lo que da como «+2 de fuerza» o «+1 Voltio», en verde. Igual en las cartas, la jugada, los sitios y las reglas.'],
      ['Frases más cortas', 'Cada paso empieza por quién actúa y lo que hace: «El Saltadientes: −2 de fuerza al Pagaré».']
    ] },
    { v: '0.16', cuando: '26 de diciembre · 22:58', que: [
      ['En ordenador, las cartas dicen lo que hacen', 'En la mano ya se lee lo que hace cada carta, sin tener que abrirla.'],
      ['El chute se ve en el sitio', 'Al poner un chute, el número del sitio enseña su «+1» antes de jugar el turno.'],
      ['El Nido, más claro', 'El descuento vale para todas las cartas de los Correcables, pero ninguna baja de 1 Voltio.']
    ] },
    { v: '0.15', cuando: '26 de diciembre · 22:35', que: [
      ['Quién es quién', 'Cuando baja una carta, el juego dice quién la baja: «Bajas a Todo el Nido», «El rival baja al Mueve-vigas». Y en los textos, lo tuyo va marcado en azul y lo del rival en naranja, como en la mesa.'],
      ['La lupa explica la regla', '«Más detalles» ya no repite la frase con otras palabras: explica la regla que ha actuado (el sobrevoltaje, la dosis, la norma del sitio…).'],
      ['Sobrevoltaje en el último turno', 'Antes de usarlo, el juego avisa: en el último turno no se devuelve, lo paga tu carta más fuerte de las que bajes, que pierde 3 de fuerza.']
    ] },
    { v: '0.14', cuando: '26 de diciembre · 22:15', que: [
      ['Las cartas te hablan a ti', 'Lo que hace cada carta sale dicho según de quién es: «las tuyas» si es tuya, «tus cartas» y «las suyas» si es del rival.'],
      ['Repaso de textos', 'Cartas, sitios y reglas revisados uno a uno contra lo que pasa de verdad en la mesa.']
    ] },
    { v: '0.13', cuando: '26 de diciembre · 22:20', que: [
      ['Se pasa tocando la pantalla', 'Fuera el botón de siguiente: en la jugada, un toque en cualquier parte pasa a lo siguiente. «Saltar explicación» sigue abajo.'],
      ['La lupa, para el detalle', 'Con «Más detalles» la pantalla se acerca al sitio y lo cuenta todo con calma. Se queda puesta hasta que la quitas.']
    ] },
    { v: '0.12', cuando: '26 de diciembre · 22:10', que: [
      ['Cartas más fáciles de leer', 'Lo que hace cada carta va en una frase más corta, y en la jugada lo importante sale en color: rojo lo que se pierde, verde lo que se gana, azul los Voltios.'],
      ['Las muertes, más claras', 'Ahora dice quién le quita cuánto a quién, y la carta que palma enseña lo que le han quitado.']
    ] },
    { v: '0.11', cuando: '26 de diciembre · 22:00', que: [
      ['La jugada, paso a paso y con la mesa entera', 'Ya no hay zoom: ves siempre los tres sitios. En cada paso tiembla la carta que actúa y debajo pone qué hace, a quién y dónde.'],
      ['Siguiente y Saltar, grandes', 'Saltar la explicación te lleva a «Así queda el turno»: la mesa con todo lo que ha cambiado marcado.']
    ] },
    { v: '0.10', cuando: '26 de diciembre · 21:50', que: [
      ['Las cartas se llaman por su apodo', 'El Fiador, La Apostadora, El Deportista: el mismo nombre en la carta pequeña y en todo lo que se cuenta, para encontrarla de un vistazo. El nombre entero sale al abrir la carta.']
    ] },
    { v: '0.9', cuando: '26 de diciembre · 21:35', que: [
      ['La carta en grande se cierra tocándola', 'Ya no hace falta buscar el botón de cerrar.'],
      ['El final del tutorial, mejor contado', 'Tony repasa sitio por sitio por qué ganas y explica que una partida es al mejor de 3 mangas.']
    ] },
    { v: '0.7', cuando: '26 de diciembre · 21:05', que: [
      ['Tutorial paso a paso', 'Pensado para quien no ha jugado nunca a algo así: Tony explica una cosa cada vez y te señala dónde tocar.'],
      ['La primera vez, el tutorial por delante', 'Al abrir el juego por primera vez te lo ofrece nada más entrar.'],
      ['«Jugar» en vez de «Destapar»', 'El botón del turno se llama ahora Jugar, y las cartas dicen «Al entrar» en lugar de «Al destaparse».']
    ] },
    { v: '0.6', cuando: '26 de diciembre · 20:45', que: [
      ['Tutorial nuevo', '«Aprende con Tony» te guía los ocho turnos: qué carta bajar, dónde y por qué.'],
      ['La jugada se entiende mejor', 'Al jugar el turno, la pantalla se acerca al sitio donde pasa algo y te lo cuenta en una frase, con su porqué. Con la lupa, más detalles.'],
      ['Las cartas, a mano', 'Mientras se juega el turno puedes tocar cualquier carta para verla en grande. Las del rival también.'],
      ['Textos más claros', 'Cada número dice si es fuerza o Voltios. Y lo de la «ración» ya se entiende: cuando muere una carta tuya, La Cepa te paga el muerto con 1 Voltio extra.'],
      ['El tanteo, más a la vista', 'Arriba ves cómo van las mangas, y tu carta se queda «tapada» en su sitio hasta que entra.']
    ] }
  ];
  /* ---------- sonido: efectos hechos con el propio navegador (sin archivos) y una canción de fondo, bajita ---------- */
  var SON = { ctx: null, on: guardadito('ratas-de-neon-sonido') !== '0', mus: guardadito('ratas-de-neon-musica') !== '0', audio: null, ult: '' };
  function actx() {
    if (!SON.ctx) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; try { SON.ctx = new A(); } catch (e) { return null; } }
    if (SON.ctx.state === 'suspended') { try { SON.ctx.resume(); } catch (e2) {} }
    return SON.ctx;
  }
  function tono(o) {
    var c = actx(); if (!c) return; var t = c.currentTime + (o.t || 0), os = c.createOscillator(), g = c.createGain();
    os.type = o.tipo || 'sine'; os.frequency.setValueAtTime(o.f0, t); if (o.f1) os.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    os.connect(g); g.connect(c.destination); os.start(t); os.stop(t + o.dur + 0.03);
  }
  function ruido(o) {
    var c = actx(); if (!c) return; var t = c.currentTime + (o.t || 0), n = Math.max(1, Math.floor(c.sampleRate * o.dur)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = o.tipo || 'lowpass'; f.Q.value = o.q || 0.7;
    f.frequency.setValueAtTime(o.f0, t); if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur);
    g.gain.setValueAtTime(o.vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(t);
  }
  var EFECTO = {
    carta: function () { ruido({ dur: 0.07, vol: 0.25, f0: 3000, f1: 600 }); tono({ f0: 150, f1: 70, dur: 0.11, vol: 0.3 }); },
    golpe: function () { tono({ f0: 190, f1: 45, dur: 0.16, vol: 0.5 }); ruido({ dur: 0.06, vol: 0.3, f0: 1800, f1: 300 }); },
    sube: function () { tono({ tipo: 'triangle', f0: 392, dur: 0.09, vol: 0.15 }); tono({ tipo: 'triangle', f0: 587, dur: 0.15, vol: 0.15, t: 0.08 }); },
    muerte: function () { tono({ tipo: 'sawtooth', f0: 260, f1: 48, dur: 0.42, vol: 0.18 }); ruido({ dur: 0.35, vol: 0.22, f0: 1400, f1: 120 }); },
    reventon: function () { ruido({ dur: 0.7, vol: 0.6, f0: 2600, f1: 70 }); tono({ f0: 110, f1: 32, dur: 0.6, vol: 0.6 }); },
    voltio: function () { tono({ tipo: 'sawtooth', f0: 1100, f1: 240, dur: 0.16, vol: 0.1 }); ruido({ tipo: 'bandpass', q: 6, dur: 0.14, vol: 0.2, f0: 3200, f1: 1200 }); },
    sobre: function () { for (var i = 0; i < 4; i++) tono({ tipo: 'sawtooth', f0: 700 + i * 180, f1: 260, dur: 0.1, vol: 0.09, t: i * 0.07 }); ruido({ tipo: 'bandpass', q: 5, dur: 0.4, vol: 0.18, f0: 2600, f1: 900 }); },
    sello: function () { tono({ f0: 120, f1: 60, dur: 0.14, vol: 0.4 }); ruido({ dur: 0.05, vol: 0.2, f0: 900 }); },
    mueve: function () { ruido({ tipo: 'bandpass', q: 1.2, dur: 0.22, vol: 0.2, f0: 500, f1: 2200 }); },
    gana: function () { [392, 494, 587, 784].forEach(function (f, i) { tono({ tipo: 'triangle', f0: f, dur: 0.22, vol: 0.17, t: i * 0.11 }); }); },
    pierde: function () { [392, 330, 262, 196].forEach(function (f, i) { tono({ tipo: 'triangle', f0: f, dur: 0.26, vol: 0.17, t: i * 0.14 }); }); },
    no: function () { tono({ tipo: 'square', f0: 140, f1: 110, dur: 0.12, vol: 0.07 }); }
  };
  function suena(k) { if (!SON.on || !k || !EFECTO[k]) return; try { EFECTO[k](); } catch (e) {} }
  /* qué suena en cada paso de la jugada */
  function sonidoDe(e) {
    var c = String(e.corto || '');
    if (e.kind === 'golpe' || e.kind === 'resumen') return 'sello';
    if (e.kind === 'baja') return 'carta';
    if (e.kind === 'veto') return 'no';
    if (e.kind === 'muerte') return /^Ha reventado/.test(c) ? 'reventon' : 'muerte';
    if (/revienta/.test(c)) return 'reventon';
    if (/[Ss]obrevoltaje/.test(c)) return 'sobre';
    if (/−\d+ de fuerza/.test(c)) return 'golpe';
    if (e.kind === 'chute' || /Voltio/.test(c)) return 'voltio';
    if (/\+\d+ de fuerza/.test(c)) return 'sube';
    if (/se muda|manda (a|al) |se trae|devuelve/.test(c)) return 'mueve';
    return '';
  }
  function musica() {
    if (!SON.mus || document.hidden) { if (SON.audio) SON.audio.pause(); return; }
    if (!SON.audio) { try { SON.audio = new Audio(window.RN_MUSICA || 'musica/lofi-relax.mp3'); SON.audio.loop = true; SON.audio.volume = 0.16; SON.audio.preload = 'auto'; } catch (e) { return; } }
    if (SON.audio.paused) { var p = SON.audio.play(); if (p && p.catch) p.catch(function () {}); }
  }
  /* los navegadores no dejan sonar nada hasta el primer toque: ahí se arranca */
  document.addEventListener('pointerdown', function () { if (SON.on) actx(); musica(); }, true);
  document.addEventListener('visibilitychange', musica);
  function vSonido() {
    return '<button class="flaco son" data-a="son" aria-pressed="' + SON.on + '">Sonido: ' + (SON.on ? 'sí' : 'no') + '</button><button class="flaco son" data-a="mus" aria-pressed="' + SON.mus + '">Música: ' + (SON.mus ? 'sí' : 'no') + '</button>';
  }
  function hayNovedad() { return guardadito('ratas-de-neon-visto') !== VERSION; }
  function guardadito(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function guardalo(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  function mote() { return guardadito('ratas-de-neon-mote'); }   /* null: aún no se le ha preguntado */
  function quien() { var q = guardadito('ratas-de-neon-quien'); if (!q) { q = 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); guardalo('ratas-de-neon-quien', q); } return q; }
  function envia(d) {
    try {
      var m = { jugador: quien(), mote: mote() || '', version: d.version, dif: d.dif, yo: d.yo, rival: d.rival, manga: d.manga, gana: d.gana, tanteoAntes: d.tanteoAntes, muertes: d.muertes, sitios: d.sitios, final: d.final, turnos: d.turnos };
      var txt = JSON.stringify(m); if (txt.length > 9000) { m.turnos = null; txt = JSON.stringify(m); }
      window.fetch(APUNTA, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: txt, keepalive: true }).catch(function () {});
    } catch (e) {}
  }
  function fix(h) { return IMG ? h.replace(/img\/([a-z0-9_]+\.jpg)/g, function (m, n) { return IMG[n] || m; }) : h; }
  function art(k) { return 'style="background-image:url(img/c_' + k + '.jpg)"'; }
  function me() { return st.G.P[0]; }
  function handCard(uid) { var h = me().hand; for (var i = 0; i < h.length; i++) if (h[i].uid === uid) return h[i]; return null; }
  function pendIn(i) { return st.pend.filter(function (p) { return p.site === i; }).length; }
  function spent() { var t = st.chute ? D.TUNE.chute : 0; st.pend.forEach(function (p) { t += p.cost; }); return t; }
  function left() { return me().voltio + (st.sobre ? 2 : 0) - spent(); }
  /* Tony el Rata: a quién vende */
  function tonyPend() { for (var k = 0; k < st.pend.length; k++) { var c = handCard(st.pend[k].uid); if (c && c.key === 'apoderado') return st.pend[k]; } return null; }
  function candVenta(tp) {
    var out = [];
    RN.snapshot(st.G).sites.forEach(function (s, i) { s.rows[0].forEach(function (c) { out.push({ uid: c.uid, key: c.key, p: c.p, site: i }); }); });
    for (var k = 0; k < st.pend.length && st.pend[k] !== tp; k++) { var c = handCard(st.pend[k].uid); if (c) out.push({ uid: c.uid, key: c.key, p: C[c.key].pow, site: st.pend[k].site }); }
    return out;
  }
  function ventaDe(tp) {
    var cs = candVenta(tp), k, b = null;
    for (k = 0; k < cs.length; k++) if (cs[k].uid === tp.target) return cs[k];
    for (k = 0; k < cs.length; k++) if (cs[k].site === tp.site && (!b || cs[k].p < b.p)) b = cs[k];
    if (!b) for (k = 0; k < cs.length; k++) if (!b || cs[k].p < b.p) b = cs[k];
    return b;
  }
  function ventaUid() { if (st.play) return null; var tp = tonyPend(); if (!tp) return null; var v = ventaDe(tp); return v ? v.uid : null; }
  /* cartas que, si hay empate entre sus objetivos, dejan elegir al jugador */
  var ELIGE = {
    sacudidas: { titulo: '¿A quién sacude La Sacudidas?', texto: 'Hay empate entre las más fuertes de {R} en ese sitio.' },
    saltadientes: { titulo: '¿A quién le salta los dientes?', texto: 'Hay empate entre las más flojas de {R} en ese sitio.' },
    subastador: { titulo: '¿A quién remata el Tasador?', texto: 'Hay empate entre las más flojas de {R} en ese sitio.' },
    cazador: { titulo: '¿A quién caza el Deportista?', texto: 'Hay empate entre las más flojas de {R} en toda la mesa.' },
    veterana: { titulo: '¿A quién echa La Camarera?', texto: 'Hay empate entre las más fuertes de {R} en ese sitio.' },
    fiador: { titulo: '¿A quién le fía El Fiador?', texto: 'Hay empate entre tus más fuertes de ese sitio.' },
    jeta: { titulo: '¿A quién se trae el Salpicaduras?', texto: 'Hay empate entre tus más fuertes de los otros sitios.' }
  };
  function eligePend() { for (var k = st.pend.length - 1; k >= 0; k--) { var c = handCard(st.pend[k].uid); if (c && ELIGE[c.key] && st.ficha && st.ficha.t === 'elige' && st.ficha.uid === c.uid) return st.pend[k]; } return null; }
  function candElige(key, site, hasta) {
    var extra = [];
    for (var k = 0; k < st.pend.length && st.pend[k] !== hasta; k++) { var c = handCard(st.pend[k].uid); if (c && c.uid !== (hasta && hasta.uid)) extra.push({ uid: c.uid, key: c.key, o: 0, pow: C[c.key].pow, site: st.pend[k].site, mote: '', turn: st.G.turn, seq: 0, why: '' }); }
    return RN.dudas(st.G, 0, key, site, extra);
  }
  function apuntadas() { var out = []; if (st.play) return out; st.pend.forEach(function (p) { if (p.apunta !== undefined) out.push(p.apunta); }); return out; }
  function handCardKeyDe(uid) { var k = ''; RN.snapshot(st.G).sites.forEach(function (s) { s.rows.forEach(function (r) { r.forEach(function (c) { if (c.uid === uid) k = c.key; }); }); }); return k; }
  function snapNow() { var pl = st.play; return pl ? pl.evs[pl.i].snap : RN.snapshot(st.G); }
  /* quién manda en cada sitio de una foto de la mesa: 1 tú, -1 rival, 0 nadie */
  function mandos(snap) {
    return snap.sites.map(function (s, i) {
      var a = 0, b = 0; s.rows[0].forEach(function (c) { a += c.p; }); s.rows[1].forEach(function (c) { b += c.p; });
      var lead = a - b;
      if (st.G.sites[i].key === 'pozo') { var na = s.rows[0].length, nb = s.rows[1].length; lead = (!na && !nb) ? 0 : !na ? -1 : !nb ? 1 : (b - a); }
      return { a: a, b: b, w: lead > 0 ? 1 : lead < 0 ? -1 : 0 };
    });
  }

  /* ---------- inicio ---------- */
  function vBienvenida() {
    return '<div class="inicio bienvenida"><div class="portada"><div class="portada-txt"><p class="ceja">El juego de cartas · prototipo ' + VERSION + '</p><h1 class="neon">Ratas de Neón</h1></div>' +
      '<img class="tony" src="img/tony.jpg" alt="Tony el Rata señalándote desde la barra"></div>' +
      '<section class="bien"><h2>¿Primera vez por aquí?</h2><p>Tony el Rata te enseña a jugar paso a paso. Son cinco minutos y en cada paso te dice dónde tocar.</p>' +
      '<button class="gordo" data-a="tutorial">Empezar el tutorial</button><button class="enlace" data-a="tuto-no">Ya sé jugar: saltar el tutorial</button></section></div>';
  }
  function vInicio() {
    if (!guardadito('ratas-de-neon-tuto')) return vBienvenida();
    var h = '<div class="inicio"><div class="portada"><div class="portada-txt">' +
      '<p class="ceja">El juego de cartas · prototipo ' + VERSION + '</p>' +
      '<h1 class="neon">Ratas de Neón</h1>' +
      '<p class="entrada">Dos facciones, tres sitios de la torre y ocho turnos para tener al otro cogido por las pelotas. Al mejor de tres mangas.</p></div>' +
      '<img class="tony" src="img/tony.jpg" alt="Tony el Rata señalándote desde la barra"></div>' +
      '<section class="deque"><h2>De qué va</h2><ol>' +
      '<li><b>Hay tres sitios de la torre en la mesa.</b> Tú y la máquina bajáis cartas a ellos, a escondidas y a la vez.</li>' +
      '<li><b>En cada sitio manda quien sume más fuerza.</b> La fuerza es el número amarillo de cada carta.</li>' +
      '<li><b>Al acabar el turno 8, quien mande en dos sitios, gana.</b> No hace falta ganar los tres.</li>' +
      '<li><b>Las cartas se pagan en Voltios,</b> el número azul. Cada turno tienes uno más que el anterior, hasta 6.</li>' +
      '<li><b>La partida es al mejor de tres mangas.</b> En cada manga cambian los tres sitios y te tocan 12 cartas al azar de las 18 de tu facción.</li></ol>' +
      '<p class="aviso">Lo demás te lo va contando Tony el Rata mientras juegas. Es una prueba: tres facciones de cinco y números por afinar.</p></section>' +
      '<p class="pregunta">¿Con quién vas?</p><div class="bandos">';
    ['C', 'O', 'A'].forEach(function (f) {
      h += '<button class="bando f-' + f + '" data-a="fac" data-f="' + f + '" aria-pressed="' + (st.fac === f) + '"><span class="retrato" ' + art(F[f].art) + '></span><span class="bt"><i>' + esc(F[f].lema) + '</i><b>' + esc(F[f].name) + '</b><span>' + esc(F[f].blurb) + '</span></span></button>';
    });
    h += '</div><div class="rival-pick"><span>La máquina lleva:</span>';
    ['C', 'O', 'A'].forEach(function (f) { h += '<button class="chip" data-a="riv" data-f="' + f + '" aria-pressed="' + (st.riv === f) + '">' + esc(F[f].name) + '</button>'; });
    h += '</div>' + (st.buscando ? '<p class="buscando">Mirando si dejaste una partida a medias…</p>' : '') + '<div class="rival-pick"><span>Dificultad:</span>';
    ['facil', 'normal', 'dificil', 'cabron'].forEach(function (k) { h += '<button class="chip" data-a="dif" data-d="' + k + '" aria-pressed="' + (st.dif === k) + '">' + DIF[k].n + '</button>'; });
    h += '<span class="dif-txt">' + DIF[st.dif].t + '</span>';
    h += '</div>';
    h += '<p class="sonidos">' + vSonido() + '</p>';
    h += '<p class="aldia"><button class="enlace" data-a="novedades">' + (hayNovedad() ? '<b class="nuevo">Nuevo</b> ' : '') + 'Actualizado el ' + NOVEDADES[0].cuando.replace(' · ', ', a las ') + ' · ver qué ha cambiado</button></p>';
    if (APUNTA) h += '<p class="apunte">Esta versión de prueba apunta tus partidas, sin nombres, para afinar el juego.' + (mote() !== null ? ' <button class="enlace" data-a="mote">' + (mote() ? 'Tu mote: ' + esc(mote()) : 'Sin mote') + ' · cambiar</button>' : '') + '</p>';
    h += '<div class="fila-botones">' + (guardadito('ratas-de-neon-tuto') ? '<button class="gordo" data-a="empezar">Bajar a la mesa</button><button class="flaco" data-a="tutorial">Tutorial: aprende con Tony</button>'
      : '<button class="gordo" data-a="tutorial">Aprende con Tony · 5 min</button><button class="flaco" data-a="empezar">Ya sé jugar: a la mesa</button>') +
      '<button class="flaco" data-a="reglas">Todas las reglas</button><button class="flaco" data-a="cartas">Ver las cartas</button></div></div>';
    return h;
  }

  var DIF = {
    facil: { n: 'Fácil', t: 'La máquina va medio dormida, no se chuta ni se sobrevolta, y tú empiezas cada manga con una carta de más.' },
    normal: { n: 'Normal', t: 'La máquina hace bien las cuentas, pero no se huele lo que vas a bajar.' },
    dificil: { n: 'Difícil', t: 'La máquina se imagina lo que puedes llevar en la mano (no te la mira) y juega contando con ello.' },
    cabron: { n: 'Cabrón', t: 'Como en Difícil, y encima la máquina empieza cada manga con una carta de más.' }
  };
  /* ---------- diario: cada manga jugada se guarda para poder repasarla ---------- */
  var dbP = null, diario = null;
  function base() {
    if (!dbP) { try { dbP = (!INV && window.claude && window.claude.use) ? Promise.resolve(window.claude.use('db')).catch(function () { return null; }) : Promise.resolve(null); } catch (e) { dbP = Promise.resolve(null); } }
    return dbP;
  }
  function claves(a) { return a.map(function (c) { return c.key; }); }
  function fuerzas(snap) { return snap.sites.map(function (s) { var a = 0, b = 0; s.rows[0].forEach(function (c) { a += c.p; }); s.rows[1].forEach(function (c) { b += c.p; }); return 'yo ' + a + ' · rival ' + b; }); }
  function abreDiario() {
    var G = st.G;
    diario = { id: 'm' + Date.now(), cuando: new Date().toISOString(), version: VERSION, manga: st.match.n, tanteoAntes: 'tú ' + st.match.yo + ' · rival ' + st.match.el, completa: true, dif: st.dif,
      yo: st.fac, rival: st.riv, sitios: G.sites.map(function (s) { return s.key; }),
      miMazo: claves(G.P[0].hand.concat(G.P[0].deck)), suMazo: claves(G.P[1].hand.concat(G.P[1].deck)), turnos: [] };
  }
  function apunta(G, mine, suya, sobraba) {
    if (!diario) return;
    function jug(P, pl) { return (pl.cards || []).map(function (c) { var h = null; P.hand.forEach(function (x) { if (x.uid === c.uid) h = x; }); return h ? h.key + '>' + c.site + (c.target !== undefined ? '(elige)' : '') : '?'; }); }
    function chu(p, pl) { var out = []; (pl.chutes || []).forEach(function (u) { G.sites.forEach(function (s) { s.rows[p].forEach(function (c) { if (c.uid === u) out.push(c.key); }); }); }); return out; }
    diario.turnos.push({ t: G.turn, primero: G.first === 0 ? 'yo' : 'rival', voltio: G.P[0].voltio, suVoltio: G.P[1].voltio, sobraba: sobraba, mano: claves(G.P[0].hand), suMano: G.P[1].hand.length,
      yo: jug(G.P[0], mine), rival: jug(G.P[1], suya), sobre: !!mine.sobre, suSobre: !!suya.sobre, chute: chu(0, mine), suChute: chu(1, suya) });
  }
  function cierraDiario() {
    var G = st.G, d = diario; if (!d || !G.over) return; diario = null;
    d.turnos.forEach(function (t, i) { if (t.despues === undefined) t.despues = null; });
    d.gana = G.result.winner === 0 ? 'yo' : G.result.winner === 1 ? 'rival' : 'empate';
    d.cronica = G.log.map(function (e) { return 'T' + e.turn + ' ' + (e.who === 0 ? 'yo' : e.who === 1 ? 'rival' : 'torre') + ': ' + e.text.slice(0, 220); }).join('\n'); d.final = fuerzas(RN.snapshot(G)); d.muertes = G.deaths;
    if (APUNTA && mote() !== null) envia(d);   /* solo quien ya ha visto el aviso y la pregunta del mote */
    st.guardado = 'guardando';
    base().then(function (db) { if (!db) throw new Error('sin base de datos'); return db.doc('partidas/' + d.id).set(d).catch(function (e) { var corto = JSON.parse(JSON.stringify(d)); corto.cronica = ''; corto.aviso = 'sin crónica: ' + String((e && e.message) || e).slice(0, 80); return db.doc('partidas/' + d.id).set(corto); }); })
      .then(function () { st.guardado = 'ok'; if (st.modal === 'final') render(); })
      .catch(function (e) { st.guardado = 'fallo: ' + String((e && e.message) || e).slice(0, 90); if (st.modal === 'final') render(); });
  }

  /* ---------- mesa ---------- */
  var ACTOR = -1;
  /* quién actúa en el paso que se está viendo: la carta que baja, o la que nombra la frase al empezar */
  function actorDe(e, snap) {
    var ak = e.kind === 'baja' || e.kind === 'chute' ? e.key : '', uid = -1, nota = -1;
    if (!ak && !e.kind) { var t0 = String(e.corto || e.text || ''); Object.keys(C).forEach(function (k) { if (t0.indexOf(C[k].name) === 0 && (!ak || C[k].name.length > C[ak].name.length)) ak = k; }); }
    if (!ak || !snap || !snap.sites) return -1;
    snap.sites.forEach(function (s, si) { s.rows.forEach(function (r, o) { r.forEach(function (c) {
      if (c.key !== ak || ((e.who === 0 || e.who === 1) && o !== e.who)) return;
      var n = (e.hl && e.hl.indexOf(c.uid) >= 0 ? 2 : 0) + (si === e.site ? 1 : 0);
      if (n > nota) { nota = n; uid = c.uid; }
    }); }); });
    return uid;
  }
  function mini(c, o) {
    var d = C[c.key], cls = 'mini f-' + d.fac + (st.play && c.uid === ACTOR && !o.ido && !o.pend && !o.tapada ? ' actua' : '') + (o.pend || o.tapada ? ' pend' : '') + (o.tapada ? ' tapada' : '') + (o.hl ? ' hl' : '') + (o.ido ? ' ' + o.ido : '') + (c.uid === ventaUid() ? ' venta' : '') + (apuntadas().indexOf(c.uid) >= 0 ? ' apuntada' : '') + (!st.play && !o.pend && c.uid === st.chute ? ' chutada' : '') + (c.key === 'estiron' && !o.pend && c.p + (!st.play && c.uid === st.chute ? 1 : 0) >= D.TUNE.burst - 1 ? ' apunto' : '');
    return '<button class="' + cls + '" ' + art(c.key) + ' data-a="mini" data-uid="' + c.uid + '" data-key="' + c.key + '"' + (o.pend ? ' data-pend="1"' : '') + ' aria-label="' + esc(d.name) + ', fuerza ' + c.p + '">' +
      '<b>' + c.p + '</b>' + (o.delta ? '<i class="delta ' + (o.delta > 0 ? 'mas' : 'menos') + '">' + (o.delta > 0 ? '+' : '−') + Math.abs(o.delta) + '</i>' : '') + '<span' + (!c.mote && d.mini.length > 9 ? ' class="lg"' : '') + '>' + esc(c.mote ? c.mote.charAt(0).toUpperCase() + c.mote.slice(1) : d.mini) + '</span></button>';
  }
  /* durante la crónica se compara con el paso anterior: la carta que se va se queda marcada en su sitio
     y la que cambia de fuerza enseña cuánto */
  /* durante la crónica: tus cartas de este turno que aún no se han destapado siguen a la vista en su sitio */
  function tapadasEn(i) {
    var pl = st.play, out = []; if (!pl || !pl.tapadas || pl.evs[pl.i].kind === 'golpe') return out;
    pl.tapadas.forEach(function (t) {
      if (t.site !== i) return; var vista = false;
      for (var j = 0; j <= pl.i && j < pl.evs.length && !vista; j++) {
        var e = pl.evs[j]; if (e.kind === 'golpe') continue;
        if (e.kind !== 'orden' && e.who === 0 && e.key === t.key) vista = true;
        else if (e.snap && e.snap.sites) e.snap.sites.forEach(function (s) { s.rows[0].forEach(function (c) { if (c.uid === t.uid) vista = true; }); });
      }
      if (!vista) out.push(t);
    });
    return out;
  }
  /* lo que le quitaron a una carta que ha muerto en este turno, para enseñarlo encima aunque ya no esté */
  function danoDe(uid) { var pl = st.play, d = 0; if (pl) pl.evs.forEach(function (e, n) { if (n <= pl.i && e.kind === 'muerte' && e.muerto === uid && e.dano) d = e.dano; }); return d; }
  function fila(cards, who, hl, pend, antes, vivas, fuerzaAntes, tapadas) {
    var h = '<div class="fila ' + (who === 1 ? 'suya' : 'mia') + '">', puestas = {}, n = 0;
    function una(c) { var d = fuerzaAntes && fuerzaAntes[c.uid] !== undefined ? c.p - fuerzaAntes[c.uid] : 0; h += mini(c, { hl: hl.indexOf(c.uid) >= 0, delta: d }); puestas[c.uid] = 1; n++; }
    (antes || []).forEach(function (a) {
      var sigue = null; cards.forEach(function (c) { if (c.uid === a.uid) sigue = c; });
      if (sigue) una(sigue); else { var seva = vivas && vivas[a.uid]; h += mini(a, { ido: seva ? 'mudado' : 'ido', delta: seva ? 0 : -danoDe(a.uid) }); n++; }
    });
    cards.forEach(function (c) { if (!puestas[c.uid]) una(c); });
    (pend || []).forEach(function (p) { var c = handCard(p.uid); if (!c) return; h += mini({ uid: c.uid, key: c.key, o: 0, p: C[c.key].pow, mote: '' }, { pend: true }); n++; });
    (tapadas || []).forEach(function (t) { if (!C[t.key]) return; h += mini({ uid: t.uid, key: t.key, o: 0, p: C[t.key].pow, mote: '' }, { tapada: true }); n++; });
    if (!n) h += '<span class="nadie">' + (who === 1 ? rv().Los + ' no tienen a nadie aquí' : 'No tienes a nadie aquí') + '</span>';
    return h + '</div>';
  }
  /* crónica enfocada (teléfono): qué pasa y por qué, en dos líneas, dentro del sitio donde pasa */
  function primera(t) { var m = String(t || '').match(/^.*?[.!?](?=\s|$)/); return m ? m[0] : String(t || ''); }
  function detalle() { return !!st.detalle && !tutoOn(); }
  /* el zoom al sitio solo con la lupa puesta: lo normal es ver la mesa entera */
  function enfocado() { var pl = st.play; return !!(pl && tel() && detalle() && pl.evs[pl.i] && pl.evs[pl.i].site >= 0); }
  /* los pasos que se enseñan: en teléfono, fuera «quién juega primero» y el resumen viejo cuando hay vista final; en ordenador, fuera la vista final */
  function pasosVis(pl) { var hay = pl.evs.some(function (e) { return e.kind === 'golpe'; }), a = []; pl.evs.forEach(function (e, n) { if (tel() ? !(hay && (e.kind === 'orden' || e.kind === 'resumen')) : e.kind !== 'golpe') a.push(n); }); return a; }
  function esResumen() { var pl = st.play; return !!(pl && tel() && pl.evs[pl.i] && pl.evs[pl.i].kind === 'resumen' && pl.evs[pl.i].res); }
  var LUPA = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M15 15l6.5 6.5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
  function lupa() { var on = detalle(); return '<button class="lupa' + (on ? ' on' : '') + '" data-a="largo" aria-pressed="' + on + '">' + LUPA + '<span>' + (on ? 'Menos' : 'Más detalles') + '</span></button>'; }
  /* las cartas que intervienen en un paso (la que actúa y las resaltadas), para explicar el porqué en «Más detalles» */
  function implicadas(e) {
    var pl = st.play, ks = [], vistos = {}, prev = pl.i > 0 ? pl.evs[pl.i - 1].snap : null;
    function pon(k, o) { if (!vistos[k + o]) { vistos[k + o] = 1; ks.push({ k: k, o: o }); } }
    function mira(snap) { if (snap && snap.sites) snap.sites.forEach(function (s) { s.rows.forEach(function (r, o) { r.forEach(function (c) { if (e.hl.indexOf(c.uid) >= 0) pon(c.key, o); }); }); }); }
    if (e.key && (e.who === 0 || e.who === 1)) pon(e.key, e.who);
    mira(e.snap); mira(prev);
    return ks.slice(0, 4);
  }
  /* lo importante de cada frase, en color: rojo lo que se pierde o muere, verde lo que se gana, azul los Voltios */
  /* el otro bando se llama por su facción («los Orcos»); si los dos llevan la misma, «los otros Orcos» */
  function rv() {
    var G = st.G, a = G ? G.P[0].fac : st.fac, b = G ? G.P[1].fac : st.riv, n = F[b] ? F[b].name : 'rivales', los = !F[b] ? 'los rivales' : a === b ? (F[b].otros || 'los otros ' + n) : (F[b].los || 'los ' + n);
    return { los: los, Los: los.charAt(0).toUpperCase() + los.slice(1), corto: a === b ? 'Rival' : n };
  }
  function lados(h) { return h; }
  /* lo que hay que leer de un vistazo en una carta va entre asteriscos en su texto: aquí se pone en negrita */
  function efecto(h) { return h.replace(/\*([^*]+)\*/g, '<strong class="ef">$1</strong>'); }
  function signos(h) { return h.replace(/([+−]\d+ de fuerza|[+−]\d+ Voltios?)/g, function (m) { return '<em class="' + (m.charAt(0) === '+' ? 'pos' : 'neg') + '">' + m + '</em>'; }); }
  function haceHtml(k, o) { D.RIV = rv().los; return signos(efecto(esc(D.hace(k, o)))); }
  /* las reglas, dichas una sola vez: valen para la ventana de reglas y para la lupa de «Más detalles» */
  var REGLA = {
    sobre: ['El sobrevoltaje', 'Una vez por manga: +2 Voltios para ese turno. Luego se devuelven: el turno siguiente, −2 Voltios. En el último turno no hay siguiente, así que lo paga con −3 de fuerza tu carta más fuerte de las que bajes ese turno.'],
    dosis: ['La dosis', 'El Tabique y El Mueve-vigas cuestan cada turno −1 Voltio a quien los ha bajado. Se cobra sola al empezar el turno. Si ese turno no le queda Voltio, revientan: mueren y hacen −2 de fuerza a todas las cartas de su sitio.'],
    cepa: ['Morir y cobrar', 'La carta que se queda con fuerza 0, muere. Por cada carta tuya que muera, La Cepa te paga el muerto: +1 Voltio el turno siguiente. Por las cartas de los Orcos no paga, porque no entregan a sus muertos, y en el último turno tampoco.'],
    chute: ['El chute', 'Una vez por turno: pagas ' + D.TUNE.chute + ' Voltios y una carta tuya que ya esté en la mesa se lleva +1 de fuerza. Se aplica antes de que entren las cartas del turno.'],
    orden: ['Quién juega primero', 'Primero actúan las cartas del que va ganando y luego las del otro. Si vais empatados, se echa a suertes.']
  };
  function reglasDe(e) {
    var t = (e.text || '') + ' ' + (e.corto || ''), r = [], s = e.site >= 0 && st.G.sites[e.site] ? SI[st.G.sites[e.site].key] : null;
    if (/sobrevoltaje/i.test(t)) r.push(REGLA.sobre);
    if (/dosis/i.test(t)) r.push(REGLA.dosis);
    if (e.kind === 'chute') r.push(REGLA.chute);
    if (e.kind === 'orden') r.push(REGLA.orden);
    if (s && e.kind !== 'baja' && ((e.who !== 0 && e.who !== 1) || t.toLowerCase().indexOf(s.name.replace(/^(El|La|Los|Las|Un|Una) /, '').toLowerCase()) >= 0)) r.push(['La norma ' + (/^El /.test(s.name) ? 'del ' + s.name.slice(3) : 'de ' + s.name), s.rule]);
    if (!r.length && ((e.kind === 'muerte' && e.who === 0) || /paga el muerto/i.test(t))) r.push(REGLA.cepa);
    return r.slice(0, 2);
  }
  function aNom(n) { return /^El /.test(n) ? 'al ' + n.slice(3) : 'a ' + n; }
  /* NORMA: lo que quita, con su signo y en rojo («−3 de fuerza»); lo que da, en verde («+2 de fuerza», «+1 Voltio»); los Voltios sin signo, en azul */
  function colores(h) {
    return h
      .replace(/([+−]\d+ de fuerza|[+−]\d+ Voltios?)/g, function (m) { return '<em class="' + (m.charAt(0) === '+' ? 'pos' : 'neg') + '">' + m + '</em>'; })
      .replace(/(^|[^+−\d>])(\d+ Voltios?)/g, '$1<em class="volt">$2</em>')
      .replace(/(^|[\s(])(palman?|mueren?|matan?|revientan?)(?![\wáéíóúñ])/g, '$1<em class="neg">$2</em>');
  }
  function resalta(t) { return colores(esc(t)); }
  function relatoCorto(e) {
    var d = e.key ? C[e.key] : null, t = '', tono = '', c = String(e.corto || primera(e.text)).split('\n'), largo = detalle(), cuerpo;
    if (e.kind === 'muerte' && d) { t = d.name + ' palma'; tono = e.who === 0 ? 'malo' : 'bueno'; }
    else if (e.kind === 'baja' && d) { t = (e.who === 0 ? 'Bajas ' : rv().Los + ' bajan ') + aNom(d.name); c = e.who === 0 && !tutoOn() ? [] : ['\u0001'];
      if (tutoOn() && e.snap && e.site >= 0) { var ms = mandos(e.snap)[e.site], lin = 'Fuerza ' + d.pow + '. ' + (e.who === 0 ? 'Tu número en este sitio pasa a ' + ms.a + '.' : 'El número de ' + rv().los + ' en este sitio pasa a ' + ms.b + '.'); c = turnoVisto() >= 3 ? ['\u0001', lin] : [lin]; } }
    else if (e.kind === 'veto' && d) { t = d.name + ' no baja'; tono = e.who === 0 ? 'malo' : 'bueno'; }
    if (largo) {
      var rs = reglasDe(e), sob = /sobrevoltaje/i.test(e.text || '');
      cuerpo = rs.map(function (r) { return '<p class="mas regla"><b class="cn">La regla · ' + esc(r[0]) + ':</b> ' + lados(resalta(r[1])) + '</p>'; }).join('') +
        (sob ? '' : implicadas(e).map(function (x) { return '<p class="mas"><b class="cn">' + esc(C[x.k].name) + (x.o === 1 ? ' (de ' + esc(rv().los) + ')' : ' (tuya)') + ':</b> ' + haceHtml(x.k, x.o) + (x.k === e.key && C[x.k].nota ? ' ' + esc(C[x.k].nota) : '') + '</p>'; }).join('')) +
        '<p class="largo' + (rs.length || !sob ? ' cola' : '') + '">' + esc(e.text) + '</p>';
    }
    else { var pinta = function (x) { return x === '\u0001' ? haceHtml(e.key, e.who) : resalta(x); }; cuerpo = (c.length ? '<p' + (c[0] === '\u0001' ? ' class="hz"' : '') + '>' + pinta(c[0]) + '</p>' : '') + c.slice(1).map(function (x) { return '<p class="mas">' + pinta(x) + '</p>'; }).join(''); }
    return '<div class="relato ' + (e.who === 0 ? 'mio' : e.who === 1 ? 'suyo' : 'torre') + (tono ? ' ' + tono : '') + (largo ? ' abierto' : '') + '"><span class="rq">' + (e.who === 0 ? 'Tú' : e.who === 1 ? esc(rv().corto) : 'La torre') + (e.site >= 0 && st.G.sites[e.site] ? ' · ' + esc(SI[st.G.sites[e.site].key].name) : '') + '</span>' +
      (t ? '<b>' + esc(t) + '</b>' : '') + cuerpo + '<div class="rpie">' + lupa() + '</div></div>';
  }
  /* el resumen de Tony al acabar el turno, en corto: quién manda, una pulla y los Voltios que vienen */
  function vResumenTel() {
    var pl = st.play, e = pl.evs[pl.i], r = e.res, nn = r.nn, mm = r.mm, largo = detalle(), lista = '';
    if (largo && e.lineas) { e.lineas.forEach(function (l) { lista += '<li class="q' + (l.q === 0 ? 0 : l.q === 1 ? 1 : 2) + ' ' + l.t + '"><span>' + (l.t === 'baja' ? '<b>' + (l.q === 0 ? 'Tú bajas' : esc(rv().Los) + ' bajan') + '</b> ' : '') + lados(resalta(l.txt)) + '</span></li>'; }); lista = '<ul class="tg-l">' + lista + '</ul>'; }
    var tit = nn > mm ? 'Mandas tú' : mm > nn ? 'Tú no mandas, pringao' : nn ? 'Mandáis los dos' : 'Aquí no manda nadie';
    var los = rv().los, Los = rv().Los;
    var P = nn > mm ? ['Vas ganando, ' + nn + ' a ' + mm + '. No te confíes.', 'Mandas tú, ' + nn + ' a ' + mm + '. Aprovecha, que dura poco.', 'Vas por delante, ' + nn + ' a ' + mm + '. Que no se te suba.']
      : mm > nn && !nn ? ['No mandas en ningún sitio, pringao.', 'Cero sitios. Así no te fía ni tu madre.', 'Ni un sitio. La Cepa ya te está tomando medidas.']
      : mm > nn ? ['Vas perdiendo, ' + nn + ' a ' + mm + '. Espabila, piltrafa.', 'Mandan ' + los + ', ' + mm + ' a ' + nn + '. Das pena hasta en el Sumidero.', 'Vas por detrás, ' + nn + ' a ' + mm + '. Así no te fía ni tu madre.']
      : nn ? ['Empate a ' + nn + '. El sitio que queda decide.', 'Empate a ' + nn + '. Aquí sobra uno de los dos.'] : ['Aquí no manda nadie. A ver quién se anima.'];
    var chips = r.ultimo ? '' : '<span class="rchip v">' + r.voltio + (r.voltio === 1 ? ' Voltio' : ' Voltios') + ' el turno siguiente</span>' +
      (r.got ? '<span class="rchip mas">+' + r.got + ' extra</span>' : '') + (r.owed ? '<span class="rchip menos">−' + r.owed + ' que debías</span>' : '') + (r.dosis ? '<span class="rchip menos">−' + r.dosis + ' en dosis</span>' : '');
    var cabeza = tutoOn() || !r.titular ? '<span class="rq">Tony el Rata</span><b>' + tit + ' <i>' + nn + ' a ' + mm + '</i></b>'
      : '<span class="rq">Turno ' + r.turnoJugado + ' · lo cuenta Tony</span><b class="titu">' + esc(r.titular) + '</b>';
    return '<div class="tres ' + (nn > mm ? 'bueno' : mm > nn ? 'malo' : '') + '" data-a="sigue" role="button" tabindex="0"><div class="tres-cara" style="background-image:url(img/tonycara.jpg)"></div><div class="tres-txt">' + cabeza +
      (largo ? (lista || '<p class="largo">' + esc(e.text) + '</p>')
        : tutoOn() ? '<p>' + (nn > mm ? 'Vas por delante: mandas en ' + nn + (nn === 1 ? ' sitio' : ' sitios') + ' y ' + los + ' en ' + mm + '.' : mm > nn ? 'Vas por detrás: ' + los + ' mandan en ' + mm + (mm === 1 ? ' sitio' : ' sitios') + ' y tú en ' + nn + '. Quedan turnos.' : 'Vais empatados a sitios.') + '</p><div class="rchips">' + chips + '</div>'
        : '<p class="comova">' + esc(P[(r.turno || 0) % P.length]) + '</p>') +
      '<div class="rpie">' + lupa() + '</div></div></div>';
  }
  /* ---------- el titular: lo más sonado del turno (o de la manga), dicho como en el periódico del barrio ---------- */
  /* el nombre de un sitio dentro de una frase: a los que no llevan artículo se les pone */
  function elSitio(n) { return /^(El|La|Los|Las|Un|Una) /.test(n) ? n : (/^Muelles/.test(n) ? 'los ' : 'la ') + n; }
  function muerteDicha(e, pasado) {
    var G = st.G, n = C[e.key].name, c = String(e.corto || '').split('\n')[0], m, s = e.site >= 0 && G.sites[e.site] ? elSitio(SI[G.sites[e.site].key].name) : '';
    function v(pres, pas) { return pasado ? pas : pres; }
    if (/^Tony el Rata le vende/.test(c)) return 'Tony el Rata ' + v('vende ', 'vendió ') + aNom(n);
    if (/^Ha reventado/.test(c)) return n + v(' revienta', ' reventó') + (s ? ' en ' + s : '');
    if (/^Los rodillos/.test(c)) return 'La Picadora se ' + v('traga ', 'tragó ') + aNom(n);
    if (/^El Bloque:/.test(c)) return n + v(' entra en El Bloque y no sale', ' entró en El Bloque y no salió');
    if (/^Las esporas/.test(c)) return 'Las esporas se ' + v('comen ', 'comieron ') + aNom(n);
    if (/^El ácido/.test(c)) return 'El ácido ' + v('deshace ', 'deshizo ') + aNom(n);
    if (/^El reventón de al lado/.test(c)) return 'El reventón se ' + v('lleva ', 'llevó ') + aNom(n);
    if (/^Entra después del Carnes/.test(c)) return 'El Carnes ' + v('acaba con ', 'acabó con ') + n;
    if (/le da caza/.test(c)) return 'El Deportista ' + v('caza ', 'cazó ') + aNom(n);
    if (/le remata/.test(c)) return 'El Tasador ' + v('remata ', 'remató ') + aNom(n);
    if ((m = /^(.+?): −\d+ de fuerza/.exec(c))) return m[1] + v(' se carga ', ' se cargó ') + aNom(n);
    return n + v(' palma', ' palmó');
  }
  function esMuerte(e) { return e.kind === 'muerte' && e.key && C[e.key]; }
  function titularTurno(L, antes, fin) {
    var G = st.G, M = L.filter(esMuerte), k, t = '';
    var venta = M.filter(function (e) { return /^Tony el Rata le vende/.test(e.corto || ''); })[0];
    var rev = M.filter(function (e) { return /^Ha reventado/.test(e.corto || ''); })[0];
    var salp = M.filter(function (e) { return /^El reventón de al lado/.test(e.corto || ''); }).length;
    if (rev) return muerteDicha(rev) + (salp ? ' y se lleva ' + (salp === 1 ? 'a otra' : 'a otras ' + salp) + ' por delante' : '');
    if (venta) return muerteDicha(venta);
    if (M.length >= 3) return 'Carnicería: palman ' + M.length + ' cartas';
    if (M.length === 2) return 'Caen ' + C[M[0].key].name + ' y ' + C[M[1].key].name;
    if (M.length === 1) return muerteDicha(M[0]);
    var a = antes ? mandos(antes) : null, b = mandos(fin), gano = [], pierdo = [];
    b.forEach(function (x, i) { var w0 = a ? a[i].w : 0, n = elSitio(SI[G.sites[i].key].name); if (x.w === 1 && w0 !== 1) gano.push(n); if (x.w === -1 && w0 !== -1) pierdo.push({ n: n, era: w0 === 1 }); });
    if (gano.length && pierdo.length) return 'Te quedas con ' + gano[0] + ' y pierdes ' + pierdo[0].n;
    if (gano.length) return 'Te quedas con ' + gano.join(' y con ');
    if (pierdo.length) return rv().Los + (pierdo[0].era ? ' te quitan ' : ' se quedan con ') + pierdo.map(function (x) { return x.n; }).join(' y ');
    for (k = 0; k < L.length; k++) { t = String(L[k].corto || '').split('\n')[0]; if (/ manda (a|al) .+ a /.test(t)) return t.replace(/\.$/, ''); }
    for (k = 0; k < L.length; k++) if (L[k].kind === 'veto' && L[k].key && C[L[k].key]) return C[L[k].key].name + ' se queda sin entrar';
    var gorda = null; L.forEach(function (e) { if (e.kind === 'baja' && e.key && C[e.key] && C[e.key].cost >= 5 && (!gorda || C[e.key].cost > C[gorda.key].cost)) gorda = e; });
    if (gorda) return (gorda.who === 0 ? 'Sacas ' : rv().Los + ' sacan ') + aNom(C[gorda.key].name);
    return ['Turno tranquilo. Demasiado', 'Nadie palma. Qué raro', 'Aquí no ha pasado nada. De momento'][G.turn % 3];
  }
  function titularManga() {
    var G = st.G, r = G.result, M = G.log.filter(esMuerte), fin = RN.snapshot(G), mm = mandos(fin), k;
    var rev = M.filter(function (e) { return /^Ha reventado/.test(e.corto || ''); });
    var venta = M.filter(function (e) { return /^Tony el Rata le vende/.test(e.corto || ''); });
    for (k = 0; k < rev.length; k++) { var salp = M.filter(function (e) { return e.turn === rev[k].turn && /^El reventón de al lado/.test(e.corto || ''); }).length; if (salp) return muerteDicha(rev[k], true) + ' y se llevó ' + (salp === 1 ? 'a otra' : 'a otras ' + salp) + ' por delante'; }
    if (venta.length) return muerteDicha(venta[venta.length - 1], true);
    if (r.byMargin) return 'Empate a sitios: la manga se decidió por fuerza';
    var justo = null; mm.forEach(function (x, i) { var d = Math.abs(x.a - x.b); if (G.sites[i].key !== 'pozo' && x.w && d <= 2 && (!justo || d < justo.d)) justo = { d: d, n: elSitio(SI[G.sites[i].key].name) }; });
    if (justo) return justo.n.charAt(0).toUpperCase() + justo.n.slice(1) + (/^(los|Los|las|Las) /.test(justo.n) ? ' se decidieron por ' : ' se decidió por ') + justo.d + ' de fuerza';
    if (rev.length) return muerteDicha(rev[0], true);
    if (M.length >= 5) return 'Carnicería en la torre: ' + M.length + ' muertos';
    var gorda = null; fin.sites.forEach(function (s) { s.rows.forEach(function (row) { row.forEach(function (c) { if (!gorda || c.p > gorda.p) gorda = c; }); }); });
    if (gorda && gorda.p >= 12) return C[gorda.key].name + ' acabó con fuerza ' + gorda.p;
    if (M.length) return muerteDicha(M[M.length - 1], true);
    return 'Ni un muerto en toda la manga. Qué vergüenza';
  }
  function esGolpe() { var pl = st.play; return !!(pl && tel() && pl.evs[pl.i] && pl.evs[pl.i].kind === 'golpe'); }
  /* nada más jugar el turno: cómo ha quedado la mesa y qué ha pasado, todo de una vez */
  function vGolpeTel() {
    var e = st.play.evs[st.play.i], r = e.res, h = '';
    e.lineas.forEach(function (l) {
      h += '<li class="q' + (l.q === 0 ? 0 : l.q === 1 ? 1 : 2) + ' ' + l.t + '">' + (l.k && C[l.k] ? '<span class="th" ' + art(l.k) + '></span>' : '<span class="th sin"></span>') +
        '<span>' + (l.t === 'baja' ? '<b>' + (l.q === 0 ? 'Tú bajas' : esc(rv().Los) + ' bajan') + '</b> ' + esc(l.txt) : esc(l.txt)) + '</span></li>';
    });
    var tit = r.nn > r.mm ? 'Mandas tú' : r.mm > r.nn ? 'Tú no mandas, pringao' : r.nn ? 'Mandáis los dos' : 'Aquí no manda nadie';
    var chips = r.ultimo ? '' : '<span class="rchip v">' + r.voltio + (r.voltio === 1 ? ' Voltio' : ' Voltios') + ' el turno siguiente</span>' + (r.got ? '<span class="rchip mas">+' + r.got + ' extra</span>' : '') + (r.owed ? '<span class="rchip menos">−' + r.owed + ' que debías</span>' : '') + (r.dosis ? '<span class="rchip menos">−' + r.dosis + ' en dosis</span>' : '');
    return '<div class="tgolpe"><div class="tg-cab"><b>Turno ' + r.turnoJugado + ': así queda</b><span>' + (e.pri === 0 ? 'Has jugado tú primero' : 'Han jugado primero ' + rv().los) + '</span></div>' +
      '<ul class="tg-l">' + h + '</ul>' +
      '<div class="tg-res ' + (r.nn > r.mm ? 'bueno' : r.mm > r.nn ? 'malo' : '') + '"><b>' + tit + ' <i>' + r.nn + ' a ' + r.mm + '</i></b>' + chips + '</div>' +
      '<div class="tg-bot"><button class="gordo" data-a="sigue">Verlo paso a paso</button><button class="gordo salta" data-a="salta">Saltar explicación</button></div></div>';
  }
  /* un paso que no ocurre en ningún sitio (un sobrevoltaje, por ejemplo): misma tarjeta y mismos botones que los demás */
  function pasoSuelto() { var pl = st.play, e = pl && pl.evs[pl.i]; return !!(e && tel() && pl.evs[0].kind === 'golpe' && e.kind !== 'orden' && e.kind !== 'golpe'); }
  function vSueltoTel() {
    var e = st.play.evs[st.play.i];
    return '<div class="tres" data-a="sigue" role="button" tabindex="0"><div class="tres-cara" style="background-image:url(img/tonycara.jpg)"></div><div class="tres-txt"><span class="rq">' + (e.who === 0 ? 'Tú' : e.who === 1 ? esc(rv().corto) : 'La torre') + '</span><p>' + esc(String(e.corto || e.text).split('\n')[0]) + '</p></div></div>';
  }
  function vPasoTel() {
    var pl = st.play, e = pl.evs[pl.i], vis = pasosVis(pl), k = Math.max(0, vis.indexOf(pl.i)), fin = k === vis.length - 1, tuto = tutoOn();
    var caja = enfocado() ? '' : (e.kind === 'golpe' || e.kind === 'resumen') && e.res ? vResumenTel() : relatoCorto(e);
    var Tv = tuto ? TUTO[turnoVisto()] : null, hint = Tv && k === 0 && Tv.viendo ? '<p class="tp-tony">' + esc(Tv.viendo) + '</p>' : '';
    var bot = tuto ? '<button class="gordo tsigue" data-a="sigue">Seguir</button>'
      : '<div class="tp-toca" data-a="sigue" role="button" tabindex="0"><i></i><span>' + (fin ? 'Toca para seguir jugando' : 'Toca para seguir') + '</span></div>' + (fin ? '' : '<button class="gordo salta" data-a="salta">Saltar explicación</button>');
    return '<div class="tpaso">' + hint + caja + '<div class="tp-bot">' + bot + '</div><span class="tpie-n">' + (fin ? 'Así queda el turno' : 'Paso ' + (k + 1) + ' de ' + (vis.length - 1)) + (tuto ? '' : ' · toca una carta para verla en grande') + '</span></div>';
  }
  function vPieCronica() {
    var pl = st.play;
    if (tutoOn()) { var Tv = TUTO[turnoVisto()], v = Tv && pl.i <= 2 ? Tv.viendo : ''; return '<div class="tpie ttpie">' + (v ? '<p>' + esc(v) + '</p>' : '') + '<button class="gordo tsigue" data-a="sigue">Seguir</button></div>'; }
    var hay = pl.evs[0].kind === 'golpe', np = hay ? pl.i - 1 : pl.i + 1, nt = hay ? pl.evs.length - 2 : pl.evs.length;
    return '<div class="tpie tpie2"><span class="tpie-n">Paso ' + np + ' de ' + nt + (enfocado() ? ' · toca una carta para verla' : '') + '</span><div class="tpie-bb"><button class="gordo" data-a="sigue">Seguir</button><button class="gordo salta" data-a="salta">Saltar explicación</button></div></div>';
  }
  function vMesa() {
    var G = st.G, pl = st.play, snap = snapNow(), hl = pl ? pl.evs[pl.i].hl : [], foco = pl ? pl.evs[pl.i].site : -1, M = mandos(snap);
    var sel = !pl && st.sel ? handCard(st.sel) : null, h = '<main class="mesa"' + (enfocado() ? ' style="grid-template-columns:' + [0, 1, 2].map(function (q) { return q === foco ? 'minmax(0,6.5fr)' : 'minmax(0,1fr)'; }).join(' ') + '"' : '') + '>';
    var ea = pl ? pl.evs[pl.i] : null, ep = pl && pl.i > 0 ? pl.evs[pl.i - 1] : null;
    ACTOR = ea ? actorDe(ea, snap) : -1;
    var previo = (ea && ea.kind === 'golpe' ? ea.antes : ep ? (ep.kind === 'golpe' ? ep.antes : ep.snap) : null) || null, vivas = {}, fAntes = {};
    if (previo) { snap.sites.forEach(function (s) { s.rows.forEach(function (r) { r.forEach(function (c) { vivas[c.uid] = 1; }); }); }); previo.sites.forEach(function (s) { s.rows.forEach(function (r) { r.forEach(function (c) { fAntes[c.uid] = c.p; }); }); }); }
    snap.sites.forEach(function (s, i) {
      var key = G.sites[i].key, d = SI[key], m = M[i];
      var cls = 'sitio ' + (m.w > 0 ? 'gano' : m.w < 0 ? 'pierdo' : 'tablas') + (foco === i ? ' foco' : '') + (!pl && !sel && st.ficha && st.ficha.t === 'site' && st.ficha.i === i ? ' elegido' : '');
      var veto = '', palma = false;
      if (sel) {
        var w0 = RN.whyNot(G, 0, sel.key, i, pendIn(i)), c0 = RN.costOf(G, 0, sel.key, i);
        veto = w0 ? (/compuerta/.test(w0) ? 'Cerrado' : /cabe/.test(w0) ? 'Lleno: ya tienes 4' : /muelles/.test(w0) ? 'Solo coste 3 o más' : 'Vetado por las zapatillas') : (c0 > left() ? 'Aquí cuesta ' + c0 + ' y tienes ' + left() : '');
        palma = !veto && !w0 && key === 'bloque' && C[sel.key].fac !== 'O' && C[sel.key].pow <= 2;
        cls += veto ? ' vetado' : ' diana';
        if (!veto) veto = tel() ? '+Aquí: ' + c0 + ' V' : '+Aquí te cuesta ' + c0;
      }
      var rel = enfocado() && foco === i ? relatoCorto(pl.evs[pl.i]) : '';
      h += '<section class="' + cls + '" data-a="site" data-i="' + i + '">' + fila(s.rows[1], 1, hl, null, previo && previo.sites[i].rows[1], vivas, previo && fAntes) +
        '<div class="placa" data-a="placa" data-i="' + i + '" style="background-image:linear-gradient(rgba(17,15,28,.55),rgba(17,15,28,.9)),url(img/s_' + key + '.jpg)"><h3>' + esc(d.name) + '</h3>' +
        '<div class="tanteo"><span class="el' + (rv().corto.length > 6 ? ' lg' : '') + '">' + esc(rv().corto) + ' <b>' + m.b + '</b></span><span class="yo">Tú <b>' + m.a + (!pl && st.chute && s.rows[0].some(function (x) { return x.uid === st.chute; }) ? '<i class="mc">+1</i>' : '') + '</b></span></div>' +
        rel + '<div class="manda">' + (m.w > 0 ? 'Mandas tú' : m.w < 0 ? 'Manda el rival' : 'No manda nadie') + '</div>' +
        (s.closed ? '<span class="cerrada">Compuerta echada</span>' : '') +
        '<p>' + resalta(d.brief) + '</p>' + (veto ? (veto.charAt(0) === '+' ? '<span class="precio">' + esc(veto.slice(1)) + '</span>' : '<span class="veto">' + esc(veto) + '</span>') : '') + (palma ? '<span class="ojo-palma">Aquí palma al entrar</span>' : '') + '</div>' +
        fila(s.rows[0], 0, hl, pl ? [] : st.pend.filter(function (p) { return p.site === i; }), previo && previo.sites[i].rows[0], vivas, previo && fAntes, pl ? tapadasEn(i) : null) + '</section>';
    });
    return h + '</main>';
  }
  /* ---------- tutorial «Aprende con Tony»: los cuatro primeros turnos de una manga amañada ---------- */
  /* ---------- tutorial guiado: un paso cada vez, con una sola cosa que tocar ---------- */
  function I(txt, ojo) { return { t: 'info', txt: txt, ojo: ojo || '' }; }
  var TUTO = {
    1: { carta: 'novato', sitio: 0, el: ['orquillo', 2], viendo: 'Ahora las cartas entran en la mesa, de una en una.', pasos: [
      I('Hola. Soy Tony y te enseño a jugar. En cada paso te digo dónde tocar.'),
      I('Tú llevas a los Correcables y juegas contra los Orcos. Estos son los 3 sitios de la mesa: los dos vais bajando cartas a ellos.', '.mesa'),
      I('En cada sitio manda quien sume más fuerza. Gana quien mande en 2 de los 3 al acabar el turno 8.', '.mesa'),
      I('La manga dura 8 turnos. En cada turno bajas carta, pulsas Jugar y empieza el siguiente. Aquí ves por cuál vas.', '.tsub, .tira'),
      I('Estas son tus cartas. El número amarillo es su fuerza. El azul, lo que cuesta en Voltios.', '#mano'),
      I('Y estos son tus Voltios: con ellos pagas las cartas. En el turno 1 tienes 1.', '.voltios'),
      { t: 'carta', txt: 'El Pagaré cuesta 1 Voltio y tiene fuerza 2. Tócalo.' },
      { t: 'sitio', txt: 'Ahora toca este sitio para bajarlo ahí.' },
      I('Hecho. El Pagaré costaba 1 Voltio y lo has gastado: te quedan 0.', '.voltios'),
      { t: 'destapar', txt: 'Tu carta está boca abajo. Pulsa Jugar: se da la vuelta a la vez que la de los Orcos.' }] },
    2: { carta: 'mudanzas', sitio: 1, el: ['rapero', 1], viendo: 'Fíjate en los números del sitio: suben con la fuerza de cada carta.', pasos: [
      I('Empieza el turno 2 de 8. Así va siempre: bajas carta, pulsas Jugar y turno nuevo.', '.tsub, .tira'),
      I('Mira este sitio. El azul es tu número: 2, la fuerza del Pagaré. El naranja es el de los Orcos: 0. Ahí mandas tú.', '.sitio[data-i="0"]'),
      I('Aquí los Orcos bajaron una carta de fuerza 2 y tú ninguna. Ahí mandan ellos.', '.sitio[data-i="2"]'),
      I('Cada turno tienes un Voltio más: ahora 2, en el turno 3 tendrás 3, y así. Si te sobra alguno, 1 se guarda para el turno siguiente.', '.voltios'),
      I('Cada sitio tiene su norma, escrita debajo. En El Bloque, la carta que entra con fuerza 2 o menos, muere.', '.sitio[data-i="1"]'),
      { t: 'carta', txt: 'La Mudanzas tiene fuerza 4: aguanta. Cuesta 2 Voltios. Tócala.' },
      { t: 'sitio', txt: 'Toca El Bloque para bajarla ahí.' },
      { t: 'destapar', txt: 'Has gastado los 2 Voltios. Pulsa Jugar.' }] },
    3: { carta: 'chato', sitio: 2, el: ['saltadientes', 0], viendo: 'Los Orcos van primero. Mira lo que te hacen.', pasos: [
      I('En El Bloque sumáis 4 cada uno: ahí no manda nadie. Vais empatados: un sitio para ti y otro para los Orcos.', '.sitio[data-i="1"]'),
      I('El que va ganando juega primero y, si vais empatados, se echa a suertes. Este turno les toca a los Orcos: sus cartas actúan antes que las tuyas.', '.primero'),
      { t: 'carta', txt: 'El Remiendos cuesta 3, justo los Voltios que tienes. Tócalo.' },
      { t: 'sitio', txt: 'Bájalo al Zoco.' },
      { t: 'destapar', txt: 'Pulsa Jugar y mira lo que pasa.' }] },
    4: { carta: 'veterana', sitio: 1, el: ['madre', 1], pasos: [
      I('Los Orcos te han matado al Pagaré: carta que se queda con fuerza 0, muere. Y El Remiendos lo ha devuelto a la mesa con fuerza 1. Cada carta hace algo.', '.sitio[data-i="2"]'),
      I('Tienes 8 Voltios: 4 del turno y 4 extra. Cuando muere una carta tuya, La Cepa te la paga en Voltios.', '.voltios'),
      { t: 'chute', txt: 'Si te sobran Voltios, da un chute: pagas 2 Voltios y una carta tuya se lleva +1 de fuerza. Pulsa Chute.' },
      { t: 'mini', key: 'mudanzas', txt: 'Toca a La Mudanzas, en El Bloque, para dárselo a ella.' },
      { t: 'carta', txt: 'Te quedan 6. La Camarera cuesta 5 y tiene fuerza 8. Tócala.' },
      { t: 'sitio', txt: 'Bájala a El Bloque: al entrar echa de ahí a la carta más fuerte de los Orcos.' },
      { t: 'destapar', txt: 'Pulsa Jugar.' }] },
    5: { carta: 'kilo', sitio: 2, el: ['cazador', 0], pasos: [
      I('Este sitio lo tienes perdido: 0 a 7. Da igual. Con mandar en 2 sitios, ganas.', '.sitio[data-i="0"]'),
      { t: 'carta', txt: 'La Desguaces cuesta 5. Al entrar: +2 de fuerza por cada carta que haya muerto. Tócala.' },
      { t: 'sitio', txt: 'Bájala al Zoco, que ahí vas perdiendo.' },
      { t: 'destapar', txt: 'Pulsa Jugar.' }] },
    6: { carta: 'blas', sitio: 0, el: ['sacudidas', 1], pasos: [
      I('Ahora mandas en 2 sitios. Hay que aguantarlos hasta el turno 8.', '.mesa'),
      { t: 'carta', txt: 'El Recibos: +1 Voltio para ti cada turno si en su sitio mandan los Orcos. Tócalo.' },
      { t: 'sitio', txt: 'Bájalo aquí, ya que este sitio es de los Orcos: que al menos te pague.' },
      { t: 'destapar', txt: 'Pulsa Jugar.' }] },
    7: { carta: 'nido', sitio: 1, el: ['bidon', 1], pasos: [
      I('Los Orcos te han quitado fuerza en El Bloque: vais 11 a 9. Hay que reforzarlo.', '.sitio[data-i="1"]'),
      I('Tienes 8 Voltios: 6 del turno, 1 que te ha dado El Recibos y 1 que te sobró y se guardó.', '.voltios'),
      { t: 'carta', txt: '«Todo el Nido»: +1 de fuerza por cada otra carta tuya en la mesa. Tócala.' },
      { t: 'sitio', txt: 'Bájala a El Bloque.' },
      { t: 'destapar', txt: 'Pulsa Jugar.' }] },
    8: { carta: 'fiador', sitio: 2, el: ['carne', 2], pasos: [
      I('Último turno. Al acabar se cuenta: quien mande en 2 sitios, gana.'),
      { t: 'carta', txt: 'El Fiador: +5 de fuerza a tu carta más fuerte de su sitio. Tócalo.' },
      { t: 'sitio', txt: 'Bájalo al Zoco, para asegurarlo.' },
      { t: 'destapar', txt: 'Pulsa Jugar. A ver cómo acaba.' }] }
  };
  function tutoOn() { return !!(st.tuto && st.G && st.screen === 'partida'); }
  /* el paso del tutorial en el que estamos, o nada si no toca guiar */
  /* al acabar el último turno: qué ha pasado y por qué se gana, sitio a sitio, antes de la ventana final */
  function tutoFinPasos() {
    var G = st.G, r = G.result, mios = [], suyos = [], out = [];
    G.sites.forEach(function (s, i) {
      var a = RN.sitePow(G, i, 0), b = RN.sitePow(G, i, 1), n = SI[s.key].name, o = '.sitio[data-i="' + i + '"]';
      if (r.per[i] === 0) mios.push(I('En ' + n + ' sumas ' + a + ' y el rival ' + b + ': mandas tú.', o));
      else if (r.per[i] === 1) suyos.push(I('En ' + n + ' suman más ' + rv().los + ', ' + b + ' a ' + a + ': mandan ellos.' + (r.winner === 0 ? ' No pasa nada: lo dejaste perder para meter tu fuerza en los otros dos.' : ''), o));
      else suyos.push(I('En ' + n + ' no manda nadie: ' + a + ' a ' + b + '.', o));
    });
    out = mios.concat(suyos);
    if (out.length) out[0] = I('Se acabó el turno 8 y ahora se cuenta, sitio por sitio. ' + out[0].txt, out[0].ojo);
    out.push(I(r.winner === 0 ? 'Mandas en ' + mios.length + ' de los 3 sitios, y con 2 basta: esta manga es tuya.' : r.winner === 1 ? rv().Los + ' mandan en más sitios que tú: esta manga es suya.' : 'Empate a sitios: esta manga no es de nadie.', '.mesa'));
    out.push(I('Esto ha sido una manga. Una partida de verdad es al mejor de 3 mangas: gana quien se lleve 2. En cada manga salen 3 sitios nuevos y te tocan otras cartas.'));
    return out;
  }
  function tg() { if (tutoOn() && st.G.over && st.tutoFin && !st.play) { var F = tutoFinPasos(); return F[Math.min(st.tp || 0, F.length - 1)]; }
    if (!tutoOn() || st.G.over || st.play) return null; var T = TUTO[st.G.turn]; return T ? T.pasos[Math.min(st.tp || 0, T.pasos.length - 1)] : null; }
  function tutoTxt() { var g = tg(); return g ? g.txt : ''; }
  /* lo único que se puede tocar en este paso */
  function tutoSel() {
    var g = tg(), T = g && TUTO[st.G.turn], uid = -1;
    if (!g) return '';
    if (g.t === 'carta') { me().hand.forEach(function (c) { if (c.key === T.carta) uid = c.uid; }); return '#mano [data-uid="' + uid + '"]'; }
    if (g.t === 'sitio') return '.sitio[data-i="' + T.sitio + '"]';
    if (g.t === 'chute') return '[data-a="chute"]';
    if (g.t === 'mini') return '.fila.mia .mini[data-key="' + g.key + '"]';
    if (g.t === 'destapar') return '[data-a="destapar"]';
    return '';
  }
  function turnoVisto() { var G = st.G; return Math.min(G.turn, NT) - (st.play && !G.over && G.turn > 1 ? 1 : 0); }
  function vTutoCaja() {
    var g = tg(); if (!g) return '';
    return '<div class="ttuto"><span class="ttuto-cara" style="background-image:url(img/tonycara.jpg)"></span><div class="ttuto-t"><p>' + resalta(g.txt) + '</p>' +
      (g.t === 'info' ? '<button class="gordo tsigue" data-a="tuto-sigue">Seguir</button>' : '') + '</div></div>';
  }
  function vFinTuto() {
    var G = st.G, r = G.result, k = 0, rec = '';
    G.sites.forEach(function (s, i) { var a = RN.sitePow(G, i, 0), b = RN.sitePow(G, i, 1), w = r.per[i]; if (w === 0) k++;
      rec += '<span>' + esc(SI[s.key].name) + '</span><span class="' + (w === 0 ? 'gana' : '') + '">tú ' + a + '</span><span class="' + (w === 1 ? 'gana' : '') + '">' + esc(rv().corto === 'Rival' ? 'rival' : rv().corto) + ' ' + b + '</span>'; });
    var h = '<h2>Tutorial acabado</h2><p class="veredicto">' + (r.winner === 0 ? 'Has ganado la manga: al acabar el turno 8 mandabas en ' + k + ' de los 3 sitios, y con 2 basta.' : 'Esta manga no ha salido, pero ya sabes cómo va: gana quien manda en 2 de los 3 sitios al acabar el turno 8.') + '</p>' +
      '<div class="recuento">' + rec + '</div><ul class="nov">' +
      '<li><b>Bajas cartas a los sitios</b> y las pagas con Voltios. Cada turno tienes uno más.</li>' +
      '<li><b>En cada sitio manda quien suma más fuerza.</b> No hace falta ganar los tres: con dos basta.</li>' +
      '<li><b>Cada carta y cada sitio hacen algo.</b> Tócalos y te lo dicen.</li>' +
      '<li><b>Una partida es al mejor de 3 mangas.</b> Gana quien se lleve 2. En cada manga cambian los sitios y tus cartas.</li></ul>';
    return h + '<div class="fila-botones"><button class="gordo" data-a="salir">Jugar una partida</button><button class="flaco" data-a="tutorial">Repetir el tutorial</button></div>';
  }
  function planTuto(G, t) { var c = null; G.P[1].hand.forEach(function (x) { if (x.key === t.el[0]) c = x; }); return c ? { cards: [{ uid: c.uid, site: t.el[1] }], sobre: false, chutes: [] } : RN.aiPlan(G, 1, { noise: 1.2, sinChute: true, sinSobre: true }); }
  function leccion() { return tutoTxt() || LECCION[Math.min(st.G.turn, NT)] || ''; }
  var LECCION = [
    '', 'Siéntate, pringao. Toca una carta de tu mano y luego el sitio donde la quieres. Cuando acabes, dale a Jugar.',
    'El número azul es lo que cuesta la carta en Voltios. Lo que no gastes este turno, se pierde. Si te sobran 2, métele un chute a alguien de la mesa: +1 de fuerza.',
    'Lee el letrero de cada sitio antes de bajar a nadie, que cada uno tiene su norma y alguna te mata.',
    'Carta que se queda a cero, palma. Si era tuya, La Cepa te paga el muerto: +1 Voltio el turno siguiente. A veces sale a cuenta que se te muera alguien.',
    '¿Vas justo? Sobrevoltaje: +2 Voltios ahora y −2 Voltios el turno siguiente. Una vez por manga.',
    'No hace falta ganar los tres sitios. Suelta el que tengas perdido y mete la carne en los otros dos.',
    'Ojo a quién juega primero, lo pone abajo: el que va ganando. Si no eres tú, sus cartas actúan antes que las tuyas y te pueden pisar la jugada.',
    'Último turno. Ya no hay mañana, así que gástalo todo.'
  ];
  function turnoTexto() {
    var P = me(), G = st.G, t = 'Tienes ' + P.voltio + (P.voltio === 1 ? ' Voltio' : ' Voltios'), x = [];
    var cuenta = '';
    if (P.got || P.owed || P.dosis || P.guardado) cuenta = ': ' + Math.min(G.turn, D.TUNE.vmax) + ' del turno' + (P.guardado ? ' + ' + P.guardado + ' guardado' : '') + (P.got ? ' + ' + P.got + ' extra' : '') + (P.owed ? ' − ' + P.owed + ' que debías' : '') + (P.dosis ? ' − ' + P.dosis + (P.fac === 'A' ? ' del Escudo' : ' de dosis') : '');
    var ojo = '';
    RN.snapshot(G).sites.forEach(function (s) { s.rows.forEach(function (r, quien) { r.forEach(function (c) { if (c.key === 'estiron' && c.p >= D.TUNE.burst - 1) ojo = quien === 0 ? ' Ojo: tu Estirón revienta al acabar este turno.' : ' Ojo: el Estirón de ' + rv().los + ' revienta al acabar este turno.'; }); }); });
    var mir = '', v1 = vistas(1), v0 = vistas(0), dos = function (a) { return a.map(function (c) { return C[c.key].name + ' (' + C[c.key].cost + ' V)'; }).join(' y '); };
    if (v0.length) mir += ' Ojo: el Mirón de ' + rv().los + ' te ve ' + dos(v0) + '.';
    return t + cuenta + '.' + ojo + mir;
  }
  /* las cartas de la mano del jugador p que ve el Mirón del otro bando: las más caras, las mismas que usa la máquina */
  function vistas(p) {
    var G = st.G, hay = false; if (!G || G.over) return [];
    G.sites.forEach(function (s) { s.rows[1 - p].forEach(function (c) { if (c.key === 'miron') hay = true; }); });
    if (!hay) return [];
    return G.P[p].hand.slice().sort(function (x, y) { return C[y.key].cost - C[x.key].cost; }).slice(0, D.TUNE.miron || 2);
  }
  /* lo que ve tu Mirón en la mano del otro bando: las dos cartas, a la vista todo el turno; al tocarlas se abren en grande */
  function vOjo() {
    var v = vistas(1); if (!v.length || st.play) return '';
    var h = '<div class="ojos"><span class="ot">Tu Mirón ve en la mano de ' + esc(rv().los) + '</span><div class="ov">';
    v.forEach(function (c) { var d = C[c.key]; h += '<button class="vista f-' + d.fac + '" data-a="verojo" data-key="' + c.key + '" aria-label="' + esc(d.name) + ', cuesta ' + d.cost + ', fuerza ' + d.pow + '. Tocar para verla en grande"><span class="vf" ' + art(c.key) + '></span><i class="vc" title="Coste en Voltios">' + d.cost + '</i><span class="vn">' + esc(d.mini || d.name) + '</span><b class="vp" title="Fuerza">' + d.pow + '</b></button>'; });
    return h + '</div></div>';
  }
  function vGuia() {
    var pl = st.play, f = st.ficha, d, G = st.G;
    if (pl) return '<div class="guia"><span class="thumb cara" style="background-image:url(img/tonycara.jpg)"></span><div class="gt"><h4>Jugando el turno</h4><p class="voz habla">Toca la pantalla para ir viendo lo que pasa, paso a paso.</p></div></div>';
    if (f && f.t === 'elige' && eligePend()) {
      var ep = eligePend(), ek = handCard(ep.uid).key, ee = ELIGE[ek], lot = '';
      candElige(ek, ep.site, ep).forEach(function (x, n) { var si = ep.apunta === x.uid || (ep.apunta === undefined && n === 0); lot += '<button class="mini f-' + C[x.key].fac + (si ? ' apuntada' : '') + '" ' + art(x.key) + ' data-a="apunta" data-uid="' + x.uid + '" aria-pressed="' + si + '" aria-label="' + esc(C[x.key].name) + ', fuerza ' + x.p + '"><b>' + x.p + '</b><span>' + esc(C[x.key].mini) + '</span></button>'; });
      return '<div class="guia elegida vende"><span class="thumb" ' + art(ek) + '></span><div class="gt"><h4>' + ee.titulo + '</h4><p>' + ee.texto.replace('{R}', rv().los) + ' Toca a la que quieras.</p><div class="lote">' + lot + '</div>' +
        '<p class="voz">Si al jugar ya no hay empate, va a por la que toque.</p></div></div>';
    }
    if (f && f.t === 'venta' && tonyPend()) {
      var tp = tonyPend(), cs = candVenta(tp), v = ventaDe(tp), lote = '';
      for (var si = 0; si < 3; si++) cs.filter(function (x) { return x.site === si; }).forEach(function (x, n) { if (!n) lote += '<span class="donde">' + esc(SI[st.G.sites[si].key].name) + '</span>'; lote += '<button class="mini f-' + C[x.key].fac + (v && v.uid === x.uid ? ' venta' : '') + '" ' + art(x.key) + ' data-a="vende" data-uid="' + x.uid + '" aria-pressed="' + !!(v && v.uid === x.uid) + '" aria-label="Vender a ' + esc(C[x.key].name) + ', fuerza ' + x.p + '"><b>' + x.p + '</b><span>' + esc(C[x.key].mini) + '</span></button>'; });
      return '<div class="guia elegida vende"><span class="thumb" ' + art('apoderado') + '></span><div class="gt"><h4>¿A quién vende Tony?</h4><p>Toca a la que quieras. Tony gana el doble de su fuerza, como mucho +' + D.TUNE.tonyCap + (v ? ': ahora, +' + Math.min(2 * v.p, D.TUNE.tonyCap) : '') + '.</p><div class="lote">' + lote + '</div>' +
        '<p class="voz">Vale cualquier carta tuya de la mesa, esté donde esté, y las que hayas bajado antes que él. Si al jugar ya no está, vende a la más floja.</p></div></div>';
    }
    if (f && f.t === 'card') {
      d = C[f.key];
      return '<div class="guia' + (st.sel ? ' elegida' : '') + '"><span class="thumb" ' + art(f.key) + '></span><div class="gt"><h4>' + esc(d.name) + '</h4><div class="datos">' + esc(d.who) + ' · cuesta <em>' + d.cost + '</em> · fuerza <strong>' + d.pow + '</strong></div><p class="hace">' + reglaHtml(d.rule) + '</p><p class="voz">' + esc(d.flavor) + '</p>' +
        (st.sel ? '<p class="ahora">Ahora toca el sitio donde la quieres.</p>' : '') + '</div><button class="flaco lupa" data-a="zoom" data-key="' + f.key + '">Ampliar</button></div>';
    }
    if (f && f.t === 'site') { d = SI[f.key]; return '<div class="guia"><span class="thumb ancho" style="background-image:url(img/s_' + f.key + '.jpg)"></span><div class="gt"><h4>' + esc(d.name) + '</h4><p>' + esc(d.rule) + '</p><p class="voz">Caben cuatro cartas por bando.</p><p class="ahora">En tu mano quedan encendidas las cartas que puedes bajar aquí ahora mismo.</p></div></div>'; }
    var n = mandos(snapNow()).filter(function (m) { return m.w > 0; }).length;
    return '<div class="guia"><span class="thumb cara" style="background-image:url(img/tonycara.jpg)"></span><div class="gt"><h4>' + esc(st.msg || turnoTexto()) + '</h4>' +
      (st.chuteando ? '' : '<p class="voz habla">' + resalta(leccion()) + '</p>') +
      '<p class="estado">Ahora mismo mandas en ' + n + ' de 3. Necesitas 2.</p></div></div>';
  }
  function vMano() {
    var G = st.G, h = '<div class="mano" id="mano">', n = 0;
    var si = (!st.play && !st.sel && st.ficha && st.ficha.t === 'site') ? st.ficha.i : -1;
    var meVen = vistas(0).map(function (c) { return c.uid; });
    me().hand.forEach(function (c) {
      if (st.pend.some(function (p) { return p.uid === c.uid; })) return;
      var d = C[c.key], ok = false, marca = '', aqui = '';
      if (si >= 0) {
        var ca = RN.costOf(G, 0, c.key, si), va = !RN.whyNot(G, 0, c.key, si, pendIn(si)) && ca <= left();
        marca = va ? ' vale' : ' novale'; if (va) aqui = '<span class="aqui">Ahí cuesta ' + ca + '</span>';
      }
      for (var i = 0; i < 3; i++) if (!RN.whyNot(G, 0, c.key, i, pendIn(i)) && RN.costOf(G, 0, c.key, i) <= left()) ok = true;
      h += '<button class="carta f-' + d.fac + (tg() && tg().t === 'carta' && c.key !== TUTO[st.G.turn].carta ? ' tuto-no' : '') + (st.sel === c.uid ? ' sel' : '') + (si >= 0 ? marca : (ok ? '' : ' cara')) + '" data-a="hand" data-uid="' + c.uid + '" aria-pressed="' + (st.sel === c.uid) + '">' +
        '<span class="foto" ' + art(c.key) + '><span class="pila" title="Coste en Voltios">' + d.cost + '</span><span class="fuerza" title="Fuerza">' + d.pow + '</span></span>' +
        '<span class="nombre">' + esc(tel() ? d.mini : d.name) + (meVen.indexOf(c.uid) >= 0 ? ' <i class="ojo" title="El Mirón la ve">vista</i>' : '') + '</span><span class="pista lema">' + esc(d.tag) + '</span><span class="pista larga">' + haceRegla(c.key, 0) + '</span>' + aqui + (tel() && !tutoOn() ? '<span class="vg" data-a="zoom" data-key="' + c.key + '" role="button" aria-label="Ver ' + esc(d.name) + ' en grande">ver</span>' : '') + '</button>'; n++;
    });
    if (!n) h += '<span class="vacia">' + (st.pend.length ? 'Todo lo demás, en la mesa.' : 'No te queda nada en la mano.') + '</span>';
    return h + '</div>';
  }
  function vBarra() {
    var P = me(), busy = !!st.play;
    return '<div class="barra"><div class="voltios" title="Voltios que te quedan este turno"><b>' + left() + '</b><span>Voltios<br>para gastar</span></div>' +
      '<button class="sobre" data-a="sobre" aria-pressed="' + st.sobre + '"' + (P.sobreUsed || busy ? ' disabled' : '') + '>' + (P.sobreUsed ? 'Sobrevoltaje<br>gastado' : st.G.turn >= NT ? 'Sobrevoltaje<br>+2 V, tu carta −3' : 'Sobrevoltaje<br>+2, una vez') + '</button>' +
      '<button class="sobre chute" data-a="chute" aria-pressed="' + !!(st.chute || st.chuteando) + '"' + (busy || !RN.snapshot(st.G).sites.some(function (s) { return s.rows[0].length; }) ? ' disabled' : '') + '>' + (st.chute ? 'Chute puesto<br>tócalo y lo quitas' : 'Chute, ' + D.TUNE.chute + ' V<br>+1 a una carta') + '</button>' +
      '<span class="primero">' + (st.G.first === 0 ? 'Juegas tú primero' : 'Juegan primero ' + rv().los) + '<br><small>' + (st.G.tie ? '(vais empatados: a suertes)' : '(el que va ganando)') + '</small></span>' +
      '<button class="gordo" data-a="destapar"' + (busy ? ' disabled' : '') + '>' + (st.pend.length || st.chute || tutoOn() ? 'Jugar' : 'Pasar turno') + '</button></div>';
  }
  function vPartida() {
    if (tel()) return vPartidaTel();
    var G = st.G, R = G.P[1], M = mandos(snapNow()), a = 0, b = 0;
    M.forEach(function (m) { if (m.w > 0) a++; else if (m.w < 0) b++; });
    var tira = '', mt = st.match, tn = Math.min(G.turn, NT) - (st.play && !G.over && G.turn > 1 ? 1 : 0);
    for (var q = 1; q <= NT; q++) tira += '<i class="' + (q < tn ? 'hecho' : q === tn ? 'ahora' : '') + '">' + q + '</i>';
    return '<div class="partida' + (st.chuteando && !st.play ? ' chuteando' : '') + claseTuto() + '"><header class="cabecera"><span class="turno">Manga ' + mt.n + ' de 3 <small>(tú ' + mt.yo + ' · rival ' + mt.el + ' · ' + DIF[st.dif].n.toLowerCase() + ')</small></span>' +
      vSonido() + '<button class="flaco" data-a="cronica">Crónica</button><button class="flaco" data-a="reglas">Reglas</button><button class="flaco" data-a="salir">Salir</button></header>' +
      '<div class="tira" aria-label="Turno ' + tn + ' de ' + NT + '"><b>Turno ' + tn + ' de ' + NT + '</b>' + tira + '</div>' +
      '<div class="marcador-g"><span class="el' + (b >= 2 ? ' va' : '') + '">' + esc(F[R.fac].name) + ' <b>' + b + '</b></span><span class="obj">Sitios que manda cada uno.<br>Con 2 al acabar el turno ' + NT + ', te llevas la manga.</span><span class="yo' + (a >= 2 ? ' va' : '') + '"><b>' + a + '</b> Tú</span></div>' +
      vMesa() + (tg() ? vTutoCaja() : vOjo() ? '<div class="gfila">' + vGuia() + vOjo() + '</div>' : vGuia()) + vMano() + vBarra() + '</div>';
  }

  /* ---------- ventanas ---------- */
  function vReglas() {
    function s(t, c, ab) { return '<details class="rg"' + (ab ? ' open' : '') + '><summary>' + t + '</summary><p>' + colores(c) + '</p></details>'; }
    return '<h2>Todas las reglas</h2>' +
      s('Cómo se gana', 'Hay tres sitios. Mandas en un sitio si tus cartas suman más fuerza que las del rival. Quien mande en dos de los tres al acabar el turno ' + NT + ', se lleva la manga. La partida es al mejor de tres mangas. Si empatáis a sitios, gana quien saque más ventaja de fuerza sumando los tres.', true) +
      s('Tu turno', 'Toca una carta de tu mano y luego un sitio. Las cartas se pagan en Voltios: cada turno tienes tantos como el número del turno, hasta 6. Si te sobra, 1 Voltio se guarda para el turno siguiente; el resto se pierde. Empiezas con 3 cartas y robas una por turno. En cada sitio caben cuatro cartas tuyas y cuatro del rival.') +
      s('Jugar el turno', 'Los dos bajáis cartas boca abajo y, al pulsar Jugar, se dan la vuelta a la vez. Primero actúan las cartas del que va ganando y luego las del otro: por eso a veces tu carta llega tarde. Si vais empatados, se echa a suertes.') +
      s('Morir y cobrar', REGLA.cepa[1]) +
      s('Sobrevoltaje', REGLA.sobre[1]) +
      s('El chute', REGLA.chute[1] + ' Para cuando te sobra Voltio.') +
      s('La dosis', REGLA.dosis[1] + ' Si bajan en el último turno, entran con −4 de fuerza.') +
      s('Cartas que apuntan solas', 'Van a por la más fuerte o la más floja, según diga cada una. Si hay empate, eliges tú al bajarla.') +
      s('Los sitios', 'Cada sitio tiene su norma, escrita en su letrero. Tócalo para leerla entera. En cada manga salen tres sitios nuevos y te tocan 12 cartas al azar de las 18 de tu facción.');
  }
  function vNovedades() {
    return '<h2>Qué ha cambiado</h2>' + NOVEDADES.map(function (n) {
      return '<p class="nov-fecha">Versión ' + n.v + ' · ' + esc(n.cuando) + '</p><ul class="nov">' + n.que.map(function (q) { return '<li><b>' + esc(q[0]) + '.</b> ' + esc(q[1]) + '</li>'; }).join('') + '</ul>';
    }).join('');
  }
  function vCartas() {
    var h = '<h2>Las cartas</h2>';
    ['C', 'O', 'A'].forEach(function (f) {
      h += '<h3>' + esc(F[f].name) + '</h3><div class="listado">';
      D.DECKS[f].forEach(function (k) { var d = C[k]; h += '<article class="f-' + f + '" data-a="vercarta" data-key="' + k + '"><span class="thumb" ' + art(k) + '></span><div><h4><span class="pila">' + d.cost + '</span>' + esc(d.full || d.name) + '<span class="fuerza">' + d.pow + '</span></h4><p class="quien-es">' + esc(d.who) + '</p><p>' + esc(d.rule) + '</p><p class="voz">' + esc(d.flavor) + '</p></div></article>'; });
      h += '</div>';
    });
    h += '<h3>Los sitios</h3><p>En cada partida salen tres al azar.</p><div class="listado">';
    Object.keys(SI).forEach(function (k) { h += '<article class="f-S"><span class="thumb ancho" style="background-image:url(img/s_' + k + '.jpg)"></span><div><h4>' + esc(SI[k].name) + '</h4><p>' + esc(SI[k].rule) + '</p></div></article>'; });
    return h + '</div>';
  }
  function vCronica() {
    var h = '<h2>Crónica de la partida</h2><ul class="cronica-lista">', t = 0;
    if (!st.G.log.length) h += '<li>Todavía no ha pasado nada. Dale tiempo.</li>';
    st.G.log.forEach(function (e) {
      if (e.turn !== t) { t = e.turn; h += '<li class="t">Turno ' + t + '</li>'; }
      h += '<li class="' + (e.who === 0 ? 'q0' : e.who === 1 ? 'q1' : 'qt') + '">' + (e.who === 0 ? 'Tú. ' : e.who === 1 ? 'Rival. ' : '') + esc(e.text) + '</li>';
    });
    return h + '</ul>';
  }
  /* fin de manga: de un vistazo. Quién se la lleva, cómo van las mangas, los tres sitios como en la mesa y el titular */
  function vFinal() {
    if (st.tuto) return vFinTuto();
    var G = st.G, r = G.result, mt = st.match, R = rv(), fin = mt.fin;
    var gano = fin ? mt.yo > mt.el : r.winner === 0, pierdo = fin ? mt.el > mt.yo : r.winner === 1;
    var tit = fin ? (gano ? 'Partida ganada' : pierdo ? 'Partida perdida' : 'Partida en tablas') : (gano ? 'Manga ganada' : pierdo ? 'Manga perdida' : 'Manga en tablas');
    var pulla = fin ? (gano ? 'Hoy le toca palmar a otro.' : pierdo ? 'La Cepa agradece tu generosa aportación.' : 'Nadie cobra y todos deben.')
      : (gano ? 'No cantes victoria, que queda partida.' : pierdo ? 'Sécate la sangre, que hay otra.' : 'Nadie cobra. Se sigue jugando.');
    var h = '<div class="fin ' + (gano ? 'gano' : pierdo ? 'pierdo' : '') + '"><span class="fin-n">' + (fin ? 'Fin de la partida' : 'Manga ' + mt.n) + '</span><h2>' + tit + '</h2><p class="fin-pulla">' + pulla + '</p>' +
      '<div class="fin-marc" role="img" aria-label="Mangas: tú ' + mt.yo + ', ' + esc(R.corto) + ' ' + mt.el + '"><span class="yo">Tú</span><b class="yo">' + mt.yo + '</b><i>·</i><b class="el">' + mt.el + '</b><span class="el">' + esc(R.corto) + '</span></div>' +
      '<p class="fin-meta">' + (fin ? 'Mangas ganadas' : mt.yo === 1 && mt.el === 1 ? 'La siguiente manga decide' : 'Mangas ganadas · la partida es a 2') + '</p><div class="fin-sitios">';
    G.sites.forEach(function (s, i) {
      var a = RN.sitePow(G, i, 0), b = RN.sitePow(G, i, 1), w = r.per[i];
      h += '<div class="fs ' + (w === 0 ? 'mio' : w === 1 ? 'suyo' : 'nadie') + '" style="background-image:url(img/s_' + s.key + '.jpg)"><span class="fs-q">' + (w === 0 ? 'Tuyo' : w === 1 ? esc(R.corto) : 'De nadie') + '</span>' +
        '<span class="fs-n"><b class="yo">' + a + '</b><b class="el">' + b + '</b></span><span class="fs-s">' + esc(SI[s.key].name) + '</span></div>';
    });
    h += '</div>' + (r.byMargin ? '<p class="fin-meta">Empate a sitios: decide quién suma más ventaja de fuerza.</p>' : '') +
      '<p class="parte"><span>El parte del barrio</span>' + esc(titularManga()) + '</p>' +
      '<button class="gordo fin-b" data-a="' + (fin ? 'otra' : 'manga') + '">' + (fin ? 'Otra partida' : 'Siguiente manga') + '</button>' +
      '<div class="fin-mas"><button class="enlace" data-a="cronica">Leer la crónica</button><button class="enlace" data-a="salir">Cambiar de facción</button></div>';
    if (!INV) h += '<p class="diario">' + (st.guardado === 'ok' ? 'Apuntada en tu diario.' : st.guardado === 'guardando' ? 'Apuntándola en tu diario…' : st.guardado ? 'No se ha podido apuntar en tu diario (' + esc(st.guardado) + ').' : 'No va al diario: empezó antes de que existiera.') + '</p>';
    return h + '</div>';
  }
  /* lo que hace una carta o un sitio, bien a la vista: el «cuándo» en una etiqueta y los números resaltados */
  function reglaHtml(t) {
    var m = /^([^:.,*]{3,24}):\s*(.*)$/.exec(t), chip = '', resto = t;
    if (m) { chip = '<i class="cuando">' + esc(m[1]) + '</i> '; resto = m[2].replace(/^(\*?)(.)/, function (x, a, b) { return a + b.toUpperCase(); }); }
    return chip + efecto(esc(resto)).replace(/([+−]\d+ de fuerza|[+−]\d+ Voltios?)|(\d+)/g, function (x, s, n) { return s ? '<em class="' + (s.charAt(0) === '+' ? 'pos' : 'neg') + '">' + s + '</em>' : '<b class="n">' + n + '</b>'; });
  }
  function haceRegla(k, o) { D.RIV = rv().los; return reglaHtml(D.hace(k, o)); }
  function cartaGrande(key, corta, o) {
    var d = C[key];
    return '<div class="grande f-' + d.fac + (corta ? ' corta' : '') + '"><div class="gfoto" ' + art(key) + '><span class="pila">' + d.cost + '</span><span class="fuerza">' + d.pow + '</span></div>' +
      '<div class="gtxt"><h2>' + esc(d.full || d.name) + '</h2><p class="quien-es">' + (o === 1 ? 'Carta de ' + esc(rv().los) + ' · ' : o === 0 ? 'Carta tuya · ' : '') + esc(d.who) + ' · cuesta ' + d.cost + (d.cost === 1 ? ' Voltio' : ' Voltios') + ' · fuerza ' + d.pow + '</p><p class="regla">' + haceRegla(key, o === 1 ? 1 : 0) + '</p>' +
      (d.nota ? '<p class="nota-c">' + esc(d.nota) + '</p>' : '') + (corta ? '' : '<p class="voz">' + esc(d.flavor) + '</p>') + '</div></div>';
  }
  function vZoom() { return cartaGrande(st.zoom, false, st.zoomO); }

  /* ---------- teléfono: pantalla sencilla, lo demás a un toque ---------- */
  function tel() { return window.innerWidth < 720; }
  function vBarraTel() {
    var P = me(), busy = !!st.play, hay = RN.snapshot(st.G).sites.some(function (s) { return s.rows[0].length; });
    return '<div class="barra tbarra"><span class="primero ' + (st.G.first === 0 ? 'p1' : 'p2') + '"><b>' + (st.G.first === 0 ? '1º' : '2º') + '</b>' + (st.G.first === 0 ? 'Juegas tú primero' : 'Juegan primero ' + rv().los + ': sus cartas actúan antes') + '</span>' +
      '<div class="voltios" title="Voltios que te quedan este turno"><b>' + left() + '</b><span>Voltios</span></div>' +
      '<button class="sobre" data-a="sobre" aria-pressed="' + st.sobre + '"' + (P.sobreUsed || busy ? ' disabled' : '') + '>' + (P.sobreUsed ? 'Sobrevoltaje<br>gastado' : st.G.turn >= NT ? 'Sobrevoltaje<br>+2 V, tu carta −3' : 'Sobrevoltaje<br>+2 Voltios') + '</button>' +
      '<button class="sobre chute" data-a="chute" aria-pressed="' + !!(st.chute || st.chuteando) + '"' + (busy || !hay ? ' disabled' : '') + '>' + (st.chute ? 'Chute puesto<br>toca y lo quitas' : 'Chute<br>' + D.TUNE.chute + ' V: +1 fuerza') + '</button>' +
      '<button class="gordo" data-a="destapar"' + (busy ? ' disabled' : '') + '>' + (st.pend.length || st.chute || tutoOn() ? 'Jugar' : 'Pasar') + '</button></div>';
  }
  function vHoja() {
    if (st.play || st.modal) return '';
    var G = st.G, snap = RN.snapshot(G), M = mandos(snap), h;
    if (st.ficha && ((st.ficha.t === 'venta' && tonyPend()) || (st.ficha.t === 'elige' && eligePend()))) return '<div class="velo hoja" data-a="suelta"><div class="ventana thoja">' + vGuia() + '<div class="fila-botones"><button class="gordo" data-a="ventaok">Vale</button></div></div></div>';
    return '';
  }
  function vSitio() {
    var G = st.G, i = st.zoomSite || 0, d = SI[G.sites[i].key], m = mandos(snapNow())[i];
    return '<div class="tsit"><div class="timg" style="background-image:url(img/s_' + G.sites[i].key + '.jpg)"></div><h2>' + esc(d.name) + '</h2><p class="regla">' + reglaHtml(d.rule) + '</p>' +
      '<p class="tanteo-g"><span class="yo">Tú <b>' + m.a + '</b></span><span class="el">' + esc(rv().corto) + ' <b>' + m.b + '</b></span></p><p class="nota">Caben cuatro cartas por bando. Manda quien sume más fuerza.</p></div>';
  }
  function vPasar() {
    var n = me().hand.length, v = left();
    return '<h2>¿Pasas sin bajar nada?</h2><p class="regla-p">' + (v > 0 ? 'Tienes ' + v + (v === 1 ? ' Voltio' : ' Voltios') + ' sin gastar' + (n ? ' y ' + n + (n === 1 ? ' carta' : ' cartas') + ' en la mano' : '') + '. ' + (st.G.turn < st.G.maxTurn && D.TUNE.guarda ? 'Se te guarda ' + D.TUNE.guarda + ' Voltio para el turno siguiente; el resto se pierde.' : 'Es el último turno: lo que no gastes se pierde.') : 'No te queda Voltio este turno.') + '</p>' +
      '<div class="fila-botones"><button class="gordo" data-a="cerrar">No, espera</button><button class="flaco" data-a="pasa-si">Sí, paso el turno</button></div>';
  }
  function vMenu() {
    var mt = st.match;
    if (tutoOn()) return '<h2>Tutorial</h2><p class="nota">Puedes dejarlo cuando quieras y repetirlo luego desde el inicio.</p><div class="tmenu"><button class="gordo" data-a="cerrar">Seguir con el tutorial</button><button class="flaco" data-a="salir">Salir del tutorial</button></div>';
    return '<h2>Menú</h2><p class="nota">Manga ' + mt.n + ' de 3 · tú ' + mt.yo + ' · rival ' + mt.el + ' · nivel ' + DIF[st.dif].n.toLowerCase() + '</p>' +
      '<div class="tmenu"><button class="flaco" data-a="tony">Qué dice Tony</button><button class="flaco" data-a="cronica">Crónica de la manga</button><button class="flaco" data-a="reglas">Todas las reglas</button>' + vSonido() + '<button class="flaco" data-a="salir">Salir al inicio</button></div>';
  }
  function vMote() {
    return '<h2>¿Cómo te llaman?</h2><p class="regla-p">Esta versión de prueba apunta tus partidas, sin nombres, para afinar el juego. Si quieres, pon un mote para saber de quién es cada una; si no, déjalo en blanco. Solo te lo pregunto esta vez.</p>' +
      '<input id="mote" class="mote-caja" type="text" maxlength="20" autocomplete="off" autocapitalize="words" placeholder="Tu mote" value="' + esc(mote() || '') + '">' +
      '<div class="fila-botones"><button class="gordo" data-a="mote-ok">Vale, a jugar</button><button class="flaco" data-a="mote-no">Sin mote</button></div>';
  }
  function vTony() {
    var G = st.G, n = mandos(snapNow()).filter(function (m) { return m.w > 0; }).length;
    return '<div class="ttony"><span class="thumb cara" style="background-image:url(img/tonycara.jpg)"></span><div><h2>Tony el Rata</h2><p class="voz habla">' + resalta(leccion()) + '</p>' +
      '<p class="estado">' + esc(turnoTexto()) + ' Ahora mismo mandas en ' + n + ' de 3. Necesitas 2.</p></div></div>';
  }
  function claseTuto() { return tutoOn() ? ' tutoria tg-' + (tg() ? tg().t : st.play ? 'viendo' : 'fin') + ' tt' + turnoVisto() : ''; }
  function vPartidaTel() {
    var G = st.G, M = mandos(snapNow()), a = 0, b = 0, mt = st.match, tn = Math.min(G.turn, NT) - (st.play && !G.over && G.turn > 1 ? 1 : 0), tira = '';
    M.forEach(function (m) { if (m.w > 0) a++; else if (m.w < 0) b++; });
    for (var q = 1; q <= NT; q++) tira += '<i class="' + (q < tn ? 'hecho' : q === tn ? 'ahora' : '') + '"></i>';
    return '<div class="partida tel' + (st.chuteando && !st.play ? ' chuteando' : '') + (st.play ? ' viendo' + (st.play.evs[st.play.i].site >= 0 ? ' consitio' : '') : '') + (enfocado() ? ' zoom' : '') + claseTuto() + '"><header class="tcab">' +
      '<button class="tony-b" data-a="tony" aria-label="Qué dice Tony el Rata" style="background-image:url(img/tonycara.jpg)"></button>' +
      (tutoOn() ? '<div class="tmarc ttit"><b>Tutorial</b><small>Tony te enseña a jugar</small></div>' :
      '<div class="tmarc" role="img" aria-label="Mangas ganadas: tú ' + mt.yo + ', rival ' + mt.el + '. Gana quien llegue a 2."><span class="tl yo">Tú</span><b class="yo">' + mt.yo + '</b><i>·</i><b class="el">' + mt.el + '</b><span class="tl el' + (rv().corto.length > 6 ? ' lg' : '') + '">' + esc(rv().corto) + '</span>' +
      '<small>' + (mt.yo === 1 && mt.el === 1 ? 'Esta manga decide' : 'Mangas · a 2') + '</small></div>') +
      '<button class="flaco" data-a="menu">Menú</button></header>' +
      '<div class="tsub"><span class="tturno">Turno <b>' + tn + '</b> de ' + NT + '</span><span class="tm ' + (a > b ? 'bien' : b > a ? 'mal' : '') + '">' + (a > b ? 'Mandas tú' : b > a ? 'Tú no mandas, pringao' : a ? 'Mandáis los dos' : 'Aquí no manda nadie') + '</span></div>' +
      '<div class="ttira" aria-label="Turno ' + tn + ' de ' + NT + '">' + tira + '</div>' + vMesa() +
      (st.play ? vPasoTel() : vOjo() + vAvisoTel() + vMano() + vBarraTel() + vHoja()) + '</div>';
  }
  function vAvisoTel() {
    if (tg()) return vTutoCaja();
    var c = !st.play && st.sel ? handCard(st.sel) : null;
    if (!c && !st.play && st.ficha && st.ficha.t === 'site') {
      var ds = SI[st.ficha.key];
      return '<div class="tsel tsitio"><div class="tst"><b>' + esc(ds.name) + '</b><span class="hace">' + reglaHtml(ds.rule) + '</span>' + (st.msg && !/^Hecho/.test(st.msg) ? '<em>' + esc(st.msg) + '</em>' : '') + '</div>' +
        '<button class="flaco" data-a="versitio" data-i="' + st.ficha.i + '">Verlo<br>en grande</button></div>';
    }
    if (!c || tel()) return '<p class="taviso">' + resalta(st.play ? '' : (st.msg || turnoTexto())) + '</p>';
    var d = C[c.key];
    return '<div class="tsel f-' + d.fac + '"><div class="tst"><b>' + esc(d.name) + '</b><span class="hace">' + haceRegla(c.key, 0) + '</span></div>' +
      '<button class="flaco" data-a="zoom" data-key="' + c.key + '">Verla<br>en grande</button></div>';
  }
  /* lo que está pasando, en primer plano: la carta en grande y la frase; no avanza hasta que se toca */
  function vFoco() {
    var pl = st.play; if (!pl) return '';
    var e = pl.evs[pl.i], k = e.key || '', G = st.G;
    if (!k && e.hl && e.hl.length) e.snap.sites.forEach(function (s) { s.rows.forEach(function (r) { r.forEach(function (c) { if (c.uid === e.hl[0]) k = c.key; }); }); });
    var d = k ? C[k] : null, quien = e.who === 0 ? 'Tú' : e.who === 1 ? 'Rival' : 'La torre', pre = '';
    var MIA = ['Vaya putada.', 'Mal asunto.', 'Uno menos de los tuyos.', 'Esto duele.'], SUYA = ['Toma ya.', 'A cascarla.', 'Que le aproveche a La Cepa.', 'Uno menos de los suyos.'];
    if (e.kind === 'muerte') pre = (e.who === 0 ? MIA : SUYA)[pl.i % 4];
    else if (e.kind === 'veto') pre = e.who === 0 ? 'Vaya putada: no te sale.' : 'Al rival no le sale.';
    var sello = e.kind === 'muerte' ? 'Palmó' : e.kind === 'veto' ? 'A casa' : '';
    return '<div class="foco-velo" data-a="sigue" role="button" tabindex="0"><div class="foco-panel k-' + (e.kind || 'x') + ' ' + (e.who === 0 ? 'mio' : e.who === 1 ? 'suyo' : 'torre') + '">' +
      (d ? '<div class="foco-carta"><div class="marco"><div class="gfoto" ' + art(k) + '></div>' + (sello ? '<span class="sello">' + sello + '</span>' : '') + '</div><b>' + esc(d.name) + '</b></div>'
         : '<div class="foco-carta tonyc"><div class="marco"><div class="gfoto" style="background-image:url(img/tonycara.jpg)"></div></div><b>Tony el Rata</b></div>') +
      '<div class="foco-txt"><span class="quien ' + (e.who === 0 ? 'q0' : e.who === 1 ? 'q1' : 'qt') + '">' + quien + (e.site >= 0 ? ' · ' + esc(SI[G.sites[e.site].key].name) : '') + '</span>' +
      '<p>' + (pre ? '<b class="pre ' + (e.who === 0 ? 'malo' : 'bueno') + '">' + pre + '</b> ' : '') + esc(e.text) + '</p>' +
      (d && e.kind === 'baja' ? '<div class="quehace"><span class="dato v">Cuesta ' + d.cost + '</span><span class="dato f">Fuerza ' + d.pow + '</span><span class="dato q">' + esc(d.who) + '</span><p>' + esc(d.rule) + '</p></div>' : '') +
      '<div class="pie"><span>' + (pl.i + 1) + ' de ' + pl.evs.length + ' · toca en cualquier parte para seguir</span>' + (tutoOn() ? '' : '<button data-a="salta">Saltar al final</button>') + '</div></div></div></div>';
  }
  function vModal() {
    if (!st.modal) return '';
    var body = st.modal === 'pasar' ? vPasar() : st.modal === 'sitio' ? vSitio() : st.modal === 'menu' ? vMenu() : st.modal === 'tony' ? vTony() : st.modal === 'mote' ? vMote() : st.modal === 'reglas' ? vReglas() : st.modal === 'novedades' ? vNovedades() : st.modal === 'cartas' ? vCartas() : st.modal === 'cronica' ? vCronica() : st.modal === 'carta' ? vZoom() : vFinal();
    return '<div class="velo" data-a="velo"><div class="ventana' + (st.modal === 'carta' ? ' toca-cierra" data-a="cerrar' : '') + '" role="dialog" aria-modal="true">' + body +
      (st.modal === 'final' || st.modal === 'pasar' || st.modal === 'mote' ? '' : '<div class="fila-botones"><button class="flaco" data-a="cerrar">Cerrar</button></div>') + '</div></div>';
  }

  function render() {
    /* al redibujar, cada zona con desplazamiento se queda donde estaba */
    var zonas = ['#mano', '.inicio', '.mesa', '.velo'], antes = {}, modal = st.modal || '';
    zonas.forEach(function (z) { var e = app.querySelector(z); if (e) antes[z] = [e.scrollLeft, e.scrollTop]; });
    app.innerHTML = fix((st.screen === 'inicio' ? vInicio() : vPartida()) + (st.screen === 'inicio' || tel() ? '' : vFoco()) + vModal());
    zonas.forEach(function (z) { var e = app.querySelector(z); if (!e || !antes[z] || (z === '.velo' && modal !== render.modal)) return; e.scrollLeft = antes[z][0]; e.scrollTop = antes[z][1]; });
    render.modal = modal;
    var plS = st.play; if (plS && plS.evs[plS.i]) { var kS = (st.G ? st.G.turn : 0) + ':' + plS.i + ':' + plS.evs.length; if (kS !== SON.ult) { SON.ult = kS; suena(sonidoDe(plS.evs[plS.i])); } } else SON.ult = '';
    guia();
    /* en pantallas estrechas, si la mesa no cabe entera se quita lo accesorio, por pasos */
    var pa = app.querySelector('.partida'), ms = app.querySelector('.mesa');
    if (pa && ms && window.innerWidth < 720) for (var ap = 1; ap <= 2 && ms.scrollHeight > ms.clientHeight + 6; ap++) pa.classList.add('ap' + ap);
    recuerda();
  }

  /* ---------- tutorial: la señal «Toca aquí» sobre lo único que se puede tocar ---------- */
  var dedo = null;
  function ponDedo() {
    var el = app.querySelector('.tuto-ojo'), g = tg();
    if (!dedo || !el || !g || st.modal) { if (dedo) dedo.className = ''; return; }
    var r = el.getBoundingClientRect(), mano = g.t === 'carta', dentro = g.t === 'sitio' || mano;
    if (dedo.className.indexOf('no') < 0) dedo.className = 'on' + (dentro ? ' dentro' : '');
    dedo.style.left = Math.round(Math.max(52, Math.min(window.innerWidth - 52, r.left + r.width / 2))) + 'px';
    dedo.style.top = Math.round(mano ? r.top + r.height * 0.3 : dentro ? r.top + 8 : r.top - 9) + 'px';
  }
  function guia() {
    if (!dedo) { dedo = document.createElement('div'); dedo.id = 'dedo'; dedo.setAttribute('aria-hidden', 'true'); dedo.textContent = 'Toca aquí'; document.body.appendChild(dedo); }
    var g = st.modal ? null : tg(), sel = g ? tutoSel() : '', el = sel ? app.querySelector(sel) : null, m = g && g.ojo ? app.querySelector(g.ojo) : null;
    if (m) m.classList.add('tuto-mira');
    if (el) { el.classList.add('tuto-ojo'); if (el.closest('#mano') && el.scrollIntoView) el.scrollIntoView({ inline: 'center', block: 'nearest' }); }
    ponDedo();
  }
  function dedoNo() { if (!dedo || !dedo.className) return; dedo.className = dedo.className.replace(' no', '') + ' no'; setTimeout(function () { if (dedo) dedo.className = dedo.className.replace(' no', ''); }, 380); }
  setInterval(function () { if (dedo && dedo.className) ponDedo(); }, 350);

  /* ---------- acciones ---------- */
  function nueva(sigue, tuto) {
    if (sigue) st.match.n++; else st.match = { yo: 0, el: 0, n: 1, fin: false };
    if (!sigue) st.tuto = !!tuto;
    if (tuto) { st.fac = 'C'; st.riv = 'O'; st.dif = 'facil'; }
    st.G = tuto ? RN.newGame({ factions: ['C', 'O'], seed: 7, sites: ['tolva', 'bloque', 'zoco'], empate: { 3: 1 },
      mazos: [['novato', 'mudanzas', 'chato', 'veterana', 'libreta', 'sole', 'blas', 'kilo', 'nido', 'fiador', 'buitres', 'puri'], ['orquillo', 'rapero', 'saltadientes', 'madre', 'carne', 'cobrador', 'sacudidas', 'cazador', 'bidon', 'estiron', 'velatorio', 'familia']] })
      : RN.newGame({ factions: [st.fac, st.riv], seed: (Date.now() ^ (Math.random() * 1e9)) | 0, extra: st.dif === 'facil' ? [1, 0] : st.dif === 'cabron' ? [0, 1] : null });
    st.guardado = ''; abreDiario(); if (st.tuto) diario = null; var primera = !sigue && !st.tuto;
    st.pend = []; st.chute = null; st.chuteando = false; st.sobre = false; st.sel = null; st.ficha = null; st.msg = ''; st.play = null; st.modal = primera && tel() ? 'tony' : null; st.screen = 'partida'; st.tp = 0; st.tutoFin = false;
  }
  function colocar(i) {
    var c = handCard(st.sel); if (!c) return;
    var why = RN.whyNot(st.G, 0, c.key, i, pendIn(i)), cost = RN.costOf(st.G, 0, c.key, i);
    if (!why && cost > left()) why = 'No te llega el Voltio: ahí cuesta ' + cost + ' y te quedan ' + left() + '.';
    if (why) { st.msg = why; st.ficha = null; st.sel = null; return; }
    st.pend.push({ uid: c.uid, site: i, cost: cost }); st.sel = null; st.ficha = null;
    st.msg = 'Hecho. Baja otra si te llega el Voltio, o dale a Jugar. Si te arrepientes, tócala en la mesa.'; suena('carta');
    if (ELIGE[c.key] && candElige(c.key, i, st.pend[st.pend.length - 1]).length > 1) st.ficha = { t: 'elige', uid: c.uid };
    if (c.key === 'apoderado') {
      var cs = candVenta(st.pend[st.pend.length - 1]);
      if (cs.length > 1) st.ficha = { t: 'venta' };
      else if (cs.length === 1) st.msg = D.apoda('Hecho. Tony solo tiene a quién vender a ' + C[cs[0].key].name + ', así que será esa. Si te arrepientes, tócalo en la mesa.');
      else st.msg = 'Ojo: no tienes a nadie más en la mesa, así que Tony no vende a nadie y baja con su fuerza pelada. Si te arrepientes, tócalo en la mesa.';
    }
  }
  var timer = null;
  function paso() {
    clearTimeout(timer);
    var pl = st.play; if (!pl) return;
    var vis = pasosVis(pl), n = -1;
    for (var q = 0; q < vis.length; q++) if (vis[q] > pl.i) { n = vis[q]; break; }
    if (n < 0) { finPlay(); return; }
    pl.i = n; pl.largo = false; render(); prog();
  }
  function prog() { /* ya no avanza solo: espera al toque */ }
  function cierraManga() {
    var G = st.G, mt = st.match; if (!G.over || G.contada) return;
    G.contada = true;
    if (G.result.winner === 0) mt.yo++; else if (G.result.winner === 1) mt.el++;
    if (!st.tuto || G.result.winner === 0) setTimeout(function () { suena(G.result.winner === 0 ? 'gana' : G.result.winner === 1 ? 'pierde' : 'sello'); }, 380);
    cierraDiario();
    mt.fin = mt.yo >= 2 || mt.el >= 2 || mt.n >= 3 || !!st.tuto;
  }
  function finPlay() {
    clearTimeout(timer); st.play = null; st.msg = '';
    if (st.G.over && st.tuto && !st.G.contada) { st.tutoFin = true; st.tp = 0; }
    else if (st.G.over) { cierraManga(); st.modal = 'final'; }
    render();
  }
  function destapar() {
    var G = st.G, n0 = G.log.length, antes = RN.snapshot(G), pri = G.first, suerte = G.tie, ultimo = G.turn >= NT;
    var tp0 = tonyPend(), obj = tp0 && tp0.target !== undefined && ventaDe(tp0) && ventaDe(tp0).uid === tp0.target ? tp0.target : null;
    var mine = { cards: st.pend.map(function (p) { return p === tp0 && obj !== null ? { uid: p.uid, site: p.site, target: obj } : p.apunta !== undefined ? { uid: p.uid, site: p.site, target: p.apunta } : { uid: p.uid, site: p.site }; }), sobre: st.sobre, chutes: st.chute ? [st.chute] : [] };
    var suya = st.tuto && TUTO[G.turn] ? planTuto(G, TUTO[G.turn]) : st.dif === 'cabron' || st.dif === 'dificil' ? RN.aiListo(G, 1, { muestras: 6 }) : st.dif === 'facil' ? RN.aiPlan(G, 1, { noise: 1.2, sinChute: true, sinSobre: true }) : RN.aiPlan(G, 1);
    var tapadas = []; st.pend.forEach(function (p) { var hc = handCard(p.uid); if (hc) tapadas.push({ uid: p.uid, key: hc.key, site: p.site }); });
    apunta(G, mine, suya, left());
    RN.resolveTurn(G, mine, suya);
    if (diario && diario.turnos.length) diario.turnos[diario.turnos.length - 1].despues = fuerzas(RN.snapshot(G));
    st.pend = []; st.chute = null; st.chuteando = false; st.sobre = false; st.sel = null; st.ficha = null;
    var evs = G.log.slice(n0);
    if (!evs.length) { st.msg = 'Nadie ha bajado nada. Os miráis mal.'; if (G.over) { cierraManga(); st.modal = 'final'; } render(); return; }
    evs.unshift({ who: pri, site: -1, hl: [], kind: 'orden', key: '', snap: antes,
      text: suerte ? (pri === 0 ? 'Vais empatados, se echa a suertes y juegas tú primero.' : 'Vais empatados, se echa a suertes y juegan primero ' + rv().los + '.')
        : (pri === 0 ? 'Juegas tú primero, que vas por delante. Tus cartas actúan antes que las suyas.' : 'Juegan primero ' + rv().los + ', que van por delante. Sus cartas actúan antes que las tuyas.') });
    var L = evs.slice(1), fin = RN.snapshot(G), nn = 0, mm = 0, Pm = G.P[0], turnoJugado = ultimo ? NT : G.turn - 1;
    st.play = { evs: [{ snap: fin }], i: 0 }; mandos(fin).forEach(function (m) { if (m.w > 0) nn++; else if (m.w < 0) mm++; });
    if (!ultimo) {
      evs.push({ who: -1, site: -1, hl: [], kind: 'resumen', key: '', snap: fin,
        text: nn > mm ? (nn >= 2 ? 'Mandas tú: ' + nn + ' a ' + mm + '. Si acaba así, la manga es tuya. No te confíes.' : 'Mandas tú, pero por los pelos: 1 a 0. Te falta un sitio para llevártela.')
          : mm > nn ? (mm >= 2 ? 'Tú no mandas, pringao: ' + nn + ' a ' + mm + '. Si acaba así, la manga es suya. Espabila.' : 'Tú no mandas, pringao: 0 a 1. Al rival aún le falta un sitio, así que espabila.')
          : nn ? 'Mandáis los dos: ' + nn + ' a ' + mm + '. El sitio que queda decide.' : 'Aquí no manda nadie todavía. A ver quién se anima.' });
      /* lo que se cobra y lo que se paga al empezar el turno siguiente, dicho bien claro */
      var caja = [];
      if (Pm.got) caja.push('cobras ' + Pm.got + (Pm.got === 1 ? ' Voltio extra' : ' Voltios extra'));
      if (Pm.owed) caja.push('te cobran ' + Pm.owed + ' que debías');
      if (Pm.dosis) caja.push('se ' + (Pm.dosis > 1 ? 'van ' : 'va ') + Pm.dosis + ' en dosis');
      if (caja.length) evs[evs.length - 1].text += ' Para el turno que empieza: ' + caja.join(', ') + '. Te quedan ' + Pm.voltio + '.';
      evs[evs.length - 1].res = { nn: nn, mm: mm, got: Pm.got || 0, owed: Pm.owed || 0, dosis: Pm.dosis || 0, voltio: Pm.voltio, turno: G.turn };
    }
    /* la vista de golpe: la mesa como ha quedado, con lo que ha cambiado marcado, y una línea por cada cosa que ha pasado */
    var estaban = {}, nuevas = [], lineas = [];
    antes.sites.forEach(function (s) { s.rows.forEach(function (r) { r.forEach(function (c) { estaban[c.uid] = 1; }); }); });
    fin.sites.forEach(function (s) { s.rows.forEach(function (r) { r.forEach(function (c) { if (!estaban[c.uid]) nuevas.push(c.uid); }); }); });
    var bajan = [[], []];
    L.forEach(function (e) { if (e.kind === 'baja' && e.key && C[e.key] && (e.who === 0 || e.who === 1)) bajan[e.who].push(e.key); });
    [pri, 1 - pri].forEach(function (q) {
      var ns = bajan[q].map(function (k) { return C[k].name; });
      if (ns.length) lineas.push({ q: q, k: bajan[q][0], t: 'baja', txt: ns.length > 1 ? ns.slice(0, -1).join(', ') + ' y ' + ns[ns.length - 1] : ns[0] });
    });
    L.forEach(function (e) {
      var d = e.key ? C[e.key] : null, c1 = String(e.corto || primera(e.text)).split('\n')[0];
      if ((e.kind === 'baja' && d) || /^La Picadora abre los rodillos/.test(c1)) return;
      else if (e.kind === 'muerte' && d) lineas.push({ q: e.who, k: e.key, t: 'muerte', txt: d.name + ' palma. ' + c1 });
      else if (e.kind === 'veto' && d) lineas.push({ q: e.who, k: e.key, t: 'veto', txt: d.name + ' no baja. ' + c1 });
      else lineas.push({ q: e.who, k: e.key || '', t: 'x', txt: c1 });
    });
    evs.push({ who: -1, site: -1, hl: nuevas, kind: 'golpe', key: '', snap: fin, antes: antes, pri: pri, lineas: lineas,
      text: lineas.map(function (l) { return l.txt; }).join(' '),
      res: { nn: nn, mm: mm, got: Pm.got || 0, owed: Pm.owed || 0, dosis: Pm.dosis || 0, voltio: Pm.voltio, ultimo: ultimo, turnoJugado: turnoJugado, turno: turnoJugado, titular: titularTurno(L, antes, fin) } });
    st.play = { evs: evs, i: 0, tapadas: tapadas }; st.play.i = st.tuto && !tel() ? 1 : pasosVis(st.play)[0]; st.tp = 0; render(); prog();
  }

  app.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-a]');
    if (!el) { if (st.play && !st.modal && tel() && st.screen === 'partida') paso(); return; }
    var a = el.dataset.a;
    /* tutorial: en cada paso solo responde lo que señala Tony */
    if (tutoOn() && !st.modal && (!st.G.over || st.tutoFin) && a !== 'menu' && a !== 'salir') {
      if (st.play) { paso(); return; }
      var g = tg(), T = TUTO[st.G.turn], bien = false, np = st.pend.length;
      if (g) {
        if (g.t === 'info') bien = a === 'tuto-sigue';
        else if (g.t === 'carta') { bien = a === 'hand' && (handCard(+el.dataset.uid) || {}).key === T.carta; if (bien) { st.sel = +el.dataset.uid; st.ficha = { t: 'card', key: T.carta }; } }
        else if (g.t === 'sitio') { var bx = el.closest('.sitio'); if (bx && +bx.dataset.i === T.sitio) { colocar(T.sitio); st.ficha = null; bien = st.pend.length > np; } }
        else if (g.t === 'chute') { bien = a === 'chute'; if (bien) st.chuteando = true; }
        else if (g.t === 'mini') { bien = a === 'mini' && el.dataset.key === g.key && !!el.closest('.fila.mia'); if (bien) { st.chute = +el.dataset.uid; st.chuteando = false; } }
        else if (g.t === 'destapar' && a === 'destapar') { st.msg = ''; destapar(); return; }
        if (bien) { st.tp = (st.tp || 0) + 1; st.msg = ''; if (st.G.over && st.tp >= tutoFinPasos().length) { st.tutoFin = false; st.tp = 0; cierraManga(); st.modal = 'final'; } render(); } else dedoNo();
        return;
      }
    }
    if (st.play && !st.modal && tel() && ['salta', 'sigue', 'menu', 'tony', 'velo', 'cerrar', 'largo', 'mini'].indexOf(a) < 0) { paso(); return; }
    if (a === 'velo') { if (ev.target !== el || st.modal === 'final') return; a = 'cerrar'; }
    if (a === 'salta') { ev.stopPropagation();
      /* saltar la explicación lleva a «así queda el turno»: la mesa con todo lo que ha cambiado, y de ahí al turno siguiente */
      var ps = st.play, gi = -1; if (ps) ps.evs.forEach(function (x, n) { if (x.kind === 'golpe') gi = n; });
      if (ps && tel() && gi >= 0 && ps.i !== gi) { ps.i = gi; ps.largo = false; render(); } else finPlay();
      return; }
    if (a === 'sigue') { paso(); return; }
    if (a === 'largo') { ev.stopPropagation(); st.detalle = !st.detalle; render(); return; }
    if (a === 'son') { SON.on = !SON.on; guardalo('ratas-de-neon-sonido', SON.on ? '1' : '0'); if (SON.on) suena('carta'); }
    else if (a === 'mus') { SON.mus = !SON.mus; guardalo('ratas-de-neon-musica', SON.mus ? '1' : '0'); musica(); }
    else if (a === 'fac') { st.fac = el.dataset.f; st.riv = st.fac === 'C' ? 'O' : 'C'; }
    else if (a === 'dif') st.dif = el.dataset.d;
    else if (a === 'riv') st.riv = el.dataset.f;
    else if ((a === 'empezar' || a === 'otra') && APUNTA && mote() === null) { st.modal = 'mote'; st.trasMote = true; }
    else if (a === 'mote') { st.modal = 'mote'; st.trasMote = false; }
    else if (a === 'tutorial') { guardalo('ratas-de-neon-tuto', '1'); nueva(false, true); }
    else if (a === 'tuto-no') guardalo('ratas-de-neon-tuto', 'no');
    else if (a === 'mote-ok' || a === 'mote-no') {
      var caja = document.getElementById('mote'); guardalo('ratas-de-neon-mote', a === 'mote-ok' && caja ? caja.value.replace(/\s+/g, ' ').trim().slice(0, 20) : '');
      st.modal = null; if (st.trasMote) { st.trasMote = false; nueva(false); }
    }
    else if (a === 'empezar' || a === 'otra') nueva(false);
    else if (a === 'manga') nueva(true);
    else if (a === 'zoom') { st.zoom = el.dataset.key; st.zoomO = 0; st.modal = 'carta'; }
    else if (a === 'menu' || a === 'tony') st.modal = a;
    else if (a === 'versitio') { st.zoomSite = +el.dataset.i; st.modal = 'sitio'; }
    else if (a === 'suelta') { if (ev.target !== el && !el.dataset.fuera) return; st.sel = null; st.ficha = null; }
    else if (a === 'ventaok') st.ficha = null;
    else if (a === 'apunta') { var epd = eligePend(); if (epd) { epd.apunta = +el.dataset.uid; var kq = handCardKeyDe(epd.apunta) || (handCard(epd.apunta) || {}).key; st.msg = kq ? D.apoda('Apuntado: va a por ' + C[kq].name + '.') : ''; } }
    else if (a === 'baja') colocar(+el.dataset.i);
    else if (a === 'reglas' || a === 'cartas' || a === 'cronica') st.modal = a;
    else if (a === 'novedades') { guardalo('ratas-de-neon-visto', VERSION); st.modal = a; }
    else if (a === 'cerrar') st.modal = (st.G && st.G.over && st.screen === 'partida' && st.modal !== 'final' && !st.play) ? 'final' : null;
    else if (a === 'verojo') { st.zoom = el.dataset.key; st.zoomO = 1; st.modal = 'carta'; }
    else if (a === 'vercarta') { st.zoom = el.dataset.key; st.zoomO = -1; st.modal = 'carta'; }
    else if (a === 'salir') { clearTimeout(timer); st.play = null; st.modal = null; st.screen = 'inicio'; }
    else if (st.play && a !== 'mini') return;
    else if (a === 'hand') {
      var uid = +el.dataset.uid, c = handCard(uid);
      st.chuteando = false;
      if (tel() && !st.sel && st.ficha && st.ficha.t === 'site') {
        var sitio = st.ficha; st.sel = uid; colocar(sitio.i);
        if (!st.ficha) st.ficha = sitio;
      }
      else if (st.sel === uid) { st.sel = null; st.ficha = null; } else { st.sel = uid; st.ficha = { t: 'card', key: c.key }; st.msg = ''; }
    }
    else if (a === 'mini' || a === 'site' || a === 'placa') {
      var box = el.closest('.sitio'), i = +box.dataset.i;
      if (st.sel) colocar(i);
      else if (a === 'mini' && el.dataset.pend) { st.pend = st.pend.filter(function (p) { return p.uid !== +el.dataset.uid; }); st.msg = 'De vuelta a la mano.'; st.ficha = null; while (left() < 0 && st.pend.length) st.pend.pop(); }
      else if (a === 'mini' && st.chuteando && el.closest('.fila.mia')) { suena('voltio'); st.chute = +el.dataset.uid; st.chuteando = false; st.ficha = null; st.msg = 'Chute para ' + C[el.dataset.key].name + ': +1 de fuerza al jugar el turno. Si te arrepientes, dale otra vez al botón del chute.'; }
      else if (a === 'mini') { st.zoom = el.dataset.key; st.zoomO = el.closest('.fila.suya') ? 1 : 0; st.modal = 'carta'; }
      else st.ficha = (st.ficha && st.ficha.t === 'site' && st.ficha.i === i) ? null : { t: 'site', key: st.G.sites[i].key, i: i };
    }
    else if (a === 'vende') { var tpv = tonyPend(); if (tpv) { tpv.target = +el.dataset.uid; var vv = ventaDe(tpv); st.msg = vv ? D.apoda('Apuntado: Tony vende a ' + C[vv.key].name + '.') : ''; } }
    else if (a === 'chute') {
      st.sel = null; st.ficha = null;
      if (st.chute) { st.chute = null; st.chuteando = false; st.msg = 'Chute quitado. Te vuelven los ' + D.TUNE.chute + ' Voltios.'; }
      else if (st.chuteando) { st.chuteando = false; st.msg = ''; }
      else if (left() < D.TUNE.chute) st.msg = 'No te llega: el chute son ' + D.TUNE.chute + ' Voltios y te quedan ' + left() + '.';
      else { st.chuteando = true; st.msg = 'Toca una carta tuya de la mesa: ' + D.TUNE.chute + ' Voltios y se lleva +1 de fuerza. Uno por turno.'; }
    }
    else if (a === 'sobre') { st.sobre = !st.sobre; if (st.sobre) suena('sobre'); if (left() < 0 && st.chute) st.chute = null; while (left() < 0 && st.pend.length) st.pend.pop(); st.msg = !st.sobre ? '' : st.G.turn >= NT ? 'Sobrevoltaje puesto: +2 Voltios ahora. Ojo, es el último turno: lo paga con −3 de fuerza tu carta más fuerte de las que bajes.' : 'Sobrevoltaje puesto: +2 Voltios ahora. El turno siguiente: −2 Voltios.'; st.ficha = null; }
    else if (a === 'destapar') {
      if (!st.pend.length && !st.chute) { st.sel = null; st.ficha = null; st.chuteando = false; st.modal = 'pasar'; }
      else { destapar(); return; }
    }
    else if (a === 'pasa-si') { st.modal = null; destapar(); return; }
    render();
  });
  app.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && ev.target.id === 'mote') { ev.preventDefault(); var b = app.querySelector('[data-a="mote-ok"]'); if (b) b.click(); return; }
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.dataset && ev.target.dataset.a === 'sigue') { ev.preventDefault(); paso(); } });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && st.modal && st.modal !== 'final') { st.modal = null; render(); }
    else if (st.play && !st.modal && (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'ArrowRight')) { ev.preventDefault(); paso(); }
  });

  /* ---------- que una versión nueva de la página no se lleve la partida ---------- */
  function guardar() {
    if (!st.G) return { v: 3, screen: 'inicio', fac: st.fac, riv: st.riv, dif: st.dif };
    var G = JSON.parse(JSON.stringify(st.G)); G.log.forEach(function (e) { delete e.snap; });
    return { v: 3, screen: st.screen, fac: st.fac, riv: st.riv, dif: st.dif, G: G, final: !!(st.G.over), match: st.match, tuto: !!st.tuto };
  }
  var LLAVE = 'ratas-de-neon-partida';
  function recuerda() {
    if (recuerda.quieto) return;
    var txt = '';
    try { var d = guardar(); d.diario = diario; d.guardado = st.guardado; d.t = Date.now(); if (st.play) d.play = { i: st.play.i, evs: st.play.evs, tapadas: st.play.tapadas || [] }; txt = JSON.stringify(d); window.localStorage.setItem(LLAVE, txt); } catch (e) {}
    /* a la nube solo cuando cambia algo de verdad: turno, manga, pantalla o fin */
    var marca = st.screen + '|' + (st.G ? st.G.turn + '|' + st.G.over + '|' + st.match.n + '|' + st.match.yo + '|' + st.match.el : '') + '|' + st.dif + st.fac + st.riv + (st.play ? '|leyendo' : '');
    if (!txt || marca === recuerda.marca || !recuerda.listo) return;
    recuerda.marca = marca; clearTimeout(recuerda.reloj);
    recuerda.reloj = setTimeout(function () {
      recuerda.cola = (recuerda.cola || Promise.resolve()).then(function () { return base(); }).then(function (db) {
        if (!db) return;
        return db.doc('estado/actual').set({ json: txt, cuando: new Date().toISOString() }).catch(function () {
          var d2 = JSON.parse(txt); delete d2.play; if (d2.G) d2.G.log = d2.G.log.slice(-12);
          return db.doc('estado/actual').set({ json: JSON.stringify(d2), cuando: new Date().toISOString(), recortado: true });
        });
      }).catch(function () {});
    }, 400);
  }
  /* al abrir: si el teléfono no recuerda la partida, se pregunta a la nube */
  function recuperaNube() {
    var espera = setTimeout(function () { recuerda.listo = true; st.buscando = false; if (st.screen === 'inicio') render(); }, 12000);
    base().then(function (db) { return db ? db.doc('estado/actual').get() : null; }).then(function (snap) {
      clearTimeout(espera); recuerda.listo = true; st.buscando = false;
      var d = null; try { if (snap && snap.exists) d = JSON.parse(snap.data().json); } catch (e) {}
      if (d && d.v === 3 && d.G && d.screen === 'partida' && st.screen === 'inicio' && !st.G && !st.modal) arrancar(d); else if (st.screen === 'inicio') render();
    }).catch(function () { clearTimeout(espera); recuerda.listo = true; st.buscando = false; if (st.screen === 'inicio') render(); });
  }
  function recordado() { try { var t = window.localStorage.getItem(LLAVE); return t ? JSON.parse(t) : null; } catch (e) { return null; } }
  function arrancar(d) {
    d = d || recordado() || {};
    if (!arrancar.hecho) { arrancar.hecho = true; if (INV || (d.G && d.screen === 'partida')) recuerda.listo = true; else { st.buscando = true; recuperaNube(); } }
    if (d.fac) st.fac = d.fac; if (d.riv) st.riv = d.riv; if (d.dif && DIF[d.dif]) st.dif = d.dif;
    /* una partida guardada con las reglas de la versión anterior no se puede seguir: se vuelve al inicio */
    if (d.v === 3 && d.G && d.screen === 'partida') { st.G = d.G; st.screen = 'partida'; if (d.match) st.match = d.match; st.tuto = !!d.tuto; st.tp = 0; st.tutoFin = false; if (d.final) st.modal = 'final'; if (d.diario) diario = d.diario; st.guardado = d.guardado || '';
      if (d.play && d.play.evs && d.play.evs.length && d.play.evs[Math.min(d.play.i || 0, d.play.evs.length - 1)].snap) { st.play = { evs: d.play.evs, i: Math.min(d.play.i || 0, d.play.evs.length - 1), tapadas: d.play.tapadas || [] }; st.modal = null; } }
    try { render(); }
    catch (e) { /* una partida guardada que esta versión ya no entiende: se tira y se vuelve al inicio */
      recuerda.quieto = true; try { window.localStorage.removeItem(LLAVE); } catch (e2) {}
      st.G = null; st.screen = 'inicio'; st.modal = null; st.play = null; diario = null; recuerda.quieto = false; render();
    }
  }
  var ancho = tel(); window.addEventListener('resize', function () { if (tel() !== ancho) { ancho = tel(); render(); } });
  var hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(guardar);
  if (hot && hot.ready) hot.ready(arrancar); else arrancar(hot && hot.data);
})();
