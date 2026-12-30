/* Ratas de Neón: Bronca. Prototipo 0.1: la pantalla (pensada para el teléfono). */
(function () {
  var D = window.BRONCA_DATOS, B = window.BRONCA, C = D.CARTAS, AJ = D.AJUSTE, FACS = D.FACS;
  var VERSION = '0.68.1', LLAVE = 'ratas-bronca-partida';
  var app = document.getElementById('app');
  var NIVELES = { facil: { nom: 'Fácil', que: 'La máquina juega a lo loco', ia: 'facil' }, normal: { nom: 'Normal', que: 'Piensa antes de colocar', ia: 'normal' }, cabron: { nom: 'Cabrón', que: 'Y además con ventaja', ia: 'normal', cartas: 1, vida: 4 } };

  var st = { pant: 'inicio', fac: 'C', nivel: 'normal', S: null, sel: null, modo: null, modal: null, cine: null, resumen: null, aviso: '', ojo: false, deshacer: [], hechas: 0, cron: [], auto: true, antes: null, guardado: '', id: '', flash: null, buscando: false, tuto: null, esTuto: false, flechas: 'todas', nuevas: {}, riv: 'O', rapida: false };
  var S = null;

  /* ---------- utilidades de texto ---------- */
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  /* signos y Voltios con su color; **así** en negrita */
  function colores(t) {
    return esc(t)
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/(−\d+ Voltios?|−\d+(?: de (?:vida|pegada))?)/g, '<span class="menos">$1</span>')
      .replace(/(\+\d+ Voltios?|\+\d+(?: de (?:vida|pegada))?)/g, '<span class="mas">$1</span>')
      .replace(/(^|[^+−\d>])(\d+ Voltios?)/g, '$1<span class="volt">$2</span>');
  }
  function rival() { return S && st.pant === 'mesa' ? S.P[1].fac : st.riv; }
  /* la banda de enfrente: en el modo historia trae nombre y jefe propios */
  function FR() { return (S && st.pant === 'mesa' && S.P[1].banda) || FACS[rival()]; }
  /* modo pruebas: todas las bandas y la torre abiertas sin pasarse nada. No toca el progreso: al quitarlo, todo vuelve a como estaba */
  function pruebas() { return guardadito('ratas-bronca-pruebas') === '1'; }
  function abreReal(f) { var K = D.COLEC[f]; return !K.abre || !!estrellas(K.abre)[0]; }
  function abre(f) { return pruebas() || abreReal(f); }
  var BANDAS = D.BANDAS;
  function otras(f) { return BANDAS.filter(function (x) { return x !== f && abre(x); }); }
  function cuadra() { if (!FACS[st.fac] || !abre(st.fac)) st.fac = 'C'; if (!FACS[st.riv] || st.riv === st.fac || !abre(st.riv)) st.riv = otras(st.fac)[0]; }
  /* el nombre corto que cabe en un hueco: sin «El de la», «La del»… */
  function corto(n) { var t = n.replace(/^(El del |El de la |El de |La del |La de |El |La |Las |Los )/, ''); return t.charAt(0).toUpperCase() + t.slice(1); }
  /* el nombre en la carta pequeña: sin artículo si es largo y, si aun así es largo, con letra más apretada */
  function nnC(n) { var t = n.length > 12 ? corto(n) : n; return '<span class="nn' + (t.length > 12 ? ' lg xl' : t.length > 11 ? ' lg' : '') + '">' + esc(t) + '</span>'; }
  function hace(id, mia) {
    var t = mia ? C[id].mia : C[id].suya;
    var enMesa = S && st.pant === 'mesa', suJefe = enMesa ? FACS[st.fac].jefe.corto : FACS[C[id].fac].jefe.corto;
    return t.replace(/\{R\}/g, FR().los).replace(/\{J\}/g, mia ? FR().jefe.corto : FACS[st.fac].jefe.corto).replace(/\{M\}/g, mia ? suJefe : FR().jefe.corto).replace(/^(\*\*)?([a-zñ])/, function (m, x, y) { return (x || '') + y.toUpperCase(); });
  }
  function lema(id) { return C[id].lema.replace(/\{J\}/g, FR().jefe.corto); }
  function img(k) { return 'img/' + k + '.jpg'; }
  function imgC(id) { return img('c_' + id); }
  function fotoC(id) { return 'data-enc="' + id + '" style="background-image:url(' + imgC(id) + ')"'; }
  /* encuadra cada dibujo en su hueco: la cara centrada y entera, y más cerca si es pequeña. En la mesa se centra más arriba, porque abajo van el nombre y los números */
  function encuadra() {
    var L = [].map.call(app.querySelectorAll('[data-enc]'), function (x) { return { x: x, w: x.clientWidth || x.offsetWidth, h: x.clientHeight || x.offsetHeight, f: D.FOCO[x.getAttribute('data-enc')], mesa: !!x.closest('.hueco'), gr: !!x.closest('.grande, .abrec, .cg') }; });
    L.forEach(function (o) {
      if (!o.w || !o.h || !o.f) return;
      var R = 1.25, cubre = Math.max(o.w, o.h / R), cab = (o.f[2] - o.f[1]) / 100, quiero = o.h * (o.mesa ? .5 : .66) / (cab * R), W = o.gr ? cubre : Math.max(cubre, Math.min(quiero, cubre * 1.6)), H;
      if (!o.gr && !o.mesa && o.f[0] < 38) W = Math.max(W, Math.min(o.w * .46 / (o.f[0] / 100), o.h / (cab * R), cubre * 1.9));      /* caras muy a la izquierda: que no las tape el número del coste */
      H = W * R;
      var cy = (o.f[1] + o.f[2]) / 200 * H, x = Math.min(Math.max(o.f[0] / 100 * W - o.w * (o.mesa || o.gr ? .5 : .54), 0), W - o.w), y = cy - o.h * (o.mesa ? .36 : .5);
      if (cab * H > o.h * .9) y = Math.max(y, o.f[1] / 100 * H - 1);      /* si la cara no cabe entera, manda la de arriba: ojos antes que barbilla */
      if (cab * H > o.h * .9) y = Math.min(y, o.f[1] / 100 * H + cab * H * .16);
      y = Math.min(Math.max(y, 0), H - o.h);
      o.x.style.backgroundSize = W.toFixed(1) + 'px ' + H.toFixed(1) + 'px'; o.x.style.backgroundPosition = (-x).toFixed(1) + 'px ' + (-y).toFixed(1) + 'px';
    });
  }
  /* el dibujo entero, a toda pantalla */
  function vLupa(id) { return '<div class="velo lupa" data-a="lupano"><img src="' + imgC(id) + '" alt="' + esc(C[id].full) + '"><p><b>' + esc(C[id].full) + '</b><span>Toca para cerrar</span></p></div>'; }
  function lupaBt(id) { return '<button class="blupa" data-a="lupa" data-id="' + id + '" aria-label="Ver el dibujo entero"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 3h5v5M8 17H3v-5M17 3l-6 6M3 17l6-6"/></svg>Ampliar</button>'; }
  function imgJ(fac) { var j = FACS[fac].jefe.img; return img(j); }

  /* el dibujito de a quién pega: dos filas de tres casillas de la otra banda. alreves = carta de la máquina (su fila cercana queda arriba) */
  function icono(m, alreves) {
    var cerca = alreves ? 0 : 7, lejos = alreves ? 7 : 0, on = [], x = [0, 6.5, 13], s = '';
    if (m === 'N') return '<svg viewBox="0 0 18 12" aria-hidden="true"><rect x="3" y="5" width="12" height="2" rx="1" fill="rgba(255,255,255,.4)"/></svg>';
    if (m === 'R') return '<svg viewBox="0 0 18 12" aria-hidden="true"><path d="M9 1l2.2 3.6 4.1.6-3 2.8.8 4L9 10.1 4.9 12l.8-4-3-2.8 4.1-.6z" fill="#ffb54a"/></svg>';
    if (m === 'C') return '<svg viewBox="0 0 18 12" aria-hidden="true"><circle cx="9" cy="6" r="4.2" fill="none" stroke="#ffb54a" stroke-width="1.6"/><path d="M9 0v4M9 8v4M2 6h4M12 6h4" stroke="#ffb54a" stroke-width="1.6"/></svg>';
    if (m === 'F') on = [[1, cerca]]; else if (m === 'D') on = [[0, cerca], [2, cerca]]; else if (m === 'B') on = [[0, cerca], [1, cerca], [2, cerca]]; else if (m === 'L') on = [[1, lejos]];
    for (var r = 0; r < 2; r++) for (var c = 0; c < 3; c++) { var y = r * 7, lit = on.some(function (o) { return o[0] === c && o[1] === y; }); s += '<rect x="' + x[c] + '" y="' + y + '" width="5" height="5" rx="1" fill="' + (lit ? '#ffb54a' : 'rgba(255,255,255,.22)') + '"/>'; }
    return '<svg viewBox="0 0 18 12" aria-hidden="true">' + s + '</svg>';
  }

  /* ---------- guardado en el teléfono y en la nube del artefacto ---------- */
  function guardadito(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function guardalo(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  (function () { var f = guardadito('ratas-bronca-flechas'); if (f === 'mias' || f === 'todas' || f === 'no') st.flechas = f; })();
  st.rapida = guardadito('ratas-bronca-contexto') !== '1';   /* por defecto, jugada rápida y sin texto (0.59) */
  var baseP = null;
  function base() { if (!baseP) baseP = (window.claude && window.claude.use ? window.claude.use('db') : Promise.resolve(null)).catch(function () { return null; }); return baseP; }
  function paquete() { return { v: 2, pant: st.pant, fac: st.fac, riv: st.riv, nivel: st.nivel, S: S, cron: st.cron.slice(-260), id: st.id, auto: st.auto, hechas: st.hechas, tuto: st.tuto, esTuto: st.esTuto, hist: st.hist || null, torre: st.torre || null }; }
  function recuerda(nube) {
    var txt = ''; try { txt = JSON.stringify(paquete()); guardalo(LLAVE, txt); } catch (e) {}
    if (!nube || !txt) return;
    clearTimeout(recuerda.reloj);
    recuerda.reloj = setTimeout(function () { base().then(function (db) { if (db) return db.doc('estado/actual').set({ json: txt, cuando: new Date().toISOString() }); }).catch(function () {}); }, 500);
  }
  function retoma(d) {
    if (!d || d.v !== 2) return false;
    if (d.fac && FACS[d.fac]) st.fac = d.fac; if (d.riv && FACS[d.riv]) st.riv = d.riv; if (d.S && d.S.P && d.pant === 'mesa') { st.fac = d.S.P[0].fac; st.riv = d.S.P[1].fac; } cuadra(); if (d.nivel && NIVELES[d.nivel]) st.nivel = d.nivel; if (d.auto === false) st.auto = false;
    if (d.S && d.S.v === 2 && d.pant === 'mesa') { S = d.S; S.ev = []; st.S = S; st.pant = 'mesa'; st.fac = S.P[0].fac; st.riv = S.P[1].fac; st.sueltaFin = null; st.cron = d.cron || []; st.id = d.id || ('b' + Date.now()); st.hechas = d.hechas || 0; st.deshacer = []; st.cine = null; st.resumen = null; st.sel = null; st.modo = null; st.modal = S.fin !== null ? 'fin' : null; st.esTuto = !!d.esTuto; st.hist = d.hist && D.HISTORIA.C.broncas[d.hist.i] ? d.hist : null; st.histFin = null; st.torre = d.torre && d.torre.n >= 1 && d.torre.n <= 50 && FACS[d.torre.f] ? d.torre : null; st.torreFin = null; st.tuto = d.tuto || null; if (st.tuto && (!TUTO[st.tuto.r] || (!st.tuto.espera && !TUTO[st.tuto.r][st.tuto.fase][st.tuto.i]))) st.tuto = null;
      if (!st.tuto && S.fin === null && S.cur === 1) S.cur = 0;   /* partida guardada a medio choque (el cuelgue de la 0.32): se vuelve a colocar */
      if (st.tuto && st.tuto.espera) { st.tuto.espera = false; st.tuto.fase = 'luego'; st.tuto.i = 0; if (!TUTO[st.tuto.r].luego.length) avanzaTuto(); }
      else if (st.tuto) { /* lo que estaba a medio tocar (carta elegida, chute, venta) se pierde al recargar: se vuelve al primer toque de ese gesto */
        var L = TUTO[st.tuto.r][st.tuto.fase], k = st.tuto.i;
        while (k > 0 && L[k] && /^(hueco|carta|vendesi)$/.test(L[k].toca || '') && /^(naipe|carta|chute|jefada)$/.test(L[k - 1].toca || '')) k--;
        st.tuto.i = k;
      }
      return true; }
    return false;
  }

  /* ---------- sonido (efectos hechos con el navegador, como en el primer juego) ---------- */
  var SON = { ctx: null, on: guardadito('ratas-de-neon-sonido') !== '0', mus: guardadito('ratas-de-neon-musica') !== '0', audio: null };
  function actx() { if (!SON.ctx) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; try { SON.ctx = new A(); } catch (e) { return null; } } if (SON.ctx.state === 'suspended') { try { SON.ctx.resume(); } catch (e2) {} } return SON.ctx; }
  function tono(o) { var c = actx(); if (!c) return; var t = c.currentTime + (o.t || 0), os = c.createOscillator(), g = c.createGain(); os.type = o.tipo || 'sine'; os.frequency.setValueAtTime(o.f0, t); if (o.f1) os.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur); os.connect(g); g.connect(c.destination); os.start(t); os.stop(t + o.dur + 0.03); }
  function ruido(o) { var c = actx(); if (!c) return; var t = c.currentTime + (o.t || 0), n = Math.max(1, Math.floor(c.sampleRate * o.dur)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = o.tipo || 'lowpass'; f.Q.value = o.q || 0.7; f.frequency.setValueAtTime(o.f0, t); if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur); g.gain.setValueAtTime(o.vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur); s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); }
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
    zum: function () { ruido({ tipo: 'bandpass', q: 1.5, dur: 0.24, vol: 0.22, f0: 400, f1: 2600 }); },
    jefazo: function () { tono({ f0: 150, f1: 34, dur: 0.34, vol: 0.7 }); ruido({ dur: 0.16, vol: 0.5, f0: 2400, f1: 200 }); tono({ tipo: 'square', f0: 330, f1: 150, dur: 0.22, vol: 0.09, t: 0.07 }); ruido({ tipo: 'bandpass', q: 3, dur: 0.3, vol: 0.2, f0: 900, f1: 300, t: 0.1 }); },
    cristal: function () { for (var i = 0; i < 7; i++) tono({ tipo: 'triangle', f0: 1500 + Math.random() * 2600, f1: 500 + Math.random() * 500, dur: 0.14 + Math.random() * 0.2, vol: 0.09, t: 0.05 + i * 0.055 }); ruido({ tipo: 'highpass', dur: 0.55, vol: 0.3, f0: 2400, f1: 5200, t: 0.03 }); },
    no: function () { tono({ tipo: 'square', f0: 140, f1: 110, dur: 0.12, vol: 0.07 }); }
  };
  function suena(k) { if (!SON.on || !k || !EFECTO[k]) return; try { EFECTO[k](); } catch (e) {} }
  function sonidoDe(e) {
    if (e.k === 'pega' || e.k === 'fin') return ''; if (e.k === 'muere') return 'muerte'; if (e.k === 'boom') return 'reventon'; if (e.k === 'baja') return 'carta';
    if (e.k === 'mueve' || e.k === 'echa' || e.k === 'borra') return 'mueve'; if (e.k === 'choque' || e.k === 'ronda') return 'sello'; if (e.k === 'chute') return 'voltio'; if (e.k === 'jefada') return 'sobre';
    if (e.k === 'efecto') return /−\d+ de vida/.test(e.txt) ? 'golpe' : /Voltio/.test(e.txt) ? 'voltio' : /\+\d/.test(e.txt) ? 'sube' : '';
    return '';
  }
  /* la música: una pista para el inicio y los mapas, y otra para la bronca según contra quién sea. Se cambia fundiendo donde el aparato deja tocar el volumen (en iPhone no deja: ahí se corta y entra la otra) */
  var PISTAS = { inicio: 'lofi-relax', C: 'pelea-correcables', O: 'pelea-orcos', A: 'pelea-aether', P: 'pelea-cepa', S: 'pelea-sindicato' }, VOLM = 0.16;
  SON.aud = {}; SON.cual = null; SON.funde = (function () { try { var t = new Audio(); t.volume = 0.5; return t.volume === 0.5; } catch (e) { return false; } })();
  function pistaAhora() { return st.pant === 'mesa' && S && S.P && S.P[1] && PISTAS[S.P[1].fac] ? S.P[1].fac : 'inicio'; }
  function fundeMus() {
    clearInterval(SON.tf); var k;
    if (!SON.funde) { for (k in SON.aud) if (k !== SON.cual) SON.aud[k].pause(); return; }
    SON.tf = setInterval(function () {
      var hecho = true;
      for (var z in SON.aud) { var A = SON.aud[z], d = z === SON.cual ? VOLM : 0, v = A.volume;
        if (Math.abs(v - d) <= 0.013) { A.volume = d; if (!d && !A.paused) A.pause(); } else { A.volume = v + (d > v ? 0.012 : -0.012); hecho = false; } }
      if (hecho) clearInterval(SON.tf);
    }, 60);
  }
  function musica() {
    var k, A;
    if (!SON.mus || document.hidden || (st.modal && st.modal.t === 'cap1' && st.modal.pl)) { clearInterval(SON.tf); for (k in SON.aud) SON.aud[k].pause(); return; }
    var q = pistaAhora();
    if (!SON.aud[q]) { try { A = new Audio('musica/' + PISTAS[q] + '.mp3'); A.loop = true; A.volume = SON.cual && SON.funde ? 0 : VOLM; A.preload = 'auto'; SON.aud[q] = A; } catch (e) { return; } }
    A = SON.aud[q];
    var cambia = SON.cual !== q, parada = A.paused;
    if (cambia) { if (q !== 'inicio' && SON.cual) { try { A.currentTime = 0; } catch (e2) {} } SON.cual = q; }
    if (parada) { var p = A.play(); if (p && p.catch) p.catch(function () {}); }
    if (cambia || parada) fundeMus();
  }
  document.addEventListener('pointerdown', function () { if (SON.on) actx(); musica(); }, true);
  document.addEventListener('visibilitychange', musica);
  function vSonido() { return '<button class="flaco" data-a="son" aria-pressed="' + SON.on + '">Sonido: ' + (SON.on ? 'sí' : 'no') + '</button><button class="flaco" data-a="mus" aria-pressed="' + SON.mus + '">Música: ' + (SON.mus ? 'sí' : 'no') + '</button>'; }


  /* ---------- tutorial «Aprende con Tony» (rehecho en la 0.58): cuatro rondas guiadas con cartas fijas, y luego sigues tú ----------
     Todo pasa encima de la mesa: se oscurece lo demás, un foco va a lo que toca mirar y Tony lo dice al lado, en una frase.
     antes: pasos con «toca» (solo vale tocar eso) o sin él (se pasa tocando donde sea). flecha: la de esa carta, creciendo una y otra vez. carta: se abre en grande.
     cine: notas que paran el combate justo en ese golpe (k: tipo de paso; id: la carta que pega o que muere).
     Las cifras salen de simular este guion con el motor (bronca_herr/t58/guion.js): si se cambian cartas o números, hay que repasarlas. */
  var TUTO_MAZOS = [['novato', 'libreta', 'perro', 'blas', 'buitres', 'veterana', 'chato', 'puri', 'sobrevoltado'], ['orquillo', 'rapero', 'saltadientes', 'muro', 'jessi', 'carne', 'cobrador']];
  var TUTO = {
    1: { m: [['orquillo', 0]],
      antes: [
        { luz: ['jefeR'], vida: 1, dice: 'Esta es **La Madre.** Si su corazón llega a 0, **ganas.**' },
        { luz: ['jefeY'], vida: 0, dice: 'Y este soy yo, **Tony.** Si el mío llega a 0, **pierdes.**' },
        { carta: 'novato', dice: 'Tus cartas son así:' },
        { toca: 'naipe', id: 'novato', dice: 'Tienes 1 Voltio y el Pagaré cuesta 1. **Tócalo.**' },
        { toca: 'hueco', i: 1, dice: 'Ponlo **aquí, delante.**' },
        { flecha: [0, 1], luz: ['h01', 'jefeR'], dice: 'Esta **flecha azul** dice a quién va a pegar. Enfrente no tiene a nadie: va **directa a La Madre.**' },
        { toca: 'listo', dice: 'Pulsa **Listo** y se pegan todos a la vez.' }
      ],
      cine: [
        { k: 'pega', id: 'orquillo', luz: ['h10', 'jefeY'], dice: 'Su Orquillo no tiene a nadie enfrente, así que **me pega a mí.**' },
        { k: 'pega', id: 'novato', luz: ['h01', 'jefeR'], dice: 'Y tu Pagaré, igual: **a La Madre.** Columna vacía, hostia al jefe.' }
      ], luego: [] },
    2: { m: [['rapero', 1]],
      antes: [
        { flecha: [1, 1], luz: ['h11', 'h01'], dice: 'Las **flechas naranjas** son las suyas. Su Bafles va **a por tu Pagaré.**' },
        { toca: 'naipe', id: 'libreta', dice: 'Cada ronda tienes 1 Voltio más. Gástate los 2 en **la Cuentas.**' },
        { toca: 'hueco', i: 4, dice: '**Detrás del Pagaré.** El de delante tapa al de detrás.' },
        { toca: 'listo', dice: 'Ellos ya han colocado. **¡A hostias!**' }
      ],
      cine: [
        { k: 'muere', id: 'novato', luz: ['h01', 'h04'], dice: 'Palma el Pagaré **y encima cobras: +2 Voltios.** Y la Cuentas, por cada muerto tuyo, le quita **−2 de vida** a La Madre.' }
      ], luego: [] },
    3: { m: [['saltadientes', 2]],
      antes: [
        { flecha: [1, 0], luz: ['h10', 'jefeY'], dice: 'El Orquillo me sigue zurrando porque **nadie se le pone delante.** Eso se acabó.' },
        { toca: 'naipe', id: 'perro', dice: 'Tienes 5 Voltios. Primero, **el Perro.**' },
        { toca: 'hueco', i: 0, dice: '**Enfrente del Orquillo.**' },
        { toca: 'naipe', id: 'blas', dice: 'Y con los 3 que quedan, **el Recibos.** Aguanta mucho.' },
        { toca: 'hueco', i: 1, dice: 'Aquí, para **tapar a la Cuentas.**' },
        { toca: 'listo', dice: '**Listo.**' }
      ],
      cine: [
        { k: 'pega', id: 'perro', luz: ['h00', 'h10'], dice: 'El Perro le suelta **−2 de vida** y el Orquillo, al hoyo. **A mí ya no me toca.**' },
        { k: 'pega', id: 'saltadientes', luz: ['h12', 'jefeY'], dice: 'Pero este se ha colado **por el hueco que quedaba.** Si colocas primero, ellos lo ven.' }
      ], luego: [] },
    4: { m: [['muro', 0], ['jessi', 3]],
      antes: [
        { luz: ['h10', 'h13'], dice: 'La Farmacia se esconde **detrás del Tabique.** De frente no la alcanzas.' },
        { toca: 'naipe', id: 'buitres', dice: 'El Buitre pega **de lejos:** se salta al de delante.' },
        { toca: 'hueco', i: 3, dice: 'Ponlo **detrás.** Desde ahí también llega.' },
        { toca: 'chute', dice: 'Pega 1 y ella tiene 3 de vida. **Chute: 2 Voltios y pega +2** esta ronda.' },
        { toca: 'carta', i: 3, dice: 'Para **el Buitre.**' },
        { toca: 'listo', dice: '**¡A hostias!**' }
      ],
      cine: [
        { k: 'pega', id: 'buitres', luz: ['h03', 'h13'], dice: '**−3 y Farmacia fuera.** El Tabique, de adorno.' }
      ],
      luego: [
        { luz: ['jefada'], dice: 'Mi especialidad: una vez por partida **vendo a una carta tuya** y cobras +3 Voltios. Úsala cuando quieras.' },
        { dice: 'Ya sabes pegarte. **Esta bronca la acabas tú.** Si dudas, toca una carta y te digo lo que hace.' }
      ] }
  };
  var TUTO_N = 4;
  function pasoTuto() { var t = st.tuto; if (!t || !S || st.pant !== 'mesa') return null; var R = TUTO[t.r]; if (!R) return null; return R[t.fase][t.i] || null; }
  function avanzaTuto() {
    var t = st.tuto; if (!t) return; t.i++;
    while (st.tuto && (!TUTO[t.r] || t.i >= TUTO[t.r][t.fase].length)) {
      if (t.fase === 'antes') break;                    /* tras el último «antes» (Listo) se espera a la jugada */
      t.r++; t.fase = 'antes'; t.i = 0;
      if (!TUTO[t.r]) { st.tuto = null; st.aviso = ''; guardalo('ratas-bronca-tuto', '1'); }
    }
    recuerda(false);
  }
  /* la nota de Tony que toca en este paso del combate, si la hay */
  function notaDe(e) {
    if (st.esTuto && !st.tuto && e) { if (e.nota === undefined) e.nota = notaGuia(e); return e.nota; }
    var R = st.tuto && e ? TUTO[e.t] : null; if (!R || !R.cine) return null;
    var id = e.muerto || null; if (!id && e.snap) e.snap.P.forEach(function (P) { P.mesa.forEach(function (X) { if (X && X.u === e.de) id = X.id; }); });
    return R.cine.filter(function (n) { return n.k === e.k && n.id === id; })[0] || null;
  }
  function sacaNota() { var c = st.cine, n = c && notaDe(c.evs[c.i]); if (!n) return; st.nota = n; c.t0 = Date.now(); if (!st.modal) ponFoco(n); }
  /* el foco: oscurece la mesa menos lo que toca mirar y pone la frase al lado. Se desliza desde donde estaba */
  var focoAntes = null, focoT = 0;
  function quitaFoco() { [].forEach.call(app.querySelectorAll('.foco, .globo'), function (x) { x.remove(); }); }
  function dondeToca(T) {
    var sel = T.toca === 'naipe' ? '.naipe[data-id="' + T.id + '"]' : T.toca === 'hueco' || T.toca === 'carta' ? '.hueco[data-p="0"][data-i="' + T.i + '"]' : T.toca ? '[data-a="' + T.toca + '"]' : '';
    return sel ? app.querySelector('.mesa ' + sel) : null;
  }
  function ponFoco(T) {
    var m = app.querySelector('.mesa'); quitaFoco(); if (!m || !T) return;
    var rm = m.getBoundingClientRect(), W = rm.width, H = rm.height, r = null, el = null;
    if (T.toca) { el = dondeToca(T); if (el) { el.classList.add('aqui'); if (T.toca === 'naipe' && el.scrollIntoView) { try { el.scrollIntoView({ inline: 'nearest', block: 'nearest' }); } catch (e) {} } } }
    var els = el ? [el] : (T.luz || []).map(function (k) { return m.querySelector(k === 'jefeR' ? '.jefe.suyo' : k === 'jefeY' ? '.jefe.mio' : k === 'jefada' ? '.jefada' : k.charAt(0) === 'u' ? '.hueco[data-u="' + k.slice(1) + '"]' : '.hueco[data-p="' + k.charAt(1) + '"][data-i="' + k.charAt(2) + '"]'); });
    els.forEach(function (x) { if (!x) return; var b = x.getBoundingClientRect(), q = { a: b.left - rm.left, b: b.top - rm.top, c: b.right - rm.left, d: b.bottom - rm.top }; r = r ? { a: Math.min(r.a, q.a), b: Math.min(r.b, q.b), c: Math.max(r.c, q.c), d: Math.max(r.d, q.d) } : q; });
    if (T.vida !== undefined) { var cz = m.querySelector(T.vida === 1 ? '.jefe.suyo .vidaj' : '.jefe.mio .vidaj'); if (cz) cz.classList.add('late'); }
    var f = document.createElement('div'), p = r ? { x: Math.max(1, r.a - 5), y: Math.max(1, r.b - 5), X: Math.min(W - 1, r.c + 5), Y: Math.min(H - 1, r.d + 5) } : { x: W / 2, y: H / 2, X: W / 2, Y: H / 2 };
    function caja(q) { f.style.left = q.x + 'px'; f.style.top = q.y + 'px'; f.style.width = (q.X - q.x) + 'px'; f.style.height = (q.Y - q.y) + 'px'; }
    f.className = 'foco' + (r ? T.toca ? ' toca' : '' : ' nada') + (T.guia ? ' suave' : ''); caja(focoAntes || { x: 0, y: 0, X: W, Y: H }); m.appendChild(f); void f.offsetWidth; caja(p); focoAntes = r ? p : null;
    var g = document.createElement('div'); g.className = 'globo' + (T.carta ? ' concarta' : '');
    g.innerHTML = '<p>' + '<span class="tcara" style="background-image:url(' + img('tonycara') + ')"></span>' + colores(T.dice) + '</p>' + (T.carta ? vCartaGuia(T.carta) : '') + (T.toca ? '' : '<span class="sig">Toca para seguir</span>');
    m.appendChild(g);
    var h = g.offsetHeight, y, lado = '';
    if (!r) y = (H - h) / 2; else if (H - p.Y >= h + 18) { y = p.Y + 13; lado = 'baja'; } else if (p.y >= h + 18) { y = p.y - h - 13; lado = 'sube'; } else y = Math.max(6, (H - h) / 2);
    g.style.top = y + 'px'; if (lado) { g.classList.add(lado); f.classList.add(lado); g.style.setProperty('--pico', Math.max(24, Math.min(W - 36, (p.x + p.X) / 2 - g.offsetLeft)) + 'px'); }
    if (T.flecha) creceFlecha(T.flecha[0], T.flecha[1]);
    focoT = Date.now();
  }
  /* una carta en grande con lo que significa cada número */
  function vCartaGuia(id) {
    var c = C[id];
    return '<span class="cguia"><span class="cg"><span class="foto" ' + fotoC(id) + '></span><span class="n1 cst">' + c.coste + '</span><span class="cn">' + esc(c.nom) + '</span><span class="n2">' + icono(c.modo) + c.peg + '</span><span class="n3"><i>♥</i>' + c.vida + '</span></span>' +
      '<span class="cl"><span class="l1"><b class="cst">' + c.coste + '</b>Los Voltios que cuesta</span><span class="l2"><b>' + c.peg + '</b>Lo que pega</span><span class="l3"><b><i>♥</i>' + c.vida + '</b>La vida que aguanta</span></span></span>';
  }
  /* la flecha de una carta, gorda y creciendo desde la carta hasta su objetivo, una y otra vez; las demás se apagan */
  function creceFlecha(p, i) {
    var svg = app.querySelector('svg.lineas'), l = svg && svg.querySelector('.lin[data-de="' + p + i + '"]'); if (!l) return;
    svg.classList.add('guia'); var d = l.getAttribute('d'), col = p === 0 ? '#45d2ff' : '#ff9a4a', g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), kt = 'dur="1.9s" repeatCount="indefinite" calcMode="linear" keyTimes="0;0.55;1"';
    g.setAttribute('class', 'crece');
    g.innerHTML = '<path d="' + d + '" class="cama" stroke="' + col + '"/><path d="' + d + '" class="cuerda" pathLength="100" stroke="' + col + '" stroke-dasharray="100 200" stroke-dashoffset="0">' + (QUIETO ? '' : '<animate attributeName="stroke-dashoffset" values="100;0;0" ' + kt + '/>') + '</path>' +
      '<path d="M-10 -11L13 0L-10 11z" style="fill:' + col + ';stroke:#0a0812;stroke-width:1.5"><animateMotion path="' + d + '" rotate="auto" ' + (QUIETO ? 'dur="0.01s" fill="freeze"' : kt + ' keyPoints="0;1;1"') + '/></path>';
    svg.appendChild(g);
  }
  /* tras pintar: el foco del paso, o la nota si el combate está parado en ella */
  function marcaTuto() {
    if (hayAdios()) { focoAntes = null; return ponFoco({ dice: 'Hasta aquí la niñera. **Ahora te buscas la vida, chaval.**' }); }
    if (!st.esTuto || st.pant !== 'mesa' || !S || S.fin !== null && !st.cine) { focoAntes = null; return; }
    if (st.modal) return;
    if (st.cine) { if (st.nota) ponFoco(st.nota); else focoAntes = null; return; }
    if (suelto()) { if (S.cur === 0) ponGuia(); return; }
    ponFoco(pasoTuto());
  }
  function tocaBien(T, a, el) {
    if (T.toca === 'naipe') return a === 'naipe' && S.P[0].mano[+el.getAttribute('data-i')] === T.id;
    if (T.toca === 'hueco' || T.toca === 'carta') return a === 'hueco' && el.getAttribute('data-p') === '0' && +el.getAttribute('data-i') === T.i;
    return a === T.toca;
  }

  /* ---------- la bronca del tutorial, ya suelta (0.61): juegas a tu aire y Tony solo comenta lo que pasa en el combate ----------
     Hasta tres notas por ronda y cada cosa, contadas veces. En la bronca siguiente se despide y no vuelve a decir nada. */
  var MAZO_FLOJO = ['orquillo', 'cobrador', 'orquillo', 'rapero', 'orquillo', 'cobrador', 'rapero', 'orquillo', 'cobrador', 'orquillo'], VIDA_FLOJA = -15;
  function suelto() { return !!(st.esTuto && !st.tuto && S && S.fin === null && st.pant === 'mesa'); }
  function gv() { return st.gv || (st.gv = { ids: { orquillo: 1, rapero: 1, saltadientes: 1, muro: 1, jessi: 1 }, n: {}, r: {}, t: {}, v: '' }); }
  function Al(id) { return esc(B.al(C[id].nom)); }
  function notaGuia(e) {
    var g = gv(), J = FR().jefe, vivos = [], t = '';
    function veces(k, L) { var n = g.n[k] || 0; if (n >= L.length) return ''; g.n[k] = n + 1; return L[n]; }
    if (e.k === 'baja' && e.p === 1) {
      var id = null; e.snap.P[1].mesa.forEach(function (X) { if (X && X.u === e.de) id = X.id; });
      if (!id || g.ids[id]) return null; g.ids[id] = 1;
      return { luz: ['u' + e.de], dice: 'Carta nueva: **' + esc(C[id].nom) + '.** ' + esc(lema(id)) + '.' };
    }
    if ((g.r[e.t] || 0) >= 3) return null;
    function tapado(u) { var M = e.snap.P[0].mesa; for (var k = 0; k < 3; k++) if (M[k] && M[k].u === u && M[k + 3]) return [M[k], M[k + 3]]; return null; }
    var tp = e.k === 'pega' && e.p === 1 && e.a && e.a.length === 1 ? tapado(e.a[0]) : null;
    if (e.k === 'pega' && e.p === 1 && e.a && e.a.indexOf('j0') >= 0) t = veces('yo', ['Esa me la como yo: **nadie tapaba esa columna.**', '¡Otra vez a mí! **Ponme a alguien ahí delante.**']);
    else if (e.k === 'pega' && e.p === 0 && e.a && e.a.indexOf('j1') >= 0) { var q = e.snap.P[1].jv; if (q > 0) t = q <= 6 && !g.n.casi ? veces('casi', ['Le quedan ' + q + '. **A La Madre la tienes a punto de caramelo.**']) : veces('ella', ['Columna vacía y **a La Madre.** Le quedan ' + q + '.']); }
    else if (tp) t = veces('tapa', [esc(C[tp[0].id].nom) + ' se come el golpe. **' + esc(C[tp[1].id].nom) + ', detrás, ni un rasguño.**']);
    else if (e.k === 'efecto' && e.p === 1 && /cobra su dosis/.test(e.txt || '')) t = veces('dosis', ['Sus gordos cobran **dosis: 1 Voltio cada ronda.** Si no se la pagan, revientan.']);
    else if (e.k === 'muere' && e.p === 0) { var m = (e.txt || '').match(/te paga el muerto: \+(\d+)/); if (m) t = veces('mio', ['Cae ' + esc(B.min(C[e.muerto].nom)) + ', **pero cobras: +' + m[1] + (m[1] === '1' ? ' Voltio.**' : ' Voltios.**')]); }
    else if (e.k === 'muere' && e.p === 1) t = veces('suyo', [esc(C[e.muerto].nom) + ', al hoyo. **Uno menos entre tú y La Madre.**', esc(C[e.muerto].nom) + ', también. **Le estás cogiendo el gusto.**']);
    if (!t) return null;
    g.r[e.t] = (g.r[e.t] || 0) + 1; vivos = ['u' + e.de].concat(e.k === 'pega' ? e.a.map(function (u) { return u === 'j0' ? 'jefeY' : u === 'j1' ? 'jefeR' : 'u' + u; }) : []);
    return { luz: vivos, dice: t };
  }
  /* en tu turno no te dice qué hacer: solo cuenta, una vez, que se puede mover (el guion no lo enseña) */
  function ponGuia() {
    var g = gv(), hay = S.P[0].mesa.some(function (X) { return !!X; });
    if (S.ronda >= 6 && !g.mover && hay && !st.sel && !st.modo) return ponFoco({ luz: ['h00', 'h05'], dice: 'Por si no lo sabías: **puedes mover una carta por ronda** al hueco de al lado, de delante o de detrás.' });
    quitaFoco(); focoAntes = null;
  }
  function hayAdios() { return !st.esTuto && !st.tuto && st.pant === 'mesa' && S && S.fin === null && S.cur === 0 && !st.cine && !st.modal && guardadito('ratas-bronca-suelto') === '1'; }

  /* ---------- la partida ---------- */
  function apunta(evs) { evs.forEach(function (e) { st.cron.push({ r: e.t, k: e.k, p: e.p, t: e.txt }); }); }
  function maquina() {
    var g = 0;
    while (S.fin === null && S.cur === 1 && g++ < 6) {
      var plan, G = st.tuto && TUTO[S.ronda];
      if (G) plan = G.m.map(function (x) { return { t: 'baja', id: x[0], a: x[1] }; }); else plan = B.ia(S, st.esTuto ? 'facil' : st.torre ? PT().ia : st.hist ? HL().ia : NIVELES[st.nivel].ia);
      if (G) { plan.forEach(function (a) { a.i = S.P[1].mano.indexOf(a.id); if (a.i >= 0) B.haz(S, a); }); plan = []; } for (var i = 0; i < plan.length && S.fin === null; i++) B.haz(S, plan[i]); if (S.fin === null) B.haz(S, { t: 'listo' });
    }
  }
  /* la vida de salida de cada jefe en la bronca suelta; la del Primero y la del Nosotros dependen de contra quién y de cuántas cartas has ganado */
  function vidaSuelta(f, r) { var v = (AJ.vidaSuelta || {})[f] || 0, t = AJ.vidaCruce && AJ.vidaCruce[f] ? AJ.vidaCruce[f][r] : null; return v + (t ? (ganadas(st.fac) < t[0] ? t[1] : t[2]) : 0); }
  /* la norma del piso, para verla de un golpe: lo que cambia, en dos palabras */
  var NORMA_YA = { horno: '−1 ♥ a los jefes', armados: '+1 de pegada', chutes: 'Chute: 1 Voltio', cepa: '+1 Voltio por muerto', esporas: '−1 ♥ delante', gentio: '4 cartas en mano', chapa: '+1 ♥', esclusa: '2 cartas por ronda', apagon: '4 Voltios, tope', sobrado: '+1 Voltio', calma: 'Sin jefada' };
  /* sale con la partida ya a la vista, y la partida no sigue hasta dar a «Entendido» */
  function vNorma() {
    var N = D.TORRE.normas[S.norma];
    return '<div class="velo vnorma"><div class="hoja hnorma"><p class="ceja">En este piso</p><h3>' + esc(N.nom) + '</h3><div class="ya">' + NORMA_YA[S.norma] + '</div><p class="qn2">' + colores(N.que) + '</p><button class="gordo" data-a="normaok">Entendido</button></div></div>';
  }
  function sacaNorma() { clearTimeout(reloj); if (!st.normaVe || !st.cine) return; if (st.modal) { reloj = setTimeout(sacaNorma, 400); return; } st.modal = 'norma'; suena('sello'); pinta(); }
  function PT() { return st.torre ? D.piso(st.torre.n, st.torre.f, 0, st.torre.c) : null; }
  function nueva(tuto, hi, tn) {
    var n = NIVELES[st.nivel], esH = !tuto && hi !== undefined && hi !== null;
    st.hist = esH ? { b: 'C', i: hi } : null; st.torre = tn ? { f: tn.f, n: tn.n, c: pF(tn.f).cab ? 1 : 0 } : null; st.torreFin = null; st.histFin = null; st.sueltaFin = null;
    st.gv = null; st.esTuto = !!tuto; st.tuto = tuto ? { r: 1, fase: 'antes', i: 0, espera: false } : null;
    if (tn) { var X = PT(); st.fac = tn.f; S = B.nueva({ facs: [tn.f, X.fac], yo: 0, solo: true, mazos: [pF(tn.f).mazo.slice(), X.mazo.slice()], bandas: [null, X.banda], norma: X.norma }); }
    else cuadra();
    if (tn) {}
    else if (tuto) { st.fac = 'C'; st.riv = 'O'; guardalo('ratas-bronca-visto', '1'); S = B.nueva({ facs: ['C', 'O'], yo: 0, primero: 0, mazos: TUTO_MAZOS, guion: true, vidaMas: [0, VIDA_FLOJA] }); S.P[1].mazo = MAZO_FLOJO.slice(); }
    else if (esH) { var Hh = Hd(), Lh = Hh.broncas[hi]; st.fac = Hh.fac; S = B.nueva({ facs: [Hh.fac, Lh.fac], yo: 0, solo: true, mazos: [pH().mazo.slice(), Lh.mazo ? Lh.mazo.slice() : D.mazo(Lh.fac)], bandas: [null, D.bandaHist(Lh)] }); }
    else S = B.nueva({ facs: [st.fac, st.riv], yo: 0, solo: true, mazos: [mazoSuelto(st.fac), mazoRival(st.riv, ganadas(st.fac), mazoSuelto(st.fac).length)], cartasMas: [0, n.cartas || 0], vidaMas: [vidaSuelta(st.fac, st.riv), vidaSuelta(st.riv, st.fac) + (n.vida || 0)] });
    st.S = S;
    st.pant = 'mesa'; st.cron = []; st.id = 'b' + Date.now(); st.deshacer = []; st.hechas = 0; st.sel = null; st.modo = null; st.modal = null; st.resumen = null; st.aviso = ''; st.ojo = false; st.guardado = '';
    st.antes = B.foto(S); st.antes.P.forEach(function (P) { P.mesa = [null, null, null, null, null, null]; });
    var pisoN = tn ? tn.f + tn.n : ''; st.normaVe = !!(tn && S.norma && st.normaUlt !== pisoN); st.normaUlt = pisoN;   /* al repetir el mismo piso no se vuelve a parar */
    maquina();
    var evs = S.ev.splice(0); apunta(evs); recuerda(true); cineDe(evs);
  }
  function hago(a) {
    var antes = JSON.stringify(S), mz = S.P[0].mazo.length, nc = st.cron.length, err = B.haz(S, a);
    if (err) { st.aviso = err; st.ojo = true; suena('no'); return false; }
    var evs = S.ev.splice(0); apunta(evs); st.hechas++;
    if (S.P[0].mazo.length !== mz) st.deshacer = []; else st.deshacer.push({ s: antes, nc: nc });
    st.aviso = evs.filter(function (e) { return e.k !== 'baja' && e.k !== 'mueve'; }).map(function (e) { return e.txt; }).join(' '); st.ojo = false; st.sel = null; st.modo = null;
    st.flash = evs.length ? evs[0].de : null; st.entra = a.t === 'baja' && evs.length ? evs[0].de : null;
    suena(evs.length ? sonidoDe(evs[evs.length - 1]) || sonidoDe(evs[0]) : '');
    if (S.fin !== null) { cierraPartida(); st.modal = 'fin'; }
    recuerda(false);
    return true;
  }
  function deshago() {
    var d = st.deshacer.pop(); if (!d) return;
    S = JSON.parse(d.s); st.S = S; st.cron.length = d.nc; st.hechas = Math.max(0, st.hechas - 1); st.sel = null; st.modo = null; st.aviso = 'Deshecho. Aquí no ha pasado nada.'; st.ojo = false; suena('mueve'); recuerda(false);
  }
  function puedoBajarAlgo() {
    var P = S.P[0]; for (var i = 0; i < P.mano.length; i++) for (var k = 0; k < 6; k++) if (!B.porque(S, { t: 'baja', i: i, a: k })) return true; return false;
  }
  function listo(seguro) {
    if (S.fin !== null || S.cur !== 0) return;
    if (!seguro && !st.tuto && st.hechas === 0 && puedoBajarAlgo()) { st.modal = 'seguro'; return; }
    if (st.tuto) st.tuto.espera = true;
    st.modal = null; st.antes = B.foto(S); st.deshacer = []; st.sel = null; st.modo = null; st.aviso = ''; st.ojo = false; st.hechas = 0;
    st.nuevas = {};
    B.haz(S, { t: 'listo' });
    var e1 = S.ev.splice(0);
    if (S.fin === null && S.cur === 1 && !e1.some(function (e) { return e.k === 'choque'; })) e1.push({ k: 'coloca', p: 1, de: null, txt: FR().Los + ' colocan ahora: ya han visto lo tuyo.', t: S.ronda, snap: B.foto(S) });
    maquina();
    var evs = e1.concat(S.ev.splice(0)); apunta(evs);
    if (S.fin !== null) cierraPartida();
    recuerda(true); cineDe(evs);
  }
  function cierraPartida() {
    if (st.guardado) return; st.guardado = 'guardando'; if (st.esTuto) { guardalo('ratas-bronca-tuto', '1'); guardalo('ratas-bronca-suelto', '1'); } cierraHist(); cierraTorre(); cierraSuelta(); apuntaPartida();
  }
  /* página pública: cada bronca terminada o reiniciada se apunta en la dirección BRONCA_APUNTA, solo si ya se ha visto el aviso del inicio.
     El mote y el identificador al azar son los mismos del primer juego (comparten página). */
  var APUNTA = window.BRONCA_APUNTA || null;
  function mote() { return guardadito('ratas-de-neon-mote') || ''; }
  /* tu carta única lleva tu mote */
  function ponNombre() { var n = mote().replace(/[^0-9A-Za-zÁÉÍÓÚÜÑÇáéíóúüñçÀÈÒàèò .,'!¡?¿_-]/g, '').trim(); C.nuevo.nom = n || 'El Nuevo'; C.nuevo.full = n ? n + ', de los de Tony' : 'El Nuevo'; }
  function quien() { var q = guardadito('ratas-de-neon-quien'); if (!q) { q = 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); guardalo('ratas-de-neon-quien', q); } return q; }
  function envia(d) {
    if (!APUNTA || guardadito('ratas-bronca-aviso') !== '1') return;
    try {
      var col = st.torre ? pF(st.torre.f).mazo : st.hist ? pH().mazo : st.esTuto ? [] : mazoSuelto(st.fac);
      var m = { juego: 'bronca', jugador: quien(), mote: mote(), version: VERSION, nivel: st.esTuto ? 'tutorial' : st.torre ? 't' + st.torre.n + (st.torre.c ? ' cabron' : '') : st.hist ? HL().id : st.nivel, yo: d.yo, rival: S.P[1].fac, gana: d.gana, rondas: d.rondas, vidaYo: d.vidaYo, vidaRival: d.vidaRival, muertes: d.muertes, rapida: !!st.rapida, mazo: col.join(' '), cronica: d.cronica.slice(-8500) };
      window.fetch(APUNTA, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m), keepalive: true }).catch(function () {});
    } catch (e) {}
  }
  function vAviso() {
    if (!APUNTA) return ''; guardalo('ratas-bronca-aviso', '1');
    return '<p class="pie aviso">Esta versión de prueba apunta tus partidas, sin nombres, para afinar el juego. <button class="enlace" data-a="mote">' + (mote() ? 'Tu mote: ' + esc(mote()) + ' · cambiar' : 'Ponerte un mote') + '</button></p>';
  }
  /* página pública: la primera vez que se entra, se pide el mote sin que haya que buscarlo. Una sola vez, y se puede pasar */
  function pideMote() { return !!APUNTA && st.pant === 'inicio' && !mote() && guardadito('ratas-bronca-motepedido') !== '1'; }
  function vMote() {
    var solo = pideMote();
    return '<div class="velo"><div class="hoja"><h3>¿Cómo te llaman?</h3><p>' + (solo ? 'Ponte el mote que quieras.' : 'Pon un mote para saber de quién es cada partida. Si no quieres, déjalo en blanco.') + '</p><input id="mote" class="motec" type="text" maxlength="20" autocomplete="off" autocapitalize="words" placeholder="Tu mote" value="' + esc(mote()) + '"><div class="fila"><button class="flaco" data-a="cierra">' + (solo ? 'Sin mote' : 'Cancelar') + '</button><button class="gordo" data-a="moteok">Guardar</button></div></div></div>';
  }
  function apuntaPartida(como) {
    var d = { id: st.id, cuando: new Date().toISOString(), version: VERSION, juego: 'bronca', nivel: st.esTuto ? 'tutorial' : st.torre ? 'torre ' + st.torre.n + (st.torre.c ? ' cabrón' : '') : st.hist ? 'historia ' + HL().id : st.nivel, yo: st.fac, rival: rival(), gana: como || (S.fin === 0 ? 'yo' : S.fin === 1 ? 'rival' : 'empate'), rondas: S.ronda, vidaYo: S.P[0].jefe.vida, vidaRival: S.P[1].jefe.vida, muertes: S.muertes,
      cronica: st.cron.map(function (c) { return 'R' + c.r + ' ' + c.t; }).join('\n').slice(0, 14000) };
    envia(d);
    base().then(function (db) { if (!db) throw new Error('sin base de datos'); return db.doc('partidas/' + d.id).set(d).catch(function () { d.cronica = d.cronica.slice(0, 3000); return db.doc('partidas/' + d.id).set(d); }); })
      .then(function () { st.guardado = 'ok'; if (st.modal === 'fin') pinta(); }).catch(function (e) { st.guardado = 'fallo: ' + String((e && e.message) || e).slice(0, 80); if (st.modal === 'fin') pinta(); });
  }

  /* ---------- la jugada paso a paso ---------- */
  var reloj = null;
  /* lo que se lee abajo en cada paso de la jugada: solo lo que no se ve ya en la mesa o en el cartel del centro.
     Quién coloca, qué carta baja, los Voltios y la mano ya se ven; «Ronda N» y «¡A hostias!» ya los dice el cartel. */
  function dice(e) {
    if (!e || !e.txt) return '';
    if (e.k === 'coloca' || e.k === 'baja') return '';
    if (e.k === 'choque') return /^¡A hostias/.test(e.txt) ? '' : e.txt;
    if (e.k === 'ronda') {   /* los Voltios y la carta robada ya se ven; solo se avisa de que un mazo se ha rehecho */
      var m = e.txt.match(/Se te acabó el mazo[^.]*\./), n = e.txt.match(/[^.]*vuelven a barajar a sus muertos\./);
      return ((m ? m[0] : '') + (n ? ' ' + n[0].replace(/^\s+/, '') : '')).replace(/^\s+/, '');
    }
    return e.txt;
  }
  /* jugada rápida: sin texto y a buen paso, para quien ya sabe jugar. En el tutorial no cuenta. */
  function rapida() { return st.rapida && !st.esTuto; }
  var PRISA = { ronda: 850, coloca: 750, baja: 750, muere: 520, boom: 620, fin: 2700, choque: 600, pega: 830 };
  function dura(e) { if (st.esTuto) return e.k === 'pega' ? 1750 : e.k === 'coloca' ? 1700 : e.k === 'muere' || e.k === 'choque' ? 1200 : e.k === 'fin' ? 3600 : 1500; if (rapida()) return PRISA[e.k] || 680; var b = e.k === 'ronda' ? 1900 : e.k === 'coloca' ? 1700 : e.k === 'baja' ? 2000 : e.k === 'muere' || e.k === 'boom' ? 1300 : e.k === 'fin' ? 3600 : e.k === 'choque' ? 1100 : e.k === 'pega' ? 2300 : 1200; return Math.min(5200, Math.max(b, 800 + 30 * dice(e).length)); }
  function cineDe(evs) {
    clearTimeout(reloj);
    if (!evs.length) { st.cine = null; pinta(); return; }
    st.cine = { evs: evs, i: 0, t0: Date.now() }; pinta(); suena(sonidoDe(evs[0])); programa();
  }
  function programa() { clearTimeout(reloj); st.nota = null; if (st.normaVe && st.cine) { reloj = setTimeout(sacaNorma, 1300); return; } if (st.esTuto && st.cine && notaDe(st.cine.evs[st.cine.i])) { reloj = setTimeout(sacaNota, st.cine.evs[st.cine.i].k === 'pega' ? 1150 : 700); return; } if ((st.auto || st.rapida || st.esTuto) && st.cine) reloj = setTimeout(avanza, dura(st.cine.evs[st.cine.i])); }
  /* la ronda se acaba donde el paso siguiente es «Ronda N» y antes ha habido choque. La jugada no se para: sale el cartel de la ronda nueva y sigue */
  function finDeRonda(j) { var c = st.cine; if (st.tuto || !c || j >= c.evs.length || c.evs[j].k !== 'ronda') return false; for (var k = 0; k < j; k++) if (c.evs[k].k === 'choque') return true; return false; }
  function avanza() {
    clearTimeout(reloj); if (!st.cine) return;
    st.nota = null; st.cine.i++; st.cine.t0 = Date.now();
    if (st.cine.i >= st.cine.evs.length) return acabaCine();
    pinta(); suena(sonidoDe(st.cine.evs[st.cine.i])); programa();
  }
  /* un toque pasa al paso siguiente, pero no antes de que dé tiempo a verlo: los pasos que marcan fase aguantan más */
  function tocaCine() { var c = st.cine; if (!c) return; if (st.esTuto && !st.nota && notaDe(c.evs[c.i])) { if (Date.now() - c.t0 > 500 || window.BRONCA_RAPIDO) { clearTimeout(reloj); sacaNota(); } return; } var e = c.evs[c.i], freno = window.BRONCA_RAPIDO ? 0 : rapida() ? 150 : (e.k === 'ronda' || e.k === 'coloca' || e.k === 'baja' || e.k === 'choque' || e.k === 'fin') ? 650 : 250; if (Date.now() - c.t0 < freno) return; avanza(); }
  /* «Saltar» se salta lo que queda de choque, no el cartel de la ronda nueva ni lo que bajan ellos */
  function saltaCine() {
    var c = st.cine; if (!c) return;
    for (var j = c.i + 1; j < c.evs.length; j++) if (finDeRonda(j)) { c.i = j; c.t0 = Date.now(); pinta(); suena(sonidoDe(c.evs[j])); programa(); return; }
    acabaCine();
  }
  function acabaCine() {
    clearTimeout(reloj); var evs = st.cine ? st.cine.evs : []; st.cine = null; st.nota = null;
    if (st.tuto) {
      st.resumen = null; st.aviso = '';
      if (S.fin !== null) { st.tuto = null; st.modal = 'fin'; }
      else if (st.tuto.espera) { st.tuto.espera = false; st.tuto.fase = 'luego'; st.tuto.i = -1; avanzaTuto(); }
      return pinta();
    }
    st.resumen = null; st.nuevas = {};
    evs.forEach(function (e) { if (e.k === 'baja' && e.p === 1 && e.t === S.ronda && S.cur === 0) st.nuevas[e.de] = 1; });
    /* al devolverte el turno, la tira recuerda solo lo que no se ve en la mesa: un movimiento, un chute o la jefada de ellos.
       Sus cartas nuevas ya llevan la chapa «Recién bajada» y quién coloca primero lo dice la cabecera. */
    var suyo = evs.filter(function (e) { return e.t === S.ronda && e.p === 1 && (e.k === 'mueve' || e.k === 'chute' || e.k === 'jefada'); });
    st.aviso = suyo.length ? suyo.map(function (e) { return e.txt; }).slice(-3).join(' ') : ''; if (S.fin !== null) st.modal = 'fin';
    pinta();
  }
  function hazResumen(evs) {
    var ronda = evs[0].t, lineas = [], muertos = [], boom = null, dj = [0, 0], vende = null, i0 = -1;
    evs.forEach(function (e, i) { if (e.k === 'choque' && i0 < 0) i0 = i; });
    var pre = st.antes, post = evs[evs.length - 1].snap;
    evs.forEach(function (e) {
      if (e.k === 'muere' || e.k === 'boom') { muertos.push({ id: e.muerto, p: e.p }); if (e.k === 'boom') boom = e; }
      if (e.k === 'ronda' || e.k === 'coloca' || e.k === 'choque') return;
      if (e.t !== ronda && e.k === 'baja') return;   /* lo que colocan ya en la ronda nueva se ve en la mesa */
      lineas.push({ t: e.txt, c: e.k === 'muere' || e.k === 'boom' ? 'm' : e.p === 1 ? 'r' : 'y' });
    });
    dj[0] = pre.P[0].jv - post.P[0].jv; dj[1] = pre.P[1].jv - post.P[1].jv;
    var yo = FACS[st.fac].jefe, el = FR().jefe, tit;
    function nm(m) { return C[m.id].nom; }
    if (S.fin !== null) tit = S.fin === 0 ? el.corto + ' al suelo' : S.fin === 1 ? yo.corto + ' al suelo' : 'Los dos jefes al suelo';
    else if (boom) tit = nm({ id: boom.muerto }) + ' revienta' + (boom.a && boom.a.length ? ' y pilla a ' + boom.a.length + (boom.a.length === 1 ? ' más' : ' más') : '');
    else if (muertos.length >= 3) tit = 'Carnicería: palman ' + muertos.length + ' cartas';
    else if (muertos.length === 2) tit = 'Caen ' + B.min(nm(muertos[0])) + ' y ' + B.min(nm(muertos[1]));
    else if (dj[0] >= 7) tit = 'A ' + yo.corto + ' le cae la del pulpo: −' + dj[0] + ' de vida';
    else if (dj[1] >= 7) tit = 'A ' + el.corto + ' le cae la del pulpo: −' + dj[1] + ' de vida';
    else if (muertos.length === 1) tit = 'Palma ' + B.min(nm(muertos[0]));
    else if (dj[0] + dj[1] === 0) tit = 'Ronda tranquila. Demasiado';
    else tit = 'Hostias para los jefes';
    var a = post.P[0].jv, b = post.P[1].jv, pulla;
    var G = ['No te confíes.', 'Aprovecha, que dura poco.', 'Que no se te suba.', 'Así da gusto mirar.'], Pd = ['Espabila, piltrafa.', 'Así no te fía ni tu madre.', 'La Cepa ya te está tomando medidas.', 'Das pena hasta en el Sumidero.'], E = ['Aquí sobra uno de los dos.', 'Empatados. Qué bonito. Qué asco.'];
    function uno(l) { return l[(ronda + muertos.length) % l.length]; }
    if (S.fin !== null) pulla = '';
    else if (a > b) pulla = 'Vas ganando: ' + yo.corto + ' ' + a + ', ' + el.corto + ' ' + b + '. ' + uno(G);
    else if (a < b) pulla = 'Vas perdiendo: ' + yo.corto + ' ' + a + ', ' + el.corto + ' ' + b + '. ' + uno(Pd);
    else pulla = 'Vais a ' + a + ' de vida los dos. ' + uno(E);
    return { ronda: ronda, tit: tit, lineas: lineas, pulla: pulla };
  }

  /* ---------- pintar la mesa ---------- */
  function vHueco(V, p, i, o) {
    var X = V.P[p].mesa[i], cls = ['hueco', p === 0 ? 'mia' : 'suya'], extra = '', vivo = !o.cine, e = o.ev, fant = null;
    if (!X && o.cine && o.prev) {
      var Y = o.prev.P[p].mesa[i];
      if (Y && !o.vivos[Y.u]) fant = Y;
    }
    if (!X && !fant) {
      cls = ['hueco', 'vacio', i < 3 ? 'delante' : 'atras']; var pista = '';
      if (vivo && p === 0 && st.sel && st.sel.t === 'mano') {
        var a = { t: 'baja', i: st.sel.i, a: i }, pq = B.porque(S, a), id = S.P[0].mano[st.sel.i];
        if (!pq) { cls.push('puede'); pista = '<span class="pista">' + (i < 3 ? 'Delante' : 'Detrás') + '<br>' + B.coste(S, 0, id, i) + ' V</span>'; }
        else { var vet = B.vetada(S, 0, id, i); cls.push('nopuede'); if (vet) cls.push('vetado'); pista = '<span class="pista">' + (vet ? (B.vetaQuien(S, 0, id, i) === 'compuerta' ? 'No procede:<br>la Compuerta' : 'Vetado por<br>las Zapatillas') : 'Cuesta ' + B.coste(S, 0, id, i)) + '</span>'; }
      }
      if (vivo && p === 0 && st.sel && st.sel.t === 'mesa' && st.sel.p === 0 && B.vecinas(st.sel.i).indexOf(i) >= 0 && S.P[0].movs < B.movsMax(S, 0)) cls.push('mover');
      if (vivo && p === 0 && o.buitre && o.buitre.huecos[i] && (cls.indexOf('puede') >= 0 || cls.indexOf('mover') >= 0)) { cls.push('bono'); pista = pista ? pista.replace('</span>', '<em>+2</em></span>') : '<span class="pista"><em>+2</em></span>'; }
      var mira = '';
      if (vivo && o.cubre && o.cubre[p][i]) { cls.push('cubierto'); mira = '<span class="mira ' + (p === 0 ? 'suya' : 'mia') + '"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 0v5M8 11v5M0 8h5M11 8h5" stroke="currentColor" stroke-width="1.6"/></svg>' + (p === 0 ? 'aquí te pegan' : 'aquí pegas') + '</span>'; }
      return '<button class="' + cls.join(' ') + '" data-a="hueco" data-p="' + p + '" data-i="' + i + '" aria-label="Hueco vacío">' + pista + mira + '</button>';
    }
    var Z = X || fant, c = C[Z.id], peg = Z.peg, base = c.peg, chapas = '', ant = null;
    if (fant) { cls.push('fantasma'); extra += '<span class="sello' + (e && e.k === 'echa' ? ' calle' : '') + '">' + (e && e.k === 'echa' ? 'A la calle' : e && e.k === 'borra' ? 'Ni rastro' : e && e.k === 'boom' ? 'Reventó' : e && e.txt && /vende/.test(e.txt) ? 'Vendido' : e && e.txt && /cambia de bando/.test(e.txt) ? 'Reprogramada' : 'Palmó') + '</span>'; }
    if (vivo) {
      peg = B.pegada(S, p, i);
      if (B.tapada(S, p, i)) { cls.push('tapada'); chapas += '<span class="chapa">Tapada: no pega</span>'; }
      else if (Z.ch) chapas += '<span class="chapa chu">Chute</span>';
      else if (Z.id === 'estiron' && Z.peg >= AJ.estiron - 1) chapas += '<span class="chapa rev">¡Revienta!</span>';
      else if (c.dosis && !B.tiene(S, p, 'jessi')) chapas += '<span class="chapa dos">Dosis</span>';
      else if (c.come) chapas += '<span class="chapa dos">Come Voltio</span>';
      if (p === 1 && st.nuevas && st.nuevas[Z.u] && !chapas) chapas = '<span class="chapa nueva">Recién bajada</span>';
      if (Z.id === 'malnegocio') { var solo = B.cuantas(S, p) < 2; chapas = '<span class="chapa nadie ' + (solo ? 'solo' : 'salvo') + '">' + (solo ? 'Solo: le pegan' : 'No le pegan') + '</span>'; }
      if (Z.id === 'medio' && !fant) chapas = '<span class="chapa ' + (Z.ya ? 'rev' : 'nadie salvo') + '">' + (Z.ya ? 'Ya murió una vez' : 'Le queda otra vida') + '</span>';
      if (Z.id === 'jax' && !fant && !Z.esq) chapas = '<span class="chapa nadie salvo">Esquiva uno</span>';
      if (p === 1 && o.buitre && o.buitre.cartas[i]) { cls.push('presa'); chapas = '<span class="chapa presa">Herida: +2</span>'; }
      if (st.sel && st.sel.t === 'mesa' && st.sel.p === p && st.sel.i === i) cls.push('sel');
      if (st.sel && st.sel.t === 'mesa' && st.sel.p === 0 && p === 0 && B.vecinas(st.sel.i).indexOf(i) >= 0 && S.P[0].movs < B.movsMax(S, 0)) cls.push('mover');
      if (o.dianas && o.dianas.p === p && o.dianas.l.indexOf(i) >= 0) cls.push('diana');
      if (p === 0 && st.modo === 'chute' && c.modo !== 'N') cls.push('elige');
      if (p === 0 && st.modo === 'vende') cls.push('elige');
      if (st.flash && st.flash === Z.u) cls.push('tocada');
    } else if (X) {
      peg = Z.peg + (Z.ch || 0) + (V.P[p].colleja || 0);
      if (e && e.de === Z.u) { if (e.k === 'baja') { cls.push('entra'); chapas = '<span class="chapa nueva">Recién bajada</span>'; } else cls.push('actua'); }
      if (e && e.k !== 'pega' && e.a && e.a.indexOf(Z.u) >= 0) cls.push('tocada');
      var A = o.antes[Z.u];
      if (A) {
        var dv = Z.vida - A.vida, dp = Z.peg - A.peg; if (dv) ant = Math.max(0, A.vida);
        if (dv) extra += '<span class="flota ' + (dv < 0 ? 'menos' : 'mas') + '">' + (dv < 0 ? '−' + (-dv) : '+' + dv) + '</span>';
        if (dp) extra += '<span class="flota pg ' + (dp < 0 ? 'menos' : 'mas') + '">' + (dp < 0 ? '−' + (-dp) : '+' + dp) + ' pegada</span>';
      }
    }
    if (Z.id === 'megapocho' && !fant && V.P[p].mesa.filter(function (y) { return !!y; }).length < 2) chapas = '<span class="chapa nadie solo">Solo: no pega</span>';
    if (!fant && Z.para === V.ronda) chapas = '<span class="chapa nadie solo">Parada: no pega</span>'; else if (!fant && Z.para === V.ronda + 1) chapas = '<span class="chapa nadie solo">Parada la que viene</span>';
    if (Z.trato && !fant) chapas = '<span class="chapa rev">Trato: palma</span>';
    if (!fant && (Z.esp || Z.sello)) extra += '<span class="mks">' + (Z.esp ? '<span class="mk esp">Esporas</span>' : '') + (Z.sello ? '<span class="mk sel" title="Sello">S</span>' : '') + '</span>';
    var nombre = corto(Z.mote || c.nom);
    return '<button class="' + cls.join(' ') + '" data-a="hueco" data-p="' + p + '" data-i="' + i + '" data-u="' + Z.u + '">' +
      '<span class="foto" ' + fotoC(Z.id) + '></span>' + chapas +
      '<span class="nomb">' + esc(nombre) + '</span>' +
      (c.modo === 'N' ? '<span class="peg">' + icono('N') + '</span>' : '<span class="peg' + (peg > base ? ' sube' : '') + '">' + icono(c.modo, p === 1) + peg + '</span>') +
      '<span class="vid' + (Z.vida < Z.max ? ' herida' : '') + '"' + (ant !== null ? ' data-ant="' + ant + '" data-new="' + Math.max(0, Z.vida) + '"' : '') + '><i>♥</i><span class="n">' + Math.max(0, Z.vida) + '</span></span>' + extra + '</button>';
  }
  function vLado(V, p, o) {
    var orden = p === 1 ? [3, 4, 5, 0, 1, 2] : [0, 1, 2, 3, 4, 5], s = '';
    orden.forEach(function (i) { s += vHueco(V, p, i, o); });
    return '<div class="lado">' + s + '</div>';
  }
  function vJefe(V, p, o) {
    var P = V.P[p], J = (P.banda || FACS[P.fac]).jefe, cls = ['jefe', p === 0 ? 'mio' : 'suyo'], fl = '';
    if (o.dianas && o.dianas.p === p && o.dianas.j) cls.push('diana');
    var jant = null, caido = P.jv <= 0 && (o.cine ? o.ev.k === 'fin' : S.fin !== null);
    if (caido) cls.push('roto');
    if (o.cine && o.ev && o.ev.k !== 'pega' && o.ev.a && o.ev.a.indexOf('j' + p) >= 0) cls.push('tocada');
    if (o.cine && o.prev) { var d = P.jv - o.prev.P[p].jv; if (d) jant = Math.max(0, o.prev.P[p].jv); if (d) fl = '<span class="flota ' + (d < 0 ? 'menos' : 'mas') + '">' + (d < 0 ? '−' + (-d) : '+' + d) + '</span>'; }
    var der;
    if (p === 0) {
      der = '<span class="vj">' + P.volt + '<small>Voltios</small></span>';
      der += '<button class="jefada' + (st.modo === 'vende' ? ' on' : '') + '" data-a="jefada"' + (P.jefada && !o.cine ? '' : ' disabled') + '>' + esc(J.jefada) + '</button>';
    } else der = '<span class="vj">' + P.volt + '<small>Voltios</small></span>';
    return '<div class="' + cls.join(' ') + '" data-a="jefe" data-p="' + p + '"><span class="cara" style="background-image:url(' + img(J.img) + ')"></span>' +
      '<span class="jn"><b>' + esc(J.nom.length > 14 ? J.corto : J.nom) + '</b><span>' + (p === 0 ? 'Tu jefe' : P.mano + ' en mano' + (P.jefada ? '' : ' · sin jefada')) + (P.fac === 'S' ? ' · <i class="pz' + (P.pz ? ' hay' : '') + '">' + (P.pz || 0) + (P.pz === 1 ? ' pieza' : ' piezas') + '</i>' : '') + '</span></span>' +
      der + '<span class="vidaj"' + (jant !== null ? ' data-ant="' + jant + '" data-new="' + Math.max(0, P.jv) + '"' : '') + '><i>♥</i><span class="n">' + Math.max(0, P.jv) + '</span></span>' + fl + (caido ? '<span class="tumbado">Al suelo</span>' : '') + '</div>';
  }
  function consejo() {
    var r = S.ronda, P = S.P[0];
    if (S.ronda < AJ.calor - 1 && (st.esTuto || tutoHecho())) return '';   /* hecho el tutorial, te buscas la vida */
    if (r === 1) return 'Toca una carta de tu mano y luego un hueco. Delante, los que aguantan. Detrás, los que disparan.';
    if (r === 2) return 'Azules, a quién pegas tú. Naranjas, quién te pega a ti. La mira marca el hueco donde una carta nueva se llevaría un golpe.';
    if (r === 3) return 'Puedes mover una carta por ronda: tócala y toca el hueco de al lado, de delante o de detrás.';
    if (r === 4) return '¿Te sobran Voltios? Chute: 2 Voltios y una carta tuya pega con +2 de pegada esta ronda.';
    if (r === 5 && P.jefada) return 'La jefada de ' + FACS[st.fac].jefe.corto + ' es una vez por partida. Guárdala para cuando duela.';
    if (S.ronda >= AJ.calor - 1) return 'Desde la ronda ' + AJ.calor + ' los dos jefes pierden vida solos, cada ronda más. Remata.';
    return '';   /* quién coloca primero ya lo dice la cabecera */
  }
  function aQuien(p, i) {
    var X = S.P[p].mesa[i], m = C[X.id].modo, q = 1 - p, c = i % 3, Q = S.P[q].mesa, J = (q === 0 ? FACS[st.fac] : FR()).jefe;
    if (m === 'N') return '';
    if (B.tapada(S, p, i)) return '<span class="ahora no">Ahora no pega:</span> la tapa la de delante. ';
    var ds = B.dianas(S, p, i), cartas = ds.filter(function (d) { return d !== 'J'; }), aJ = ds.indexOf('J') >= 0, n = cartas.map(function (d) { return B.al(B.nomC(Q[d])); }), por = '';
    if (aJ) n.push(J.a);
    if (!n.length) return '';
    if (m === 'F') por = aJ ? 'columna vacía' : cartas[0] >= 3 ? 'delante no hay nadie' : '';
    else if (m === 'L') por = aJ ? (Q[c] ? 'detrás no hay nadie; a la de delante se la salta' : 'detrás no hay nadie') : Q[c] ? 'se salta a la de delante' : '';
    else if (m === 'C') por = aJ ? 'no hay cartas enfrente' : 'la que menos vida tiene';
    else if (m === 'R') por = aJ ? 'no hay cartas enfrente' : 'la que más pega';
    else if (aJ) por = cartas.length ? 'al jefe, por la columna vacía' : 'no hay nadie en esas columnas';
    var txt = n.length > 1 ? n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1] : n[0];
    return '<span class="ahora">Ahora pega ' + esc(txt) + '</span>' + (por ? ' (' + por + ')' : '') + '. ';
  }
  function vTira() {
    var P = S.P[0], t, ver = '';
    if (st.modo === 'chute') t = '<span class="tn">Chute.</span> Toca la carta tuya que se lo mete: +' + AJ.chuteDa + ' de pegada esta ronda.';
    else if (st.modo === 'vende') t = '<span class="tn">' + esc(FACS[st.fac].jefe.jefada) + '.</span> Toca la carta tuya que vende Tony: muere y cobras ' + AJ.venta + ' Voltios ya.';
    else if (st.sel && st.sel.t === 'mano') { var id = P.mano[st.sel.i]; t = '<span class="tn">' + esc(C[id].nom) + (C[id].modo === 'N' ? '' : ' · ' + esc(D.MODOS[C[id].modo].nom)) + '.</span> ' + colores(hace(id, true)) + (P.fac === 'S' && P.pz > 0 && C[id].fac === 'S' && !C[id].des ? colores(' **Entra con ' + P.pz + (P.pz === 1 ? ' pieza' : ' piezas') + ': ' + (C[id].modo === 'N' ? '' : '+' + (AJ.pieza.fija || P.pz * AJ.pieza.peg) + ' de pegada, ') + '+' + P.pz * AJ.pieza.vida + ' de vida.**') : ''); ver = '<button class="ver" data-a="ver">Ver</button>'; }
    else if (st.sel && st.sel.t === 'mesa') { var X = S.P[st.sel.p].mesa[st.sel.i]; if (X) { t = '<span class="tn">' + esc(C[X.id].nom) + (C[X.id].modo === 'N' ? '' : ' · ' + esc(D.MODOS[C[X.id].modo].nom)) + '.</span> ' + aQuien(st.sel.p, st.sel.i) + (X.para === S.ronda ? colores('**Está parada:** esta ronda no pega. ') : X.para === S.ronda + 1 ? colores('**Parada la ronda que viene:** no pegará. ') : '') + (X.esp ? colores('**Tiene esporas:** pierde vida al acabar cada ronda. ') : '') + (X.sello ? colores('**Lleva el sello:** si muere, +' + AJ.sello + ' Voltios para ' + (st.sel.p === 0 ? FR().los : 'ti') + '. ') : '') + colores(hace(X.id, st.sel.p === 0)); ver = '<button class="ver" data-a="ver">Ver</button>'; } }
    if (!t) { var cj = st.aviso ? '' : consejo(); t = st.aviso ? colores(st.aviso) : cj ? '<span class="tn">Tony:</span> ' + colores(cj) : '<span class="pista">Toca una carta para ver qué hace y a quién pega.</span>'; }
    return '<div class="tira' + (st.ojo && !st.sel && !st.modo ? ' ojo' : '') + '"><p>' + t + '</p>' + ver + '</div>';
  }
  /* con tu Mirón en la mesa, las 2 cartas más caras de la mano de ellos se ven como cartas, encima de la tuya */
  function vMiron() {
    if (!S || S.fin !== null || !B.tiene(S, 0, 'miron') || !S.P[1].mano.length) return '';
    var m = S.P[1].mano.slice().sort(function (a, b) { return C[b].coste - C[a].coste; }).slice(0, 2);
    return '<div class="miron"><span class="ml">El Mirón ve:</span>' + m.map(function (id) { return '<button class="mcarta" data-a="vermano" data-id="' + id + '"><span class="foto" ' + fotoC(id) + '></span><span class="cst">' + C[id].coste + '</span><span class="mn">' + esc(corto(C[id].nom)) + '</span></button>'; }).join('') + '</div>';
  }
  function vMano() {
    var P = S.P[0], s = '';
    P.mano.forEach(function (id, i) {
      var c = C[id], barato = false, rebaja = B.tiene(S, 0, 'accionista'), ct = id === 'nuevo' ? B.coste(S, 0, id) : rebaja ? Math.max(1, c.coste - 1) : c.coste; for (var k = 0; k < 6; k++) if (!B.porque(S, { t: 'baja', i: i, a: k })) { barato = true; break; }
      s += '<button class="naipe' + (st.hist && D.RAREZA.de[id] ? ' r' + D.RAREZA.de[id] : '') + (st.sel && st.sel.t === 'mano' && st.sel.i === i ? ' sel' : '') + (barato ? '' : ' caro') + '" data-a="naipe" data-i="' + i + '" data-id="' + id + '">' +
        '<span class="foto" ' + fotoC(id) + '></span><span class="cst' + (ct < c.coste ? ' rebaja' : '') + '">' + ct + '</span><span class="nn">' + esc(c.nom.length > 12 ? corto(c.nom) : c.nom) + '</span>' +
        '<span class="st"><span class="p">' + icono(c.modo) + (c.modo === 'N' ? '' : c.peg) + '</span><span class="v"><i>♥</i>' + c.vida + '</span></span><span class="lm">' + esc(lema(id)) + '</span></button>';
    });
    if (!s) s = '<span class="vaciam">No te quedan cartas en la mano. Mueve, métete un chute o tira de jefada.' + (S.P[0].mazo.length || S.P[0].muertos.length ? ' La ronda que viene robas más.' : '') + '</span>';
    return '<div class="manow"><div class="mano">' + s + '</div><span class="mas izq"><b></b></span><span class="mas der"><b></b></span></div>';
  }
  /* cartas de la mano que quedan fuera de la pantalla, a cada lado: un «+2 ›» discreto en el borde */
  function masCartas() {
    var man = app.querySelector('.mano'), w = app.querySelector('.manow'); if (!man || !w) return;
    var a = man.scrollLeft, b = a + man.clientWidth, izq = 0, der = 0, ns = man.querySelectorAll('.naipe');
    for (var i = 0; i < ns.length; i++) { var c = ns[i].offsetLeft - man.offsetLeft + ns[i].offsetWidth / 2; if (c < a) izq++; else if (c > b) der++; }
    var I = w.querySelector('.mas.izq'), D = w.querySelector('.mas.der');
    I.className = 'mas izq' + (izq ? ' hay' : ''); I.firstChild.textContent = izq ? '‹ +' + izq : '';
    /* el aviso de la derecha da un toque una sola vez por ronda, no cada vez que se repinta */
    var clave = S ? S.ronda + ':' + ns.length : '', late = der && S && S.cur === 0 && !st.cine && st.masVisto !== clave; if (late) st.masVisto = clave;
    D.className = 'mas der' + (der ? ' hay' : '') + (late ? ' late' : ''); D.firstChild.textContent = der ? '+' + der + ' ›' : '';
  }
  function vBarra() {
    var P = S.P[0];
    return '<div class="barra">' +
      '<button class="flaco" data-a="deshacer"' + (st.deshacer.length ? '' : ' disabled') + '>Deshacer</button>' +
      '<button class="flaco' + (st.modo === 'chute' ? ' on' : '') + '" data-a="chute"' + (!P.chute && P.volt >= B.chuteC(S) ? '' : ' disabled') + '>Chute<small>' + (B.chuteC(S) === 1 ? '1 Voltio' : B.chuteC(S) + ' Voltios') + '</small></button>' +
      '<button class="gordo" data-a="listo">' + (S.ini === 0 ? 'Listo<small>colocan ellos y a hostias</small>' : '¡A hostias!<small>pegan todas a la vez</small>') + '</button></div>';
  }
  function vRelato() {
    var c = st.cine, e = c.evs[c.i], quien = e.k === 'ronda' ? 'Ronda ' + e.t : e.k === 'choque' || e.k === 'pega' || e.k === 'muere' || e.k === 'boom' ? 'Ronda ' + e.t + ' · a hostias' : e.p === 0 ? 'Ronda ' + e.t + ' · tú' : e.p === 1 ? 'Ronda ' + e.t + ' · ' + FR().los : 'Ronda ' + e.t;
    if (st.esTuto) return '<div class="relato calla"><p class="rf"></p><div class="rpie"><span class="toca"></span><button class="salta" data-a="saltar">Saltar</button></div></div>';
    if (rapida()) return '<div class="relato calla"><p class="rf"></p><div class="rpie"><span class="toca"></span>' + vRapPie() + '<button class="salta" data-a="saltar">Saltar</button></div></div>';
    var txt = dice(e);   /* sin nada que leer, el papel se quita y se mira la mesa */
    return '<div class="relato' + (txt ? '' : ' calla') + '"><p class="rq">' + esc(quien) + ' · ' + (c.i + 1) + ' de ' + c.evs.length + '</p><p class="rf">' + colores(txt) + '</p>' +
      '<div class="rpie"><span class="toca">' + (st.auto && !st.tuto ? 'Toca para ir más rápido' : 'Toca para seguir') + '</span>' + vRapPie() + '<button class="salta" data-a="saltar">Saltar</button></div></div>';
  }
  function vResumen() {
    var r = st.resumen;
    return '<div class="resumen" data-a="sigue"><p class="rq ceja" style="color:#7a4a2a">Ronda ' + r.ronda + ' · lo cuenta Tony</p><h3>' + colores(r.tit) + '</h3><ul>' +
      r.lineas.map(function (l) { return '<li class="' + l.c + '">' + colores(l.t) + '</li>'; }).join('') + '</ul>' + (r.pulla ? '<p class="pulla">' + esc(r.pulla) + '</p>' : '') +
      '<div class="rpie" style="display:flex;justify-content:flex-end"><span class="toca" style="font-size:13px;font-weight:700;color:#7a4a2a">Toca para seguir</span></div></div>';
  }
  /* huecos vacíos donde una carta nueva se llevaría un golpe ahora mismo: [los míos, los suyos] */
  /* con el Buitre elegido: a qué cartas heridas llegaría (y desde qué huecos) para pegarles con su +2 */
  function buitre() {
    var enMano = st.sel && st.sel.t === 'mano' && S.P[0].mano[st.sel.i] === 'buitres', enMesa = st.sel && st.sel.t === 'mesa' && st.sel.p === 0 && S.P[0].mesa[st.sel.i] && S.P[0].mesa[st.sel.i].id === 'buitres';
    if (!enMano && !enMesa) return null;
    var out = { cartas: {}, huecos: {} };
    for (var i = 0; i < 6; i++) {
      var T = B.copia(S); if (enMesa) T.P[0].mesa[st.sel.i] = null; T.P[0].mesa[i] = { u: -1, id: 'buitres', peg: 1, vida: 2, max: 2, ch: 0, n: 1 };
      B.dianas(T, 0, i).forEach(function (d) { var Y = d === 'J' ? null : S.P[1].mesa[d]; if (Y && Y.vida < Y.max) { out.cartas[d] = 1; if (!S.P[0].mesa[i]) out.huecos[i] = 1; } });
    }
    return out;
  }
  function cubiertos() {
    var out = [{}, {}];
    for (var q = 0; q < 2; q++) {
      var p = 1 - q, pegan = [];
      for (var k = 0; k < 6; k++) if (S.P[p].mesa[k] && B.pegada(S, p, k) > 0 && !B.tapada(S, p, k)) pegan.push(k);
      if (!pegan.length) continue;
      for (var i = 0; i < 6; i++) {
        if (S.P[q].mesa[i]) continue;
        var T = B.copia(S); T.P[q].mesa[i] = { u: -1, id: 'orquillo', peg: 1, vida: 99, max: 99, ch: 0, n: 1 };
        for (var n = 0; n < pegan.length; n++) if (B.dianas(T, p, pegan[n]).indexOf(i) >= 0) { out[q][i] = 1; break; }
      }
    }
    return out;
  }
  /* las flechas: de cada carta a lo que golpearía ahora mismo. Azules las tuyas, naranjas las suyas. */
  function dibujaLineas() {
    var m = app.querySelector('.mesa'); if (!m) return;
    var viejo = m.querySelector('svg.lineas'); if (viejo) viejo.remove();
    if (st.pant !== 'mesa' || st.cine || st.resumen || !S || S.fin !== null) return;
    var rm = m.getBoundingClientRect(), tr = '', dib = '';
    function caja(sel) { var e = m.querySelector(sel); if (!e) return null; var r = e.getBoundingClientRect(); return { x: r.left - rm.left, y: r.top - rm.top, w: r.width, h: r.height }; }
    var haySel = st.sel && st.sel.t === 'mesa';
    for (var p = 0; p < 2; p++) {
      var q = 1 - p, lado = p === 0 ? -1 : 1, jf = caja('.jefe[data-p="' + q + '"]');
      for (var i = 0; i < 6; i++) {
        var X = S.P[p].mesa[i]; if (!X || B.pegada(S, p, i) <= 0) continue;
        var esSel = haySel && st.sel.p === p && st.sel.i === i;
        if (!esSel && !st.tuto && (st.flechas === 'no' || (st.flechas === 'mias' && p === 1))) continue;
        var ds = B.dianas(S, p, i); if (!ds.length) continue;
        var a = caja('.hueco[data-p="' + p + '"][data-i="' + i + '"]'); if (!a || !jf) continue;
        var modo = C[X.id].modo, c = i % 3, dx = Math.min(15, a.w * 0.15) * lado, x1 = a.x + a.w / 2 + dx, y1 = p === 0 ? a.y + 3 : a.y + a.h - 3;
        var cols = modo === 'D' ? [c - 1, c + 1] : modo === 'B' ? [c - 1, c, c + 1] : [c], aJ = ds.indexOf('J') >= 0, fin = [];
        if (modo === 'C' || modo === 'R') { if (aJ) fin.push({ j: c }); else fin.push({ d: ds[0] }); }
        else cols.forEach(function (cc) { if (cc < 0 || cc > 2) return; var d = -1; ds.forEach(function (x) { if (x !== 'J' && x % 3 === cc) d = x; }); if (d >= 0) fin.push({ d: d }); else if (aJ) fin.push({ j: cc }); });
        var sel = st.sel && st.sel.t === 'mesa' && st.sel.p === p && st.sel.i === i, cl = (p === 0 ? 'mia' : 'suya') + (sel ? ' sel' : st.sel && st.sel.t === 'mesa' ? ' floja' : '');
        fin.forEach(function (f) {
          var x2, y2, t;
          if (f.d !== undefined) { t = caja('.hueco[data-p="' + q + '"][data-i="' + f.d + '"]'); if (!t) return; x2 = t.x + t.w / 2 + dx; y2 = p === 0 ? t.y + t.h - 10 : t.y + 10; }
          else { t = caja('.hueco[data-p="' + q + '"][data-i="' + f.j + '"]'); x2 = (t ? t.x + t.w / 2 : x1) + dx; y2 = p === 0 ? jf.y + jf.h - 4 : jf.y + 4; }
          var d;
          if (modo === 'L' || modo === 'C' || modo === 'R') { var bx = (x1 + x2) / 2 + lado * Math.min(26, a.w * 0.26) + (x2 - x1) * 0.0, by = (y1 + y2) / 2; d = 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Q' + bx.toFixed(1) + ' ' + by.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1); }
          else d = 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' L' + x2.toFixed(1) + ' ' + y2.toFixed(1);
          tr += '<path class="som ' + cl + '" d="' + d + '"/>';
          dib += '<path class="lin ' + cl + '" data-de="' + p + i + '" d="' + d + '" marker-end="url(#pf-' + (sel ? 'sel' : p === 0 ? 'mia' : 'suya') + ')"/><circle class="pie ' + cl + '" cx="' + x1.toFixed(1) + '" cy="' + y1.toFixed(1) + '" r="3.2"/>';
        });
      }
    }
    if (!dib) return;
    function punta(id, col) { return '<marker id="pf-' + id + '" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="4.6" markerHeight="4.6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="' + col + '"/></marker>'; }
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'lineas'); svg.setAttribute('width', rm.width); svg.setAttribute('height', rm.height); svg.setAttribute('viewBox', '0 0 ' + rm.width + ' ' + rm.height);
    svg.innerHTML = '<defs>' + punta('mia', '#45d2ff') + punta('suya', '#ff9a4a') + punta('sel', '#ff5a5a') + '</defs>' + tr + dib;
    m.appendChild(svg);
  }
  window.addEventListener('resize', function () { encuadra(); dibujaLineas(); marcaTuto(); });
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) document.fonts.ready.then(function () { dibujaLineas(); marcaTuto(); });
  function vCartel(e, V) {
    if (e.k === 'fin') return vCartelon();
    var cl, t, sub = '';
    if (e.k === 'ronda') { cl = 'ronda'; t = 'Ronda ' + e.t; }
    else if (e.k === 'coloca') { cl = e.p === 0 ? 'mia' : 'suya'; t = e.p === 0 ? 'Colocas tú' : 'Colocan ' + FR().los; sub = e.p === 0 ? (V.ini === 0 ? 'vas primero' : 'ya ves lo suyo') : (V.ini === 1 ? 'van primero' : 'ya han visto lo tuyo'); }
    else if (e.k === 'choque') { cl = 'choque'; t = '¡A hostias!'; }
    else return '';
    return '<div class="cartelon paso ' + cl + '"><b>' + esc(t) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>';
  }
  function vRapPie() { return st.esTuto ? '' : '<button class="salta rapp' + (st.rapida ? ' on' : '') + '" data-a="rapida" aria-pressed="' + !!st.rapida + '">Rápida: ' + (st.rapida ? 'sí' : 'no') + '</button>'; }
  function vRapida(rot) {
    return '<button class="flaco rapb' + (st.rapida ? ' on' : '') + '" data-a="rapida" aria-pressed="' + !!st.rapida + '">' + rot + ': ' + (st.rapida ? 'sí' : 'no') + '<small>sin texto</small></button>';
  }
  var FLECHAS = { mias: 'las tuyas', todas: 'todas', no: 'ninguna' };
  function vRaya(o) {
    if (o.cine || S.fin !== null) return '<div class="raya">la raya</div>';
    var N = S.norma ? D.TORRE.normas[S.norma] : null;
    return '<button class="raya toca" data-a="flechas"><span>' + (N ? '<b class="rn">' + NORMA_YA[S.norma] + '</b>' : '') + 'Flechas: <b>' + FLECHAS[st.flechas] + '</b>' + (N ? '' : ' · cambiar') + '</span></button>';
  }
  function vCartelon() {
    var g = S.fin, el = FR().jefe, yo = FACS[st.fac].jefe;
    return '<div class="cartelon ' + (g === 0 ? 'gana' : g === 1 ? 'pierde' : 'empate') + '"><b>' + (g === 0 ? '¡Bronca ganada!' : g === 1 ? 'Bronca perdida' : 'Empate') + '</b><small>' + esc(g === 0 ? el.corto + ', al suelo' : g === 1 ? yo.corto + ', al suelo' : 'Los dos jefes, al suelo') + '</small></div>';
  }
  function vMesa() {
    var o = { cine: !!st.cine }, V;
    if (st.cine) {
      var c = st.cine; o.ev = c.evs[c.i]; V = o.ev.snap; o.prev = c.i > 0 ? c.evs[c.i - 1].snap : st.antes;
      o.antes = {}; o.vivos = {};
      o.prev.P.forEach(function (P) { P.mesa.forEach(function (X) { if (X) o.antes[X.u] = X; }); });
      V.P.forEach(function (P) { P.mesa.forEach(function (X) { if (X) o.vivos[X.u] = 1; }); });
    } else {
      V = B.foto(S);
      if (S.fin === null) { o.cubre = cubiertos(); o.buitre = buitre(); }
      if (st.sel && st.sel.t === 'mesa' && S.P[st.sel.p].mesa[st.sel.i]) { var ds = B.dianas(S, st.sel.p, st.sel.i); o.dianas = { p: 1 - st.sel.p, l: ds.filter(function (d) { return d !== 'J'; }), j: ds.indexOf('J') >= 0 }; }
    }
    var sub = S.fin !== null ? 'Se acabó' : st.cine ? '' : st.tuto ? st.tuto.fase === 'luego' ? 'Fin del tutorial' : 'Tutorial, ronda ' + st.tuto.r + ' de ' + TUTO_N : st.esTuto ? 'Ahora mandas tú' : S.ini === 0 ? 'Colocas tú primero' : 'Colocas después: ya ves lo suyo';
    var abajo;
    if (st.cine) abajo = vRelato(); else if (st.resumen) abajo = vResumen();
    else abajo = vTira() + vMiron() + vMano() + vBarra();
    return '<div class="mesa">' +
      '<div class="cab"><span class="tony" style="background-image:url(' + img('tonycara') + ')"></span><span class="donde"><b>Ronda ' + V.ronda + '</b><span>' + esc(sub) + '</span></span><button class="flaco" data-a="menu">Menú</button></div>' +
      vJefe(V, 1, o) + '<div class="campo">' + vLado(V, 1, o) + vRaya(o) + vLado(V, 0, o) + (o.cine ? vCartel(o.ev, V) : '') + '</div>' + vJefe(V, 0, o) + abajo + '</div>';
  }

  /* ---------- inicio y ventanas ---------- */
  /* ---------- modo historia: una banda, un mazo cutre y cartas que se van ganando ---------- */
  var HKEY = 'ratas-bronca-historia', PR = null;
  function Hd() { return D.HISTORIA.C; }
  function prog() {
    if (PR) return PR;
    var d = null; try { d = JSON.parse(guardadito(HKEY) || 'null'); } catch (e) {}
    if (!d || (d.v !== 1 && d.v !== 2) || !d.C || !d.C.col) d = {};
    d.v = 2;
    BANDAS.forEach(function (f) {
      var K = D.COLEC[f], q = d[f] || (d[f] = {}), todas = K.inicial.concat(K.botin, K.torre, K.unica || []);
      q.col = (q.col || []).filter(function (c) { return todas.indexOf(c) >= 0; });
      K.inicial.forEach(function (c) { if (q.col.indexOf(c) < 0) q.col.push(c); });
      q.pend = q.pend || 0; q.pts = q.pts || 0; q.ley = q.ley || 0; q.ops = q.ops || null;
    });
    d.C.hechos = d.C.hechos || {}; d.vis = d.vis || {}; d.nuevas = (d.nuevas || []).filter(function (c) { return !!C[c]; });
    BANDAS.forEach(function (f) { var c = d[f];
      c.mazo = (c.mazo || []).filter(function (x) { return c.col.indexOf(x) >= 0; }); c.torre = c.torre || 0;
      D.COLEC[f].torre.forEach(function (x, k) { if ((k + 1) * 5 <= c.torre && c.col.indexOf(x) < 0) { c.col.push(x); d.nuevas.push(x); } });
      c.col.forEach(function (x) { if (c.mazo.length < Math.min(Hd().tam, c.col.length) && c.mazo.indexOf(x) < 0) c.mazo.push(x); });
    });
    daUnica(d); ponNombre(); PR = d; return PR;
  }
  /* la carta única: al ganar la última bronca de la historia (y a quien ya la hubiera ganado antes de la 0.68, al entrar) */
  function daUnica(d) {
    var H = D.HISTORIA.C, u = D.COLEC.C.unica, q = d.C, h = q.hechos[H.broncas[H.broncas.length - 1].id];
    if (!u || !h || !h.e || !h.e[0] || q.col.indexOf(u) >= 0) return;
    q.col.push(u); d.nuevas.push(u); if (q.mazo.length < Math.min(H.tam + 2 * Math.min(4, Math.floor((q.torre || 0) / 10)), q.col.length)) q.mazo.push(u);
  }
  function pF(f) { return prog()[f]; }
  function pH() { return prog().C; }
  function libresF(f) { var q = pF(f); return D.COLEC[f].botin.filter(function (c) { return q.col.indexOf(c) < 0; }); }
  function ganadas(f) { return pF(f).col.length - D.COLEC[f].inicial.length; }   /* las de botín y las de la torre */
  function totalF(f) { return D.COLEC[f].inicial.length + D.COLEC[f].botin.length + D.COLEC[f].torre.length + (D.COLEC[f].unica ? 1 : 0); }
  function faltanF(f) { return totalF(f) - pF(f).col.length; }
  /* la carta que da cada piso de la torre (uno de cada 5) y la siguiente que te falta */
  function cartaPiso(f, n) { return n % 5 === 0 ? D.COLEC[f].torre[n / 5 - 1] || null : null; }
  function proxCarta(f) { var q = pF(f); for (var n = 5; n <= 50; n += 5) if (n > q.torre && q.col.indexOf(cartaPiso(f, n)) < 0) return n; return 0; }
  /* el mazo de la máquina en la bronca suelta: su mazo de salida y tantas cartas ganadas (de botín o de la torre), al azar, como lleves tú con tu banda; si pasa del tamaño del tuyo, se le quitan al azar */
  function mazoRival(f, k, n) { var K = D.COLEC[f], pool = K.botin.concat(K.torre), m = K.inicial.slice(); while (k-- > 0 && pool.length) m.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); while (n && m.length > n) m.splice(Math.floor(Math.random() * m.length), 1); return m; }
  /* en la bronca suelta se juega con tu mazo, el mismo de la historia y la torre (desde la 0.44; antes, con todas tus cartas) */
  function mazoSuelto(f) { var q = pF(f), m = q.mazo.slice(), t = tamMin(f); q.col.forEach(function (c) { if (m.length < t && m.indexOf(c) < 0) m.push(c); }); return m.slice(0, tamMazo(f)); }
  function guardaProg() {
    var txt = ''; try { txt = JSON.stringify(PR); guardalo(HKEY, txt); } catch (e) {}
    if (txt) base().then(function (db) { if (db) return db.doc('estado/historia').set({ json: txt, cuando: new Date().toISOString() }); }).catch(function () {});
  }
  function HL(i) { return Hd().broncas[i === undefined ? st.hist.i : i]; }
  function jefeL(L) { var b = D.bandaHist(L); return b ? b.jefe : FACS[L.fac].jefe; }   /* lo que la bronca no diga de su jefe, lo pone el de la facción */
  /* el mazo: 12 como poco y, por cada zona de la torre que pasa esa banda, 2 huecos más: 14, 16, 18 y 20 (0.66). Llenarlos es cosa tuya */
  function tamMazo(f) { var q = pF(f || 'C'); return Math.min(Hd().tam + 2 * Math.min(4, Math.floor(q.torre / 10)), q.col.length); }
  function tamMin(f) { return Math.min(Hd().tam, pF(f || 'C').col.length); }
  function faltaMazo(f) { var n = pF(f || 'C').mazo.length, a = tamMin(f), b = tamMazo(f); return n < a ? a - n : n > b ? b - n : 0; }
  function sitioMazo(f) { return Math.max(0, tamMazo(f) - pF(f || 'C').mazo.length); }
  function estrellas(id) { var h = pH().hechos[id]; return h && h.e ? h.e : [0, 0, 0]; }
  function abierta(i) { return i === 0 || !!estrellas(Hd().broncas[i - 1].id)[0]; }
  function libres() { return libresF('C'); }
  function retoTxt(R, jc) { return R.t === 'vida' ? 'Gana con ' + jc + ' a ' + R.n + ' de vida o más' : R.t === 'ronda' ? 'Gana en la ronda ' + R.n + ' o antes' : 'Gana sin tirar de jefada'; }
  function vEst(e) { return [0, 1, 2].map(function (k) { return '<i class="' + (e[k] ? 'si' : 'no') + '">★</i>'; }).join(''); }
  /* al acabar una bronca de la historia: qué retos han caído y si toca botín (1 carta la primera vez que se gana, otra al completar los tres retos) */
  function cierraHist() {
    if (!st.hist) return;
    var L = HL(), p = pH(), h = p.hechos[L.id] || (p.hechos[L.id] = { e: [0, 0, 0], n: 0 }); h.n = (h.n || 0) + 1;
    st.histFin = { e: [0, 0, 0], nuevo: 0 };
    if (S.fin === 0) {
      var r = [1].concat(L.retos.map(function (R) { return R.t === 'vida' ? S.P[0].jefe.vida >= R.n : R.t === 'ronda' ? S.ronda <= R.n : !!S.P[0].jefada; }).map(function (x) { return x ? 1 : 0; }));
      var antes1 = h.e[0], antes3 = h.e[0] && h.e[1] && h.e[2];
      for (var k = 0; k < 3; k++) if (r[k]) h.e[k] = 1;
      var toca = (antes1 ? 0 : 1) + (!antes3 && h.e[0] && h.e[1] && h.e[2] ? 1 : 0);
      p.pend = Math.min(libres().length, (p.pend || 0) + toca);
      if (!antes3 && h.e[0] && h.e[1] && h.e[2]) p.ley = (p.ley || 0) + 1;
      st.histFin = { e: r, nuevo: toca, abre: antes1 ? [] : BANDAS.filter(function (f) { return D.COLEC[f].abre === L.id; }) };
    }
    daUnica(prog());
    st.histFin.rem = S.fin !== 2;
    guardaProg();
  }
  /* al cerrar una bronca suelta: suma botín (más si ganas) y, al llenarse, toca elegir carta. Ganando en Cabrón, esa carta puede ser Leyenda */
  function cierraSuelta() {
    st.sueltaFin = null; if (st.hist || st.torre || st.esTuto) return;
    var f = st.fac, q = pF(f), lib = libresF(f).length, BO = D.BOTIN; if (!lib) return;
    var g = S.fin === 0 ? BO.gana : BO.pierde, toca = 0; q.pts = (q.pts || 0) + g;
    if (q.pts >= BO.hacen && q.pend < lib) { q.pts -= BO.hacen; q.pend++; toca = 1; if (S.fin === 0 && st.nivel === 'cabron') q.ley = (q.ley || 0) + 1; }
    if (q.pend >= lib) q.pts = 0; q.pts = Math.min(q.pts, BO.hacen - 1);
    st.sueltaFin = { mas: g, toca: toca }; guardaProg();
  }
  /* las tres cartas que se ofrecen: se guardan, para que recargar no las cambie; la leyenda sale menos */
  function opciones(f) {
    var q = pF(f), lib = libresF(f);
    if (q.ops && q.ops.length && q.ops.every(function (c) { return lib.indexOf(c) >= 0; })) return q.ops;
    var esLey = function (c) { return (D.RAREZA.de[c] || 0) === 2; }, llanas = lib.filter(function (c) { return !esLey(c); }), leyes = lib.filter(esLey);
    /* con menos de dos cartas llanas ya no hay dónde elegir: entran las Leyendas. Si la carta es de las que pueden ser Leyenda, sale una seguro */
    var bolsa = (q.ley > 0 || llanas.length < 2 ? lib : llanas).slice(), out = [];
    if (q.ley > 0 && leyes.length) { out.push(leyes[Math.floor(Math.random() * leyes.length)]); bolsa.splice(bolsa.indexOf(out[0]), 1); }
    while (out.length < 3 && bolsa.length) out.push(bolsa.splice(Math.floor(Math.random() * bolsa.length), 1)[0]);
    out.sort(function (a, b) { return (esLey(a) ? 1 : 0) - (esLey(b) ? 1 : 0) || C[a].coste - C[b].coste; });
    q.ops = out; guardaProg(); return out;
  }
  function cogeBotin(f, id) {
    var q = pF(f); if (q.col.indexOf(id) < 0) q.col.push(id); if (q.mazo.length < tamMazo(f) && q.mazo.indexOf(id) < 0) q.mazo.push(id);
    q.pend = Math.max(0, (q.pend || 0) - 1); if (q.ley > 0) q.ley--; q.ops = null; if (!libresF(f).length) { q.pend = 0; q.ley = 0; } guardaProg();
  }
  /* el botín de la bronca suelta, en una línea */
  function vBot(f, hoy) {
    var q = pF(f), lib = libresF(f).length, n = D.BOTIN.hacen, k, pts = '';
    if (!lib) return '<p class="botinb lleno">' + (faltanF(f) ? 'El botín de ' + esc(FACS[f].los) + ' ya es tuyo. ' + (faltanF(f) === 1 ? 'La carta que te falta está' : 'Las ' + faltanF(f) + ' cartas que te faltan están') + ' en la torre.' : 'Tienes las ' + totalF(f) + ' cartas de ' + esc(FACS[f].los) + '.') + '</p>';
    if (q.pend > 0) return '<p class="botinb listo"><b>Botín listo:</b> ' + (q.pend > 1 ? q.pend + ' cartas por elegir' : '1 carta por elegir') + '</p>';
    for (k = 0; k < n; k++) pts += '<i class="' + (k < q.pts ? 'si' : '') + '"></i>';
    return '<p class="botinb"><b>Botín</b><span class="pts">' + pts + '</span><span>' + (hoy ? '+' + hoy + ' por esta bronca. ' : '') + (n - q.pts === 1 ? 'Te falta 1' : 'Te faltan ' + (n - q.pts)) + ' para elegir carta.</span></p>';
  }
  function queEs(id) { var r = D.RAREZA.de[id] || 0; return esc(C[id].nom) + (r ? ' · ' + D.RAREZA.nom[r] : '') + (C[id].modo === 'N' ? '' : ' · ' + esc(D.MODOS[C[id].modo].nom)); }
  function vFicha(id, o) {
    var c = C[id], r = D.RAREZA.de[id] || 0;
    return '<button class="naipe r' + r + (o.sel ? ' sel' : '') + (o.fuera ? ' fuera' : '') + '" data-a="' + o.a + '" data-id="' + id + '"><span class="foto" ' + fotoC(id) + '></span><span class="cst">' + c.coste + '</span>' + (r ? '<span class="rz">' + (r === 2 ? '★★' : '★') + '</span>' : '') +
      nnC(c.nom) + '<span class="st"><span class="p">' + icono(c.modo) + (c.modo === 'N' ? '' : c.peg) + '</span><span class="v"><i>♥</i>' + c.vida + '</span></span><span class="lm">' + esc(lema(id)) + '</span></button>';
  }
  /* la historia, en grande y arriba del todo: es por donde queremos que se empiece */
  function vEntradaHist(hay) {
    var H = Hd(), tot = H.broncas.length, hechas = H.broncas.filter(function (L) { return estrellas(L.id)[0]; }).length, p = pH(), est = 0;
    H.broncas.forEach(function (L) { estrellas(L.id).forEach(function (x) { est += x ? 1 : 0; }); });
    var que = p.pend > 0 ? 'Tienes botín por recoger' : hechas === tot ? 'Capítulo hecho · ' + est + ' de ' + (3 * tot) + ' estrellas' : hechas ? hechas + ' de ' + tot + ' broncas ganadas' : 'A la banda de Tony le han mangado el bidón. Empiezas con un mazo cutre y vas ganando cartas.';
    return '<button class="granh" data-a="hist"><span class="gimg" style="background-image:url(' + img('h_c1_1') + ')"></span><span class="gtx"><i>Modo historia</i><b>' + esc(H.nom) + '</b><small>' + esc(que) + '</small>' +
      '<span class="gbt' + (hay ? ' flojo' : '') + '">' + (p.pend > 0 ? 'Recoger el botín' : hechas === tot ? 'A por las estrellas' : hechas ? 'Seguir la historia' : 'Empezar la historia') + '</span></span></button>';
  }
  function tutoHecho() { return guardadito('ratas-bronca-tuto') === '1'; }
  /* ---------- la torre: 50 pisos por banda, se abre al acabar la historia ---------- */
  function torreReal() { return Hd().broncas.every(function (L) { return !!estrellas(L.id)[0]; }); }
  function torreAbierta() { return pruebas() || torreReal(); }
  function bandaT() { var f = st.torreF; return f && abre(f) ? f : (st.torreF = 'C'); }
  /* pasada la historia, la torre es lo principal de la portada y va en grande */
  function vEntradaTorre(hay, alto, f) {
    return '<button class="granh torre" data-a="torre"><span class="gimg" style="background-image:url(' + img('s_muelles') + ')"></span><span class="gtx"><i>50 pisos por banda</i><b>La torre</b><small>' + (alto ? 'Vas por el piso ' + alto + ' con ' + esc(FACS[f].los) + '.' : 'Carta nueva cada 5 pisos.') + '</small><span class="gbt azul' + (hay ? ' flojo' : '') + '">' + (alto ? 'Seguir subiendo' : 'Subir') + '</span></span></button>';
  }
  /* y la historia, en pequeño, para volver a por las estrellas que falten */
  function vHistChica() {
    var H = Hd(), est = 0, tot = H.broncas.length * 3; H.broncas.forEach(function (L) { estrellas(L.id).forEach(function (x) { est += x ? 1 : 0; }); });
    return '<button class="acceso hist" data-a="hist"><span class="mimg" style="background-image:url(' + img('h_c1_1') + ')"></span><span class="mtx"><i>Modo historia</i><b>' + esc(H.nom) + '</b><small>' + (pH().pend > 0 ? 'Tienes botín por recoger.' : est < tot ? '★ ' + est + ' de ' + tot + '. A por las que te faltan.' : '★ ' + tot + ' de ' + tot + '. La tienes entera.') + '</small></span></button>';
  }
  function vTorre() {
    var f = bandaT(), q = pF(f), hecho = q.torre, sig = Math.min(50, hecho + 1), zmax = Math.floor((sig - 1) / 10), z = st.zona === null || st.zona === undefined || st.zona > 4 ? zmax : st.zona, Z = D.TORRE.zonas[z], s = '', n;
    for (n = (z + 1) * 10; n > z * 10; n--) {
      var X = D.piso(n, f, 0, q.cab), h = n <= hecho, ab = n === hecho + 1;
      s += '<button class="nodo' + (h ? ' hecha' : ab ? ' abierta' : ' cerrada') + (X.gordo ? ' gordop' : '') + '" data-a="tpiso" data-n="' + n + '"' + (h || ab ? '' : ' disabled') + '><span class="pn">' + n + '</span><span class="nj" style="background-image:url(' + img(X.jefe.img) + ')"></span><span class="nt"><b>' + esc(X.jefe.nom) + '</b><small>' + esc(X.norma ? D.TORRE.normas[X.norma].nom : FACS[X.fac].nom) + '</small></span><span class="ne">' + (h ? (q.cabH && q.cabH[n] ? '<i class="si cab">Cabrón</i>' : '<i class="si">✓</i>') : cartaPiso(f, n) && q.col.indexOf(cartaPiso(f, n)) < 0 ? '<em class="pc"><u style="background-image:url(' + imgC(cartaPiso(f, n)) + ')"></u>carta</em>' : '') + '</span></button>';
    }
    return '<div class="inicio historia torrep"><button class="volver" data-a="hsalir">‹ Inicio</button><p class="ceja">Piso ' + hecho + ' de 50</p><h2 class="bronca">La torre</h2>' +
      '<div class="niveles' + (BANDAS.filter(abre).length === 4 ? ' dos' : '') + '">' + BANDAS.filter(abre).map(function (x) { return '<button class="nivel" data-a="tbanda" data-f="' + x + '" aria-pressed="' + (x === f) + '">' + esc(FACS[x].nom) + '<small>piso ' + pF(x).torre + '</small></button>'; }).join('') + '</div>' +
      (q.pend > 0 && libresF(f).length ? '<button class="gordo" data-a="botin" data-f="' + f + '">Recoger el botín<small>' + (q.pend > 1 ? q.pend + ' cartas por elegir' : '1 carta por elegir') + '</small></button>' : '') +
      '<div class="niveles dos cabt"><button class="nivel" data-a="tcab" data-c="0" aria-pressed="' + !q.cab + '">Normal<small>Para ir cogiendo el truco</small></button><button class="nivel" data-a="tcab" data-c="1" aria-pressed="' + !!q.cab + '">Cabrón<small>Piensan desde el piso 1</small></button></div>' +
      '<div class="zonac" style="background-image:linear-gradient(180deg,rgba(17,15,28,.15),rgba(17,15,28,.92)),url(' + img(Z.img) + ')"><button data-a="tzona" data-z="' + (z - 1) + '"' + (z > 0 ? '' : ' disabled') + ' aria-label="Zona de abajo">‹</button><span><b>' + esc(Z.nom) + '</b><small>' + esc(Z.que) + '</small></span><button data-a="tzona" data-z="' + (z + 1) + '"' + (z < zmax ? '' : ' disabled') + ' aria-label="Zona de arriba">›</button></div>' +
      (hecho < 50 ? '<button class="gordo azul" data-a="tpiso" data-n="' + sig + '">Piso ' + sig + '<small>' + esc(D.piso(sig, f).jefe.nom) + '</small></button>' : '') +
      '<div class="nodos">' + s + '</div>' +
      '<button class="flaco' + (enCasa(f) ? ' encasa' : '') + '" data-a="hmazo" data-f="' + f + '">Tu mazo: ' + q.mazo.length + ' de ' + tamMazo(f) + ' · tienes ' + q.col.length + ' de ' + totalF(f) + (sitioMazo(f) ? cabenT(f) : enCasa(f) ? '<small>' + (enCasa(f) === 1 ? 'Hay 1 buena que no llevas' : 'Hay ' + enCasa(f) + ' buenas que no llevas') + '</small>' : '') + '</button>' +
      '<p class="pie">' + (proxCarta(f) ? 'Cada 5 pisos, carta nueva. La siguiente, en el piso ' + proxCarta(f) + ': ' + esc(C[cartaPiso(f, proxCarta(f))].nom) + '.' : 'Tienes todas las cartas de la torre de ' + esc(FACS[f].los) + '. Lo que queda es llegar arriba.') + '</p>' +
      (hecho ? '<button class="flaco borra" data-a="trei" data-f="' + f + '">Reiniciar la torre</button>' : '') + '</div>';
  }
  function cabenT(f) { var k = sitioMazo(f); return '<small>' + (k === 1 ? 'Te cabe 1 carta más' : 'Te caben ' + k + ' cartas más') + '</small>'; }
  /* volver al piso 1 con una banda: se van los pisos y las cartas de la torre de esa banda; la historia, las estrellas y el botín no se tocan */
  function cartasT(f) { var q = pF(f); return D.COLEC[f].torre.filter(function (c) { return q.col.indexOf(c) >= 0; }); }
  function vReiT(m) {
    var f = m.f, k = cartasT(f), q = pF(f);
    return '<div class="velo"><div class="hoja"><h3>¿Reiniciar la torre?</h3><p>Vuelves al piso 1 con <b>' + esc(FACS[f].nom) + '.</b> Pierdes ' + (q.torre === 1 ? 'el piso que llevas' : 'los ' + q.torre + ' pisos que llevas') + (k.length ? ' y ' + (k.length === 1 ? 'la carta que ganaste ahí: ' : 'las ' + k.length + ' cartas que ganaste ahí: ') + '<b>' + k.map(function (c) { return esc(C[c].nom); }).join(', ') + '.</b>' : '.') + '</p><p>La historia, sus estrellas, las cartas del botín y las otras bandas <b>se quedan como están.</b></p><p><b>No se puede deshacer.</b></p><div class="fila"><button class="gordo" data-a="hcierra">No, déjala</button><button class="flaco borra" data-a="treisi">Sí, al piso 1</button></div></div></div>';
  }
  function reiniciaTorre(f) {
    var d = prog(), q = d[f], T = D.COLEC[f].torre, g = null, mx, i;
    q.torre = 0; delete q.cabH; delete q.falla; delete q.dicho;
    q.col = q.col.filter(function (c) { return T.indexOf(c) < 0; }); q.mazo = q.mazo.filter(function (c) { return T.indexOf(c) < 0; });
    for (i = q.mazo.length - 1; i >= 0 && q.mazo.length > Hd().tam; i--) if (!D.RAREZA.de[q.mazo[i]]) q.mazo.splice(i, 1);
    q.mazo = q.mazo.slice(0, Hd().tam);
    q.col.slice().sort(function (a, b) { return (D.RAREZA.de[b] || 0) - (D.RAREZA.de[a] || 0); }).forEach(function (c) { if (q.mazo.length < tamMin(f) && q.mazo.indexOf(c) < 0) q.mazo.push(c); });
    d.nuevas = d.nuevas.filter(function (c) { return T.indexOf(c) < 0; });
    mx = Math.max.apply(null, BANDAS.map(function (x) { return d[x].torre; }));   /* las zonas vuelven a anunciarse si ninguna otra banda las tiene */
    [['z1', 10], ['z2', 20], ['z3', 30], ['z4', 40], ['cima', 50]].forEach(function (z) { if (mx < z[1]) delete d.vis[z[0]]; });
    if (st.torre && st.torre.f === f) { clearTimeout(reloj); S = null; st.S = null; st.torre = null; st.torreFin = null; st.cine = null; st.resumen = null; st.sel = null; st.modo = null; st.cron = []; st.deshacer = []; }
    try { g = JSON.parse(guardadito(LLAVE) || 'null'); if (g && g.torre && g.torre.f === f) window.localStorage.removeItem(LLAVE); } catch (e) {}
    st.zona = null; st.modal = null; guardaProg(); recuerda(true); suena('sello'); pinta();
  }
  function vPisoT(m) {
    var q = pF(m.f), X = D.piso(m.n, m.f, 0, q.cab), falta = faltaMazo(m.f), N = X.norma ? D.TORRE.normas[X.norma] : null, pc = cartaPiso(m.f, m.n);
    return '<div class="velo" data-a="hcierra"><div class="hoja previa"><p class="ceja">' + esc(D.TORRE.zonas[X.zona].nom) + ' · piso ' + m.n + (q.cab ? ' · Cabrón' : '') + '</p><div class="pcab"><span class="nj" style="background-image:url(' + img(X.jefe.img) + ')"></span><span><b>' + esc(X.jefe.nom) + '</b><small>' + esc(FACS[X.fac].nom) + ' · ' + X.jefe.vida + ' de vida</small></span></div>' +
      '<div class="norma">' + (N ? '<b>' + esc(N.nom) + '</b><span>' + colores(N.que) + '</span>' : '<b>Sin normas</b><span>Una bronca de las de siempre.</span>') + '</div>' +
      (pc && q.col.indexOf(pc) < 0 ? '<div class="premio r' + (D.RAREZA.de[pc] || 0) + '"><span class="foto" ' + fotoC(pc) + '></span><span><i>Si ganas, carta nueva' + (D.RAREZA.de[pc] === 2 ? ' · Leyenda' : '') + '</i><b>' + esc(C[pc].nom) + '</b><small>' + esc(lema(pc)) + '</small></span></div>' : '') +
      (falta !== 0 ? '<p class="aviso">' + (falta > 0 ? 'A tu mazo le faltan ' + falta + ' cartas.' : 'A tu mazo le sobran ' + (-falta) + ' cartas.') + '</p><button class="gordo" data-a="hmazo" data-f="' + m.f + '">Arreglar el mazo</button>' : '<button class="gordo" data-a="tva">A la bronca</button>') +
      '<div class="fila"><button class="flaco" data-a="hmazo" data-f="' + m.f + '">Tu mazo</button><button class="flaco" data-a="hcierra">Ahora no</button></div></div></div>';
  }
  function cierraTorre() {
    if (!st.torre) return; var t = st.torre, q = pF(t.f), X = PT(), sube = S.fin === 0 && t.n === q.torre + 1, carta = 0;
    var pc = cartaPiso(t.f, t.n);
    if (sube) { q.torre = t.n; if (pc && q.col.indexOf(pc) < 0) { q.col.push(pc); if (q.mazo.length < tamMazo(t.f)) q.mazo.push(pc); prog().nuevas.push(pc); carta = pc; } }
    /* Cabrón: los pisos ganados así quedan marcados; a la cuarta derrota en el mismo piso se pregunta, una sola vez por piso, si se baja a Normal */
    var baja = false;
    if (t.c && S.fin === 0) { q.cabH = q.cabH || {}; q.cabH[t.n] = 1; }
    if (t.c && S.fin === 1 && t.n > q.torre) { q.falla = q.falla || {}; q.dicho = q.dicho || {}; q.falla[t.n] = (q.falla[t.n] || 0) + 1; if (q.falla[t.n] >= 4 && !q.dicho[t.n]) { q.dicho[t.n] = 1; baja = true; } }
    st.torreFin = { sube: sube, carta: carta, baja: baja }; guardaProg();
  }
  function vBaja() {
    return '<div class="velo"><div class="hoja"><h3>¿Lo bajamos?</h3><p>' + colores('**Tony:** Cuatro veces, chaval. Cuatro. Al del piso ' + st.torre.n + ' ya le caes hasta bien. **¿Te lo pongo en Normal?** Yo no se lo cuento a nadie. Bueno, a casi nadie.') + '</p><p class="huecos">Puedes volver a Cabrón cuando quieras, en la pantalla de la torre. No pierdes nada.</p><button class="gordo" data-a="cabsigue">Ni de coña, otra vez</button><button class="flaco" data-a="cabbaja">Bájalo a Normal</button></div></div>';
  }
  function vFinTorre() {
    var g = S.fin, X = PT(), t = st.torre, q = pF(t.f), F = st.torreFin || {}, yo = FACS[st.fac].jefe, tit = g === 0 ? 'Piso ' + t.n + ', ganado' : g === 1 ? 'Te han echado' : 'Empate', cls = g === 0 ? 'gana' : g === 1 ? 'pierde' : '';
    var parte = g === 0 ? (t.n === 50 ? 'Has llegado arriba del todo. Desde aquí se ve la torre entera, y da más asco todavía.' : X.gordo ? D.TORRE.zonas[X.zona].nom + ', limpio. Arriba hay otra zona.' : 'Un piso menos.') : g === 1 ? 'Escaleras abajo y de cabeza. El piso ' + t.n + ' sigue ahí.' : 'Los dos jefes al suelo a la vez. Eso no cuenta.';
    var hay = !!F.carta; if (F.sube && t.n % 10 === 0 && t.n <= 40) parte += ' Y en tu mazo caben 2 cartas más: hasta ' + (Hd().tam + t.n / 5) + '.';
    return '<div class="velo"><div class="hoja fin"><h3 class="' + cls + '">' + tit + '</h3><p class="parte">' + esc(parte) + '</p>' +
      '<div class="marca"><span>' + Math.max(0, S.P[0].jefe.vida) + '<small>' + esc(yo.corto) + '</small></span><span style="color:var(--tenue);font-size:18px">a</span><span>' + Math.max(0, S.P[1].jefe.vida) + '<small>' + esc(X.jefe.corto) + '</small></span></div>' +
      (hay ? '<button class="gordo" data-a="tmapa">Tu carta nueva<small>' + esc(C[F.carta].nom) + '</small></button>' : g === 0 && t.n < 50 ? '<button class="gordo" data-a="tsube">Subir al piso ' + (t.n + 1) + '</button>' : g === 0 ? '<button class="gordo" data-a="tmapa">Ver la torre</button>' : '<button class="gordo" data-a="trepite">Otra vez</button>') +
      '<div class="fila"><button class="flaco" data-a="cronica">Ver la crónica</button>' + (hay ? '' : '<button class="flaco" data-a="tmapa">Volver a la torre</button>') + '</div></div></div>';
  }
  /* ---------- lo que se desbloquea, a pantalla completa y una sola vez ---------- */
  var ABRE = {
    A: { ceja: 'Banda nueva', tit: 'Aether', img: 'c_primeros', que: 'Pocos, caros y finos. Pegan desde detrás y limpian de golpe. **Ya puedes llevarlos en la bronca suelta y en la torre.** Y también te los vas a cruzar.' },
    P: { ceja: 'Banda nueva', tit: 'La Cepa', img: 'c_nosotros', que: 'Muchos, flojos y pacientes. No ganan a hostias: **te dejan esporas, que quitan 1 de vida cada ronda,** y esperan. **Ya puedes llevarlos en la bronca suelta y en la torre.** Y también te los vas a cruzar.' },
    S: { ceja: 'Banda nueva', tit: 'El Sindicato', img: 'c_inspector', que: 'Los hojalatas. Lo calculan todo y lo cobran todo: **te paran las cartas, te suben la tarifa y montan a los suyos con las piezas de sus muertos.** **Ya puedes llevarlos en la bronca suelta y en la torre.** Y también te los vas a cruzar.' },
    torre: { ceja: 'Modo nuevo', tit: 'La torre', img: 's_muelles', que: '50 pisos, del Bloque hasta Aether, y **cada banda sube la suya.** En cada piso, un jefe y una norma distinta. **Cada 5 pisos, una carta que solo se gana ahí:** 10 por banda.' },
    z1: { ceja: 'Zona nueva', tit: 'El Sumidero', img: 's_sumidero', que: 'La casa de La Cepa. Aquí **los muertos se pagan a todo el mundo** y el aire no es de fiar.' },
    z2: { ceja: 'Zona nueva', tit: 'La Colmena', img: 's_nido', que: 'Tu barrio, o lo que se le parezca. **Mucha gente, muchas manos** y nadie dispuesto a dejarte pasar.' },
    z3: { ceja: 'Zona nueva', tit: 'Las esclusas', img: 's_esclusa', que: 'El Sindicato decide quién pasa y cuánto Voltio hay. **De dos en dos y a medio gas.**' },
    z4: { ceja: 'Zona nueva', tit: 'Aether', img: 's_muelles', que: 'La punta de la torre. **Todo limpio, todo sonrisas** y nadie contento de verte.' },
    cima: { ceja: 'Torre completa', tit: 'Arriba del todo', img: 's_muelles', que: '50 pisos. **No queda nadie por encima.** Ahora prueba con otra banda.' }
  };
  function novedad() {
    if (prog().nuevas.length) return 'c:' + prog().nuevas[0];
    var v = prog().vis, mx = Math.max.apply(null, BANDAS.map(function (f) { return pF(f).torre; })), L = [['A', abreReal('A')], ['P', abreReal('P')], ['S', abreReal('S')], ['torre', torreReal()], ['z1', mx >= 10], ['z2', mx >= 20], ['z3', mx >= 30], ['z4', mx >= 40], ['cima', mx >= 50]];
    for (var i = 0; i < L.length; i++) if (L[i][1] && !v[L[i][0]]) return L[i][0]; return null;
  }
  /* tu carta: la única de la historia, con tu mote. Si no hay mote, se pide aquí */
  function vTuCarta(id) {
    var c = C[id], n = mote(), dentro = pF(c.fac).mazo.indexOf(id) >= 0;
    return '<div class="velo abre"><div class="abrec carta r2 unica"><p class="ceja">Carta única · ' + esc(Hd().nom) + '</p><h2>Tu carta</h2><div class="aimg" ' + fotoC(id) + '><span class="cst">' + c.coste + '</span><span class="rz">★★ Única</span></div>' +
      (n ? '<h3>' + esc(c.nom) + '</h3>' : '<p>' + colores('**Tony:** ¿Tú cómo te llamabas?') + '</p><input id="mote" class="motec" type="text" maxlength="20" autocomplete="off" autocapitalize="words" placeholder="Tu mote">') +
      '<p class="anum">' + icono(c.modo) + ' <b>' + c.peg + '</b> de pegada · <i>♥</i> <b>' + c.vida + '</b> de vida</p><p>' + colores(hace(id, true)) + '</p><p class="amb">' + esc(c.amb) + '</p>' +
      '<button class="gordo" data-a="abreok">' + (dentro ? 'Al mazo que voy' : 'Meterme en el mazo') + '</button></div></div>';
  }
  function vAbre(m) {
    if (m.k.indexOf('c:') === 0 && C[m.k.slice(2)].u) return vTuCarta(m.k.slice(2));
    if (m.k.indexOf('c:') === 0) {
      var id = m.k.slice(2), c = C[id], rz = D.RAREZA.de[id] || 0, dentro = pF(c.fac).mazo.indexOf(id) >= 0;
      return '<div class="velo abre"><div class="abrec carta r' + rz + '"><p class="ceja">' + esc(FACS[c.fac].nom) + ' · piso ' + c.t + ' de la torre</p><h2>¡Carta nueva!</h2><div class="aimg" ' + fotoC(id) + '><span class="cst">' + c.coste + '</span>' + (rz ? '<span class="rz">' + (rz === 2 ? '★★ Leyenda' : '★ Con nombre') + '</span>' : '') + '</div><h3>' + esc(c.full) + '</h3>' +
        '<p class="anum">' + (c.modo === 'N' ? 'No pega' : icono(c.modo) + ' <b>' + c.peg + '</b> de pegada · ' + esc(D.MODOS[c.modo].nom.toLowerCase())) + ' · <i>♥</i> <b>' + c.vida + '</b> de vida</p><p>' + colores(hace(id, true)) + '</p><p class="amb">' + esc(c.amb) + '</p>' +
        '<button class="gordo" data-a="abreok">' + (dentro ? 'Al mazo que va' : 'Meterla en el mazo') + '</button></div></div>';
    }
    var a = ABRE[m.k];
    return '<div class="velo abre"><div class="abrec"><p class="ceja">' + esc(a.ceja) + '</p><h2>¡Desbloqueado!</h2><div class="aimg" style="background-image:url(' + img(a.img) + ')"></div><h3>' + esc(a.tit) + '</h3><p>' + colores(a.que) + '</p><button class="gordo" data-a="abreok">' + (m.k === 'torre' ? 'Quiero verla' : 'Vamos') + '</button></div></div>';
  }
  /* el capítulo 1 de la webserie, antes de la historia. Se ve dentro de la página pública; en la copia de Claude, con un enlace a YouTube */
  function vCap1(m) {
    var v = Hd().video, h;
    if (m.seg) return '<div class="velo"><div class="hoja"><h3>¿Seguro?</h3><p>Son tres minutos y te cuento dónde te has metido. Luego no me vengas preguntando qué es un Voltio.</p><button class="gordo" data-a="capvolver">Vale, lo veo</button><button class="flaco" data-a="capsigue">Que sí, sáltalo</button></div></div>';
    if (m.pl && APUNTA) h = '<div class="cvid"><iframe src="https://www.youtube-nocookie.com/embed/' + v + '?autoplay=1&playsinline=1&rel=0" title="Capítulo 1: Bienvenido a la Cuna" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>';
    else { var dentro = '<span class="cplay">▶</span>', est = 'style="background-image:url(' + img('tony') + ')"'; h = APUNTA ? '<button class="cvid cartel" data-a="capver" aria-label="Ver el capítulo 1" ' + est + '>' + dentro + '</button>' : '<a class="cvid cartel" data-a="capfuera" href="https://www.youtube.com/watch?v=' + v + '" target="_blank" rel="noopener" aria-label="Ver el capítulo 1 en YouTube" ' + est + '>' + dentro + '</a>'; }
    return '<div class="velo vcap"><div class="hoja cap"><p class="ceja">Capítulo 1 · 3 minutos</p><h3>Bienvenido a la Cuna</h3>' + h +
      (m.pl && APUNTA ? '<p class="huecos">¿No se ve? <a href="https://www.youtube.com/watch?v=' + v + '" target="_blank" rel="noopener">Ábrelo en YouTube</a></p>' : '') +
      (m.pl ? '<button class="gordo" data-a="capsigue">' + (m.mapa ? 'Cerrar' : 'Ya lo he visto') + '</button>' : m.mapa ? '<button class="flaco" data-a="capsigue">Cerrar</button>' : '<button class="flaco" data-a="capsalta">Saltar</button>') + '</div></div>';
  }
  function vPro(m) {
    var P = Hd().pro, v = P[m.k];
    return '<div class="velo vin" data-a="prosig"><div class="vineta"><div class="vimg" style="background-image:url(' + img(v.img) + ');--ar:' + v.ar + ';background-position:center ' + v.pos + '%"></div><div class="vtxt"><p class="ceja">' + esc(v.tit) + ' · ' + (m.k + 1) + ' de ' + P.length + '</p><p class="vt">' + colores(v.t) + '</p></div>' +
      '<div class="vpie"><span>Toca para seguir</span><button class="flaco" data-a="prosalta">Saltar</button></div></div></div>';
  }
  /* la primera vez, antes de meterse en nada */
  function vPrimera() {
    return '<div class="velo"><div class="hoja"><h3>¿Primera vez por aquí?</h3><p>' + colores('**Tony** te enseña a jugar en 5 minutos: cómo se baja una carta, quién pega a quién y un par de trucos sucios.') + '</p><button class="gordo" data-a="tutorial">Vale, enséñame</button><button class="flaco" data-a="yase">Ya sé jugar</button></div></div>';
  }
  function vUnicaMapa() {
    var u = D.COLEC.C.unica, si = pH().col.indexOf(u) >= 0;
    return '<div class="nodo unica' + (si ? ' hecha' : '') + '"><span class="nj" style="background-image:url(' + imgC(u) + ')"></span><span class="nt"><b>' + (si ? 'Tu carta: ' + esc(C[u].nom) : 'Carta única') + '</b><small>' + (si ? 'La única que lleva tu nombre' : 'Solo se gana acabando esta historia') + '</small></span><span class="ne">' + (si ? '<i class="si">✓</i>' : '<em class="pc">única</em>') + '</span></div>';
  }
  function vHistoria() {
    var H = Hd(), p = pH(), tot = H.broncas.length, hechas = H.broncas.filter(function (L) { return estrellas(L.id)[0]; }).length;
    var s = H.broncas.map(function (L, i) {
      var e = estrellas(L.id), ab = abierta(i), J = jefeL(L);
      return '<button class="nodo' + (e[0] ? ' hecha' : ab ? ' abierta' : ' cerrada') + '" data-a="hbronca" data-i="' + i + '"' + (ab ? '' : ' disabled') + '><span class="nj" style="background-image:url(' + img(J.img) + ')"></span><span class="nt"><b>' + (i + 1) + '. ' + esc(L.nom) + '</b><small>' + esc(ab ? L.que : 'Primero, la de arriba') + '</small></span><span class="ne">' + vEst(e) + '</span></button>';
    }).join('');
    return '<div class="inicio historia"><button class="volver" data-a="hsalir">‹ Inicio</button><p class="ceja">Los Correcables · ' + esc(H.cap) + '</p><h2 class="bronca">' + esc(H.nom) + '</h2>' +
      '<p class="entrada">' + colores(hechas === tot ? H.final : H.intro) + '</p>' +
      vAviso() +
      (p.pend > 0 ? '<button class="gordo" data-a="botin" data-f="C">Recoger el botín<small>' + (p.pend > 1 ? p.pend + ' cartas por elegir' : '1 carta por elegir') + '</small></button>' : '') +
      '<div class="fila repasa"><button class="flaco" data-a="capmapa">▶ Capítulo 1<small>El vídeo, 3 minutos</small></button><button class="flaco" data-a="promapa">El prólogo<small>Dónde estás y con quién</small></button></div>' +
      '<div class="nodos"><button class="nodo' + (tutoHecho() ? ' hecha' : ' abierta') + '" data-a="tutorial"><span class="nj" style="background-image:url(' + img('tonycara') + ')"></span><span class="nt"><b>0. Aprende con Tony</b><small>El tutorial. 5 minutos y sales sabiendo</small></span><span class="ne"><i class="' + (tutoHecho() ? 'si' : '') + '">★</i></span></button>' + s + vUnicaMapa() + '</div>' +
      '<button class="flaco' + (enCasa() ? ' encasa' : '') + '" data-a="hmazo">Tu mazo: ' + p.mazo.length + ' cartas · tienes ' + p.col.length + ' de ' + totalF('C') + (enCasa() ? '<small>' + (enCasa() === 1 ? 'Hay 1 buena que no llevas' : 'Hay ' + enCasa() + ' buenas que no llevas') + '</small>' : '') + '</button>' +
      (torreAbierta() ? '<button class="gordo" data-a="torre">Subir la torre<small>' + (faltanF('C') ? (faltanF('C') === 1 ? 'te falta 1 carta, y está ahí arriba' : 'te faltan ' + faltanF('C') + ' cartas, y están ahí arriba') : '50 pisos') + '</small></button>' : '') +
      '<p class="pie">Cada bronca que ganas te da a elegir carta. Si además cumples sus dos retos, otra, y ahí entran las Leyendas. Lo que ganes aquí vale también en la bronca suelta.</p></div>';
  }
  function vRetos(L, e, f) {
    var jc = FACS[Hd().fac].jefe.corto;
    return '<ul class="retos"><li class="' + (e[0] ? 'si' : '') + (f && f.e[0] ? ' hoy' : '') + '"><i>★</i> Gana la bronca</li>' + L.retos.map(function (R, k) { return '<li class="' + (e[k + 1] ? 'si' : '') + (f && f.e[k + 1] ? ' hoy' : '') + '"><i>★</i> ' + retoTxt(R, jc) + '</li>'; }).join('') + '</ul>';
  }
  function vPrevia(m) {
    var L = HL(m.i), J = jefeL(L), p = pH(), falta = faltaMazo('C');
    return '<div class="velo" data-a="hcierra"><div class="hoja previa"><div class="pcab"><span class="nj" style="background-image:url(' + img(J.img) + ')"></span><span><b>' + esc(L.nom) + '</b><small>' + esc(J.nom) + ' · ' + J.vida + ' de vida</small></span></div>' +
      vRetos(L, estrellas(L.id), null) +
      (falta !== 0 ? '<p class="aviso">' + (falta > 0 ? 'A tu mazo le faltan ' + falta + ' cartas.' : 'A tu mazo le sobran ' + (-falta) + ' cartas.') + '</p><button class="gordo" data-a="hmazo">Arreglar el mazo</button>' : '<button class="gordo" data-a="hva" data-i="' + m.i + '">A la bronca</button>') +
      '<div class="fila"><button class="flaco" data-a="hmazo">Tu mazo</button><button class="flaco" data-a="hverhist">La historia</button><button class="flaco" data-a="hcierra">Ahora no</button></div></div></div>';
  }
  /* viñetas: antes de la bronca (dos, contadas por Tony) y el remate al acabar */
  function vVin(m) {
    var L = HL(m.i), v = L.vin[m.k];
    return '<div class="velo vin" data-a="hvin"><div class="vineta"><div class="vimg" style="background-image:url(' + img(v.img) + ')' + (v.ar ? ';--ar:' + v.ar : '') + (v.pos !== undefined ? ';background-position:center ' + v.pos + '%' : '') + '"></div><div class="vtxt"><p class="ceja">' + esc(L.nom) + ' · ' + (m.k + 1) + ' de ' + L.vin.length + '</p><p class="vt">' + colores(v.t) + '</p></div>' +
      '<div class="vpie"><span>Toca para seguir</span><button class="flaco" data-a="hvsalta">Saltar</button></div></div></div>';
  }
  function vRemate() {
    var L = HL(), g = S.fin === 0;
    return '<div class="velo vin" data-a="hrem"><div class="vineta"><div class="vimg" style="background-image:url(' + img(g ? L.gimg : L.pimg) + ')' + ((g ? L.gpos : L.ppos) !== undefined ? ';background-position:center ' + (g ? L.gpos : L.ppos) + '%' : '') + '"></div><div class="vtxt"><p class="ceja ' + (g ? 'gana' : 'pierde') + '">' + (g ? 'Bronca ganada' : 'Bronca perdida') + ' · ' + esc(L.nom) + '</p><p class="vt">' + colores(g ? L.gana : L.pierde) + '</p></div>' +
      '<div class="vpie"><span>Toca para seguir</span></div></div></div>';
  }
  function vistaHist(i) { var L = HL(i), q = pH(), h = q.hechos[L.id] || (q.hechos[L.id] = { e: [0, 0, 0], n: 0 }); if (!h.v) { h.v = 1; guardaProg(); } }
  /* la colección de una banda: lo que tienes y lo que te falta */
  function vColec(m) {
    var f = m.f, K = D.COLEC[f], q = pF(f), todas = K.inicial.concat(K.botin, K.torre).sort(function (a, b) { return C[a].coste - C[b].coste || (C[a].nom < C[b].nom ? -1 : 1); });
    var t = m.ver ? '<span class="tn">' + queEs(m.ver) + '.</span> ' + colores(hace(m.ver, true)) + (q.col.indexOf(m.ver) < 0 ? ' <span class="pista">' + (C[m.ver].t ? 'Se gana en el piso ' + C[m.ver].t + ' de la torre.' : 'Aún no la tienes: sale en el botín.') + '</span>' : '') : '<span class="pista">Las apagadas aún no las tienes: unas salen en el botín y otras se ganan en la torre. Toca una para ver qué hace.</span>';
    return '<div class="velo"><div class="hoja mazoh"><h3>' + esc(FACS[f].nom) + ' <span class="ok">' + q.col.length + ' de ' + todas.length + '</span></h3>' +
      '<div class="fichas">' + todas.map(function (id) { return vFicha(id, { a: 'ccarta', fuera: q.col.indexOf(id) < 0, sel: m.ver === id }); }).join('') + '</div>' +
      '<div class="tira"><p>' + t + '</p></div><button class="gordo" data-a="hcierra">Cerrar</button></div></div>';
  }
  /* cartas con estrella que tienes y no llevas en el mazo */
  function enCasa(f) { var p = pF(f || 'C'); return Math.min(p.col.filter(function (x) { return D.RAREZA.de[x] && p.mazo.indexOf(x) < 0; }).length, p.mazo.filter(function (x) { return !D.RAREZA.de[x]; }).length); }
  /* la primera carta que ganas: qué ha pasado con ella y a ver el mazo */
  function vNuevaCarta(m) {
    return '<div class="velo"><div class="hoja botin"><h3>¡Carta nueva!</h3><div class="fichas una">' + vFicha(m.id, { a: 'hnada' }) + '</div>' +
      '<p>' + colores('**Tony:** ' + esc(C[m.id].nom) + ' se viene con nosotros. Ha entrado en tu mazo porque quedaba un sitio, pero **ya vas lleno: son ' + tamMazo(m.f) + ' cartas.** Desde ahora, para que entre una buena tiene que salir una mala. Ven, que te enseño.') + '</p>' +
      '<button class="gordo" data-a="hguia">Enséñame el mazo</button></div></div>';
  }
  /* carta ganada con el mazo lleno: a quién echas */
  function vCambio(m) {
    var p = pF(m.f), ord = p.mazo.slice().sort(function (a, b) { return (D.RAREZA.de[a] || 0) - (D.RAREZA.de[b] || 0) || C[a].coste - C[b].coste || (C[a].nom < C[b].nom ? -1 : 1); });
    var t = m.sal ? '<span class="tn">Se queda en casa: ' + esc(C[m.sal].nom) + '.</span> ' + colores(hace(m.sal, true)) : '<span class="tn">' + esc(C[m.id].nom) + '.</span> ' + colores(hace(m.id, true)) + ' <span class="pista">Tu mazo va lleno: toca a quién echas.</span>';
    return '<div class="velo"><div class="hoja mazoh cambio"><h3>¿A quién echas?</h3><div class="entra">' + vFicha(m.id, { a: 'hcamver' }) + '<p>' + colores('Para que entre **' + esc(C[m.id].nom) + '** en tu mazo, tiene que salir otra. No la pierdes: se queda en casa.') + '</p></div>' +
      '<div class="fichas">' + ord.map(function (id) { return vFicha(id, { a: 'hcamsal', sel: m.sal === id }); }).join('') + '</div><div class="tira"><p>' + t + '</p></div>' +
      '<div class="fila"><button class="flaco" data-a="hcamno">Ahora no</button><button class="gordo" data-a="hcamsi"' + (m.sal ? '' : ' disabled') + '>' + (m.sal ? 'Cambiarla' : 'Elige una') + '</button></div></div></div>';
  }
  function vMazoH(m) {
    var p = pF(m.f || 'C'), tam = tamMazo(m.f), min = tamMin(m.f), n = p.mazo.length, bien = n >= min && n <= tam, ord = p.col.slice().sort(function (a, b) { return C[a].coste - C[b].coste || (C[a].nom < C[b].nom ? -1 : 1); });
    var t = m.av ? esc(m.av) : m.ver ? '<span class="tn">' + queEs(m.ver) + '.</span> ' + colores(hace(m.ver, true)) : '<span class="pista">Toca una carta para sacarla del mazo o volver a meterla. Las apagadas se quedan en casa.</span>';
    if (m.guia && !m.av) {
      if (n < tam) m.sacada = true;
      t = colores(n < tam ? '**Tony:** Fuera. ¿Ves? Se ha apagado y ahora te falta una. **Toca la que quieras meter:** esa misma u otra.' : m.sacada ? '**Tony:** Así se hace. **Esto lo tienes siempre en «Tu mazo»,** en el mapa y antes de cada bronca. Cuando ganes otra carta, te preguntaré a quién echas.' : '**Tony:** Las encendidas vienen contigo a la bronca. Las apagadas se quedan en casa. **Prueba: toca una encendida para sacarla.**');
    }
    return '<div class="velo"><div class="hoja mazoh"><h3>Tu mazo <span class="' + (bien ? 'ok' : 'mal') + '">' + n + ' de ' + tam + '</span></h3>' + (tam > min ? '<p class="huecos">Entre ' + min + ' y ' + tam + ' cartas, las que quieras. Con pocas, las buenas salen antes; con muchas, no te quedas sin mazo.</p>' : '') +
      '<div class="fichas">' + ord.map(function (id) { return vFicha(id, { a: 'hcarta', fuera: p.mazo.indexOf(id) < 0, sel: m.ver === id }); }).join('') + '</div>' +
      '<div class="tira' + (m.av ? ' ojo' : '') + '"><p>' + t + '</p></div>' +
      '<button class="gordo" data-a="hmazook"' + (bien ? '' : ' disabled') + '>' + (bien ? 'Hecho' : n < min ? (min - n === 1 ? 'Falta 1' : 'Faltan ' + (min - n)) : 'Sobran ' + (n - tam)) + '</button></div></div>';
  }
  function vBotin(m) {
    var ops = opciones(m.f), sel = m.sel && ops.indexOf(m.sel) >= 0 ? m.sel : null;
    var t = sel ? '<span class="tn">' + queEs(sel) + '.</span> ' + colores(hace(sel, true)) : '<span class="pista">Toca una para ver qué hace.</span>';
    return '<div class="velo"><div class="hoja botin"><h3>Botín</h3><p class="parte">Elige una. ' + (ops.length > 1 ? 'Lo demás se lo queda ' + esc(FACS[m.f].jefe.corto) + '.' : 'Es lo que queda.') + '</p><div class="fichas tres">' + ops.map(function (id) { return vFicha(id, { a: 'hbotin', sel: sel === id }); }).join('') + '</div>' +
      '<div class="tira"><p>' + t + '</p></div><button class="gordo" data-a="hcoge"' + (sel ? '' : ' disabled') + '>' + (sel ? 'Me la quedo' : 'Elige una carta') + '</button></div></div>';
  }
  function vFinHist() {
    var g = S.fin, L = HL(), yo = FACS[st.fac].jefe, el = FR().jefe, p = pH(), ult = st.hist.i === Hd().broncas.length - 1;
    var tit = g === 0 ? 'Bronca ganada' : g === 1 ? 'Bronca perdida' : 'Empate', cls = g === 0 ? 'gana' : g === 1 ? 'pierde' : '';
    var boton = p.pend > 0 ? '<button class="gordo" data-a="botin" data-f="C">Recoger el botín</button>' : g === 0 ? '<button class="gordo" data-a="hmapa">' + (ult ? 'Fin del capítulo' : 'Seguir') + '</button>' : '<button class="gordo" data-a="hrepite">Otra vez</button>';
    return '<div class="velo"><div class="hoja fin"><h3 class="' + cls + '">' + tit + '</h3>' + (st.histFin && st.histFin.visto ? '' : '<p class="parte">' + colores(g === 0 ? L.gana : g === 1 ? L.pierde : 'Los dos jefes al suelo a la vez. Eso no cuenta.') + '</p>') +
      '<div class="marca"><span>' + Math.max(0, S.P[0].jefe.vida) + '<small>' + esc(yo.corto) + '</small></span><span style="color:var(--tenue);font-size:18px">a</span><span>' + Math.max(0, S.P[1].jefe.vida) + '<small>' + esc(el.corto) + '</small></span></div>' +
      vRetos(L, estrellas(L.id), st.histFin) +
      (st.histFin && st.histFin.abre && st.histFin.abre.length ? '<p class="nueva">Banda nueva en la bronca suelta: <b>' + st.histFin.abre.map(function (f) { return esc(FACS[f].nom); }).join(', ') + '</b></p>' : '') + boton +
      '<div class="fila"><button class="flaco" data-a="cronica">Ver la crónica</button><button class="flaco" data-a="' + (g === 0 && !p.pend ? 'hrepite' : 'hmapa') + '">' + (g === 0 && !p.pend ? 'Repetirla' : 'Volver al mapa') + '</button></div>' +
      '<p class="pie" style="text-align:center">' + (st.guardado === 'ok' ? 'Bronca apuntada en el diario.' : st.guardado === 'guardando' ? 'Apuntando la bronca…' : '') + '</p></div></div>';
  }
  function toqueHist(ev, el, a) {
    var m = st.modal;
    /* la primera vez, antes de la historia, la torre o una bronca suelta, se ofrece el tutorial */
    if (a === 'hist' && !m && !prog().vis.cap1) { st.modal = { t: 'cap1' }; suena('carta'); pinta(); return true; }
    if (a === 'hist' && !m && !prog().vis.pro) { st.modal = { t: 'pro', k: 0 }; suena('carta'); pinta(); return true; }
    if (a === 'capmapa') { st.modal = { t: 'cap1', mapa: 1 }; suena('carta'); pinta(); return true; }
    if (a === 'promapa') { st.modal = { t: 'pro', k: 0, mapa: 1 }; suena('carta'); pinta(); return true; }
    if (m && m.t === 'cap1') {
      if (a === 'capver') { m.pl = 1; pinta(); return true; }
      if (a === 'capfuera') { setTimeout(function () { m.pl = 1; if (st.modal === m) pinta(); }, 600); return 'enlace'; }
      if (a === 'capsalta') { m.seg = 1; suena('carta'); pinta(); return true; }
      if (a === 'capvolver') { m.seg = 0; if (APUNTA) m.pl = 1; pinta(); return true; }
      if (a === 'capsigue') { prog().vis.cap1 = 1; guardaProg(); st.modal = m.mapa ? null : { t: 'pro', k: 0 }; suena('carta'); pinta(); return true; }
    }
    if (m && m.t === 'pro' && (a === 'prosig' || a === 'prosalta')) {
      if (a === 'prosig' && m.k + 1 < Hd().pro.length) st.modal = { t: 'pro', k: m.k + 1, mapa: m.mapa };
      else { prog().vis.pro = 1; guardaProg(); st.modal = null; if (!m.mapa) { if (guardadito('ratas-bronca-visto') !== '1') st.modal = { t: 'primera', sigue: 'hist' }; else st.pant = 'historia'; } }
      suena('carta'); pinta(); return true;
    }
    if ((st.pant === 'inicio' || st.pant === 'suelta') && !m && (a === 'hist' || a === 'empieza') && guardadito('ratas-bronca-visto') !== '1') { st.modal = { t: 'primera', sigue: a }; suena('carta'); pinta(); return true; }
    if (a === 'yase') { var sg = m && m.sigue; guardalo('ratas-bronca-visto', '1'); st.modal = null; if (sg === 'empieza') nueva(false); else { st.pant = 'historia'; pinta(); } return true; }
    if (a === 'abreok' && m && m.t === 'abre' && m.k.indexOf('c:') === 0) { var nid = m.k.slice(2), mj = C[nid].u && document.getElementById('mote'); if (mj && mj.value.trim()) { guardalo('ratas-de-neon-mote', mj.value.replace(/\s+/g, ' ').trim().slice(0, 20)); ponNombre(); } var nf = C[nid].fac, nq = prog().nuevas, nk = nq.indexOf(nid); if (nk >= 0) nq.splice(nk, 1); guardaProg(); st.modal = pF(nf).mazo.indexOf(nid) < 0 ? { t: 'cambio', f: nf, id: nid, sal: null, luego: null } : null; suena('voltio'); pinta(); return true; }
    if (a === 'abreok') { if (m && m.t === 'abre') { prog().vis[m.k] = 1; guardaProg(); st.modal = null; if (m.k === 'torre' && !novedad()) { st.pant = 'torre'; st.zona = null; } } suena('carta'); pinta(); return true; }
    if (a === 'torre') { if (!torreAbierta()) { suena('no'); return true; } clearTimeout(reloj); st.cine = null; st.pant = 'torre'; st.zona = null; st.modal = null; pinta(); return true; }
    if (a === 'tbanda') { st.torreF = el.getAttribute('data-f'); st.zona = null; suena('carta'); pinta(); return true; }
    if (a === 'tzona') { st.zona = +el.getAttribute('data-z'); suena('carta'); pinta(); return true; }
    if (a === 'tpiso') { st.modal = { t: 'pisot', f: bandaT(), n: +el.getAttribute('data-n') }; suena('carta'); pinta(); return true; }
    if (a === 'tva') { if (m && m.t === 'pisot') nueva(false, null, { f: m.f, n: m.n }); return true; }
    if (a === 'tcab') { pF(bandaT()).cab = +el.getAttribute('data-c'); guardaProg(); suena('carta'); pinta(); return true; }
    if (a === 'trepite' && st.torreFin && st.torreFin.baja) { st.torreFin.baja = false; st.modal = 'baja'; suena('carta'); pinta(); return true; }
    if (a === 'cabbaja' || a === 'cabsigue') { if (!st.torre) return true; if (a === 'cabbaja') { pF(st.torre.f).cab = 0; guardaProg(); } nueva(false, null, st.torre); return true; }
    if (a === 'trepite') { if (st.torre) nueva(false, null, st.torre); return true; }
    if (a === 'tmapa' || a === 'tsube') { var ot = st.torre; clearTimeout(reloj); st.cine = null; if (ot) st.torreF = ot.f; st.zona = null; st.pant = 'torre'; st.modal = a === 'tsube' && ot && ot.n < 50 && ot.n % 10 ? { t: 'pisot', f: ot.f, n: ot.n + 1 } : null; recuerda(true); pinta(); return true; }
    if (a === 'hist') { st.pant = 'historia'; st.modal = null; pinta(); return true; }
    if (a === 'hsalir') { st.pant = 'inicio'; st.modal = null; pinta(); return true; }
    if (a === 'hbronca') { var hi = +el.getAttribute('data-i'), hh = pH().hechos[HL(hi).id]; st.modal = hh && hh.v ? { t: 'previa', i: hi } : { t: 'vin', i: hi, k: 0 }; suena('carta'); pinta(); return true; }
    if (a === 'hvin' || a === 'hvsalta') { if (!m || m.t !== 'vin') return true; if (a === 'hvin' && m.k + 1 < HL(m.i).vin.length) st.modal = { t: 'vin', i: m.i, k: m.k + 1 }; else { vistaHist(m.i); st.modal = { t: 'previa', i: m.i }; } suena('carta'); pinta(); return true; }
    if (a === 'hverhist') { if (m && m.t === 'previa') st.modal = { t: 'vin', i: m.i, k: 0 }; pinta(); return true; }
    if (a === 'hrem') { if (st.histFin) st.histFin.visto = true; suena('carta'); pinta(); return true; }
    if (a === 'colec') { st.modal = { t: 'colec', f: el.getAttribute('data-f') || st.fac, ver: null }; pinta(); return true; }
    if (a === 'ccarta') { if (m && m.t === 'colec') st.modal = { t: 'colec', f: m.f, ver: el.getAttribute('data-id') }; suena('carta'); pinta(); return true; }
    if (a === 'hcierra') { if (el.classList.contains('velo') && ev.target.closest('.hoja')) return true; st.modal = null; pinta(); return true; }
    if (a === 'hmazo') { var mf = el.getAttribute('data-f') || 'C'; st.vuelve = m && (m.t === 'previa' || m.t === 'pisot') ? m : null; st.modal = { t: 'hmazo', f: mf, ver: null, guia: !pH().guia && pF(mf).col.length >= Hd().tam }; pinta(); return true; }
    if (a === 'hcarta') {
      var id = el.getAttribute('data-id'), p = pF(m && m.f || 'C'), k = p.mazo.indexOf(id), av = '';
      if (k >= 0) p.mazo.splice(k, 1); else if (p.mazo.length >= tamMazo(m && m.f)) av = 'El mazo va lleno: saca una antes de meter otra.'; else p.mazo.push(id);
      guardaProg(); st.modal = { t: 'hmazo', f: m && m.f, ver: id, av: av, guia: m && m.guia, sacada: m && m.sacada }; suena(av ? 'no' : 'carta'); pinta(); return true;
    }
    if (a === 'hmazook') { if (faltaMazo(m && m.f)) return true; if (m && m.guia) { pH().guia = 1; guardaProg(); } st.modal = st.vuelve || null; st.vuelve = null; pinta(); return true; }
    if (a === 'hva') { nueva(false, +el.getAttribute('data-i')); return true; }
    if (a === 'hrepite') { if (st.hist) nueva(false, st.hist.i); return true; }
    if (a === 'trei') { st.modal = { t: 'reit', f: el.getAttribute('data-f') }; suena('carta'); pinta(); return true; }
    if (a === 'treisi') { if (m && m.t === 'reit') reiniciaTorre(m.f); return true; }
    if (a === 'hmapa') { clearTimeout(reloj); st.cine = null; st.modal = null; st.pant = 'historia'; recuerda(true); pinta(); return true; }
    if (a === 'botin') {
      var bf = el.getAttribute('data-f') || (st.hist ? 'C' : st.fac), vv = null;
      if (st.pant === 'mesa' && st.torre) { clearTimeout(reloj); st.cine = null; st.zona = null; st.pant = 'torre'; recuerda(true); }
      if (st.pant === 'mesa') { if (st.hist) { clearTimeout(reloj); st.cine = null; st.pant = 'historia'; recuerda(true); } else vv = 'fin'; }
      st.modal = libresF(bf).length && pF(bf).pend > 0 ? { t: 'botin', f: bf, sel: null, vuelve: vv } : vv; pinta(); return true;
    }
    if (a === 'hbotin') { if (m && m.t === 'botin') st.modal = { t: 'botin', f: m.f, sel: el.getAttribute('data-id'), vuelve: m.vuelve }; suena('carta'); pinta(); return true; }
    if (a === 'hcoge') { if (!m || m.t !== 'botin' || !m.sel) return true; cogeBotin(m.f, m.sel); suena('voltio');
      var luego = pF(m.f).pend > 0 && libresF(m.f).length ? { t: 'botin', f: m.f, sel: null, vuelve: m.vuelve } : (m.vuelve || null);
      if (pF(m.f).mazo.indexOf(m.sel) < 0) st.modal = { t: 'cambio', f: m.f, id: m.sel, sal: null, luego: luego };
      else if (!pH().guia && pF(m.f).mazo.length >= tamMazo(m.f)) st.modal = { t: 'nuevac', f: m.f, id: m.sel, luego: luego };
      else st.modal = luego;
      pinta(); return true; }
    if (a === 'hnada') return true;
    if (a === 'hguia') { st.vuelve = m && m.luego || null; st.modal = { t: 'hmazo', f: m && m.f, ver: null, guia: true }; suena('carta'); pinta(); return true; }
    if (a === 'hcamsal' || a === 'hcamver') { if (m && m.t === 'cambio') st.modal = { t: 'cambio', f: m.f, id: m.id, sal: a === 'hcamsal' ? el.getAttribute('data-id') : null, luego: m.luego }; suena('carta'); pinta(); return true; }
    if (a === 'hcamno') { st.modal = m && m.luego || null; pinta(); return true; }
    if (a === 'hcamsi') { if (!m || m.t !== 'cambio' || !m.sal) return true; var mzf = pF(m.f).mazo, ks = mzf.indexOf(m.sal); if (ks >= 0 && mzf.indexOf(m.id) < 0) mzf.splice(ks, 1, m.id); guardaProg(); suena('sello'); st.modal = m.luego || null; pinta(); return true; }
    return false;
  }
  /* ---------- el menú: portada con los modos, y dos pantallas propias: la bronca suelta y tus barajas ---------- */
  function hayGuardada() { var g = null; try { g = JSON.parse(guardadito(LLAVE) || 'null'); } catch (e) {} return !!(g && g.v === 2 && g.S && g.pant === 'mesa' && g.S.fin === null); }
  function vVs(a, b) { return '<span class="vs"><i style="background-image:url(' + imgJ(a) + ')"></i><i style="background-image:url(' + imgJ(b) + ')"></i></span>'; }
  function vInicio() {
    var hay = hayGuardada(), visto = guardadito('ratas-bronca-visto') === '1', ab = torreAbierta(), H = Hd(), van = H.broncas.filter(function (L) { return estrellas(L.id)[0]; }).length;
    cuadra();
    var abiertas = BANDAS.filter(abre), tengo = 0, hayc = 0, alto = 0, altoF = 'C';
    abiertas.forEach(function (f) { tengo += pF(f).col.length; hayc += totalF(f); if (pF(f).torre > alto) { alto = pF(f).torre; altoF = f; } });
    var caras = BANDAS.map(function (f) { return abre(f) ? '<i style="background-image:url(' + imgJ(f) + ')"></i>' : '<i class="no">?</i>'; }).join('');
    return '<div class="inicio portada">' + (window.BRONCA_PORTADA ? '<a class="volver" href="' + esc(window.BRONCA_PORTADA) + '">‹ Los dos juegos</a>' : '') + '<h1 class="neon">Ratas de Neón</h1><h2 class="bronca">Bronca</h2>' +
      '<p class="entrada">Dos bandas, seis huecos por cabeza y un jefe al que tumbar. Aquí las cartas sí se pegan.</p>' +
      (hay ? '<button class="gordo" data-a="retoma">Seguir la bronca</button>' : '') +
      (visto ? '' : '<button class="flaco primera" data-a="tutorial">¿Primera vez? Aprende con Tony<small>tutorial · 5 minutos</small></button>') +
      (torreReal() ? vEntradaTorre(hay, alto, altoF) : vEntradaHist(hay)) +
      '<div class="modos">' +
        (torreReal() ? vHistChica() : '<button class="acceso torre' + (ab ? '' : ' cerrada') + '" data-a="torre"' + (ab ? '' : ' aria-disabled="true"') + '><span class="mimg" style="background-image:url(' + img(ab ? 's_muelles' : 's_esclusa') + ')"></span><span class="mtx"><i>' + (ab ? '50 pisos por banda' : 'Bloqueada') + '</i><b>La torre</b><small>' + (ab ? (alto ? 'Vas por el piso ' + alto + ' con ' + esc(FACS[altoF].los) + '.' : 'Carta nueva cada 5 pisos.') : 'Se abre al acabar la historia. Llevas ' + van + ' de ' + H.broncas.length + '.') + '</small></span></button>') +
        '<button class="acceso suelta" data-a="suelta"><span class="mimg">' + vVs(st.fac, st.riv) + '</span><span class="mtx"><i>Contra la máquina</i><b>Bronca suelta</b><small>Tú eliges banda, rival y dificultad.</small></span></button>' +
      '</div>' +
      '<button class="acceso barajas" data-a="barajas"><span class="mtx"><i>' + tengo + ' de ' + hayc + ' cartas</i><b>Tus barajas</b><small>El mazo de cada banda y las cartas que te faltan.</small></span><span class="caras">' + caras + '</span></button>' +
      '<div class="fila"><button class="flaco" data-a="tutorial">Tutorial</button><button class="flaco" data-a="como">Reglas</button></div>' +
      '<p class="rotulo">Ajustes</p><div class="fila">' + vSonido() + '</div>' +
      '<button class="flaco pruebas" data-a="pruebas" aria-pressed="' + pruebas() + '">Modo pruebas: ' + (pruebas() ? 'sí' : 'no') + '<small>' + (pruebas() ? 'Todas las bandas y la torre abiertas. Toca para volver a lo que llevas ganado.' : 'Abre todas las bandas y la torre sin pasarte nada.') + '</small></button>' +
      '<button class="flaco borra" data-a="borra">Reiniciar progreso<small>Borra la historia, las cartas ganadas y la torre</small></button>' +
      vAviso() + (st.buscando ? '<p class="pie">Mirando si dejaste una bronca a medias…</p>' : '') +
      '<p class="pie">Prototipo ' + VERSION + ': reglas, números y textos se cambian sobre la marcha.</p></div>';
  }
  /* la bronca suelta: con quién vas, contra quién y cómo de cabrona es la máquina */
  function vSuelta() {
    cuadra();
    function banda(f) {
      var F = FACS[f];
      if (!abre(f)) return '<div class="banda cerrada"><span class="jf candado">?</span><span class="bt"><span class="bn">???</span><br><span class="bj">' + esc(D.COLEC[f].abreTxt || 'Cerrada') + '</span></span></div>';
      return '<button class="banda" data-a="banda" data-f="' + f + '" aria-pressed="' + (st.fac === f) + '"><span class="jf" style="background-image:url(' + imgJ(f) + ')"></span><span class="bt"><span class="bn">' + F.nom + '</span><br><span class="bj">' + esc(F.jefe.nom) + '</span><br><span class="bc">' + pF(f).col.length + ' de ' + totalF(f) + ' cartas</span></span></button>';
    }
    function contra(f) { var F = FACS[f]; return '<button class="nivel" data-a="contra" data-f="' + f + '" aria-pressed="' + (st.riv === f) + '">' + F.nom + '<small>' + esc(F.jefe.nom) + '</small></button>'; }
    var qf = pF(st.fac), hayBotin = qf.pend > 0 && libresF(st.fac).length > 0, ec = enCasa(st.fac), A = FACS[st.fac], Bq = FACS[st.riv];
    return '<div class="inicio suelta"><button class="volver" data-a="hsalir">‹ Inicio</button><p class="ceja">Contra la máquina</p><h2 class="bronca">Bronca suelta</h2>' +
      '<div class="cartelvs">' + vVs(st.fac, st.riv) + '<span class="quien"><span><b>' + esc(A.jefe.nom) + '</b><small>' + esc(A.nom) + '</small></span><span><b>' + esc(Bq.jefe.nom) + '</b><small>' + esc(Bq.nom) + '</small></span></span></div>' +
      '<p class="rotulo">Tu banda</p><div class="bandas cuatro">' + BANDAS.map(banda).join('') + '</div><p class="idea">' + esc(A.idea) + '</p>' +
      '<button class="flaco' + (ec ? ' encasa' : '') + '" data-a="barajas" data-f="' + st.fac + '">Tu mazo y tus cartas<span class="dato">' + qf.mazo.length + ' en el mazo · tienes ' + qf.col.length + ' de ' + totalF(st.fac) + '</span>' + (ec ? '<small>' + (ec === 1 ? 'Hay 1 buena que no llevas' : 'Hay ' + ec + ' buenas que no llevas') + '</small>' : '') + '</button>' +
      (hayBotin ? '<button class="gordo" data-a="botin" data-f="' + st.fac + '">Recoger el botín<small>' + (qf.pend > 1 ? qf.pend + ' cartas por elegir' : '1 carta por elegir') + '</small></button>' : vBot(st.fac)) +
      '<p class="rotulo">Contra</p><div class="niveles' + (otras(st.fac).length === 3 ? '' : ' dos') + '">' + otras(st.fac).map(contra).join('') + '</div>' +
      '<p class="rotulo">La máquina</p><div class="niveles">' + Object.keys(NIVELES).map(function (k) { return '<button class="nivel" data-a="nivel" data-n="' + k + '" aria-pressed="' + (st.nivel === k) + '">' + NIVELES[k].nom + '<small>' + NIVELES[k].que + '</small></button>'; }).join('') + '</div>' +
      vAviso() +
      '<p class="pie">Empiezas con un mazo corto y vas ganando cartas: en la historia y en cada bronca suelta (2 de botín si ganas, 1 si pierdes; con 3 eliges carta). La máquina lleva un mazo igual de corto que el tuyo.</p>' +
      '<div class="pegado"><button class="gordo" data-a="empieza">A la bronca</button></div></div>';
  }
  /* tus barajas: el mazo que llevas, lo que tienes en casa y, apagadas, las que te faltan. Cualquiera se abre en grande */
  function bandaB() { var f = st.barF; return f && abre(f) ? f : (st.barF = abre(st.fac) ? st.fac : 'C'); }
  function ordenB(a, b) { return C[a].coste - C[b].coste || (C[a].nom < C[b].nom ? -1 : 1); }
  function partesB(f) {
    var K = D.COLEC[f], q = pF(f), todas = K.inicial.concat(K.botin, K.torre, K.unica || []);
    return { mazo: q.mazo.slice().sort(ordenB), casa: q.col.filter(function (x) { return q.mazo.indexOf(x) < 0; }).sort(ordenB),
      faltan: todas.filter(function (x) { return q.col.indexOf(x) < 0; }).sort(function (a, b) { return (C[a].t || 0) - (C[b].t || 0) || ordenB(a, b); }) };
  }
  function dondeSale(id, largo) { return C[id].u ? (largo ? 'Carta única: solo se gana acabando la historia «' + Hd().nom + '».' : 'Única · Historia') : C[id].t ? (largo ? 'Se gana en el piso ' + C[id].t + ' de la torre.' : 'Torre · piso ' + C[id].t) : (largo ? 'Sale en el botín: en la historia y en la bronca suelta.' : 'Botín'); }
  function vCromo(id, falta) {
    var c = C[id], r = D.RAREZA.de[id] || 0;
    return '<button class="cromo r' + r + (falta ? ' falta' : '') + '" data-a="bver" data-id="' + id + '"><span class="foto" ' + fotoC(id) + '></span><span class="cst">' + c.coste + '</span>' + (r ? '<span class="rz">' + (r === 2 ? '★★' : '★') + '</span>' : '') +
      nnC(c.nom) + '<span class="st"><span class="p">' + icono(c.modo) + (c.modo === 'N' ? '' : c.peg) + '</span><span class="v"><i>♥</i>' + c.vida + '</span></span>' + (falta ? '<span class="de">' + dondeSale(id) + '</span>' : '') + '</button>';
  }
  function vBarajas() {
    var f = bandaB(), q = pF(f), P = partesB(f), tam = tamMazo(f), ec = enCasa(f);
    var pest = BANDAS.map(function (x) { return abre(x) ? '<button class="pest" data-a="bbanda" data-f="' + x + '" aria-pressed="' + (x === f) + '"><i style="background-image:url(' + imgJ(x) + ')"></i><span>' + esc(corto(FACS[x].nom)) + '</span></button>' : '<span class="pest no"><i>?</i><span>???</span></span>'; }).join('');
    function sec(t, n, s) { return '<div class="sec"><b>' + t + '</b><span>' + n + '</span></div>' + s; }
    return '<div class="inicio barajas"><button class="volver" data-a="bsalir">‹ ' + (st.vuelveA === 'suelta' ? 'Bronca suelta' : 'Inicio') + '</button><p class="ceja">' + q.col.length + ' de ' + totalF(f) + ' cartas de ' + esc(FACS[f].los) + '</p><h2 class="bronca">Tus barajas</h2>' +
      '<div class="pests">' + pest + '</div>' +
      sec('Tu mazo', '<span class="' + (faltaMazo(f) ? 'mal' : 'ok') + '">' + q.mazo.length + ' de ' + tam + '</span>', '<div class="album">' + P.mazo.map(function (id) { return vCromo(id); }).join('') + '</div>') +
      (q.col.length > tam || q.mazo.length !== tam ? '<button class="flaco' + (ec ? ' encasa' : '') + '" data-a="hmazo" data-f="' + f + '">Cambiar el mazo' + (sitioMazo(f) ? cabenT(f) : ec ? '<small>' + (ec === 1 ? 'Hay 1 buena que no llevas' : 'Hay ' + ec + ' buenas que no llevas') + '</small>' : '') + '</button>' : '') +
      (P.casa.length ? sec('En casa', P.casa.length === 1 ? '1 carta tuya que no llevas' : P.casa.length + ' cartas tuyas que no llevas', '<div class="album">' + P.casa.map(function (id) { return vCromo(id); }).join('') + '</div>') : '') +
      (P.faltan.length ? sec('Te faltan', P.faltan.length, '<div class="album">' + P.faltan.map(function (id) { return vCromo(id, true); }).join('') + '</div>') : '<p class="pie">Tienes las ' + totalF(f) + ' cartas de ' + esc(FACS[f].los) + '.</p>') +
      '<p class="pie">Toca una carta para verla en grande.</p></div>';
  }
  function vCartaVer(m) {
    var id = m.id, c = C[id], f = c.fac, q = pF(f), r = D.RAREZA.de[id] || 0, tengo = q.col.indexOf(id) >= 0, llevo = q.mazo.indexOf(id) >= 0, P = partesB(f), L = P.mazo.concat(P.casa, P.faltan), k = L.indexOf(id);
    return '<div class="velo" data-a="bcierra"><div class="grande ficha r' + r + (tengo ? '' : ' falta') + '"><div class="foto" ' + fotoC(id) + '><span class="cst">' + c.coste + '</span>' + (r ? '<span class="rz">' + (r === 2 ? '★★ Leyenda' : '★ Con nombre') + '</span>' : '') + lupaBt(id) + '</div><div class="cuerpo">' +
      '<span class="qn">' + esc(c.quien) + ' · <b class="' + (llevo ? 'llevo' : tengo ? 'casa' : 'nola') + '">' + (llevo ? 'en tu mazo' : tengo ? 'en casa' : 'te falta') + '</b></span><h3>' + esc(c.full) + '</h3>' +
      '<div class="nums">' + (c.modo === 'N' ? '' : '<span class="p">' + c.peg + '<small>de pegada</small></span>') + '<span class="v"><i>♥</i> ' + c.vida + '<small>de vida</small></span></div>' +
      '<div class="modo">' + icono(c.modo) + '<span><b>' + D.MODOS[c.modo].nom + '.</b> ' + esc(D.MODOS[c.modo].que) + '</span></div>' +
      '<div class="hace">' + colores(hace(id, true)) + '</div>' + (tengo ? '' : '<div class="donde">' + dondeSale(id, true) + '</div>') +
      '<div class="amb">' + esc(c.amb) + '</div></div><div class="fila nav"><button class="flaco" data-a="bant"' + (k > 0 ? '' : ' disabled') + ' aria-label="Carta anterior">‹</button><button class="flaco" data-a="bcierra">Cerrar</button><button class="flaco" data-a="bsig"' + (k < L.length - 1 ? '' : ' disabled') + ' aria-label="Carta siguiente">›</button></div></div></div>';
  }
  function toqueMenu(ev, el, a) {
    var m = st.modal;
    if (m && m.t === 'cver') {
      if (a === 'bant' || a === 'bsig') { var P = partesB(C[m.id].fac), L = P.mazo.concat(P.casa, P.faltan), k = L.indexOf(m.id) + (a === 'bsig' ? 1 : -1); if (L[k]) { st.modal = { t: 'cver', id: L[k] }; suena('carta'); pinta(); } return true; }
      if (a === 'bcierra' || !a) { st.modal = null; pinta(); }
      return true;
    }
    if (m) return false;
    if (a === 'suelta') { st.pant = 'suelta'; suena('carta'); pinta(); return true; }
    if (a === 'barajas' || a === 'colec') { var bf = el.getAttribute('data-f'); if (bf) st.barF = bf; st.vuelveA = st.pant === 'suelta' ? 'suelta' : 'inicio'; st.pant = 'barajas'; suena('carta'); pinta(); return true; }
    if (a === 'bsalir') { st.pant = st.vuelveA === 'suelta' ? 'suelta' : 'inicio'; pinta(); return true; }
    if (a === 'bbanda') { st.barF = el.getAttribute('data-f'); suena('carta'); pinta(); return true; }
    if (a === 'bver') { st.modal = { t: 'cver', id: el.getAttribute('data-id') }; suena('carta'); pinta(); return true; }
    return false;
  }
  function vReglas() {
    return '<div class="velo" data-a="cierra"><div class="hoja"><h3>Cómo se juega</h3><ol>' +
      '<li><b>Ganas tumbando al jefe</b> de la otra banda: déjalo a 0 de vida.</li>' +
      '<li>Cada ronda tienes <b>Voltios</b> para bajar cartas: 1 en la primera, 2 en la segunda… hasta 6. Si te sobra, se guarda 1.</li>' +
      '<li>Tienes <b>6 huecos: 3 delante y 3 detrás.</b> Cada carta tiene pegada (naranja) y vida (corazón).</li>' +
      '<li><b>Cada carta pega a su manera,</b> y el dibujito lo dice: de frente, en diagonal, barrido (las tres columnas), de lejos o caza (al más flojo).</li>' +
      '<li><b>De frente, en diagonal y barrido pegan a la primera carta que encuentran en la columna:</b> la de delante y, si delante no hay nadie, la de detrás. Con la columna vacía, el golpe se lo lleva el jefe.</li>' +
      '<li><b>De lejos es al revés:</b> se salta a la de delante y pega solo a la de detrás. Si detrás no hay nadie, pega al jefe, aunque delante haya una carta.</li>' +
      '<li><b>El de delante tapa al de detrás.</b> Al tapado no le llegan los golpes de cerca; pero si es de los que pegan de cerca, tampoco pega él.</li>' +
      '<li><b>Las flechas azules</b> van de cada carta tuya a lo que golpearía ahora mismo. Si acaban en el jefe, es que no tiene a nadie a quien pegar. <b>Las naranjas, a rayas,</b> son las suyas: a quién te van a pegar. Tocando <b>«Flechas»</b> en la raya dejas solo las tuyas o las quitas.</li>' +
      '<li><b>La mira</b> en un hueco vacío avisa: una carta que se baje ahí se lleva un golpe. «Aquí pegas» en los huecos de ellos, «aquí te pegan» en los tuyos.</li>' +
      '<li><b>¿Dudas?</b> Toca cualquier carta de la mesa: sus flechas se ponen en rojo y abajo te dice con palabras a quién pega.</li>' +
      '<li>Cada ronda <b>coloca primero una banda y luego la otra,</b> y se va turnando. Quien coloca después ve lo del otro.</li>' +
      '<li>Luego, <b>a hostias: todas pegan a la vez.</b> La que muere en el choque también da su golpe.</li>' +
      '<li>Puedes <b>mover una carta por ronda</b> al hueco de al lado, de delante o de detrás, o cambiarla por la que esté ahí.</li>' +
      '<li><b>Chute:</b> 2 Voltios y una carta tuya pega con +2 esa ronda. <b>Jefada:</b> el truco de tu jefe, una vez por partida.</li>' +
      '<li>Cada ronda <b>robas una carta,</b> y si te quedas con menos de 2, robas hasta tener 2. Si se te acaba el mazo, <b>los que palmaron vuelven a él,</b> barajados: siempre hay a quien llamar.</li>' +
      '<li>Cuando muere una carta de los Correcables, <b>La Cepa paga el muerto: +1 Voltio.</b> Los Orcos no entregan a los suyos.</li>' +
      '<li>Los de La Cepa <b>dejan esporas: la carta que las coge pierde ' + AJ.espora + ' de vida al acabar cada ronda,</b> hasta que muere. A sus cartas no les hacen nada.</li>' +
      '<li>Los hojalatas del Sindicato <b>aprovechan las piezas: cada carta suya que muere deja 1 pieza</b> (se guardan hasta ' + AJ.pieza.max + '), y la siguiente que bajan entra con <b>+' + (AJ.pieza.fija || 1) + ' de pegada y +' + AJ.pieza.vida + ' de vida por pieza.</b> Y <b>la carta que paran no pega esa ronda.</b></li>' +
      '<li>Los de Aether <b>llevan holotraje: ningún golpe les quita más de ' + AJ.tope + ' de vida.</b> A cambio son pocos, y lo que se llevan ellos no deja muerto que cobrar.</li>' +
      '<li>Desde la ronda ' + AJ.calor + ', <b>los dos jefes pierden vida solos,</b> cada ronda más. Aquí nadie se queda a vivir.</li>' +
      '</ol><button class="gordo" data-a="cierra">Vale</button></div></div>';
  }
  function vGrande(m) {
    var id = m.id, c = C[id], mia = m.p === 0, X = m.X, peg = X ? X.peg : c.peg, vida = X ? X.vida : c.vida;
    var pegaA = '';
    if (X && m.i !== undefined && !st.cine && S.P[m.p].mesa[m.i] === undefined) pegaA = '';
    return '<div class="velo" data-a="cierra"><div class="grande ' + (mia ? 'mia' : 'suya') + '"><div class="foto" ' + fotoC(id) + '><span class="cst">' + c.coste + '</span>' + lupaBt(id) + '</div><div class="cuerpo">' +
      '<span class="qn">' + esc(c.quien) + ' · ' + (mia ? 'carta tuya' : 'carta de ' + FR().los) + '</span><h3>' + esc(c.full) + (X && X.mote ? ', «' + esc(B.min(X.mote)) + '»' : '') + '</h3>' +
      '<div class="nums">' + (c.modo === 'N' ? '' : '<span class="p">' + peg + '<small>de pegada</small></span>') + '<span class="v"><i>♥</i> ' + Math.max(0, vida) + (X && X.max !== vida ? '<small>de ' + X.max + '</small>' : '<small>de vida</small>') + '</span></div>' +
      '<div class="modo">' + icono(c.modo) + '<span><b>' + D.MODOS[c.modo].nom + '.</b> ' + esc(D.MODOS[c.modo].que) + '</span></div>' +
      '<div class="hace">' + colores(hace(id, mia)) + (c.fac === 'A' && id !== 'holo' ? ' ' + colores(FACS.A.traje) : '') + (X && X.para >= S.ronda ? ' ' + colores(X.para === S.ronda ? '**Está parada: esta ronda no pega.**' : '**Parada la ronda que viene: no pegará.**') : '') + (X && X.esp ? ' ' + colores('**Tiene esporas: pierde ' + (AJ.espora + (B.tiene(S, mia ? 1 : 0, 'cultivo') ? 1 : 0)) + ' de vida al acabar cada ronda.**') : '') + (X && X.sello ? ' ' + colores('**Lleva el sello en el pie: cuando muera, +' + AJ.sello + ' Voltios para ' + (mia ? FR().los : 'ti') + '.**') : '') + (c.dosis || id === 'petardo' ? ' ' + colores('Reventar: muere y quita −' + AJ.boom + ' de vida a todas las cartas de su columna y a las que tenga a los lados.') : id === 'estiron' ? ' ' + colores('Reventar: muere y quita −' + AJ.boom + ' de vida a todas las cartas de su columna y a las que tenga a los lados.') : '') + '</div>' +
      '<div class="amb">' + esc(c.amb) + '</div><div class="cierra">Toca para cerrar</div></div></div></div>';
  }
  function vJefeGrande(p) {
    var F = (p === 0 ? FACS[st.fac] : FR()), J = F.jefe;
    return '<div class="velo" data-a="cierra"><div class="grande ' + (p === 0 ? 'mia' : 'suya') + '"><div class="foto" style="background-image:url(' + img(J.img) + ')"></div><div class="cuerpo">' +
      '<span class="qn">' + esc(J.cargo) + '</span><h3>' + esc(J.nom) + '</h3><div class="nums"><span class="v"><i>♥</i> ' + Math.max(0, S.P[p].jefe.vida) + '<small>de vida</small></span></div>' +
      '<div class="hace"><b>Jefada: ' + esc(J.jefada) + '.</b> ' + colores(J.jefadaQue.replace('tuya', p === 0 ? 'tuya' : 'suya').replace('tus cartas', p === 0 ? 'tus cartas' : 'sus cartas').replace('vendes', p === 0 ? 'vendes' : 'vende').replace('cobras', p === 0 ? 'cobras' : 'cobra')) + (S.P[p].jefada ? '' : ' Ya la ha gastado.') + '</div>' +
      '<div class="amb">' + esc(J.amb) + '</div><div class="cierra">Toca para cerrar</div></div></div></div>';
  }
  function vMenu() {
    return '<div class="velo"><div class="hoja"><h3>Menú</h3>' + (S && S.norma ? '<div class="norma"><b>' + esc(D.TORRE.normas[S.norma].nom) + '</b><span>' + colores(D.TORRE.normas[S.norma].que) + '</span></div>' : '') + '<button class="flaco" data-a="como">Cómo se juega</button><button class="flaco" data-a="cronica">Crónica de la bronca</button>' +
      '<div class="fila">' + vSonido() + '</div><button class="flaco" data-a="auto">La jugada pasa: ' + (st.auto ? 'sola (toca para acelerar)' : 'a toques, a tu ritmo') + '</button>' + vRapida('Jugada rápida') +
      (puedoReiniciar() ? '<button class="flaco" data-a="reinicia">Reiniciar la bronca</button>' : '') +
      '<button class="flaco" data-a="salir">Salir al inicio</button>' + '<button class="gordo" data-a="cierra">Seguir</button></div></div>';
  }
  /* reiniciar: la misma bronca desde la ronda 1, con la mano barajada otra vez. No cuenta como perdida ni da botín. */
  function puedoReiniciar() { return !!S && st.pant === 'mesa' && S.fin === null && !st.esTuto; }
  function vBorra() {
    return '<div class="velo"><div class="hoja"><h3>¿Seguro que quieres reiniciar el progreso?</h3><p>Se borra <b>todo lo que llevas:</b> la historia y sus estrellas, las cartas ganadas y los mazos de todas las bandas, los pisos de la torre y la bronca que tengas a medias. Vuelves a empezar como el primer día.</p><p><b>No se puede deshacer.</b></p><div class="fila"><button class="gordo" data-a="cierra">No, déjalo como está</button><button class="flaco borra" data-a="borrasi">Sí, borrar todo</button></div></div></div>';
  }
  function borraTodo() {
    clearTimeout(reloj);
    try { [HKEY, LLAVE, 'ratas-bronca-visto', 'ratas-bronca-tuto'].forEach(function (k) { window.localStorage.removeItem(k); }); } catch (e) {}
    PR = null; S = null; st.S = null; st.hist = null; st.torre = null; st.histFin = null; st.torreFin = null; st.sueltaFin = null; st.tuto = null; st.esTuto = false; st.cine = null; st.resumen = null; st.sel = null; st.modo = null; st.cron = []; st.deshacer = [];
    st.modal = null; st.pant = 'inicio'; st.fac = 'C'; st.riv = 'O'; cuadra();
    prog(); guardaProg(); recuerda(true);   /* deja escrito el progreso en blanco, también en la copia que guarda Claude */
    suena('sello'); st.aviso = ''; pinta();
  }
  function vReinicia() {
    return '<div class="velo"><div class="hoja"><h3>¿Empezar de cero?</h3><p>La misma bronca, desde la ronda 1 y con cartas nuevas en la mano. Esta no cuenta como perdida.</p><div class="fila"><button class="flaco" data-a="cierra">No, sigo</button><button class="gordo" data-a="reiniciasi">Reiniciar</button></div></div></div>';
  }
  function reinicia() {
    var hi = st.hist ? st.hist.i : null, to = st.torre; apuntaPartida('reiniciada');
    clearTimeout(reloj); st.cine = null; st.modal = null; nueva(false, hi, to);
  }
  function vCronica() {
    var s = '', r = 0;
    st.cron.forEach(function (c) { if (c.r !== r) { r = c.r; s += '<div class="cr">Ronda ' + r + '</div>'; } if (c.k !== 'ronda' || true) s += '<div>' + colores(c.t) + '</div>'; });
    return '<div class="velo"><div class="hoja"><h3>Crónica</h3><div class="cron">' + (s || 'Aún no ha pasado nada.') + '</div><button class="gordo" data-a="cierra">Cerrar</button></div></div>';
  }
  function vSeguro() {
    return '<div class="velo"><div class="hoja"><h3>¿Sin bajar nada?</h3><p>Tienes Voltios y cartas que puedes bajar. Si te sobra, solo se guarda 1 Voltio.</p><div class="fila"><button class="flaco" data-a="cierra">No, espera</button><button class="gordo" data-a="listosi">Sí, tira</button></div></div></div>';
  }
  function vConfirma() {
    var m = st.modal, J = FACS[st.fac].jefe;
    if (m.q === 'vende') { var X = S.P[0].mesa[m.i]; return '<div class="velo"><div class="hoja"><h3>¿Vendes ' + esc(B.al(C[X.id].nom)) + '?</h3><p>' + colores('Muere ahora mismo y cobras ' + AJ.venta + ' Voltios ya. La jefada es una vez por partida.') + '</p><div class="fila"><button class="flaco" data-a="cierra">No</button><button class="gordo" data-a="vendesi" data-i="' + m.i + '">Véndelo</button></div></div></div>'; }
    return '<div class="velo"><div class="hoja"><h3>¿' + esc(J.jefada) + ' ya?</h3><p>' + colores(J.jefadaQue) + '</p><div class="fila"><button class="flaco" data-a="cierra">Todavía no</button><button class="gordo" data-a="jefadasi">Dale</button></div></div></div>';
  }
  function vFin() {
    if (st.torre) return vFinTorre();
    if (st.hist) return st.histFin && st.histFin.rem && !st.histFin.visto ? vRemate() : vFinHist();
    var hayB = !st.esTuto && pF(st.fac).pend > 0 && libresF(st.fac).length > 0;
    var g = S.fin, yo = FACS[st.fac].jefe, el = FR().jefe, tit = g === 0 ? 'Bronca ganada' : g === 1 ? 'Bronca perdida' : 'Empate', cls = g === 0 ? 'gana' : g === 1 ? 'pierde' : '';
    var G = { tony: 'Tony: «Lo tenía todo calculado. Más o menos.»', madre: 'La Madre: «Y ahora, a recoger. Que esto parece una pocilga.»', primero: 'El Primero: «Gracias por su colaboración. Disculpen las molestias.»' };
    var Pd = { tony: 'Tony: «Me he tirado yo. Que conste.»', madre: 'La Madre: «Esto no se queda así. Ya sabes dónde vivo. Y yo dónde vives tú.»', primero: 'El Primero: «Consta como baja voluntaria.»' };
    if (st.esTuto) { G.tony = 'Tony: «¿Ves? Si es que tienes buen maestro.»'; Pd.tony = 'Tony: «Perdiendo también se aprende. Otra, venga.»'; }
    var frase = g === 0 ? G[yo.id] : g === 1 ? Pd[yo.id] : 'Los dos jefes al suelo a la vez. Aquí cada uno contará que ganó.';
    return '<div class="velo"><div class="hoja fin"><h3 class="' + cls + '">' + tit + '</h3><p class="parte">' + esc(frase) + '</p>' +
      '<div class="marca"><span>' + Math.max(0, S.P[0].jefe.vida) + '<small>' + esc(yo.corto) + '</small></span><span style="color:var(--tenue);font-size:18px">a</span><span>' + Math.max(0, S.P[1].jefe.vida) + '<small>' + esc(el.corto) + '</small></span></div>' +
      '<p style="text-align:center;color:var(--tenue)">' + S.ronda + ' rondas · ' + S.muertes + ' muertos para La Cepa</p>' +
      (st.esTuto ? '' : hayB ? '<button class="gordo" data-a="botin" data-f="' + st.fac + '">Recoger el botín<small>te has ganado una carta</small></button>' : vBot(st.fac, st.sueltaFin ? st.sueltaFin.mas : 0)) +
      '<button class="' + (hayB ? 'flaco' : 'gordo') + '" data-a="' + (st.esTuto ? 'hmapa' : 'empieza') + '">' + (st.esTuto ? 'Empezar la historia' : 'Otra bronca') + '</button><div class="fila"><button class="flaco" data-a="cronica">Ver la crónica</button><button class="flaco" data-a="asuelta">Cambiar de banda</button></div>' +
      '<p class="pie" style="text-align:center">' + (st.guardado === 'ok' ? 'Bronca apuntada en el diario.' : st.guardado === 'guardando' ? 'Apuntando la bronca…' : st.guardado && !/sin base/.test(st.guardado) ? 'No se pudo apuntar en el diario (' + esc(st.guardado) + ').' : '') + '</p></div></div>';
  }
  /* ---------- animaciones de la jugada: la carta vuela hasta la que golpea, el jefe se queja y el que pierde se rompe ---------- */
  var capa = null, animT = [], ultPaso = null, QUIETO = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function capaVuelo() { if (!capa) { capa = document.createElement('div'); capa.id = 'vuelo'; document.body.appendChild(capa); } return capa; }
  function limpiaVuelo() { animT.forEach(clearTimeout); animT = []; if (capa) capa.innerHTML = ''; }
  function luego(ms, f) { animT.push(setTimeout(f, ms)); }
  function retiembla() { var m = app.querySelector('.mesa'); if (m) { m.classList.remove('retiembla'); void m.offsetWidth; m.classList.add('retiembla'); } }
  function chispa(x, y, gorda) { var c = document.createElement('div'); c.className = 'chispa' + (gorda ? ' gorda' : ''); c.style.left = x + 'px'; c.style.top = y + 'px'; capaVuelo().appendChild(c); if (c.animate) c.animate([{ transform: 'translate(-50%,-50%) scale(.3) rotate(0deg)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.5) rotate(40deg)', opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' }); else c.remove(); }
  function animaGolpe(e) {
    var atk = app.querySelector('.hueco[data-u="' + e.de + '"]'), q = 1 - e.p, dianas = [];
    (e.a || []).forEach(function (u) {
      var el = typeof u === 'string' && u.charAt(0) === 'j' ? (u === 'j' + q ? app.querySelector('.jefe[data-p="' + q + '"]') : null) : app.querySelector('.hueco[data-p="' + q + '"][data-u="' + u + '"]');
      if (el && dianas.indexOf(el) < 0) dianas.push(el);
    });
    /* hasta que llega el golpe, la vida que se ve es la de antes */
    var nums = [].slice.call(app.querySelectorAll('.mesa [data-ant]')), cajas = [].slice.call(app.querySelectorAll('.mesa .hueco, .mesa .jefe')).filter(function (c) { return c.querySelector('.flota'); });
    nums.forEach(function (n) { n.querySelector('.n').textContent = n.getAttribute('data-ant'); });
    cajas.forEach(function (c) { c.classList.add('previo'); });
    var alJefe = dianas.some(function (d) { return d.classList.contains('jefe'); });
    function impacto(puntos) {
      nums.forEach(function (n) { n.querySelector('.n').textContent = n.getAttribute('data-new'); });
      cajas.forEach(function (c) { c.classList.remove('previo'); c.classList.add(c.classList.contains('jefe') ? 'zasj' : 'zas'); });
      dianas.forEach(function (d) { d.classList.add(d.classList.contains('jefe') ? 'zasj' : 'zas'); });
      (puntos || []).forEach(function (pt) { chispa(pt[0], pt[1], pt[2]); });
      if (alJefe) { suena('jefazo'); retiembla(); } if (!alJefe || dianas.length > 1) suena('golpe');
    }
    if (!atk || !dianas.length || QUIETO || !atk.animate) { luego(QUIETO ? 0 : 200, function () { impacto(); }); return; }
    var ra = atk.getBoundingClientRect(), T = rapida() ? 620 : 1200, IMP = 0.46, puntos = [], cx = ra.left + ra.width / 2, cy = ra.top + ra.height / 2;
    dianas.forEach(function (d) {
      var rd = d.getBoundingClientRect(), esJ = d.classList.contains('jefe');
      var tx = esJ ? Math.min(rd.right - ra.width / 2 - 6, Math.max(rd.left + ra.width / 2 + 6, cx)) : rd.left + rd.width / 2, ty = rd.top + rd.height / 2;
      var dx = tx - cx, dy = ty - cy, L = Math.sqrt(dx * dx + dy * dy) || 1, corto = esJ ? ra.height * 0.42 : Math.min(L * 0.6, rd.height * 0.74), k = (L - corto) / L;
      puntos.push([cx + dx * (esJ ? 1 : (L - corto * 0.12) / L), cy + dy * (esJ ? 1 : (L - corto * 0.12) / L), esJ]);
      dx *= k; dy *= k;
      var c = atk.cloneNode(true), giro = (dx > 4 ? 7 : dx < -4 ? -7 : (e.p === 0 ? 4 : -4));
      c.className = atk.className.replace(/\b(actua|tocada|previo|zas)\b/g, '') + ' volando'; c.removeAttribute('data-a');
      [].forEach.call(c.querySelectorAll('.flota, .aquib'), function (f) { f.remove(); });
      var vn = c.querySelector('[data-ant] .n'); if (vn) vn.textContent = c.querySelector('[data-ant]').getAttribute('data-ant');
      c.style.cssText = 'position:fixed;left:' + ra.left + 'px;top:' + ra.top + 'px;width:' + ra.width + 'px;height:' + ra.height + 'px;margin:0';
      capaVuelo().appendChild(c);
      var atras = 'translate(' + (-dx * 0.07) + 'px,' + (-dy * 0.07) + 'px) scale(1.28)', dentro = 'translate(' + dx + 'px,' + dy + 'px) scale(1.16) rotate(' + giro + 'deg)';
      c.animate([
        { transform: 'translate(0,0) scale(1)', offset: 0, easing: 'ease-out' },
        { transform: atras, offset: 0.2 },
        { transform: atras, offset: 0.32, easing: 'cubic-bezier(.6,0,.95,.55)' },
        { transform: dentro, offset: IMP },
        { transform: 'translate(' + dx * 0.9 + 'px,' + dy * 0.9 + 'px) scale(1.16) rotate(' + giro + 'deg)', offset: 0.62, easing: 'ease-in-out' },
        { transform: 'translate(0,0) scale(1)', offset: 1 }], { duration: T, fill: 'forwards' });
    });
    atk.classList.add('sale');
    luego(T * 0.3, function () { suena('zum'); });
    luego(T * IMP, function () { impacto(puntos); });
    luego(T, function () { atk.classList.remove('sale'); atk.classList.add('vuelve'); if (capa) [].forEach.call(capa.querySelectorAll('.volando'), function (c) { c.remove(); }); });
  }
  function animaFin(e) {
    var rotos = [].slice.call(app.querySelectorAll('.mesa .jefe.roto')), gano = S.fin === 0;
    if (QUIETO || !rotos.length || !rotos[0].animate) { suena(gano ? 'gana' : 'pierde'); return; }
    var TROZOS = ['polygon(0 0,34% 0,26% 100%,0 100%)', 'polygon(34% 0,61% 0,52% 55%,30% 48%)', 'polygon(30% 48%,52% 55%,58% 100%,26% 100%)', 'polygon(61% 0,100% 0,100% 100%,58% 100%,52% 55%)'];
    var COLOR = ['#ff3d8b', '#45d2ff', '#ffb54a', '#ffffff'];
    rotos.forEach(function (j) {
      var r = j.getBoundingClientRect(), abajo = j.classList.contains('mio') ? -1 : 1;
      TROZOS.forEach(function (cp, n) {
        var c = j.cloneNode(true); c.className = c.className.replace(/\b(roto|tocada|zasj)\b/g, '') + ' trozo'; c.removeAttribute('data-a');
        [].forEach.call(c.querySelectorAll('.tumbado, .flota'), function (f) { f.remove(); });
        c.style.cssText = 'position:fixed;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;margin:0;clip-path:' + cp + ';-webkit-clip-path:' + cp;
        capaVuelo().appendChild(c);
        var sx = (n - 1.5) * 46 + (Math.random() * 20 - 10), gy = abajo * (150 + Math.random() * 90), g = (n % 2 ? 1 : -1) * (25 + Math.random() * 35);
        c.animate([
          { transform: 'translate(0,0) rotate(0deg)', opacity: 1, offset: 0 },
          { transform: 'translate(' + (n - 1.5) * 5 + 'px,' + (-abajo * 3) + 'px) rotate(' + (n - 1.5) * 1.5 + 'deg)', opacity: 1, offset: 0.22, easing: 'cubic-bezier(.5,0,.9,.6)' },
          { transform: 'translate(' + sx + 'px,' + gy + 'px) rotate(' + g + 'deg)', opacity: 0, offset: 1 }], { duration: 1500, delay: 120 + n * 60, fill: 'forwards' });
      });
      for (var k = 0; k < 18; k++) {
        var s = document.createElement('div'); s.className = 'mota'; s.style.left = (r.left + r.width * (0.15 + Math.random() * 0.7)) + 'px'; s.style.top = (r.top + r.height / 2) + 'px'; s.style.background = COLOR[k % 4]; capaVuelo().appendChild(s);
        var a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 90, mx = Math.cos(a) * v, my = Math.sin(a) * v;
        s.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + mx + 'px,' + my + 'px) scale(1)', opacity: 1, offset: 0.5 }, { transform: 'translate(' + mx * 1.3 + 'px,' + (my + abajo * 70) + 'px) scale(.3)', opacity: 0 }], { duration: 1100 + Math.random() * 500, delay: 280, easing: 'ease-out', fill: 'both' });
      }
      chispa(r.left + r.width / 2, r.top + r.height / 2, true);
    });
    suena('reventon'); luego(160, function () { suena('cristal'); }); retiembla();
    luego(1100, function () { suena(S.fin === 2 ? 'sello' : gano ? 'gana' : 'pierde'); });
  }
  function animaPaso(e) {
    if (e.k === 'pega') return animaGolpe(e);
    if (e.k === 'fin') return animaFin(e);
    /* cualquier otra cosa que le quite vida a un jefe también se nota */
    var js = [].slice.call(app.querySelectorAll('.mesa .jefe')).filter(function (j) { return j.querySelector('.flota.menos'); });
    if (js.length) luego(140, function () { js.forEach(function (j) { j.classList.add('zasj'); }); suena('jefazo'); retiembla(); });
  }
  function pinta() {
    limpiaVuelo();
    if (st.pant !== 'mesa' && !st.modal && !st.buscando) { var nv = novedad(); if (nv) { st.modal = { t: 'abre', k: nv }; suena('gana'); } }
    if (!st.modal && !st.buscando && pideMote()) st.modal = 'mote';
    var h = st.pant === 'inicio' ? vInicio() : st.pant === 'suelta' ? vSuelta() : st.pant === 'barajas' ? vBarajas() : st.pant === 'historia' ? vHistoria() : st.pant === 'torre' ? vTorre() : vMesa(), m = st.modal;
    if (m === 'reglas') h += vReglas(); else if (m === 'menu') h += vMenu(); else if (m === 'reinicia') h += vReinicia(); else if (m === 'borra') h += vBorra(); else if (m === 'baja') h += vBaja(); else if (m === 'mote') h += vMote(); else if (m === 'norma') h += vNorma(); else if (m === 'cronica') h += vCronica(); else if (m === 'seguro') h += vSeguro(); else if (m === 'fin') h += vFin();
    else if (m && m.t === 'carta') h += vGrande(m); else if (m && m.t === 'jefe') h += vJefeGrande(m.p); else if (m && m.t === 'confirma') h += vConfirma(); else if (m && m.t === 'previa') h += vPrevia(m); else if (m && m.t === 'hmazo') h += vMazoH(m); else if (m && m.t === 'reit') h += vReiT(m); else if (m && m.t === 'botin') h += vBotin(m); else if (m && m.t === 'pisot') h += vPisoT(m); else if (m && m.t === 'abre') h += vAbre(m); else if (m && m.t === 'primera') h += vPrimera(); else if (m && m.t === 'cap1') h += vCap1(m); else if (m && m.t === 'pro') h += vPro(m); else if (m && m.t === 'cambio') h += vCambio(m); else if (m && m.t === 'nuevac') h += vNuevaCarta(m); else if (m && m.t === 'vin') h += vVin(m); else if (m && m.t === 'colec') h += vColec(m); else if (m && m.t === 'cver') h += vCartaVer(m);
    var man = app.querySelector('.mano'), sx = man ? man.scrollLeft : 0, ini = app.querySelector('.inicio'), sy = ini && pinta.pant === st.pant ? ini.scrollTop : 0; pinta.pant = st.pant;
    if (st.lupa) h += vLupa(st.lupa);
    app.innerHTML = h;
    man = app.querySelector('.mano'); if (man) { man.scrollLeft = sx; man.addEventListener('scroll', masCartas, { passive: true }); masCartas(); } ini = app.querySelector('.inicio'); if (ini) ini.scrollTop = sy;
    st.flash = null;
    encuadra(); dibujaLineas(); marcaTuto(); musica();
    if (S && st.pant === 'mesa' && !st.modal && (S.norma === 'chapa' || S.norma === 'armados')) {
      var ee = st.cine ? st.cine.evs[st.cine.i] : null, eu = ee ? (ee.k === 'baja' ? ee.de : null) : st.entra, eh = eu ? app.querySelector('.hueco[data-u="' + eu + '"]') : null;
      if (eh) { var es = document.createElement('span'); es.className = 'plus' + (S.norma === 'chapa' ? ' vd' : ''); es.textContent = S.norma === 'chapa' ? '+1 ♥' : '+1 pegada'; eh.appendChild(es); }
    }
    st.entra = null;
    if (st.cine && !st.modal && st.pant === 'mesa') { var pe = st.cine.evs[st.cine.i]; if (pe !== ultPaso) { ultPaso = pe; animaPaso(pe); } } else ultPaso = null;
  }

  /* ---------- toques ---------- */
  app.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-a]'), a = el ? el.getAttribute('data-a') : '', T = pasoTuto(), bien = false;
    if (T && !st.cine) {
      var libre = a === 'menu' || a === 'son' || a === 'mus' || a === 'salir' || a === 'como' || a === 'cronica' || a === 'auto' || a === 'rapida' || (a === 'cierra' && (st.modal === 'menu' || st.modal === 'reglas' || st.modal === 'cronica')) || (st.modal && (st.modal === 'menu' || st.modal === 'reglas' || st.modal === 'cronica'));
      if (!libre) {
        if (!T.toca) { if (Date.now() - focoT < 350 && !window.BRONCA_RAPIDO) return; suena('carta'); avanzaTuto(); return pinta(); }
        if (!tocaBien(T, a, el)) { var fo = app.querySelector('.foco'); if (fo) { fo.classList.remove('ojo'); void fo.offsetWidth; fo.classList.add('ojo'); } return; }
        bien = true;
        if (T.toca === 'listo') { listo(true); return; }
      }
    }
    if (a === 'normaok') { st.normaVe = false; st.modal = null; suena('carta'); pinta(); return programa(); }
    if (st.modal === 'norma') return;
    if (st.normaVe && st.cine && !st.modal && a !== 'menu') return sacaNorma();
    if (st.lupa) { st.lupa = null; return pinta(); }
    if (a === 'lupa') { st.lupa = el.getAttribute('data-id'); suena('carta'); return pinta(); }
    if (hayAdios()) { if (Date.now() - focoT < 350 && !window.BRONCA_RAPIDO) return; guardalo('ratas-bronca-suelto', '0'); suena('carta'); return pinta(); }
    if (!T && !st.cine && !st.modal && suelto() && app.querySelector('.globo')) {   /* el cartel se quita con cualquier toque */
      if (Date.now() - focoT < 300 && !window.BRONCA_RAPIDO) return;
      gv().mover = 1; if (a !== 'menu') return pinta();
    }
    toque(ev, el, a);
    if (bien) { avanzaTuto(); pinta(); }
  });
  function toque(ev, el, a) {
    /* ventanas que se cierran tocando */
    if (st.modal && (st.modal.t === 'carta' || st.modal.t === 'jefe')) { st.modal = null; return pinta(); }
    if (toqueMenu(ev, el, a)) return;
    if (toqueHist(ev, el, a)) return;
    if (a === 'son') { SON.on = !SON.on; guardalo('ratas-de-neon-sonido', SON.on ? '1' : '0'); if (SON.on) suena('carta'); return pinta(); }
    if (a === 'mus') { SON.mus = !SON.mus; guardalo('ratas-de-neon-musica', SON.mus ? '1' : '0'); musica(); return pinta(); }
    if (a === 'como') { st.modal = 'reglas'; return pinta(); }
    if (a === 'pruebas') { guardalo('ratas-bronca-pruebas', pruebas() ? '0' : '1'); cuadra(); suena('carta'); return pinta(); }
    if (a === 'borra') { st.modal = 'borra'; suena('carta'); return pinta(); }
    if (a === 'borrasi') { if (st.modal === 'borra') borraTodo(); return; }
    if (st.modal === 'borra' && a !== 'cierra') return;
    if (st.modal === 'mote' && (a === 'cierra' || a === 'moteok')) guardalo('ratas-bronca-motepedido', '1');
    if (a === 'cierra') { if (st.modal === 'reglas' && !el.classList.contains('gordo') && ev.target.closest('.hoja')) return; st.modal = st.modal === 'cronica' && S && S.fin !== null ? 'fin' : null; return pinta(); }
    if (a === 'cronica') { st.modal = 'cronica'; return pinta(); }
    if (a === 'mote') { st.modal = 'mote'; return pinta(); }
    if (a === 'moteok') { var cj = document.getElementById('mote'); if (cj) guardalo('ratas-de-neon-mote', cj.value.replace(/\s+/g, ' ').trim().slice(0, 20)); ponNombre(); st.modal = null; return pinta(); }
    if (st.modal === 'mote') return;
    if (st.pant === 'inicio' || st.pant === 'suelta' || st.pant === 'barajas') {
      if (a === 'banda') { st.fac = el.getAttribute('data-f'); cuadra(); } else if (a === 'contra') { st.riv = el.getAttribute('data-f'); cuadra(); } else if (a === 'nivel') st.nivel = el.getAttribute('data-n');
      else if (a === 'empieza') { guardalo('ratas-bronca-visto', '1'); return nueva(false); }
      else if (a === 'tutorial') return nueva(true);
      else if (a === 'retoma') { var d = null; try { d = JSON.parse(guardadito(LLAVE)); } catch (e) {} if (!retoma(d)) st.aviso = ''; }
      return pinta();
    }
    if (a === 'menu') { st.modal = 'menu'; return pinta(); }
    if (a === 'reinicia') { if (puedoReiniciar()) st.modal = 'reinicia'; return pinta(); }
    if (a === 'reiniciasi') { if (st.modal === 'reinicia' && puedoReiniciar()) reinicia(); return; }
    if (a === 'flechas') { st.flechas = st.flechas === 'mias' ? 'todas' : st.flechas === 'todas' ? 'no' : 'mias'; guardalo('ratas-bronca-flechas', st.flechas); return pinta(); }
    if (a === 'rapida') { st.rapida = !st.rapida; guardalo('ratas-bronca-contexto', st.rapida ? '0' : '1'); suena('carta'); pinta(); if (st.cine) programa(); return; }
    if (a === 'auto') { st.auto = !st.auto; recuerda(false); return pinta(); }
    if (a === 'salir' || a === 'asuelta') { clearTimeout(reloj); st.tuto = null; st.cine = null; st.resumen = null; st.modal = null; st.pant = a === 'asuelta' ? 'suelta' : 'inicio'; recuerda(true); return pinta(); }
    if (a === 'empieza') return nueva(false);
    if (a === 'tutorial') return nueva(true);
    if (st.modal === 'menu' || st.modal === 'cronica' || st.modal === 'reglas' || st.modal === 'fin') return;
    if (a === 'listosi') return listo(true);
    if (a === 'vendesi') { st.modal = null; hago({ t: 'jefada', a: +el.getAttribute('data-i') }); return pinta(); }
    if (a === 'jefadasi') { st.modal = null; hago({ t: 'jefada' }); return pinta(); }
    if (st.modal) return;
    /* durante la jugada: cualquier toque pasa al paso siguiente */
    if (st.cine) { if (a === 'saltar') return saltaCine(); return tocaCine(); }
    if (st.resumen) { st.resumen = null; if (S.fin !== null) st.modal = 'fin'; else { var ult = st.cron.filter(function (c) { return c.r === S.ronda && c.k === 'baja' && c.p === 1; }); st.aviso = ult.length ? ult.map(function (c) { return c.t; }).join(' ') : ''; } return pinta(); }
    if (S.fin !== null) { st.modal = 'fin'; return pinta(); }
    if (a === 'listo') { listo(false); return pinta(); }
    if (a === 'deshacer') { deshago(); return pinta(); }
    if (a === 'chute') { st.modo = st.modo === 'chute' ? null : 'chute'; st.sel = null; return pinta(); }
    if (a === 'jefada') { if (!S.P[0].jefada) return; if (st.fac === 'C') { if (!B.cuantas(S, 0)) { st.aviso = 'Tony no tiene a quién vender: no hay cartas tuyas en la mesa.'; st.ojo = true; } else { st.modo = st.modo === 'vende' ? null : 'vende'; st.sel = null; } } else st.modal = { t: 'confirma', q: 'colleja' }; return pinta(); }
    if (a === 'ver') { if (st.sel && st.sel.t === 'mano') st.modal = { t: 'carta', id: S.P[0].mano[st.sel.i], p: 0 }; else if (st.sel) { var X0 = S.P[st.sel.p].mesa[st.sel.i]; st.modal = { t: 'carta', id: X0.id, p: st.sel.p, X: X0, i: st.sel.i }; } return pinta(); }
    if (a === 'jefe') { st.modal = { t: 'jefe', p: +el.getAttribute('data-p') }; return pinta(); }
    if (a === 'vermano') { st.modal = { t: 'carta', id: el.getAttribute('data-id'), p: 1 }; return pinta(); }
    if (a === 'naipe') { var i = +el.getAttribute('data-i'); st.modo = null; st.aviso = ''; st.ojo = false; st.sel = st.sel && st.sel.t === 'mano' && st.sel.i === i ? null : { t: 'mano', i: i }; return pinta(); }
    if (a === 'hueco') {
      var p = +el.getAttribute('data-p'), k = +el.getAttribute('data-i'), X = S.P[p].mesa[k];
      if (st.modo === 'chute') { if (p === 0 && X) hago({ t: 'chute', a: k }); else st.modo = null; return pinta(); }
      if (st.modo === 'vende') { if (p === 0 && X) { st.modal = { t: 'confirma', q: 'vende', i: k }; } st.modo = null; return pinta(); }
      if (st.sel && st.sel.t === 'mano') { if (p === 0 && !X) hago({ t: 'baja', i: st.sel.i, a: k }); else if (X) { st.sel = { t: 'mesa', p: p, i: k }; } return pinta(); }
      if (st.sel && st.sel.t === 'mesa' && st.sel.p === 0 && p === 0 && k !== st.sel.i && B.vecinas(st.sel.i).indexOf(k) >= 0 && S.P[0].movs < B.movsMax(S, 0)) { hago({ t: 'mueve', de: st.sel.i, a: k }); return pinta(); }
      if (X) { st.aviso = ''; st.ojo = false; st.sel = st.sel && st.sel.t === 'mesa' && st.sel.p === p && st.sel.i === k ? null : { t: 'mesa', p: p, i: k }; }
      else st.sel = null;
      return pinta();
    }
    if (st.sel || st.modo) { st.sel = null; st.modo = null; pinta(); }
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && st.modal === 'mote') { var bk = app.querySelector('[data-a="moteok"]'); if (bk) { e.preventDefault(); bk.click(); } return; } if (st.cine && (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight')) { e.preventDefault(); tocaCine(); } });

  /* ---------- arranque: recarga de la página, teléfono o nube ---------- */
  function arranca(d) {
    var ok = false;
    if (d && d.v === 2) ok = retoma(d);
    if (!ok) { var loc = null; try { loc = JSON.parse(guardadito(LLAVE) || 'null'); } catch (e) {} if (loc && loc.v === 2) { if (loc.fac && FACS[loc.fac]) st.fac = loc.fac; if (loc.riv && FACS[loc.riv]) st.riv = loc.riv; if (loc.nivel && NIVELES[loc.nivel]) st.nivel = loc.nivel; if (loc.auto === false) st.auto = false; if (loc.pant === 'mesa') ok = retoma(loc); } }
    pinta();
    if (!ok) {
      st.buscando = true; pinta();
      var espera = setTimeout(function () { st.buscando = false; if (st.pant === 'inicio') pinta(); }, 10000);
      base().then(function (db) { return db ? db.doc('estado/actual').get() : null; }).then(function (snap) {
        clearTimeout(espera); st.buscando = false; var n = null; try { if (snap && snap.exists) n = JSON.parse(snap.data().json); } catch (e) {}
        if (n && n.v === 2 && st.pant === 'inicio' && !st.modal) { if (n.pant === 'mesa' && n.S && n.S.fin === null) retoma(n); else { if (n.fac && FACS[n.fac]) st.fac = n.fac; if (n.riv && FACS[n.riv]) st.riv = n.riv; if (n.nivel && NIVELES[n.nivel]) st.nivel = n.nivel; } }
        if (st.pant === 'inicio' || n) pinta();
      }).catch(function () { clearTimeout(espera); st.buscando = false; if (st.pant === 'inicio') pinta(); });
    }
  }
  var hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) { try { hot.snapshot(function () { return paquete(); }); } catch (e) {} }
  if (hot && hot.ready) hot.ready(function (d) { arranca(d || {}); }); else arranca((hot && hot.data) || {});
  if (!guardadito(HKEY)) base().then(function (db) { return db ? db.doc('estado/historia').get() : null; }).then(function (snap) { try { if (snap && snap.exists && !guardadito(HKEY)) { var j = snap.data().json; JSON.parse(j); guardalo(HKEY, j); PR = null; if (st.pant !== 'mesa') pinta(); } } catch (e) {} }).catch(function () {});
  window.BRONCA_ST = st;
})();
