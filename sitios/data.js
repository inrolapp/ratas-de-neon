/* Ratas de Neón, el juego de cartas. Prototipo 0.23: cartas, sitios y textos.
   Todo lo de este archivo es propuesta de trabajo: números y textos se cambian aquí. */
(function (root) {
  var CARDS = {
    /* ---------- CORRECABLES y las piltrafas que les deben dinero ---------- */
    novato: { fac: 'C', who: 'Piltrafa de barrio', name: 'Lolo el Pagaré', short: 'El Pagaré', cost: 1, pow: 2,
      tag: 'Si muere: +2 Voltios',
      flavor: 'Debe más de lo que pesa. Vivo es un gasto. Muerto, por fin rinde.' },
    malnegocio: { fac: 'C', who: 'Piltrafa de barrio', name: 'Nicanor el Nadie', short: 'El Nadie', cost: 1, pow: 1,
      tag: 'Protege a los tuyos',
      flavor: 'Tan poca cosa que gastar una bala a su lado es perder dinero. Esa es toda su técnica.' },
    buitres: { fac: 'C', who: 'Correcable', name: 'Roña el Buitre', short: 'El Buitre', cost: 2, pow: 1,
      tag: '+2 por cada muerto',
      flavor: 'No mata a nadie. Tiene paciencia y sabe dónde cae cada uno.' },
    perro: { fac: 'C', who: 'Perro de hojalata', name: 'El Revisor', short: 'El Revisor', cost: 2, pow: 4,
      tag: 'Se muda él solo',
      flavor: 'Un hojalata robado al Sindicato y reprogramado. Obedece. A su manera.' },
    libreta: { fac: 'C', who: 'Correcable', name: 'Trini la Cuentas', short: 'La Cuentas', cost: 2, pow: 1,
      tag: '+2 por muerto tuyo',
      flavor: 'Lleva la libreta. Nombre, cifra y fecha. Cada tachón es uno que no tuvo tiempo de pagar.' },
    jeta: { fac: 'C', who: 'Correcable', name: 'Chispa el Salpicaduras', short: 'Salpicaduras', cost: 2, pow: 3, ord: 5,
      tag: 'Trae a tu más fuerte',
      flavor: 'Te lleva a donde haga falta. El barro va incluido en el precio.' },
    sobrevoltado: { fac: 'C', who: 'Correcable', name: 'Rayo el Sobrevoltado', short: 'Rayo', cost: 3, pow: 7,
      tag: 'Escupe ácido al azar',
      flavor: 'Ojos rojos, implantes al doble y la boca hecha un cenicero.' },
    fiador: { fac: 'C', who: 'Correcable', name: 'Arturo el Fiador', short: 'El Fiador', cost: 3, pow: 3, ord: 8,
      tag: 'Fía +5 y te lo cobra',
      flavor: 'Aquí ningún trato es para perder. El suyo, menos.' },
    apoderado: { fac: 'C', who: 'Correcable', name: 'Tony el Rata', short: 'Tony el Rata', cost: 4, pow: 4, ord: 9,
      tag: 'Vende a uno de los tuyos',
      flavor: 'Vendería a su madre por dos metidas de Voltio barato.' },
    subastador: { fac: 'C', who: 'Correcable', name: 'Ojo el Tasador', short: 'El Tasador', cost: 4, pow: 6, ord: 6,
      tag: 'Remata y cobra',
      flavor: 'El implante, el arma, la moto. A veces antes de que termine de morirse.' },
    veterana: { fac: 'C', who: 'Correcable', name: 'Loli, la camarera', short: 'La camarera', cost: 5, pow: 8, ord: 6,
      tag: 'Echa a su más fuerte',
      flavor: 'Tira cañas con un brazo y borrachos con el otro.' },
    nido: { fac: 'C', who: 'Correcables', name: 'Todo el Nido te debe', short: 'Todo el Nido', cost: 6, pow: 5,
      tag: '+1 por carta tuya',
      flavor: 'Una panda de colgados para quienes la velocidad es una religión y el casco, una opinión.' },

    puri: { fac: 'C', who: 'Piltrafa de barrio', name: 'Puri la Viuda', short: 'La Viuda', cost: 2, pow: 4,
      tag: 'Muere uno tuyo: robas',
      flavor: 'Cobra por todos sus difuntos. Va por el cuarto marido.' },
    chato: { fac: 'C', who: 'Correcable', name: 'Chato el Remiendos', short: 'El Remiendos', cost: 3, pow: 5, ord: 7,
      tag: 'Devuelve a un muerto',
      flavor: 'Lo recoge antes de que llegue La Cepa. Lo que le falte, se lo grapa.' },
    mudanzas: { fac: 'C', who: 'Correcable', name: 'Rula la Mudanzas', short: 'La Mudanzas', cost: 2, pow: 4,
      tag: '+2 si alguien se muda',
      flavor: 'Cobra por kilómetro. El destino le da igual.' },
    blas: { fac: 'C', who: 'Correcable', name: 'Blas el Recibos', short: 'El Recibos', cost: 3, pow: 6,
      tag: 'Si pierdes aquí, cobras',
      flavor: 'Si mandas tú, pagas tú. Así de fácil se lo explica.' },
    sole: { fac: 'C', who: 'Correcable', name: 'Sole la Apostadora', short: 'La Apostadora', cost: 2, pow: 4,
      tag: 'Crece si mandas aquí',
      flavor: 'Solo apuesta a caballo ganador. Luego dice que lo sabía.' },
    kilo: { fac: 'C', who: 'Correcable', name: 'Kika la Desguaces', short: 'La Desguaces', cost: 5, pow: 5, ord: 7,
      tag: '+2 por cada muerto',
      flavor: 'Para ella un muerto es un despiece con papeleo.' },

    /* ---------- ORCOS ---------- */
    orquillo: { fac: 'O', who: 'Orco', name: 'Orquillo sin nombre', short: 'Orquillo', cost: 1, pow: 2,
      tag: '+2 si muere un enemigo aquí',
      flavor: 'Para ser adulto hay que ganarse un nombre de respeto. Luego el nombre es el que es.' },
    cobrador: { fac: 'O', who: 'Orco', name: 'Moncho el Peajes', short: 'El Peajes', cost: 1, pow: 2,
      tag: 'Al enemigo le cuesta 1 más',
      flavor: 'No hay cartel, no hay tarifa y no hay recibo. Hay él.' },
    estiron: { fac: 'O', who: 'Orco', name: 'Kevin el Estirón', short: 'El Estirón', cost: 2, pow: 2,
      tag: 'Crece. A 7, revienta',
      flavor: 'El cuerpo no les para de crecer. A este nadie le ha pagado la inyección.' },
    rapero: { fac: 'O', who: 'Orco', name: 'Bombo el Tuberías', short: 'El Tuberías', cost: 2, pow: 4,
      tag: '+1 a las tuyas de aquí',
      flavor: 'Clank, clank, boom. Significa que el barrio está despierto.' },
    carne: { fac: 'O', who: 'Orco de color carne', name: 'El Carnes', short: 'El Carnes', cost: 2, pow: 2,
      tag: 'El enemigo entra con −1',
      flavor: 'Los suyos se ríen de él. Ellos pueden. Tú no.' },
    saltadientes: { fac: 'O', who: 'Orco', name: 'Chema el Saltadientes', short: 'Saltadientes', cost: 3, pow: 5, ord: 6,
      tag: '−2 al más flojo',
      flavor: 'Si te pones chulo te saltan los dientes por diversión. Este los colecciona.' },
    muro: { fac: 'O', who: 'Orco', name: 'Ramón el Tabique', short: 'El Tabique', cost: 3, pow: 9, dosis: true,
      tag: 'Dosis: −1 Voltio por turno',
      flavor: 'Decide en dos segundos si le sales más rentable vivo o muerto.' },
    velatorio: { fac: 'O', who: 'Orca', name: 'Chelo, la del velatorio', short: 'La Chelo', cost: 3, pow: 3,
      tag: 'Muere una tuya: +1 a todas',
      flavor: 'Los Orcos no entregan a sus muertos. Los lloran, los entierran y luego van a por ti.' },
    cazador: { fac: 'O', who: 'Orco', name: 'Rubén el Deportista', short: 'El Deportista', cost: 4, pow: 6, ord: 6,
      tag: 'Mata al más flojo',
      flavor: 'Si corres, te cazan por deporte. Si no corres también, pero se aburren antes.' },
    vigas: { fac: 'O', who: 'Orco', name: 'Benito el Mueve-vigas', short: 'Mueve-vigas', cost: 5, pow: 13, dosis: true,
      tag: 'Dosis: −1 Voltio por turno',
      flavor: 'Sujeta el techo de media Colmena. Lo sabe. Te lo recuerda.' },
    madre: { fac: 'O', who: 'Orca', name: 'La madre de la Familia', short: 'La madre', cost: 4, pow: 5,
      tag: '+2 por cada tuya de aquí',
      flavor: 'La Familia se hereda por la madre. Las hostias, también.' },
    termostato: { fac: 'O', who: 'Orco', name: 'La mano en el termostato', short: 'El termostato', cost: 5, pow: 7, ord: 6,
      tag: '−1 a todos los enemigos',
      flavor: 'Ellos deciden si los de arriba duermen calentitos. Hoy han decidido que tú no.' },
    jessi: { fac: 'O', who: 'Orca', name: 'Jessi la Farmacia', short: 'La Farmacia', cost: 2, pow: 1,
      tag: 'Dosis gratis',
      flavor: 'Consigue las inyecciones de arriba. No preguntes a cambio de qué.' },
    pintada: { fac: 'O', who: 'El Bloque', name: 'La pintada de la Familia', short: 'La pintada', cost: 3, pow: 1,
      tag: '+1 a las tuyas de fuera',
      flavor: 'Donde hay pintada, hay Familia. Y donde hay Familia, tú sobras.' },
    zapas: { fac: 'O', who: 'El Bloque', name: 'Las zapatillas colgadas', short: 'Las zapatillas', cost: 1, pow: 1,
      tag: 'Veta cartas baratas',
      flavor: 'Eran de alguien. Ese alguien ya no las necesita.' },
    sacudidas: { fac: 'O', who: 'Orca', name: 'Toñi la Sacudidas', short: 'La Sacudidas', cost: 3, pow: 2, ord: 6,
      tag: 'Roba 2 de fuerza',
      flavor: 'Te pone boca abajo y espera a ver qué cae.' },
    bidon: { fac: 'O', who: 'El Bloque', name: 'El bidón de la esquina', short: 'El bidón', cost: 4, pow: 3,
      tag: 'Quema enemigos: −1',
      flavor: 'Calienta al barrio y a quien se arrime sin permiso.' },
    familia: { fac: 'O', who: 'Orcos', name: 'La Familia entera', short: 'La Familia', cost: 6, pow: 6, ord: 6,
      tag: '+1 a todas las tuyas',
      flavor: 'No vienen a hablar. Hablar ya se habló.' },

    /* ---------- AETHER ---------- */
    paseo: { fac: 'A', who: 'Aether', name: "El de la cara de paseo", short: "El de la cara de paseo", cost: 1, pow: 3,
      tag: "Si muere, robas",
      flavor: "Baja por vicio, con una cara fea de diseño. Se le pilla porque da las gracias." },
    mudado: { fac: 'A', who: 'Aether', name: "El que se mudó", short: "El que se mudó", cost: 1, pow: 2,
      tag: "Nadie puede tocarle",
      flavor: "Dice que viene de arriba. En su bar le piden que lo cuente otra vez, para echarse unas risas." },
    catador: { fac: 'A', who: 'Aether', name: "El Catador", short: "El Catador", cost: 1, pow: 1,
      tag: "+2 por carta enemiga aquí",
      flavor: "Sobaco de la Colmena, casco de motero, portal meado. Distingue el barrio." },
    miron: { fac: 'A', who: 'Aether', name: "El Mirón", short: "El Mirón", cost: 2, pow: 2,
      tag: "Ve 2 cartas de la mano enemiga",
      flavor: "Lleva veinte años dentro del mismo motero. Sabe cómo ronca y qué canta borracho." },
    piropo: { fac: 'A', who: 'Aether', name: "«Te veo descansada»", short: "«Te veo descansada»", cost: 2, pow: 2,
      tag: "−2 a la carta más cara de aquí",
      flavor: "Arriba nadie levanta la voz. Se destrozan con piropos." },
    caldera: { fac: 'A', who: 'Aether', name: "El del Departamento de la Caldera", short: "El del Departamento de la Caldera", cost: 2, pow: 5,
      tag: "No hace nada",
      flavor: "A los suyos los echaron a patadas hace generaciones. Nadie ha avisado al departamento." },
    prueba: { fac: 'A', who: 'Aether', name: "El de la prueba", short: "El de la prueba", cost: 2, pow: 2,
      tag: "Cada turno: +2 o −1, a suertes",
      flavor: "Estrena un implante sin probar. Si funciona, lo venden. Si no, lo subastan por piezas." },
    manten: { fac: 'A', who: 'Aether', name: "La de Mantenimiento", short: "La de Mantenimiento", cost: 3, pow: 4,
      tag: "−1 a un sitio entero",
      flavor: "Mira qué zona se ha ido de madre, corta y pide disculpas por las molestias." },
    ascenso: { fac: 'A', who: 'Aether', name: "El del Ascenso", short: "El del Ascenso", cost: 3, pow: 3,
      tag: "Se lleva a una carta floja",
      flavor: "«Mi primo subió en el Ascenso. De eso hace once años. Digo yo que estará liado.»" },
    escudo: { fac: 'A', who: 'Aether', name: "El Escudo", short: "El Escudo", cost: 3, pow: 4, come: true,
      tag: "Protege la fuerza. Come Voltio",
      flavor: "Para balas, no para siempre: come Voltio a lo bestia." },
    agua: { fac: 'A', who: 'Aether', name: "La del agua limpia", short: "La del agua limpia", cost: 3, pow: 2,
      tag: "+1 Voltio cada turno",
      flavor: "El agua limpia no llueve. Se trafica." },
    rifle: { fac: 'A', who: 'Aether', name: "La del rifle voltaico", short: "La del rifle voltaico", cost: 4, pow: 4,
      tag: "−4 a la más fuerte de aquí",
      flavor: "Un chasquido azul y casi sin ruido. Fríe todo lo que lleves enchufado." },
    holo: { fac: 'A', who: 'Aether', name: "El Holotraje", short: "El Holotraje", cost: 4, pow: 5,
      tag: "No pierde fuerza",
      flavor: "A uno de Aether se le reconoce bajo la lluvia porque está seco." },
    noche: { fac: 'A', who: 'Aether', name: "La Noche Colmena", short: "La Noche Colmena", cost: 4, pow: 9,
      tag: "Cesa tu carta más floja",
      flavor: "Se visten de pobres y apagan la ventilación veinte minutos. Se mean de risa. El año pasado cesaron tres." },
    trato: { fac: 'A', who: 'Aether', name: "El del trato con sonrisa", short: "El del trato con sonrisa", cost: 5, pow: 5,
      tag: "Cierra un trato: mata mañana",
      flavor: "Te sonríe, cierra un trato contigo y ya estás muerto. Huele a perfume caro." },
    orconuevo: { fac: 'A', who: 'Aether', name: "El Orco nuevo", short: "El Orco nuevo", cost: 5, pow: 10,
      tag: "Sin dosis",
      flavor: "Uno que obedece. Los otros Orcos no saben que existe." },
    fregonas: { fac: 'A', who: 'Aether', name: "Los Fregonas", short: "Los Fregonas", cost: 6, pow: 6,
      tag: "Limpian un sitio entero",
      flavor: "Armadura blanca, casco cerrado y música de ascensor. Después huele a limón." },
    primeros: { fac: 'A', who: 'Aether', name: "Uno de los Primeros", short: "Uno de los Primeros", cost: 6, pow: 7,
      tag: "+1 por cada carta enemiga",
      flavor: "Se acuerda del sol. Todas las mañanas pregunta qué tiempo hace." }
  };

  var DECKS = {
    C: ['novato', 'malnegocio', 'buitres', 'perro', 'libreta', 'jeta', 'sobrevoltado', 'fiador', 'apoderado', 'subastador', 'veterana', 'nido', 'puri', 'chato', 'mudanzas', 'blas', 'sole', 'kilo'],
    A: ['paseo', 'mudado', 'catador', 'miron', 'piropo', 'caldera', 'prueba', 'manten', 'ascenso', 'escudo', 'agua', 'rifle', 'holo', 'noche', 'trato', 'orconuevo', 'fregonas', 'primeros'],
    O: ['orquillo', 'cobrador', 'estiron', 'rapero', 'carne', 'saltadientes', 'muro', 'velatorio', 'cazador', 'vigas', 'madre', 'termostato', 'jessi', 'pintada', 'zapas', 'sacudidas', 'bidon', 'familia']
  };

  var FACTIONS = {
    C: { name: 'Correcables', lema: 'Nosotros', art: 'apoderado',
      blurb: 'Baratos, rápidos y con media torre debiéndoles algo. Sacan tajada de cada muerto. Sobre todo de los suyos.' },
    O: { name: 'Orcos', lema: 'Los del Bloque', art: 'saltadientes',
      blurb: 'Paredes con gorra. Pegan más que nadie, pero a los gordos hay que pagarles la dosis o revientan.' },
    A: { name: 'Aether', los: 'los de Aether', otros: 'los otros de Aether', lema: 'Los de Arriba', art: 'fregonas',
      blurb: 'Pocos, caros y limpios. Saben qué llevas en la mano, castigan desde lejos y, si hace falta, mandan a los Fregonas.' }
  };

  var SITES = {
    zoco: { name: 'El Zoco de Pólvora', brief: 'Aquí no muere nadie, y ninguna carta quita fuerza a otra',
      rule: 'Aquí no muere nadie, y ninguna carta le quita fuerza a otra. Se miran mal y ya. Lo que cobran las reglas sí se paga: el sobrevoltaje del último turno y la dosis del último turno quitan fuerza igual, pero nadie baja de fuerza 1.' },
    picadora: { name: 'La Picadora', brief: 'Cada turno muere la carta más floja, si hay de los dos',
      rule: 'Al acabar cada turno, si hay cartas de los dos, la más floja de todo el sitio se va por los rodillos, sea de quien sea. Si hay empate, una al azar.' },
    esclusa: { name: 'Esclusa del Sindicato', brief: 'Entrar cuesta 1 Voltio más. Cierra tras el turno 5',
      rule: 'Tarifa: bajar aquí cuesta 1 Voltio más. Al acabar el turno 5 cae la compuerta y ya no entra ni sale nadie.' },
    bloque: { name: 'El Bloque', brief: 'Entrar con fuerza 2 o menos es morir. Los Orcos, no',
      rule: 'La carta que entre con fuerza 2 o menos, muere al entrar. A las cartas de los Orcos no les pasa: están en su casa.' },
    sumidero: { name: 'El Sumidero', brief: 'Cada turno: −1 de fuerza a la más fuerte de cada bando',
      rule: 'Nube de esporas: al acabar cada turno, −1 de fuerza a la carta más fuerte de cada bando.' },
    nutri: { name: 'Planta de Nutri-Pasta', brief: '+1 de fuerza a cada carta por cada muerto',
      rule: 'Está hecha de muertos: cada carta de aquí tiene +1 de fuerza por cada carta que haya muerto en esta manga, tuya o del rival.' },
    muelles: { name: 'Muelles de Aether', brief: 'Solo cartas de coste 3 o más',
      rule: 'Solo entran cartas de coste 3 o más (el coste que pone en la carta). Los pobres, por la puerta de servicio. No hay puerta de servicio.' },
    pozo: { name: 'Un pozo', brief: 'Manda quien MENOS fuerza tenga',
      rule: 'Aquí manda quien MENOS fuerza sume, pero hace falta tener al menos una carta: si solo uno tiene cartas, manda ese. Los demás pesaban demasiado, y el suelo no tiene obligación de estar.' },
    tolva: { name: 'El puesto de La Cepa', brief: 'Aquí cada muerto se paga doble',
      rule: 'Aquí no se tira nada: por cada carta que muera aquí, La Cepa paga el doble: +2 Voltios el turno siguiente, en vez de +1. Por las cartas de los Orcos no paga: no entregan a sus muertos.' },
    nido: { name: 'El Nido', brief: 'Los Correcables cuestan 1 Voltio menos (mínimo 1)',
      rule: 'Aquí fían a los suyos: todas las cartas del mazo de los Correcables cuestan 1 Voltio menos, piltrafas de barrio incluidas. Ninguna baja de 1 Voltio: las que ya cuestan 1 se quedan igual.' }
  };

  var MOTES = ['el Mediahostia', 'la Persiana', 'el Grifos', 'el Dospuertas', 'la Sinfrenos', 'el Tresmuelas', 'el Cuñas', 'la Bisagra', 'el Portazo', 'la Radiadora'];

  /* turnos: cuántos dura la partida; vmax: tope de Voltios por turno; cierre: turno en que cae la compuerta de la esclusa */
  var TUNE = { guarda: 1, fregUlt: 2, tonyCap: 8, miron: 2, rifle: 4, lavado: 0, catador: 2, tramos: 1, curva: 1, zocoPaz: 1, buitre: 2, libreta: 2, nido: 1, madre: 2, fia: 5, splash: 2, burst: 7, turnos: 8, vmax: 6, cierre: 5, mazo: 12, kilo: 2, dosisFinal: 4, chute: 2, chuteMax: 1, animo: 1 };

  /* texto corto de cada carta (el largo sale con la lupa) y «rival» dicho de forma que valga para los dos bandos */
  /* lo que hace cada carta: dicho para ti cuando es tuya, dicho para ti cuando es del rival, y la letra pequeña */
  var TEXTO = {"paseo": ["Si muere: *robas una carta*.", "Si muere: {R} *roban una carta*.", "Consta como «baja voluntaria»: arriba mandan a otro."], "mudado": ["Las cartas de {R} *no pueden tocarle*: ni quitarle fuerza, ni matarle, ni echarle.", "Tus cartas *no pueden tocarle*: ni quitarle fuerza, ni matarle, ni echarle.", "Lo toman por un chiflado. Las normas de los sitios sí le afectan."], "catador": ["*+2 de fuerza* por cada *carta de {R}* que haya en su sitio.", "*+2 de fuerza* por cada *carta tuya* que haya en su sitio.", ""], "miron": ["Mientras esté en la mesa: *ves las 2 cartas más caras* de la mano de {R}.", "Mientras esté en la mesa: {R} *ven tus 2 cartas más caras*.", "Las cartas que ve llevan un ojo."], "piropo": ["Al entrar: *−2 de fuerza* a la *carta más cara de {R}* en este sitio.", "Al entrar: *−2 de fuerza* a *tu carta más cara* de este sitio.", "La más cara es la que más Voltios cuesta. Si empatan, la más fuerte."], "caldera": ["*No hace nada.* Sigue mandando turnos a los Orcos.", "*No hace nada.* Sigue mandando turnos a los Orcos.", ""], "prueba": ["Cada turno, a suertes: *+2 de fuerza* o *−1 de fuerza*.", "Cada turno, a suertes: *+2 de fuerza* o *−1 de fuerza*.", "Lleva un implante sin probar."], "manten": ["Al entrar: *−1 de fuerza a todas las cartas* del sitio donde más fuerza tengan {R}. A las tuyas también.", "Al entrar: *−1 de fuerza a todas las cartas* del sitio donde más fuerza tengas. A las de {R} también.", "Disculpen las molestias."], "ascenso": ["Al entrar: *se lleva* a la *carta más floja de {R}* de este sitio, si tiene fuerza 3 o menos.", "Al entrar: *se lleva* a *tu carta más floja* de este sitio, si tiene fuerza 3 o menos.", "No muere: desaparece, y nadie cobra por ella."], "escudo": ["Mientras esté aquí: las cartas de {R} *no pueden quitar fuerza* a las tuyas de este sitio. *Pagas 1 Voltio cada turno* o se apaga.", "Mientras esté aquí: tus cartas *no pueden quitar fuerza* a las de {R} de este sitio. {R} *pagan 1 Voltio cada turno* o se apaga.", "Se cobra solo al empezar el turno. Si no hay Voltio, muere. Matar y echar sí se puede."], "agua": ["Cada turno: *+1 Voltio* para ti.", "Cada turno: *+1 Voltio* para {R}.", "En el último turno ya no cobra."], "rifle": ["Al entrar: *−4 de fuerza* a la *carta más fuerte de {R}* en este sitio.", "Al entrar: *−4 de fuerza* a *tu carta más fuerte* de este sitio.", ""], "holo": ["*No pierde fuerza*: ni por cartas ni por sitios.", "*No pierde fuerza*: ni por cartas ni por sitios.", "El sobrevoltaje del último turno sí le quita."], "noche": ["Al entrar: *cesa tu carta más floja* de la mesa.", "Al entrar: *cesa la carta más floja de {R}* de la mesa.", "Cesar es morir: La Cepa la paga como a cualquier muerto."], "trato": ["Al entrar: *cierra un trato* con la *carta más fuerte de {R}* en este sitio: muere al acabar el turno siguiente.", "Al entrar: *cierra un trato* con *tu carta más fuerte* de este sitio: muere al acabar el turno siguiente.", "En el último turno no hace nada."], "orconuevo": ["*No hace nada más.* Obedece y no pide dosis.", "*No hace nada más.* Obedece y no pide dosis.", ""], "fregonas": ["Al entrar: *desaparecen todas las demás cartas* de este sitio, también las tuyas. En el último turno, *solo las 2 más fuertes de cada bando*.", "Al entrar: *desaparecen todas las demás cartas* de este sitio, también las de {R}. En el último turno, *solo las 2 más fuertes de cada bando*.", "El Lavado no deja cuerpo: no cuentan como muertos y nadie cobra. En el último turno no les da tiempo a limpiar del todo."], "primeros": ["*+1 de fuerza* por cada *carta de {R}* que haya en la mesa.", "*+1 de fuerza* por cada *carta tuya* que haya en la mesa.", ""], "novato": ["Si muere: La Cepa te paga *+2 Voltios*, en vez de +1.", "Si muere: La Cepa paga a {R} *+2 Voltios*, en vez de +1.", ""], "malnegocio": ["Mientras esté aquí: las cartas de {R} *no pueden tocar a las tuyas* de este sitio: ni quitarles fuerza, ni matarlas, ni echarlas.", "Mientras esté aquí: tus cartas *no pueden tocar a las de {R}* de este sitio: ni quitarles fuerza, ni matarlas, ni echarlas.", "Las normas de los sitios sí les afectan."], "buitres": ["*+2 de fuerza* cada vez que *muere una carta*, de quien sea.", "*+2 de fuerza* cada vez que *muere una carta*, de quien sea.", "Da igual en qué sitio muera."], "perro": ["Cada turno: *se muda él solo* al sitio donde menos fuerza tengas.", "Cada turno: *se muda él solo* al sitio donde menos fuerza tengan {R}.", "Si ya está en ese sitio, se queda."], "libreta": ["*+2 de fuerza* por cada *carta tuya muerta*.", "*+2 de fuerza* por cada *carta muerta de {R}*.", "Cuentan las muertas en esta manga."], "jeta": ["Al entrar: *se trae* a este sitio a *tu carta más fuerte* de otro sitio.", "Al entrar: *se trae* a este sitio a *la carta más fuerte de {R}* de otro sitio.", "Si hay empate, elige quien la baja."], "sobrevoltado": ["Cada turno: *−1 de fuerza* a *una carta al azar* de su sitio. Puede ser de cualquiera, también él mismo.", "Cada turno: *−1 de fuerza* a *una carta al azar* de su sitio. Puede ser de cualquiera, también él mismo.", "En el Zoco solo se la quita a sí mismo."], "fiador": ["Al entrar: *+5 de fuerza* a tu otra carta más fuerte de este sitio. El turno siguiente *pagas 1 Voltio*.", "Al entrar: *+5 de fuerza* a la otra carta más fuerte de {R} en este sitio. El turno siguiente {R} *pagan 1 Voltio*.", "En el último turno no se paga. Si hay empate, elige quien la baja."], "apoderado": ["Al entrar: *vende a una carta tuya* de la mesa, la que elijas. Esa carta muere y Tony gana *el doble de su fuerza*, como mucho *+8*.", "Al entrar: *vende a una carta de {R}* de la mesa. Esa carta muere y Tony gana *el doble de su fuerza*, como mucho *+8*.", "Si no se elige, vende a la más floja. En el Zoco no puede vender: allí no muere nadie."], "subastador": ["Al entrar: *mata* a la carta más floja de {R} en este sitio, si tiene *fuerza 3 o menos*. Si la mata, cobras +1 Voltio.", "Al entrar: *mata* a tu carta más floja de este sitio, si tiene *fuerza 3 o menos*. Si la mata, {R} cobran +1 Voltio.", "Si hay empate, elige quien la baja."], "veterana": ["Al entrar: *echa* de este sitio a *la carta más fuerte de {R}*. Acaba en otro sitio, al azar.", "Al entrar: *echa* de este sitio a *tu carta más fuerte*. Acaba en otro sitio, al azar.", "Si no hay hueco en otro sitio, no la echa. Si hay empate, elige quien la baja."], "nido": ["*+1 de fuerza* por cada *otra carta tuya* que haya en la mesa.", "*+1 de fuerza* por cada *otra carta de {R}* que haya en la mesa.", ""], "puri": ["Cada vez que muere una carta tuya, *robas una carta*.", "Cada vez que muere una carta de {R}, *roban una carta*.", ""], "chato": ["Al entrar: *devuelve* a este sitio *tu última carta muerta*, con fuerza 1.", "Al entrar: *devuelve* a este sitio *la última carta muerta de {R}*, con fuerza 1.", "Si en el sitio ya hay cuatro, no devuelve a nadie."], "mudanzas": ["*+2 de fuerza* cada vez que otra carta tuya *cambia de sitio*.", "*+2 de fuerza* cada vez que otra carta de {R} *cambia de sitio*.", ""], "blas": ["Cada turno: cobras *+1 Voltio* si en su sitio *mandan {R}*.", "Cada turno: {R} cobran *+1 Voltio* si en su sitio *mandas tú*.", "En el último turno ya no cobra."], "sole": ["Cada turno: *+1 de fuerza* si *mandas en su sitio*.", "Cada turno: *+1 de fuerza* si *{R} mandan en su sitio*.", ""], "kilo": ["Al entrar: *+2 de fuerza* por cada *carta muerta*, de quien sea.", "Al entrar: *+2 de fuerza* por cada *carta muerta*, de quien sea.", "Cuentan las muertas en esta manga."], "orquillo": ["*+2 de fuerza* cada vez que *muere* en su sitio una carta de {R}.", "*+2 de fuerza* cada vez que *muere* en su sitio una carta tuya.", ""], "cobrador": ["Mientras esté aquí: a {R} les cuesta *1 Voltio más* bajar cartas a este sitio.", "Mientras esté aquí: te cuesta *1 Voltio más* bajar cartas a este sitio.", ""], "estiron": ["Cada turno: *+1 de fuerza*. Si llega a 7, *revienta*.", "Cada turno: *+1 de fuerza*. Si llega a 7, *revienta*.", "Al reventar muere: −2 de fuerza a todas las cartas de su sitio, también a las de su bando, y +1 de fuerza a las cartas de su bando de los otros sitios. En el Zoco no revienta: allí no muere nadie."], "rapero": ["Mientras esté aquí: *+1 de fuerza* a *tus otras cartas de este sitio*.", "Mientras esté aquí: *+1 de fuerza* a *las otras cartas de {R}* en este sitio.", ""], "carne": ["Mientras esté aquí: las cartas de {R} *entran* a este sitio *con −1 de fuerza*.", "Mientras esté aquí: tus cartas *entran* a este sitio *con −1 de fuerza*.", "En el Zoco no quita fuerza a nadie."], "saltadientes": ["Al entrar: *−2 de fuerza* a la *carta más floja de {R}* en este sitio. Si la mata, él se lleva +2 de fuerza.", "Al entrar: *−2 de fuerza* a *tu carta más floja* de este sitio. Si la mata, él se lleva +2 de fuerza.", "Si hay empate, elige quien la baja. En el Zoco no quita fuerza a nadie."], "muro": ["La dosis: *pagas 1 Voltio cada turno*. Si no puedes, *revienta*.", "La dosis: {R} *pagan 1 Voltio cada turno*. Si no pueden, *revienta*.", "Se cobra sola al empezar el turno. Al reventar muere: −2 de fuerza a todas las cartas de su sitio. Si baja en el último turno, entra con −4 de fuerza."], "velatorio": ["Cada vez que muere una carta tuya: *+1 de fuerza a las demás*.", "Cada vez que muere una carta de {R}: *+1 de fuerza a las demás*.", ""], "cazador": ["Al entrar: *mata* a la carta más floja de {R} de toda la mesa, si tiene *fuerza 3 o menos*.", "Al entrar: *mata* a tu carta más floja de toda la mesa, si tiene *fuerza 3 o menos*.", "En el Zoco no puede cazar. Si hay empate, elige quien la baja."], "madre": ["*+2 de fuerza* por cada *otra carta tuya de su sitio*.", "*+2 de fuerza* por cada *otra carta de {R} de su sitio*.", ""], "termostato": ["Al entrar: *−1 de fuerza* a *todas las cartas de {R}*.", "Al entrar: *−1 de fuerza* a *todas tus cartas*.", "A las cartas que estén en el Zoco, no."], "jessi": ["Mientras esté en la mesa: *no pagas la dosis* del Tabique ni la del Mueve-vigas.", "Mientras esté en la mesa: {R} *no pagan la dosis* del Tabique ni la del Mueve-vigas.", "Tampoco pierden fuerza si bajan en el último turno. Si no sale ninguno de los dos, no hace nada."], "pintada": ["Mientras esté en la mesa: *+1 de fuerza* a tus cartas de *los otros sitios*.", "Mientras esté en la mesa: *+1 de fuerza* a las cartas de {R} de *los otros sitios*.", ""], "zapas": ["Mientras estén aquí: {R} *no pueden bajar* a este sitio cartas de *coste 2 o menos*.", "Mientras estén aquí: *no puedes bajar* a este sitio cartas de *coste 2 o menos*.", ""], "sacudidas": ["Al entrar: *−2 de fuerza* a la *carta más fuerte de {R}* en este sitio. Ella se lleva +2 de fuerza.", "Al entrar: *−2 de fuerza* a *tu carta más fuerte* de este sitio. Ella se lleva +2 de fuerza.", "Si hay empate, elige quien la baja. En el Zoco no quita fuerza a nadie, y ella tampoco se lleva nada."], "bidon": ["Cada turno: *−1 de fuerza* a *cada carta de {R}* de su sitio.", "Cada turno: *−1 de fuerza* a *cada carta tuya* de su sitio.", "En el Zoco no quita fuerza a nadie."], "familia": ["Al entrar: *+1 de fuerza* a *todas tus otras cartas* de la mesa.", "Al entrar: *+1 de fuerza* a *todas las otras cartas de {R}* de la mesa.", ""], "vigas": ["La dosis: *pagas 1 Voltio cada turno*. Si no puedes, *revienta*.", "La dosis: {R} *pagan 1 Voltio cada turno*. Si no pueden, *revienta*.", "Se cobra sola al empezar el turno. Al reventar muere: −2 de fuerza a todas las cartas de su sitio. Si baja en el último turno, entra con −4 de fuerza."]};
  /* el nombre que se usa en todas partes es el apodo (El Fiador, La Apostadora): es lo que pone en la carta pequeña
     y lo que se busca con la mirada. El nombre entero (Arturo el Fiador) queda para la carta en grande. */
  var APODO = { jeta: 'El Salpicaduras', sobrevoltado: 'El Sobrevoltado', saltadientes: 'El Saltadientes', vigas: 'El Mueve-vigas', velatorio: 'La del velatorio', orquillo: 'El Orquillo',
    veterana: 'La Camarera', madre: 'La Madre', termostato: 'El Termostato', pintada: 'La Pintada', zapas: 'Las Zapatillas', bidon: 'El Bidón' };
  var MINI = { paseo: 'Cara de paseo', mudado: 'El que se mudó', piropo: 'Descansada', caldera: 'Dpto. Caldera', prueba: 'El de la prueba', manten: 'Mantenimiento', ascenso: 'Ascenso', agua: 'Agua limpia', rifle: 'Rifle voltaico', noche: 'Noche Colmena', trato: 'Trato con sonrisa', primeros: 'Primero', apoderado: 'Tony el Rata', nido: 'Todo el Nido', velatorio: 'Velatorio' };
  var pares = [], machos = [];
  Object.keys(CARDS).forEach(function (k) {
    var c = CARDS[k];
    if (!TEXTO[k]) throw new Error('falta el texto de ' + k);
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
    var t = TEXTO[k], c = CARDS[k];
    c.corta = apoda(t[0]); c.cortaR = apoda(t[1] || t[0]); c.nota = apoda(t[2] || '');
    c.rule = plano(c.corta) + (c.nota ? ' ' + c.nota : '');
  });
  /* NORMA DE LOS TEXTOS DE CARTA: tu lado es siempre «tú» y «tus cartas»; el otro lado se llama por su facción («los Orcos»), no «el rival».
     En el texto, {R} es el otro bando y lo que va entre asteriscos es lo que hay que leer de un vistazo: lo que hace la carta. */
  function plano(t) { return String(t).replace(/\*/g, '').replace(/\{R\}/g, DATA && DATA.RIV || 'los rivales'); }
  /* lo que hace la carta k, dicho para quien juega: o = 0 si es suya, 1 si es del otro bando. Con marcas (asteriscos) para la pantalla */
  function hace(k, o) { return (o === 1 ? CARDS[k].cortaR : CARDS[k].corta).replace(/\{R\}/g, DATA.RIV || 'los rivales'); }
  function haceLiso(k, o) { return hace(k, o).replace(/\*/g, ''); }
  var DATA = { CARDS: CARDS, DECKS: DECKS, FACTIONS: FACTIONS, SITES: SITES, MOTES: MOTES, TUNE: TUNE, apoda: apoda, hace: hace, haceLiso: haceLiso, plano: plano, RIV: 'los rivales' };
  if (typeof module === 'object' && module.exports) module.exports = DATA; else root.RN_DATA = DATA;
})(typeof self !== 'undefined' ? self : this);
