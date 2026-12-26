/* Ratas de Neón, el juego de cartas. Prototipo 0.11: cartas, sitios y textos.
   Todo lo de este archivo es propuesta de trabajo: números y textos se cambian aquí. */
(function (root) {
  var CARDS = {
    /* ---------- CORRECABLES y las piltrafas que les deben dinero ---------- */
    novato: { fac: 'C', who: 'Piltrafa de barrio', name: 'Lolo el Pagaré', short: 'El Pagaré', cost: 1, pow: 2,
      tag: 'Si muere: 2 Voltios',
      rule: 'Si muere, La Cepa te lo paga doble: 2 Voltios extra el turno siguiente, en vez de 1.',
      flavor: 'Debe más de lo que pesa. Vivo es un gasto. Muerto, por fin rinde.' },
    malnegocio: { fac: 'C', who: 'Piltrafa de barrio', name: 'Nicanor el Nadie', short: 'El Nadie', cost: 1, pow: 1,
      tag: 'Protege a los tuyos',
      rule: 'Las cartas del rival no pueden tocar a las tuyas de este sitio.',
      flavor: 'Tan poca cosa que gastar una bala a su lado es perder dinero. Esa es toda su técnica.' },
    buitres: { fac: 'C', who: 'Correcable', name: 'Roña el Buitre', short: 'El Buitre', cost: 2, pow: 1,
      tag: '+2 por cada muerto',
      rule: 'Gana 2 de fuerza cada vez que muere una carta. La que sea, donde sea.',
      flavor: 'No mata a nadie. Tiene paciencia y sabe dónde cae cada uno.' },
    perro: { fac: 'C', who: 'Perro de hojalata', name: 'El Revisor', short: 'El Revisor', cost: 2, pow: 3,
      tag: 'Se muda él solo',
      rule: 'Al acabar cada turno se muda él solo al sitio donde menos fuerza tengas.',
      flavor: 'Un hojalata robado al Sindicato y reprogramado. Obedece. A su manera.' },
    libreta: { fac: 'C', who: 'Correcable', name: 'Trini la Cuentas', short: 'La Cuentas', cost: 2, pow: 1,
      tag: '+2 por muerto tuyo',
      rule: 'Vale 2 más de fuerza por cada carta tuya que haya muerto en la partida.',
      flavor: 'Lleva la libreta. Nombre, cifra y fecha. Cada tachón es uno que no tuvo tiempo de pagar.' },
    jeta: { fac: 'C', who: 'Correcable', name: 'Chispa el Salpicaduras', short: 'Salpicaduras', cost: 2, pow: 2, ord: 5,
      tag: 'Trae a tu más fuerte',
      rule: 'Al entrar: se trae aquí de paquete a tu carta más fuerte de otro sitio. Si hay empate, eliges tú.',
      flavor: 'Te lleva a donde haga falta. El barro va incluido en el precio.' },
    sobrevoltado: { fac: 'C', who: 'Correcable', name: 'Rayo el Sobrevoltado', short: 'Rayo', cost: 3, pow: 6,
      tag: 'Escupe ácido al azar',
      rule: 'Al acabar cada turno escupe ácido: quita 1 de fuerza a una carta al azar de este sitio. Puede ser tuya. Puede ser él.',
      flavor: 'Ojos rojos, implantes al doble y la boca hecha un cenicero.' },
    fiador: { fac: 'C', who: 'Correcable', name: 'Arturo el Fiador', short: 'El Fiador', cost: 3, pow: 3, ord: 8,
      tag: 'Fía +4 y te lo cobra',
      rule: 'Al entrar: fía 4 de fuerza a tu carta más fuerte de aquí. El turno siguiente te cobra 1 Voltio. Si hay empate, eliges tú.',
      flavor: 'Aquí ningún trato es para perder. El suyo, menos.' },
    apoderado: { fac: 'C', who: 'Correcable', name: 'Tony el Rata', short: 'Tony el Rata', cost: 4, pow: 4, ord: 9,
      tag: 'Vende a uno de los tuyos',
      rule: 'Al entrar: vende a una carta tuya, la que tú le señales, esté en el sitio que esté (si no señalas a nadie, a la más floja). Muere, y Tony gana el doble de la fuerza que tenía.',
      flavor: 'Vendería a su madre por dos metidas de Voltio barato.' },
    subastador: { fac: 'C', who: 'Correcable', name: 'Ojo el Tasador', short: 'El Tasador', cost: 4, pow: 5, ord: 6,
      tag: 'Remata y cobra',
      rule: 'Al entrar: remata a la carta rival más floja de aquí, si tiene fuerza 3 o menos, y la vende por piezas: 1 Voltio extra el turno siguiente. Si hay empate, eliges tú.',
      flavor: 'El implante, el arma, la moto. A veces antes de que termine de morirse.' },
    veterana: { fac: 'C', who: 'Correcable', name: 'Loli, la camarera', short: 'La camarera', cost: 5, pow: 8, ord: 6,
      tag: 'Echa a su más fuerte',
      rule: 'Al entrar: echa del sitio a la carta rival más fuerte. Acaba en otro, al azar. Si hay empate, eliges tú.',
      flavor: 'Tira cañas con un brazo y borrachos con el otro.' },
    nido: { fac: 'C', who: 'Correcables', name: 'Todo el Nido te debe', short: 'Todo el Nido', cost: 6, pow: 4,
      tag: '+2 por carta tuya',
      rule: 'Vale 2 más de fuerza por cada otra carta tuya que haya en la mesa.',
      flavor: 'Una panda de colgados para quienes la velocidad es una religión y el casco, una opinión.' },

    puri: { fac: 'C', who: 'Piltrafa de barrio', name: 'Puri la Viuda', short: 'La Viuda', cost: 2, pow: 3,
      tag: 'Muere uno tuyo: robas',
      rule: 'Cada vez que muere una carta tuya, robas una carta.',
      flavor: 'Cobra por todos sus difuntos. Va por el cuarto marido.' },
    chato: { fac: 'C', who: 'Correcable', name: 'Chato el Remiendos', short: 'El Remiendos', cost: 3, pow: 4, ord: 7,
      tag: 'Devuelve a un muerto',
      rule: 'Al entrar: remienda a tu última carta muerta y la devuelve aquí, con fuerza 1.',
      flavor: 'Lo recoge antes de que llegue La Cepa. Lo que le falte, se lo grapa.' },
    mudanzas: { fac: 'C', who: 'Correcable', name: 'Rula la Mudanzas', short: 'La Mudanzas', cost: 2, pow: 3,
      tag: '+2 si alguien se muda',
      rule: 'Gana 2 de fuerza cada vez que una carta tuya cambia de sitio.',
      flavor: 'Cobra por kilómetro. El destino le da igual.' },
    blas: { fac: 'C', who: 'Correcable', name: 'Blas el Recibos', short: 'El Recibos', cost: 3, pow: 5,
      tag: 'Si pierdes aquí, cobras',
      rule: 'Al acabar cada turno, si el rival manda en este sitio, le pasa el recibo: 1 Voltio extra para ti el turno siguiente.',
      flavor: 'Si mandas tú, pagas tú. Así de fácil se lo explica.' },
    sole: { fac: 'C', who: 'Correcable', name: 'Sole la Apostadora', short: 'La Apostadora', cost: 2, pow: 3,
      tag: 'Crece si mandas aquí',
      rule: 'Al acabar cada turno, si mandas en este sitio, gana 1 de fuerza.',
      flavor: 'Solo apuesta a caballo ganador. Luego dice que lo sabía.' },
    kilo: { fac: 'C', who: 'Correcable', name: 'Kika la Desguaces', short: 'La Desguaces', cost: 5, pow: 5, ord: 7,
      tag: '+2 por cada muerto',
      rule: 'Al entrar: gana 2 de fuerza por cada carta que haya muerto en la partida, de quien sea.',
      flavor: 'Para ella un muerto es un despiece con papeleo.' },

    /* ---------- ORCOS ---------- */
    orquillo: { fac: 'O', who: 'Orco', name: 'Orquillo sin nombre', short: 'Orquillo', cost: 1, pow: 2,
      tag: '+2 si muere un rival aquí',
      rule: 'Cada vez que muere una carta rival en este sitio gana 2 de fuerza y se pone un mote.',
      flavor: 'Para ser adulto hay que ganarse un nombre de respeto. Luego el nombre es el que es.' },
    cobrador: { fac: 'O', who: 'Orco', name: 'Moncho el Peajes', short: 'El Peajes', cost: 1, pow: 2,
      tag: 'Rival paga 1 más aquí',
      rule: 'Al rival le cuesta 1 Voltio más bajar cartas a este sitio.',
      flavor: 'No hay cartel, no hay tarifa y no hay recibo. Hay él.' },
    estiron: { fac: 'O', who: 'Orco', name: 'Kevin el Estirón', short: 'El Estirón', cost: 2, pow: 2,
      tag: 'Crece. A 7, revienta',
      rule: 'Gana 1 de fuerza al acabar cada turno. Si llega a 7, revienta: muere y quita 2 de fuerza a todas las cartas de su sitio, las tuyas también. Pero los tuyos de los otros sitios se vienen arriba: 1 más de fuerza cada uno.',
      flavor: 'El cuerpo no les para de crecer. A este nadie le ha pagado la inyección.' },
    rapero: { fac: 'O', who: 'Orco', name: 'Bombo el Tuberías', short: 'El Tuberías', cost: 2, pow: 4,
      tag: '+1 a tus Orcos de aquí',
      rule: 'Tus otros Orcos de este sitio valen 1 más de fuerza.',
      flavor: 'Clank, clank, boom. Significa que el barrio está despierto.' },
    carne: { fac: 'O', who: 'Orco de color carne', name: 'El Carnes', short: 'El Carnes', cost: 2, pow: 3,
      tag: 'Quien entra pierde 1',
      rule: 'Cada carta rival que entre aquí después que él pierde 1 de fuerza. Se ha reído.',
      flavor: 'Los suyos se ríen de él. Ellos pueden. Tú no.' },
    saltadientes: { fac: 'O', who: 'Orco', name: 'Chema el Saltadientes', short: 'Saltadientes', cost: 3, pow: 5, ord: 6,
      tag: '−2 al más flojo',
      rule: 'Al entrar: quita 2 de fuerza a la carta rival más floja de aquí. Si la mata, se queda los dientes y gana 2 de fuerza. Si hay empate, eliges tú.',
      flavor: 'Si te pones chulo te saltan los dientes por diversión. Este los colecciona.' },
    muro: { fac: 'O', who: 'Orco', name: 'Ramón el Tabique', short: 'El Tabique', cost: 3, pow: 9, dosis: true,
      tag: 'Dosis: 1 Voltio por turno',
      rule: 'LA DOSIS: cuesta 1 Voltio cada turno mientras viva. Se cobra sola al empezar el turno, antes de gastar nada. Si ese turno no hay Voltio para pagarla, revienta: muere y quita 2 de fuerza a todas las cartas del sitio. Si baja en el último turno, entra con 4 menos de fuerza.',
      flavor: 'Decide en dos segundos si le sales más rentable vivo o muerto.' },
    velatorio: { fac: 'O', who: 'Orca', name: 'Chelo, la del velatorio', short: 'La Chelo', cost: 3, pow: 3,
      tag: 'Muere un Orco: +1 a todos',
      rule: 'Cada vez que muere un Orco tuyo, tus Orcos de la mesa ganan 1 de fuerza.',
      flavor: 'Los Orcos no entregan a sus muertos. Los lloran, los entierran y luego van a por ti.' },
    cazador: { fac: 'O', who: 'Orco', name: 'Rubén el Deportista', short: 'El Deportista', cost: 4, pow: 6, ord: 6,
      tag: 'Mata al más flojo',
      rule: 'Al entrar: mata a la carta rival más floja de toda la mesa, si tiene fuerza 3 o menos. Si hay empate, eliges tú.',
      flavor: 'Si corres, te cazan por deporte. Si no corres también, pero se aburren antes.' },
    vigas: { fac: 'O', who: 'Orco', name: 'Benito el Mueve-vigas', short: 'Mueve-vigas', cost: 5, pow: 13, dosis: true,
      tag: 'Dosis: 1 Voltio por turno',
      rule: 'LA DOSIS: cuesta 1 Voltio cada turno mientras viva. Se cobra sola al empezar el turno, antes de gastar nada. Si ese turno no hay Voltio para pagarla, revienta: muere y quita 2 de fuerza a todas las cartas del sitio. Si baja en el último turno, entra con 4 menos de fuerza.',
      flavor: 'Sujeta el techo de media Colmena. Lo sabe. Te lo recuerda.' },
    madre: { fac: 'O', who: 'Orca', name: 'La madre de la Familia', short: 'La madre', cost: 4, pow: 5,
      tag: '+2 por Orco de aquí',
      rule: 'Vale 2 más de fuerza por cada otro Orco tuyo en este sitio.',
      flavor: 'La Familia se hereda por la madre. Las hostias, también.' },
    termostato: { fac: 'O', who: 'Orco', name: 'La mano en el termostato', short: 'El termostato', cost: 5, pow: 7, ord: 6,
      tag: '−1 a todo el rival',
      rule: 'Al entrar: apaga la calefacción. Quita 1 de fuerza a todas las cartas rivales de la mesa.',
      flavor: 'Ellos deciden si los de arriba duermen calentitos. Hoy han decidido que tú no.' },
    jessi: { fac: 'O', who: 'Orca', name: 'Jessi la Farmacia', short: 'La Farmacia', cost: 2, pow: 1,
      tag: 'Dosis gratis',
      rule: 'Mientras viva, no pagas la dosis de Ramón el Tabique ni la de Benito el Mueve-vigas (1 Voltio por turno cada uno), y si bajan en el último turno no pierden fuerza. Si no te ha tocado ninguno de los dos, no hace nada.',
      flavor: 'Consigue las inyecciones de arriba. No preguntes a cambio de qué.' },
    pintada: { fac: 'O', who: 'El Bloque', name: 'La pintada de la Familia', short: 'La pintada', cost: 3, pow: 1,
      tag: '+1 a tus Orcos de fuera',
      rule: 'Tus Orcos de los otros sitios valen 1 más de fuerza.',
      flavor: 'Donde hay pintada, hay Familia. Y donde hay Familia, tú sobras.' },
    zapas: { fac: 'O', who: 'El Bloque', name: 'Las zapatillas colgadas', short: 'Las zapatillas', cost: 1, pow: 1,
      tag: 'Veta cartas baratas',
      rule: 'Territorio marcado: el rival no puede bajar a este sitio cartas de coste 2 o menos.',
      flavor: 'Eran de alguien. Ese alguien ya no las necesita.' },
    sacudidas: { fac: 'O', who: 'Orca', name: 'Toñi la Sacudidas', short: 'La Sacudidas', cost: 3, pow: 2, ord: 6,
      tag: 'Roba 2 de fuerza',
      rule: 'Al entrar: sacude a la carta rival más fuerte de aquí. Le quita 2 de fuerza y se los queda ella. Si hay empate, eliges tú.',
      flavor: 'Te pone boca abajo y espera a ver qué cae.' },
    bidon: { fac: 'O', who: 'El Bloque', name: 'El bidón de la esquina', short: 'El bidón', cost: 4, pow: 3,
      tag: 'Quema al rival: −1',
      rule: 'Al acabar cada turno: quita 1 de fuerza a cada carta rival de este sitio.',
      flavor: 'Calienta al barrio y a quien se arrime sin permiso.' },
    familia: { fac: 'O', who: 'Orcos', name: 'La Familia entera', short: 'La Familia', cost: 6, pow: 6, ord: 6,
      tag: '+1 a todos tus Orcos',
      rule: 'Al entrar: cada otro Orco tuyo de la mesa gana 1 de fuerza.',
      flavor: 'No vienen a hablar. Hablar ya se habló.' }
  };

  var DECKS = {
    C: ['novato', 'malnegocio', 'buitres', 'perro', 'libreta', 'jeta', 'sobrevoltado', 'fiador', 'apoderado', 'subastador', 'veterana', 'nido', 'puri', 'chato', 'mudanzas', 'blas', 'sole', 'kilo'],
    O: ['orquillo', 'cobrador', 'estiron', 'rapero', 'carne', 'saltadientes', 'muro', 'velatorio', 'cazador', 'vigas', 'madre', 'termostato', 'jessi', 'pintada', 'zapas', 'sacudidas', 'bidon', 'familia']
  };

  var FACTIONS = {
    C: { name: 'Correcables', lema: 'Nosotros', art: 'apoderado',
      blurb: 'Baratos, rápidos y con media torre debiéndoles algo. Sacan tajada de cada muerto. Sobre todo de los suyos.' },
    O: { name: 'Orcos', lema: 'Los del Bloque', art: 'saltadientes',
      blurb: 'Paredes con gorra. Pegan más que nadie, pero a los gordos hay que pagarles la dosis o revientan.' }
  };

  var SITES = {
    zoco: { name: 'El Zoco de Pólvora', brief: 'Aquí no muere nadie',
      rule: 'Aquí no muere nadie. Se miran mal y ya.' },
    picadora: { name: 'La Picadora', brief: 'Cada turno palma la más floja, si hay de los dos',
      rule: 'Al acabar cada turno, si hay cartas de los dos, la más floja de todas se va por los rodillos.' },
    esclusa: { name: 'Esclusa del Sindicato', brief: 'Entrar cuesta 1 Voltio más. Cierra tras el turno 5',
      rule: 'Tarifa: bajar aquí cuesta 1 Voltio más. Al acabar el turno 5 cae la compuerta y ya no entra ni sale nadie.' },
    bloque: { name: 'El Bloque', brief: 'Con fuerza 2 o menos, mueres al entrar',
      rule: 'Quien entre con fuerza 2 o menos, no sale: muere al entrar. Los Orcos están en su casa y a ellos no les pasa.' },
    sumidero: { name: 'El Sumidero', brief: 'La más fuerte de cada bando pierde 1 de fuerza por turno',
      rule: 'Nube de esporas: al acabar cada turno, la carta más fuerte de cada bando pierde 1 de fuerza.' },
    nutri: { name: 'Planta de Nutri-Pasta', brief: 'Cada carta vale +1 de fuerza por muerto',
      rule: 'Está hecha de muertos: cada carta de aquí vale 1 más de fuerza por cada carta que haya muerto en la partida.' },
    muelles: { name: 'Muelles de Aether', brief: 'Solo cartas de coste 3 o más',
      rule: 'Solo entran cartas de coste 3 o más. Los pobres, por la puerta de servicio. No hay puerta de servicio.' },
    pozo: { name: 'Un pozo', brief: 'Manda quien MENOS fuerza tenga',
      rule: 'Aquí manda quien MENOS fuerza tenga, con una carta al menos. Los demás pesaban demasiado, y el suelo no tiene obligación de estar.' },
    tolva: { name: 'El puesto de La Cepa', brief: 'Aquí cada muerto se paga doble',
      rule: 'Aquí no se tira nada: por cada carta que muera aquí, La Cepa paga el doble: 2 Voltios extra el turno siguiente, en vez de 1. Por las cartas de los Orcos no paga: no entregan a sus muertos.' },
    nido: { name: 'El Nido', brief: 'Los Correcables cuestan 1 Voltio menos',
      rule: 'Aquí fían a los suyos: las cartas del mazo Correcable cuestan 1 Voltio menos (mínimo 1).' }
  };

  var MOTES = ['el Mediahostia', 'la Persiana', 'el Grifos', 'el Dospuertas', 'la Sinfrenos', 'el Tresmuelas', 'el Cuñas', 'la Bisagra', 'el Portazo', 'la Radiadora'];

  /* turnos: cuántos dura la partida; vmax: tope de Voltios por turno; cierre: turno en que cae la compuerta de la esclusa */
  var TUNE = { buitre: 2, libreta: 2, nido: 2, madre: 2, fia: 4, splash: 2, burst: 7, turnos: 8, vmax: 6, cierre: 5, mazo: 12, kilo: 2, dosisFinal: 4, chute: 2, chuteMax: 1, animo: 1 };

  /* texto corto de cada carta (el largo sale con la lupa) y «rival» dicho de forma que valga para los dos bandos */
  var CORTA = { "novato": "Si muere: da 2 Voltios extra el turno siguiente, en vez de 1.", "malnegocio": "Mientras esté: el otro bando no puede tocar a las cartas de su bando de aquí.", "buitres": "Gana 2 de fuerza cada vez que muere una carta, la que sea.", "perro": "Al acabar el turno: se muda al sitio donde su bando va más flojo.", "libreta": "Vale 2 más de fuerza por cada carta muerta de su bando.", "jeta": "Al entrar: se trae aquí a la carta más fuerte de su bando.", "sobrevoltado": "Al acabar el turno: quita 1 de fuerza a una carta de aquí, al azar.", "fiador": "Al entrar: da 4 de fuerza a la más fuerte de su bando de aquí. Cuesta 1 Voltio el turno siguiente.", "apoderado": "Al entrar: vende a una carta de su bando. Muere, y Tony gana el doble de su fuerza.", "subastador": "Al entrar: mata a la más floja del otro bando de aquí, si tiene fuerza 3 o menos. Da 1 Voltio extra el turno siguiente.", "veterana": "Al entrar: echa a otro sitio a la más fuerte del otro bando de aquí.", "nido": "Vale 2 más de fuerza por cada otra carta de su bando en la mesa.", "puri": "Cada vez que muere una carta de su bando, se roba una carta del mazo.", "chato": "Al entrar: devuelve aquí a la última muerta de su bando, con fuerza 1.", "mudanzas": "Gana 2 de fuerza cada vez que una carta de su bando cambia de sitio.", "blas": "Al acabar el turno: si aquí manda el otro bando, da 1 Voltio extra el turno siguiente.", "sole": "Al acabar el turno: gana 1 de fuerza si su bando manda aquí.", "kilo": "Al entrar: gana 2 de fuerza por cada carta muerta en la partida.", "orquillo": "Gana 2 de fuerza cada vez que muere aquí una carta del otro bando.", "cobrador": "Mientras esté: al otro bando le cuesta 1 Voltio más bajar aquí.", "estiron": "Al acabar el turno: gana 1 de fuerza. Si llega a 7, revienta: muere y quita 2 de fuerza a todas las cartas de aquí.", "rapero": "Mientras esté: los otros Orcos de su bando de aquí valen 1 más de fuerza.", "carne": "Mientras esté: cada carta del otro bando que entre aquí después pierde 1 de fuerza.", "saltadientes": "Al entrar: quita 2 de fuerza a la más floja del otro bando de aquí. Si la mata, gana 2.", "muro": "La dosis: cuesta 1 Voltio cada turno. Si no se paga, revienta.", "velatorio": "Cada vez que muere un Orco de su bando, los demás ganan 1 de fuerza.", "cazador": "Al entrar: mata a la más floja del otro bando de toda la mesa, si tiene fuerza 3 o menos.", "vigas": "La dosis: cuesta 1 Voltio cada turno. Si no se paga, revienta.", "madre": "Vale 2 más de fuerza por cada otro Orco de su bando de aquí.", "termostato": "Al entrar: quita 1 de fuerza a todas las cartas del otro bando.", "jessi": "Mientras esté: el Tabique y el Mueve-vigas no cuestan Voltios de dosis.", "pintada": "Mientras esté: los Orcos de su bando de los otros sitios valen 1 más de fuerza.", "zapas": "Mientras esté: el otro bando no baja aquí cartas de coste 2 o menos.", "sacudidas": "Al entrar: quita 2 de fuerza a la más fuerte del otro bando de aquí y se los queda.", "bidon": "Al acabar el turno: quita 1 de fuerza a cada carta del otro bando de aquí.", "familia": "Al entrar: da 1 de fuerza a cada otro Orco de su bando." };
  /* el nombre que se usa en todas partes es el apodo (El Fiador, La Apostadora): es lo que pone en la carta pequeña
     y lo que se busca con la mirada. El nombre entero (Arturo el Fiador) queda para la carta en grande. */
  var APODO = { jeta: 'El Salpicaduras', sobrevoltado: 'El Sobrevoltado', saltadientes: 'El Saltadientes', vigas: 'El Mueve-vigas', velatorio: 'La del velatorio', orquillo: 'El Orquillo',
    veterana: 'La Camarera', madre: 'La Madre', termostato: 'El Termostato', pintada: 'La Pintada', zapas: 'Las Zapatillas', bidon: 'El Bidón' };
  var MINI = { apoderado: 'Tony el Rata', nido: 'Todo el Nido', velatorio: 'Velatorio' };
  var pares = [], machos = [];
  Object.keys(CARDS).forEach(function (k) {
    var c = CARDS[k];
    if (!CORTA[k]) throw new Error('falta el texto corto de ' + k);
    c.full = c.name; if (APODO[k]) c.short = APODO[k]; c.name = c.short;
    c.mini = MINI[k] || c.short.replace(/^(El|La|Las|Los) /, '');
    if (c.full !== c.name) pares.push([c.full, c.name]);
    if (/^El /.test(c.name)) machos.push(c.name.slice(3).replace(/[-]/g, '\\-'));
  });
  pares.sort(function (x, y) { return y[0].length - x[0].length; });
  var reA = new RegExp('(^|[\\s(«¿¡])(a|de|A|De) El (' + machos.join('|') + ')(?![\\wáéíóúñ])', 'g');
  function apoda(t) {
    t = String(t == null ? '' : t).split('Loli, la camarera, ').join('La Camarera ').split('Chelo, la del velatorio, ').join('La del velatorio ');
    for (var i = 0; i < pares.length; i++) if (t.indexOf(pares[i][0]) >= 0) t = t.split(pares[i][0]).join(pares[i][1]);
    return t.replace(reA, function (m, pre, prep, n) { return pre + (prep === 'a' ? 'al ' : prep === 'de' ? 'del ' : prep === 'A' ? 'Al ' : 'Del ') + n; });
  }
  Object.keys(CARDS).forEach(function (k) {
    CARDS[k].corta = apoda(CORTA[k]);
    CARDS[k].rule = apoda(CARDS[k].rule.replace(/Las cartas del rival/g, 'Las cartas del otro bando').replace(/cartas rivales/g, 'cartas del otro bando').replace(/carta rival/g, 'carta del otro bando').replace(/Al rival/g, 'Al otro bando').replace(/el rival/g, 'el otro bando'));
  });
  var DATA = { CARDS: CARDS, DECKS: DECKS, FACTIONS: FACTIONS, SITES: SITES, MOTES: MOTES, TUNE: TUNE, apoda: apoda };
  if (typeof module === 'object' && module.exports) module.exports = DATA; else root.RN_DATA = DATA;
})(typeof self !== 'undefined' ? self : this);
