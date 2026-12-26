/* Ratas de Neón, el juego de cartas. Prototipo 0.16: cartas, sitios y textos.
   Todo lo de este archivo es propuesta de trabajo: números y textos se cambian aquí. */
(function (root) {
  var CARDS = {
    /* ---------- CORRECABLES y las piltrafas que les deben dinero ---------- */
    novato: { fac: 'C', who: 'Piltrafa de barrio', name: 'Lolo el Pagaré', short: 'El Pagaré', cost: 1, pow: 2,
      tag: 'Si muere: 2 Voltios',
      flavor: 'Debe más de lo que pesa. Vivo es un gasto. Muerto, por fin rinde.' },
    malnegocio: { fac: 'C', who: 'Piltrafa de barrio', name: 'Nicanor el Nadie', short: 'El Nadie', cost: 1, pow: 1,
      tag: 'Protege a los tuyos',
      flavor: 'Tan poca cosa que gastar una bala a su lado es perder dinero. Esa es toda su técnica.' },
    buitres: { fac: 'C', who: 'Correcable', name: 'Roña el Buitre', short: 'El Buitre', cost: 2, pow: 1,
      tag: '+2 por cada muerto',
      flavor: 'No mata a nadie. Tiene paciencia y sabe dónde cae cada uno.' },
    perro: { fac: 'C', who: 'Perro de hojalata', name: 'El Revisor', short: 'El Revisor', cost: 2, pow: 3,
      tag: 'Se muda él solo',
      flavor: 'Un hojalata robado al Sindicato y reprogramado. Obedece. A su manera.' },
    libreta: { fac: 'C', who: 'Correcable', name: 'Trini la Cuentas', short: 'La Cuentas', cost: 2, pow: 1,
      tag: '+2 por muerto tuyo',
      flavor: 'Lleva la libreta. Nombre, cifra y fecha. Cada tachón es uno que no tuvo tiempo de pagar.' },
    jeta: { fac: 'C', who: 'Correcable', name: 'Chispa el Salpicaduras', short: 'Salpicaduras', cost: 2, pow: 2, ord: 5,
      tag: 'Trae a tu más fuerte',
      flavor: 'Te lleva a donde haga falta. El barro va incluido en el precio.' },
    sobrevoltado: { fac: 'C', who: 'Correcable', name: 'Rayo el Sobrevoltado', short: 'Rayo', cost: 3, pow: 6,
      tag: 'Escupe ácido al azar',
      flavor: 'Ojos rojos, implantes al doble y la boca hecha un cenicero.' },
    fiador: { fac: 'C', who: 'Correcable', name: 'Arturo el Fiador', short: 'El Fiador', cost: 3, pow: 3, ord: 8,
      tag: 'Fía +4 y te lo cobra',
      flavor: 'Aquí ningún trato es para perder. El suyo, menos.' },
    apoderado: { fac: 'C', who: 'Correcable', name: 'Tony el Rata', short: 'Tony el Rata', cost: 4, pow: 4, ord: 9,
      tag: 'Vende a uno de los tuyos',
      flavor: 'Vendería a su madre por dos metidas de Voltio barato.' },
    subastador: { fac: 'C', who: 'Correcable', name: 'Ojo el Tasador', short: 'El Tasador', cost: 4, pow: 5, ord: 6,
      tag: 'Remata y cobra',
      flavor: 'El implante, el arma, la moto. A veces antes de que termine de morirse.' },
    veterana: { fac: 'C', who: 'Correcable', name: 'Loli, la camarera', short: 'La camarera', cost: 5, pow: 8, ord: 6,
      tag: 'Echa a su más fuerte',
      flavor: 'Tira cañas con un brazo y borrachos con el otro.' },
    nido: { fac: 'C', who: 'Correcables', name: 'Todo el Nido te debe', short: 'Todo el Nido', cost: 6, pow: 4,
      tag: '+2 por carta tuya',
      flavor: 'Una panda de colgados para quienes la velocidad es una religión y el casco, una opinión.' },

    puri: { fac: 'C', who: 'Piltrafa de barrio', name: 'Puri la Viuda', short: 'La Viuda', cost: 2, pow: 3,
      tag: 'Muere uno tuyo: robas',
      flavor: 'Cobra por todos sus difuntos. Va por el cuarto marido.' },
    chato: { fac: 'C', who: 'Correcable', name: 'Chato el Remiendos', short: 'El Remiendos', cost: 3, pow: 4, ord: 7,
      tag: 'Devuelve a un muerto',
      flavor: 'Lo recoge antes de que llegue La Cepa. Lo que le falte, se lo grapa.' },
    mudanzas: { fac: 'C', who: 'Correcable', name: 'Rula la Mudanzas', short: 'La Mudanzas', cost: 2, pow: 3,
      tag: '+2 si alguien se muda',
      flavor: 'Cobra por kilómetro. El destino le da igual.' },
    blas: { fac: 'C', who: 'Correcable', name: 'Blas el Recibos', short: 'El Recibos', cost: 3, pow: 5,
      tag: 'Si pierdes aquí, cobras',
      flavor: 'Si mandas tú, pagas tú. Así de fácil se lo explica.' },
    sole: { fac: 'C', who: 'Correcable', name: 'Sole la Apostadora', short: 'La Apostadora', cost: 2, pow: 3,
      tag: 'Crece si mandas aquí',
      flavor: 'Solo apuesta a caballo ganador. Luego dice que lo sabía.' },
    kilo: { fac: 'C', who: 'Correcable', name: 'Kika la Desguaces', short: 'La Desguaces', cost: 5, pow: 5, ord: 7,
      tag: '+2 por cada muerto',
      flavor: 'Para ella un muerto es un despiece con papeleo.' },

    /* ---------- ORCOS ---------- */
    orquillo: { fac: 'O', who: 'Orco', name: 'Orquillo sin nombre', short: 'Orquillo', cost: 1, pow: 2,
      tag: '+2 si muere un rival aquí',
      flavor: 'Para ser adulto hay que ganarse un nombre de respeto. Luego el nombre es el que es.' },
    cobrador: { fac: 'O', who: 'Orco', name: 'Moncho el Peajes', short: 'El Peajes', cost: 1, pow: 2,
      tag: 'Rival paga 1 más aquí',
      flavor: 'No hay cartel, no hay tarifa y no hay recibo. Hay él.' },
    estiron: { fac: 'O', who: 'Orco', name: 'Kevin el Estirón', short: 'El Estirón', cost: 2, pow: 2,
      tag: 'Crece. A 7, revienta',
      flavor: 'El cuerpo no les para de crecer. A este nadie le ha pagado la inyección.' },
    rapero: { fac: 'O', who: 'Orco', name: 'Bombo el Tuberías', short: 'El Tuberías', cost: 2, pow: 4,
      tag: '+1 a las tuyas de aquí',
      flavor: 'Clank, clank, boom. Significa que el barrio está despierto.' },
    carne: { fac: 'O', who: 'Orco de color carne', name: 'El Carnes', short: 'El Carnes', cost: 2, pow: 3,
      tag: 'Quien entra pierde 1',
      flavor: 'Los suyos se ríen de él. Ellos pueden. Tú no.' },
    saltadientes: { fac: 'O', who: 'Orco', name: 'Chema el Saltadientes', short: 'Saltadientes', cost: 3, pow: 5, ord: 6,
      tag: '−2 al más flojo',
      flavor: 'Si te pones chulo te saltan los dientes por diversión. Este los colecciona.' },
    muro: { fac: 'O', who: 'Orco', name: 'Ramón el Tabique', short: 'El Tabique', cost: 3, pow: 9, dosis: true,
      tag: 'Dosis: 1 Voltio por turno',
      flavor: 'Decide en dos segundos si le sales más rentable vivo o muerto.' },
    velatorio: { fac: 'O', who: 'Orca', name: 'Chelo, la del velatorio', short: 'La Chelo', cost: 3, pow: 3,
      tag: 'Muere una tuya: +1 a todas',
      flavor: 'Los Orcos no entregan a sus muertos. Los lloran, los entierran y luego van a por ti.' },
    cazador: { fac: 'O', who: 'Orco', name: 'Rubén el Deportista', short: 'El Deportista', cost: 4, pow: 6, ord: 6,
      tag: 'Mata al más flojo',
      flavor: 'Si corres, te cazan por deporte. Si no corres también, pero se aburren antes.' },
    vigas: { fac: 'O', who: 'Orco', name: 'Benito el Mueve-vigas', short: 'Mueve-vigas', cost: 5, pow: 13, dosis: true,
      tag: 'Dosis: 1 Voltio por turno',
      flavor: 'Sujeta el techo de media Colmena. Lo sabe. Te lo recuerda.' },
    madre: { fac: 'O', who: 'Orca', name: 'La madre de la Familia', short: 'La madre', cost: 4, pow: 5,
      tag: '+2 por cada tuya de aquí',
      flavor: 'La Familia se hereda por la madre. Las hostias, también.' },
    termostato: { fac: 'O', who: 'Orco', name: 'La mano en el termostato', short: 'El termostato', cost: 5, pow: 7, ord: 6,
      tag: '−1 a todo el rival',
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
      tag: 'Quema al rival: −1',
      flavor: 'Calienta al barrio y a quien se arrime sin permiso.' },
    familia: { fac: 'O', who: 'Orcos', name: 'La Familia entera', short: 'La Familia', cost: 6, pow: 6, ord: 6,
      tag: '+1 a todas las tuyas',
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
      rule: 'Aquí no muere nadie: la carta que iba a morir se queda con fuerza 1. Se miran mal y ya.' },
    picadora: { name: 'La Picadora', brief: 'Cada turno muere la carta más floja, si hay de los dos',
      rule: 'Al acabar cada turno, si hay cartas de los dos, la más floja de todo el sitio se va por los rodillos, sea de quien sea. Si hay empate, una al azar.' },
    esclusa: { name: 'Esclusa del Sindicato', brief: 'Entrar cuesta 1 Voltio más. Cierra tras el turno 5',
      rule: 'Tarifa: bajar aquí cuesta 1 Voltio más. Al acabar el turno 5 cae la compuerta y ya no entra ni sale nadie.' },
    bloque: { name: 'El Bloque', brief: 'Entrar con fuerza 2 o menos es morir. Los Orcos, no',
      rule: 'La carta que entre con fuerza 2 o menos, muere al entrar. A las cartas de los Orcos no les pasa: están en su casa.' },
    sumidero: { name: 'El Sumidero', brief: 'La más fuerte de cada bando pierde 1 de fuerza por turno',
      rule: 'Nube de esporas: al acabar cada turno, la carta más fuerte de cada bando pierde 1 de fuerza.' },
    nutri: { name: 'Planta de Nutri-Pasta', brief: 'Cada carta vale 1 más de fuerza por cada muerto',
      rule: 'Está hecha de muertos: cada carta de aquí vale 1 más de fuerza por cada carta que haya muerto en esta manga, tuya o del rival.' },
    muelles: { name: 'Muelles de Aether', brief: 'Solo cartas de coste 3 o más',
      rule: 'Solo entran cartas de coste 3 o más (el coste que pone en la carta). Los pobres, por la puerta de servicio. No hay puerta de servicio.' },
    pozo: { name: 'Un pozo', brief: 'Manda quien MENOS fuerza tenga',
      rule: 'Aquí manda quien MENOS fuerza sume, pero hace falta tener al menos una carta: si solo uno tiene cartas, manda ese. Los demás pesaban demasiado, y el suelo no tiene obligación de estar.' },
    tolva: { name: 'El puesto de La Cepa', brief: 'Aquí cada muerto se paga doble',
      rule: 'Aquí no se tira nada: por cada carta que muera aquí, La Cepa paga el doble: 2 Voltios extra el turno siguiente, en vez de 1. Por las cartas de los Orcos no paga: no entregan a sus muertos.' },
    nido: { name: 'El Nido', brief: 'Los Correcables cuestan 1 Voltio menos (mínimo 1)',
      rule: 'Aquí fían a los suyos: todas las cartas del mazo de los Correcables cuestan 1 Voltio menos, piltrafas de barrio incluidas. Ninguna baja de 1 Voltio: las que ya cuestan 1 se quedan igual.' }
  };

  var MOTES = ['el Mediahostia', 'la Persiana', 'el Grifos', 'el Dospuertas', 'la Sinfrenos', 'el Tresmuelas', 'el Cuñas', 'la Bisagra', 'el Portazo', 'la Radiadora'];

  /* turnos: cuántos dura la partida; vmax: tope de Voltios por turno; cierre: turno en que cae la compuerta de la esclusa */
  var TUNE = { buitre: 2, libreta: 2, nido: 2, madre: 2, fia: 4, splash: 2, burst: 7, turnos: 8, vmax: 6, cierre: 5, mazo: 12, kilo: 2, dosisFinal: 4, chute: 2, chuteMax: 1, animo: 1 };

  /* texto corto de cada carta (el largo sale con la lupa) y «rival» dicho de forma que valga para los dos bandos */
  /* lo que hace cada carta: dicho para ti cuando es tuya, dicho para ti cuando es del rival, y la letra pequeña */
  var TEXTO = {"novato": ["Si muere: La Cepa te paga 2 Voltios extra, en vez de 1.", "Si muere: La Cepa le paga al rival 2 Voltios extra, en vez de 1.", ""], "malnegocio": ["Mientras esté aquí: las cartas del rival no pueden quitar fuerza, matar ni echar a las tuyas de este sitio.", "Mientras esté aquí: tus cartas no pueden quitar fuerza, matar ni echar a las suyas de este sitio.", "Las normas de los sitios sí les afectan."], "buitres": ["Gana 2 de fuerza cada vez que muere una carta, tuya o del rival.", "Gana 2 de fuerza cada vez que muere una carta, tuya o del rival.", "Da igual en qué sitio muera."], "perro": ["Cada turno: se muda él solo al sitio donde menos fuerza tengas.", "Cada turno: se muda él solo al sitio donde menos fuerza tenga el rival.", "Si ya está en ese sitio, se queda."], "libreta": ["Vale 2 más de fuerza por cada carta tuya que haya muerto.", "Vale 2 más de fuerza por cada carta suya que haya muerto.", "Cuentan las muertas en esta manga."], "jeta": ["Al entrar: se trae a este sitio a tu carta más fuerte de otro sitio.", "Al entrar: se trae a este sitio a su carta más fuerte de otro sitio.", "Si hay empate, elige quien la baja."], "sobrevoltado": ["Cada turno: quita 1 de fuerza a una carta de su sitio, al azar. Puede ser tuya, del rival o él mismo.", "Cada turno: quita 1 de fuerza a una carta de su sitio, al azar. Puede ser tuya, del rival o él mismo.", ""], "fiador": ["Al entrar: da 4 de fuerza a tu otra carta más fuerte de este sitio. El turno siguiente tienes 1 Voltio menos.", "Al entrar: da 4 de fuerza a su otra carta más fuerte de este sitio. El turno siguiente, el rival tiene 1 Voltio menos.", "En el último turno no se paga. Si hay empate, elige quien la baja."], "apoderado": ["Al entrar: vende a una carta tuya de la mesa, la que elijas. Esa carta muere y Tony gana el doble de la fuerza que tenía.", "Al entrar: vende a una carta suya de la mesa. Esa carta muere y Tony gana el doble de la fuerza que tenía.", "Si no se elige, vende a la más floja. En el Zoco no puede vender: allí no muere nadie."], "subastador": ["Al entrar: mata a la carta rival más floja de este sitio, si tiene fuerza 3 o menos. Si la mata, cobras 1 Voltio extra.", "Al entrar: mata a tu carta más floja de este sitio, si tiene fuerza 3 o menos. Si la mata, el rival cobra 1 Voltio extra.", "Si hay empate, elige quien la baja."], "veterana": ["Al entrar: echa a la carta rival más fuerte de este sitio. Acaba en otro sitio, al azar.", "Al entrar: echa a tu carta más fuerte de este sitio. Acaba en otro sitio, al azar.", "Si no hay hueco en otro sitio, no la echa. Si hay empate, elige quien la baja."], "nido": ["Vale 2 más de fuerza por cada otra carta tuya que haya en la mesa.", "Vale 2 más de fuerza por cada otra carta suya que haya en la mesa.", ""], "puri": ["Cada vez que muere una carta tuya, robas una carta.", "Cada vez que muere una carta suya, el rival roba una carta.", ""], "chato": ["Al entrar: devuelve a este sitio a tu última carta muerta, con fuerza 1.", "Al entrar: devuelve a este sitio a su última carta muerta, con fuerza 1.", "Si en el sitio ya hay cuatro, no devuelve a nadie."], "mudanzas": ["Gana 2 de fuerza cada vez que otra carta tuya cambia de sitio.", "Gana 2 de fuerza cada vez que otra carta suya cambia de sitio.", ""], "blas": ["Cada turno: si en su sitio manda el rival, cobras 1 Voltio extra.", "Cada turno: si en su sitio mandas tú, el rival cobra 1 Voltio extra.", "En el último turno ya no cobra."], "sole": ["Cada turno: gana 1 de fuerza si mandas en su sitio.", "Cada turno: gana 1 de fuerza si el rival manda en su sitio.", ""], "kilo": ["Al entrar: gana 2 de fuerza por cada carta que haya muerto, tuya o del rival.", "Al entrar: gana 2 de fuerza por cada carta que haya muerto, tuya o del rival.", "Cuentan las muertas en esta manga."], "orquillo": ["Gana 2 de fuerza cada vez que muere una carta del rival en su sitio.", "Gana 2 de fuerza cada vez que muere una carta tuya en su sitio.", ""], "cobrador": ["Mientras esté aquí: al rival le cuesta 1 Voltio más bajar cartas a este sitio.", "Mientras esté aquí: te cuesta 1 Voltio más bajar cartas a este sitio.", ""], "estiron": ["Cada turno: gana 1 de fuerza. Si llega a 7, revienta.", "Cada turno: gana 1 de fuerza. Si llega a 7, revienta.", "Al reventar muere, quita 2 de fuerza a todas las cartas de su sitio, también a las de su bando, y da 1 de fuerza a las cartas de su bando de los otros sitios."], "rapero": ["Mientras esté aquí: tus otras cartas de este sitio valen 1 más de fuerza.", "Mientras esté aquí: sus otras cartas de este sitio valen 1 más de fuerza.", ""], "carne": ["Mientras esté aquí: las cartas del rival entran a este sitio con 1 menos de fuerza.", "Mientras esté aquí: tus cartas entran a este sitio con 1 menos de fuerza.", ""], "saltadientes": ["Al entrar: quita 2 de fuerza a la carta rival más floja de este sitio. Si la mata, gana 2 de fuerza.", "Al entrar: quita 2 de fuerza a tu carta más floja de este sitio. Si la mata, gana 2 de fuerza.", "Si hay empate, elige quien la baja."], "muro": ["La dosis: cada turno te cuesta 1 Voltio. Si no puedes pagarla, revienta.", "La dosis: el rival tiene que pagarle 1 Voltio cada turno. Si no puede, revienta.", "Se cobra sola al empezar el turno. Al reventar muere y quita 2 de fuerza a todas las cartas de su sitio. Si baja en el último turno, entra con 4 menos de fuerza."], "velatorio": ["Cada vez que muere una carta tuya, las demás ganan 1 de fuerza.", "Cada vez que muere una carta suya, las demás ganan 1 de fuerza.", ""], "cazador": ["Al entrar: mata a la carta rival más floja de toda la mesa, si tiene fuerza 3 o menos.", "Al entrar: mata a tu carta más floja de toda la mesa, si tiene fuerza 3 o menos.", "En el Zoco no puede cazar. Si hay empate, elige quien la baja."], "madre": ["Vale 2 más de fuerza por cada otra carta tuya de su sitio.", "Vale 2 más de fuerza por cada otra carta suya de su sitio.", ""], "termostato": ["Al entrar: quita 1 de fuerza a todas las cartas del rival.", "Al entrar: quita 1 de fuerza a todas tus cartas.", ""], "jessi": ["Mientras esté en la mesa: no pagas la dosis del Tabique ni la del Mueve-vigas.", "Mientras esté en la mesa: el rival no paga la dosis del Tabique ni la del Mueve-vigas.", "Tampoco pierden fuerza si bajan en el último turno. Si no sale ninguno de los dos, no hace nada."], "pintada": ["Mientras esté en la mesa: tus cartas de los otros sitios valen 1 más de fuerza.", "Mientras esté en la mesa: sus cartas de los otros sitios valen 1 más de fuerza.", ""], "zapas": ["Mientras estén aquí: el rival no puede bajar a este sitio cartas de coste 2 o menos.", "Mientras estén aquí: no puedes bajar a este sitio cartas de coste 2 o menos.", ""], "sacudidas": ["Al entrar: le quita 2 de fuerza a la carta rival más fuerte de este sitio y se los queda.", "Al entrar: le quita 2 de fuerza a tu carta más fuerte de este sitio y se los queda.", "Si hay empate, elige quien la baja."], "bidon": ["Cada turno: quita 1 de fuerza a cada carta del rival de su sitio.", "Cada turno: quita 1 de fuerza a cada carta tuya de su sitio.", ""], "familia": ["Al entrar: da 1 de fuerza a todas tus otras cartas de la mesa.", "Al entrar: da 1 de fuerza a todas sus otras cartas de la mesa.", ""], "vigas": ["La dosis: cada turno te cuesta 1 Voltio. Si no puedes pagarla, revienta.", "La dosis: el rival tiene que pagarle 1 Voltio cada turno. Si no puede, revienta.", "Se cobra sola al empezar el turno. Al reventar muere y quita 2 de fuerza a todas las cartas de su sitio. Si baja en el último turno, entra con 4 menos de fuerza."]};
  /* el nombre que se usa en todas partes es el apodo (El Fiador, La Apostadora): es lo que pone en la carta pequeña
     y lo que se busca con la mirada. El nombre entero (Arturo el Fiador) queda para la carta en grande. */
  var APODO = { jeta: 'El Salpicaduras', sobrevoltado: 'El Sobrevoltado', saltadientes: 'El Saltadientes', vigas: 'El Mueve-vigas', velatorio: 'La del velatorio', orquillo: 'El Orquillo',
    veterana: 'La Camarera', madre: 'La Madre', termostato: 'El Termostato', pintada: 'La Pintada', zapas: 'Las Zapatillas', bidon: 'El Bidón' };
  var MINI = { apoderado: 'Tony el Rata', nido: 'Todo el Nido', velatorio: 'Velatorio' };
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
    c.rule = c.corta + (c.nota ? ' ' + c.nota : '');
  });
  /* lo que hace la carta k, dicho para quien juega: o = 0 si es suya, 1 si es del rival */
  function hace(k, o) { return o === 1 ? CARDS[k].cortaR : CARDS[k].corta; }
  var DATA = { CARDS: CARDS, DECKS: DECKS, FACTIONS: FACTIONS, SITES: SITES, MOTES: MOTES, TUNE: TUNE, apoda: apoda, hace: hace };
  if (typeof module === 'object' && module.exports) module.exports = DATA; else root.RN_DATA = DATA;
})(typeof self !== 'undefined' ? self : this);
