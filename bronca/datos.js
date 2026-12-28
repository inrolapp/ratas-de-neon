/* Ratas de Neón: Bronca. Prototipo 0.1: cartas, jefes y textos.
   Todo lo de este archivo es propuesta de trabajo: números y textos se cambian aquí.
   En los textos: {R} = la otra banda («los Orcos»), {J} = su jefe, **así** = lo que hace la carta. */
(function (root) {
  /* modo = manera de pegar: F de frente · D en diagonal · B barrido (las tres columnas) · L de lejos · C caza · N no pega */
  var CARTAS = {
    /* ---------- CORRECABLES y las piltrafas que les deben dinero ---------- */
    novato: { fac: 'C', nom: 'El Pagaré', full: 'Lolo el Pagaré', quien: 'Piltrafa de barrio', coste: 1, peg: 1, vida: 2, modo: 'F',
      lema: 'Si muere: +2 Voltios',
      mia: '**Si muere: +2 Voltios** para ti la ronda siguiente. La Cepa paga doble por él.',
      suya: '**Si muere: +2 Voltios** para {R} la ronda siguiente. La Cepa paga doble por él.',
      amb: 'Debe más de lo que pesa. Vivo es un gasto. Muerto, por fin rinde.' },
    malnegocio: { fac: 'C', nom: 'El Nadie', full: 'Nicanor el Nadie', quien: 'Piltrafa de barrio', coste: 1, peg: 1, vida: 1, modo: 'F',
      lema: 'No le pegan si no está solo',
      mia: '**{R} no pueden pegarle** mientras tengas otra carta en la mesa. **Si se queda solo, sí.** Lo que quema o revienta le hace daño siempre.',
      suya: '**No puedes pegarle** mientras {R} tengan otra carta en la mesa. **Si se queda solo, sí.** Lo que quema o revienta le hace daño siempre.',
      amb: 'Tan poca cosa que gastar una hostia en él es perder dinero. Esa es toda su técnica.' },
    buitres: { fac: 'C', nom: 'El Buitre', full: 'Roña el Buitre', quien: 'Correcable', coste: 2, peg: 1, vida: 2, modo: 'L',
      lema: '+2 contra heridos',
      mia: '**+2 de pegada contra cartas que ya estén heridas.**',
      suya: '**+2 de pegada contra cartas que ya estén heridas.**',
      amb: 'No empieza ninguna pelea. Las termina todas.' },
    perro: { fac: 'C', nom: 'El Revisor', full: 'El Revisor', quien: 'Perro de hojalata', coste: 2, peg: 2, vida: 4, modo: 'F',
      lema: 'Tapa huecos él solo',
      mia: 'Al empezar la ronda, si está detrás y tienes un hueco delante, **se va él solo a taparlo.**',
      suya: 'Al empezar la ronda, si está detrás y hay un hueco delante, **se va él solo a taparlo.**',
      amb: 'Un hojalata robado al Sindicato y reprogramado. Obedece. A su manera.' },
    libreta: { fac: 'C', nom: 'La Cuentas', full: 'Trini la Cuentas', quien: 'Correcable', coste: 2, peg: 0, vida: 3, modo: 'N',
      lema: 'Muere uno tuyo: −2 al jefe',
      mia: 'No pega. **Cada vez que muere otra carta tuya: −2 de vida a {J}.** Se lo apunta.',
      suya: 'No pega. **Cada vez que muere otra carta de {R}: −2 de vida a {J}.** Te lo apunta.',
      amb: 'Lleva la libreta. Nombre, cifra y fecha. Cada tachón es uno que no tuvo tiempo de pagar.' },
    jeta: { fac: 'C', nom: 'El Salpicaduras', full: 'Chispa el Salpicaduras', quien: 'Correcable', coste: 2, peg: 2, vida: 3, modo: 'D',
      lema: 'Da la vuelta a una columna',
      mia: '**Al entrar: da la vuelta a la columna de {R} que tenga enfrente.** La carta de delante pasa atrás y la de atrás, delante.',
      suya: '**Al entrar: da la vuelta a tu columna de enfrente.** Tu carta de delante pasa atrás y la de atrás, delante.',
      amb: 'Pasa a toda hostia entre los dos y cada uno acaba donde no quería. El barro va incluido.' },
    sobrevoltado: { fac: 'C', nom: 'Rayo', full: 'Rayo el Sobrevoltado', quien: 'Correcable', coste: 3, peg: 4, vida: 3, modo: 'F',
      lema: 'Escupe ácido al de detrás',
      mia: 'Cada vez que pega, **escupe ácido: −1 de vida a tu carta de detrás.**',
      suya: 'Cada vez que pega, **escupe ácido: −1 de vida a la carta que tenga detrás.**',
      amb: 'Ojos rojos, implantes al doble y la boca hecha un cenicero. No te pongas detrás.' },
    fiador: { fac: 'C', nom: 'El Fiador', full: 'Arturo el Fiador', quien: 'Correcable', coste: 3, peg: 1, vida: 3, modo: 'L',
      lema: 'Fía +2 y +2. Lo cobra',
      mia: '**Al entrar: +2 de pegada y +2 de vida a tu otra carta de su columna.** Te lo cobra: −1 Voltio la ronda siguiente.',
      suya: '**Al entrar: +2 de pegada y +2 de vida a la otra carta de su columna.** Se lo cobra a {R}: −1 Voltio la ronda siguiente.',
      amb: 'Aquí ningún trato es para perder. El suyo, menos.' },
    subastador: { fac: 'C', nom: 'El Tasador', full: 'Ojo el Tasador', quien: 'Correcable', coste: 4, peg: 3, vida: 4, modo: 'L',
      lema: 'Si mata: +2 Voltios',
      mia: '**Si mata a una carta: +2 Voltios** para ti la ronda siguiente. La subasta, por piezas.',
      suya: '**Si mata a una carta: +2 Voltios** para {R} la ronda siguiente. La subasta, por piezas.',
      amb: 'El implante, el arma, la moto. A veces antes de que termine de morirse.' },
    veterana: { fac: 'C', nom: 'La Camarera', full: 'Loli, la camarera', quien: 'Correcable', coste: 5, peg: 3, vida: 5, modo: 'F',
      lema: 'Echa a uno a la calle',
      mia: '**Al entrar: echa a la calle a la primera carta de {R} de su columna.** Vuelve a la mano de su dueño.',
      suya: '**Al entrar: echa a la calle a tu primera carta de su columna.** Vuelve a tu mano.',
      amb: 'Tira cañas con un brazo y borrachos con el otro.' },
    nido: { fac: 'C', nom: 'Todo el Nido', full: 'Todo el Nido te debe', quien: 'Correcables', coste: 6, peg: 2, vida: 6, modo: 'B',
      lema: '+1 por cada carta tuya',
      mia: '**+1 de pegada por cada otra carta tuya** que haya en la mesa.',
      suya: '**+1 de pegada por cada otra carta de {R}** que haya en la mesa.',
      amb: 'Una panda de colgados para quienes la velocidad es una religión y el casco, una opinión.' },
    puri: { fac: 'C', nom: 'La Viuda', full: 'Puri la Viuda', quien: 'Piltrafa de barrio', coste: 2, peg: 1, vida: 3, modo: 'L',
      lema: 'Muere uno tuyo: robas',
      mia: '**Cuando muere otra carta tuya: robas una carta.** Una por ronda, como mucho.',
      suya: '**Cuando muere otra carta de {R}: roban una carta.** Una por ronda, como mucho.',
      amb: 'Cobra por todos sus difuntos. Va por el cuarto marido.' },
    chato: { fac: 'C', nom: 'El Remiendos', full: 'Chato el Remiendos', quien: 'Correcable', coste: 3, peg: 2, vida: 3, modo: 'F',
      lema: 'Devuelve a un muerto',
      mia: '**Al entrar: devuelve a la mesa tu última carta muerta,** con 1 de vida, en un hueco libre.',
      suya: '**Al entrar: devuelve a la mesa la última carta muerta de {R},** con 1 de vida, en un hueco libre.',
      amb: 'Lo recoge antes de que llegue La Cepa. Lo que le falte, se lo grapa.' },
    mudanzas: { fac: 'C', nom: 'La Mudanzas', full: 'Rula la Mudanzas', quien: 'Correcable', coste: 2, peg: 2, vida: 3, modo: 'D',
      lema: 'Mueves 2 por ronda',
      mia: 'Mientras esté en la mesa, **puedes mover 2 cartas por ronda** en vez de 1.',
      suya: 'Mientras esté en la mesa, **{R} pueden mover 2 cartas por ronda** en vez de 1.',
      amb: 'Cobra por kilómetro. El destino le da igual.' },
    blas: { fac: 'C', nom: 'El Recibos', full: 'Blas el Recibos', quien: 'Correcable', coste: 3, peg: 1, vida: 6, modo: 'F',
      lema: 'Quien le pega, paga',
      mia: '**Cada carta de {R} que le pegue te paga +1 Voltio** la ronda siguiente.',
      suya: '**Cada carta tuya que le pegue paga +1 Voltio a {R}** la ronda siguiente.',
      amb: 'Se deja pegar con una sonrisa. Luego llega la factura.' },
    sole: { fac: 'C', nom: 'La Apostadora', full: 'Sole la Apostadora', quien: 'Correcable', coste: 2, peg: 2, vida: 2, modo: 'L',
      lema: 'Crece si vas ganando',
      mia: 'Al acabar la ronda, **si a tu jefe le queda más vida que a {J}: +1 de pegada.**',
      suya: 'Al acabar la ronda, **si a su jefe le queda más vida que al tuyo: +1 de pegada.**',
      amb: 'Solo apuesta a caballo ganador. Luego dice que lo sabía.' },
    kilo: { fac: 'C', nom: 'La Desguaces', full: 'Kika la Desguaces', quien: 'Correcable', coste: 5, peg: 3, vida: 5, modo: 'F',
      lema: '+1 y +1 por cada muerto',
      mia: '**Cada vez que muere otra carta, de quien sea: +1 de pegada y +1 de vida.**',
      suya: '**Cada vez que muere otra carta, de quien sea: +1 de pegada y +1 de vida.**',
      amb: 'Para ella un muerto es un despiece con papeleo.' },

    /* ---------- ORCOS del Bloque ---------- */
    orquillo: { fac: 'O', nom: 'El Orquillo', full: 'Orquillo sin nombre', quien: 'Orco', coste: 1, peg: 2, vida: 2, modo: 'F',
      lema: 'Si mata: +1 y +1',
      mia: '**Cada vez que mata: +1 de pegada, +1 de vida** y un mote nuevo.',
      suya: '**Cada vez que mata: +1 de pegada, +1 de vida** y un mote nuevo.',
      amb: 'Para ser adulto hay que ganarse un nombre de respeto. Luego el nombre es el que es.' },
    cobrador: { fac: 'O', nom: 'El Peajes', full: 'Moncho el Peajes', quien: 'Orco', coste: 1, peg: 1, vida: 4, modo: 'F',
      lema: 'Su columna cuesta 1 más',
      mia: 'A {R} **les cuesta 1 Voltio más** bajar cartas en su columna.',
      suya: '**Te cuesta 1 Voltio más** bajar cartas en su columna.',
      amb: 'No hay cartel, no hay tarifa y no hay recibo. Hay él.' },
    estiron: { fac: 'O', nom: 'El Estirón', full: 'Kevin el Estirón', quien: 'Orco', coste: 1, peg: 1, vida: 3, modo: 'F',
      lema: 'Crece. Con 5, revienta',
      mia: '**Cada ronda: +1 de pegada y +1 de vida.** Cuando llega a 5 de pegada, **revienta.**',
      suya: '**Cada ronda: +1 de pegada y +1 de vida.** Cuando llega a 5 de pegada, **revienta.**',
      amb: 'El cuerpo no les para de crecer. A este nadie le ha pagado la inyección.' },
    rapero: { fac: 'O', nom: 'El Tuberías', full: 'Bombo el Tuberías', quien: 'Orco', coste: 2, peg: 2, vida: 3, modo: 'F',
      lema: '+1 a los de al lado',
      mia: '**Tus cartas pegadas a él** (a los lados, delante o detrás) **pegan con +1.**',
      suya: '**Las cartas de {R} pegadas a él** (a los lados, delante o detrás) **pegan con +1.**',
      amb: 'Clank, clank, boom. Significa que el barrio está despierto.' },
    carne: { fac: 'O', nom: 'El Carnes', full: 'El Carnes', quien: 'Orco de color carne', coste: 2, peg: 2, vida: 4, modo: 'F',
      lema: 'Quien le pega: −1',
      mia: '**Quien le pegue se lleva −1 de vida.**',
      suya: '**Quien le pegue se lleva −1 de vida.**',
      amb: 'Los suyos se ríen de él. Ellos pueden. Tú no.' },
    saltadientes: { fac: 'O', nom: 'El Saltadientes', full: 'Chema el Saltadientes', quien: 'Orco', coste: 3, peg: 3, vida: 5, modo: 'F',
      lema: 'Si mata, repite',
      mia: '**Si mata, vuelve a pegar.**',
      suya: '**Si mata, vuelve a pegar.**',
      amb: 'Si te pones chulo te saltan los dientes por diversión. Este los colecciona.' },
    muro: { fac: 'O', nom: 'El Tabique', full: 'Ramón el Tabique', quien: 'Orco', coste: 2, peg: 3, vida: 10, modo: 'F', dosis: true,
      lema: 'Dosis: 1 Voltio por ronda',
      mia: '**La dosis: pagas 1 Voltio cada ronda.** Si no puedes, **revienta.**',
      suya: '**La dosis: {R} pagan 1 Voltio cada ronda.** Si no pueden, **revienta.**',
      amb: 'Decide en dos segundos si le sales más rentable vivo o muerto.' },
    velatorio: { fac: 'O', nom: 'La del velatorio', full: 'Chelo, la del velatorio', quien: 'Orca', coste: 3, peg: 2, vida: 4, modo: 'F',
      lema: 'Muere uno tuyo: +1 a todos',
      mia: '**Cada vez que muere otra carta tuya: +1 de pegada a todas tus cartas.**',
      suya: '**Cada vez que muere otra carta de {R}: +1 de pegada a todas las suyas.**',
      amb: 'Los Orcos no entregan a sus muertos. Los lloran, los entierran y luego van a por ti.' },
    cazador: { fac: 'O', nom: 'El Deportista', full: 'Rubén el Deportista', quien: 'Orco', coste: 4, peg: 3, vida: 5, modo: 'C',
      lema: 'Caza al más flojo',
      mia: '**Pega siempre a la carta de {R} con menos vida,** esté donde esté.',
      suya: '**Pega siempre a tu carta con menos vida,** esté donde esté.',
      amb: 'Si corres, te cazan por deporte. Si no corres también, pero se aburren antes.' },
    vigas: { fac: 'O', nom: 'El Mueve-vigas', full: 'Benito el Mueve-vigas', quien: 'Orco', coste: 4, peg: 6, vida: 11, modo: 'F', dosis: true,
      lema: 'Dosis: 1 Voltio por ronda',
      mia: '**La dosis: pagas 1 Voltio cada ronda.** Si no puedes, **revienta.**',
      suya: '**La dosis: {R} pagan 1 Voltio cada ronda.** Si no pueden, **revienta.**',
      amb: 'Sujeta el techo de media Colmena. Lo sabe. Te lo recuerda.' },
    termostato: { fac: 'O', nom: 'El Termostato', full: 'La mano en el termostato', quien: 'Orco', coste: 4, peg: 0, vida: 6, modo: 'N',
      lema: 'Cada ronda: −1 a todos',
      mia: 'No pega. **Al empezar la ronda: −1 de vida a todas las cartas de {R}.**',
      suya: 'No pega. **Al empezar la ronda: −1 de vida a todas tus cartas.**',
      amb: 'Ellos deciden si los de arriba duermen calentitos. Hoy han decidido que tú no.' },
    jessi: { fac: 'O', nom: 'La Farmacia', full: 'Jessi la Farmacia', quien: 'Orca', coste: 2, peg: 1, vida: 3, modo: 'L',
      lema: 'Dosis gratis y cura',
      mia: '**Tus cartas no pagan la dosis.** Y al empezar tu turno: **+2 de vida a tu carta de delante.**',
      suya: '**Las cartas de {R} no pagan la dosis.** Y al empezar su turno: **+2 de vida a la carta que tenga delante.**',
      amb: 'Consigue las inyecciones de arriba. No preguntes a cambio de qué.' },
    pintada: { fac: 'O', nom: 'La Pintada', full: 'La pintada de la Familia', quien: 'El Bloque', coste: 2, peg: 0, vida: 5, modo: 'N',
      lema: 'Protege a La Madre',
      mia: 'No pega. **Cada golpe a tu jefa le quita 1 menos de vida.**',
      suya: 'No pega. **Cada golpe a su jefa le quita 1 menos de vida.**',
      amb: 'Donde hay pintada, hay Familia. Y donde hay Familia, tú sobras.' },
    zapas: { fac: 'O', nom: 'Las Zapatillas', full: 'Las zapatillas colgadas', quien: 'El Bloque', coste: 1, peg: 0, vida: 4, modo: 'N',
      lema: 'Veta cartas baratas',
      mia: 'No pega. **{R} no pueden bajar en su columna cartas de coste 2 o menos.**',
      suya: 'No pega. **No puedes bajar en su columna cartas de coste 2 o menos.**',
      amb: 'Eran de alguien. Ese alguien ya no las necesita.' },
    sacudidas: { fac: 'O', nom: 'La Sacudidas', full: 'Toñi la Sacudidas', quien: 'Orca', coste: 3, peg: 2, vida: 4, modo: 'F',
      lema: 'Roba 1 de pegada',
      mia: '**Cada vez que pega a una carta, le roba 1 de pegada** y se lo queda.',
      suya: '**Cada vez que pega a una carta, le roba 1 de pegada** y se lo queda.',
      amb: 'Te pone boca abajo y espera a ver qué cae.' },
    bidon: { fac: 'O', nom: 'El Bidón', full: 'El bidón de la esquina', quien: 'El Bloque', coste: 3, peg: 0, vida: 6, modo: 'N',
      lema: 'Quema su columna',
      mia: 'No pega. Al acabar la ronda: **−1 de vida a las cartas de {R} de su columna** y **+1 de vida a las tuyas pegadas a él.**',
      suya: 'No pega. Al acabar la ronda: **−1 de vida a tus cartas de su columna** y **+1 de vida a las de {R} pegadas a él.**',
      amb: 'Calienta al barrio y a quien se arrime sin permiso.' },
    familia: { fac: 'O', nom: 'La Familia', full: 'La Familia entera', quien: 'Orcos', coste: 6, peg: 5, vida: 8, modo: 'B',
      lema: '+1 y +1 a todos los tuyos',
      mia: '**Al entrar: +1 de pegada y +1 de vida a todas tus otras cartas.**',
      suya: '**Al entrar: +1 de pegada y +1 de vida a todas las otras cartas de {R}.**',
      amb: 'No vienen a hablar. Hablar ya se habló.' },
    /* ---------- Aether: pocos, caros y finos. Pegan desde detrás, saben qué llevas y limpian de golpe ---------- */
    paseo: { fac: 'A', nom: 'El Cara de Paseo', full: 'El de la cara de paseo', quien: 'Aether', coste: 1, peg: 1, vida: 2, modo: 'F',
      lema: 'Si muere, robas',
      mia: '**Si muere, robas una carta.** Consta como baja voluntaria.',
      suya: '**Si muere, {R} roban una carta.** Consta como baja voluntaria.',
      amb: 'Baja por vicio, con una cara fea de diseño. Se le pilla porque da las gracias.' },
    mudado: { fac: 'A', nom: 'El Mudado', full: 'El que se mudó', quien: 'Aether', coste: 1, peg: 1, vida: 3, modo: 'F',
      lema: 'Aguanta, que no es poco',
      mia: 'No hace nada especial. **Aguanta,** que ya es más de lo que esperaban de él.',
      suya: 'No hace nada especial. **Aguanta,** que ya es más de lo que esperaban de él.',
      amb: 'Dice que viene de arriba. En su bar le piden que lo cuente otra vez, para echarse unas risas.' },
    catador: { fac: 'A', nom: 'El Catador', full: 'El Catador', quien: 'Aether', coste: 1, peg: 1, vida: 2, modo: 'L',
      lema: '+1 por carta en su columna',
      mia: '**+1 de pegada por cada carta de {R} en su columna.** Distingue el barrio por el olor.',
      suya: '**+1 de pegada por cada carta tuya en su columna.** Distingue el barrio por el olor.',
      amb: 'Sobaco de la Colmena, casco de motero, portal meado. Distingue el barrio.' },
    miron: { fac: 'A', nom: 'El Mirón', full: 'El Mirón', quien: 'Aether', coste: 2, peg: 1, vida: 3, modo: 'L',
      lema: 'Ve 2 cartas de su mano',
      mia: 'Mientras esté en la mesa, **ves las 2 cartas más caras de la mano de {R}.**',
      suya: 'Mientras esté en la mesa, **{R} ven las 2 cartas más caras de tu mano.**',
      amb: 'Lleva veinte años dentro del mismo motero. Sabe cómo ronca y qué canta borracho.' },
    piropo: { fac: 'A', nom: 'La Piropos', full: '«Te veo descansada»', quien: 'Aether', coste: 2, peg: 1, vida: 3, modo: 'L',
      lema: '−3 de pegada a la que más pega',
      mia: 'Al entrar: **−3 de pegada a la carta de {R} que más pega.**',
      suya: 'Al entrar: **−3 de pegada a tu carta que más pega.**',
      amb: 'Arriba nadie levanta la voz. Se destrozan con piropos.' },
    caldera: { fac: 'A', nom: 'El del Departamento', full: 'El del Departamento de la Caldera', quien: 'Aether', coste: 2, peg: 0, vida: 7, modo: 'N',
      lema: 'No hace nada',
      mia: '**No hace nada.** Pero ocupa un hueco y aguanta lo que le echen.',
      suya: '**No hace nada.** Pero ocupa un hueco y aguanta lo que le eches.',
      amb: 'A los suyos los echaron a patadas hace generaciones. Nadie ha avisado al departamento.' },
    prueba: { fac: 'A', nom: 'El de la Prueba', full: 'El de la prueba', quien: 'Aether', coste: 2, peg: 2, vida: 3, modo: 'F',
      lema: 'Cada ronda: +2 o −1, a suertes',
      mia: 'Cada ronda, a suertes: **+2 de pegada o −1 de vida.**',
      suya: 'Cada ronda, a suertes: **+2 de pegada o −1 de vida.**',
      amb: 'Estrena un implante sin probar. Si funciona, lo venden. Si no, lo subastan por piezas.' },
    manten: { fac: 'A', nom: 'La de Mantenimiento', full: 'La de Mantenimiento', quien: 'Aether', coste: 3, peg: 0, vida: 4, modo: 'N',
      lema: 'Quita el aire a los grandes',
      mia: 'Cada ronda: **−1 de vida a cada carta de {R} que tenga 5 o más de vida.** Los grandes respiran más.',
      suya: 'Cada ronda: **−1 de vida a cada carta tuya que tenga 5 o más de vida.** Los grandes respiran más.',
      amb: 'Mira qué zona se ha ido de madre, corta y pide disculpas por las molestias.' },
    ascenso: { fac: 'A', nom: 'El del Ascenso', full: 'El del Ascenso', quien: 'Aether', coste: 3, peg: 2, vida: 3, modo: 'L',
      lema: 'Se lleva a una carta floja',
      mia: 'Al entrar: **se lleva a la carta de {R} con menos vida, si tiene 2 o menos.** Desaparece sin dejar muerto.',
      suya: 'Al entrar: **se lleva a tu carta con menos vida, si tiene 2 o menos.** Desaparece sin dejar muerto.',
      amb: '«Mi primo subió en el Ascenso. De eso hace once años. Digo yo que estará liado.»' },
    escudo: { fac: 'A', nom: 'El Escudo', full: 'El Escudo', quien: 'Aether', coste: 3, peg: 1, vida: 9, modo: 'F', come: true,
      lema: 'Aguanta. Come Voltio',
      mia: 'Aguanta mucho, pero **come 1 Voltio tuyo cada ronda.** Si no hay Voltio, se apaga y lo pierdes.',
      suya: 'Aguanta mucho, pero **come 1 Voltio de {R} cada ronda.** Si no hay Voltio, se apaga.',
      amb: 'Para balas, no para siempre: come Voltio a lo bestia.' },
    agua: { fac: 'A', nom: 'La del Agua', full: 'La del agua limpia', quien: 'Aether', coste: 3, peg: 1, vida: 4, modo: 'L',
      lema: '+1 Voltio cada ronda',
      mia: 'Cada ronda: **+1 Voltio para ti.**',
      suya: 'Cada ronda: **+1 Voltio para {R}.**',
      amb: 'El agua limpia no llueve. Se trafica.' },
    rifle: { fac: 'A', nom: 'La del Rifle', full: 'La del rifle voltaico', quien: 'Aether', coste: 4, peg: 5, vida: 3, modo: 'R',
      lema: 'Fríe a la que más pega',
      mia: '**Pega a la carta de {R} que más pega,** esté donde esté.',
      suya: '**Pega a tu carta que más pega,** esté donde esté.',
      amb: 'Un chasquido azul y casi sin ruido. Fríe todo lo que lleves enchufado.' },
    holo: { fac: 'A', nom: 'El Holotraje', full: 'El Holotraje', quien: 'Aether', coste: 4, peg: 3, vida: 6, modo: 'F',
      lema: 'Ningún golpe le quita más de 2',
      mia: 'El traje bueno: **ningún golpe le quita más de 2 de vida.**',
      suya: 'El traje bueno: **ningún golpe le quita más de 2 de vida.**',
      amb: 'A uno de Aether se le reconoce bajo la lluvia porque está seco.' },
    noche: { fac: 'A', nom: 'La Noche Colmena', full: 'La Noche Colmena', quien: 'Aether', coste: 4, peg: 5, vida: 6, modo: 'F',
      lema: 'Cesa tu carta más floja',
      mia: 'Al entrar: **cesa tu otra carta con menos vida.** Muere.',
      suya: 'Al entrar: **cesa la otra carta de {R} con menos vida.** Muere.',
      amb: 'Se visten de pobres y apagan la ventilación veinte minutos. Se mean de risa. El año pasado cesaron tres.' },
    trato: { fac: 'A', nom: 'El del Trato', full: 'El del trato con sonrisa', quien: 'Aether', coste: 4, peg: 3, vida: 5, modo: 'L',
      lema: 'Cierra un trato: mata mañana',
      mia: 'Al entrar: **cierra un trato con la carta de {R} que más pega. Palma al acabar la ronda siguiente.**',
      suya: 'Al entrar: **cierra un trato con tu carta que más pega. Palma al acabar la ronda siguiente.**',
      amb: 'Te sonríe, cierra un trato contigo y ya estás muerto. Huele a perfume caro.' },
    orconuevo: { fac: 'A', nom: 'El Orco Nuevo', full: 'El Orco nuevo', quien: 'Aether', coste: 5, peg: 5, vida: 9, modo: 'F',
      lema: 'Sin dosis. Obedece',
      mia: 'No pide dosis ni hace preguntas. **Obedece.**',
      suya: 'No pide dosis ni hace preguntas. **Obedece.**',
      amb: 'Uno que obedece. Los otros Orcos no saben que existe.' },
    fregonas: { fac: 'A', nom: 'Los Fregonas', full: 'Los Fregonas', quien: 'Aether', coste: 6, peg: 4, vida: 6, modo: 'F',
      lema: 'Limpian la columna de enfrente',
      mia: 'Al entrar: **limpian la columna de enfrente: desaparecen las cartas de {R} que haya en ella.** Sin muertos: nadie cobra nada.',
      suya: 'Al entrar: **limpian la columna de enfrente: desaparecen tus cartas de esa columna.** Sin muertos: no cobras nada.',
      amb: 'Armadura blanca, casco cerrado y música de ascensor. Después huele a limón.' },
    /* ---------- cartas de la torre (0.44): una cada 5 pisos; t = el piso donde se gana ---------- */
    chungo: { fac: 'C', t: 5, nom: 'El Chungo', full: 'El Chungo, el de Al Lado', quien: 'Piltrafa de barrio', coste: 2, peg: 1, vida: 6, modo: 'F', lema: 'Las hostias, para él', mia: '**Bocazas: las cartas de {R} que irían a por su columna o las de al lado le pegan a él.** Las que pegan de lejos, cazan o van al más fuerte, no.', suya: '**Bocazas: tus cartas que irían a por su columna o las de al lado le pegan a él.** Las que pegan de lejos, cazan o van al más fuerte, no.', amb: 'Dos dientes y la boca más grande del barrio. No se calla ni debajo del agua.' },
    medio: { fac: 'C', t: 10, nom: 'El Medio Muerto', full: 'Genaro el Medio Muerto', quien: 'Correcable', coste: 2, peg: 2, vida: 2, modo: 'F', lema: 'Se muere dos veces', mia: '**La primera vez que muere, cuenta como muerto y se levanta con 1 de vida.** Lo que cobres por un muerto, lo cobras dos veces.', suya: '**La primera vez que muere, cuenta como muerto y se levanta con 1 de vida.** Lo que cobren por un muerto, lo cobran dos veces.', amb: 'La Cepa ya lo ha pagado una vez. Él dice que fue un malentendido.' },
    chupa: { fac: 'C', t: 15, nom: 'El Chupacables', full: 'Fede el Chupacables', quien: 'Correcable', coste: 3, peg: 2, vida: 5, modo: 'F', lema: '+1 por Voltio sin gastar', mia: '**+1 de pegada por cada Voltio que te quede sin gastar.** Hasta +4.', suya: '**+1 de pegada por cada Voltio que les quede sin gastar a {R}.** Hasta +4.', amb: 'Va enchufado a lo que sobra. Si no sobra nada, se pone de muy mal humor.' },
    l713: { fac: 'C', t: 20, nom: 'La 713', full: 'La sardinera 713', quien: 'Sardinera', coste: 5, peg: 2, vida: 5, modo: 'F', lema: 'Bajan 2 baratas de tu mazo', mia: '**Al entrar: bajan de ella las 2 primeras cartas de coste 2 o menos de tu mazo,** gratis, a huecos libres.', suya: '**Al entrar: bajan de ella las 2 primeras cartas de coste 2 o menos del mazo de {R},** gratis, a huecos libres.', amb: 'Llega tarde, llena y torcida. Pero llega.' },
    dedos: { fac: 'C', t: 25, nom: 'La Dedos', full: 'Mari la Dedos', quien: 'Piltrafa de barrio', coste: 2, peg: 1, vida: 3, modo: 'L', lema: 'Pega al jefe: roba 1 Voltio', mia: '**Cada vez que pega a {J}, le roba 1 Voltio:** la ronda siguiente, {R} tienen 1 menos y tú 1 más.', suya: '**Cada vez que pega a {J}, te roba 1 Voltio:** la ronda siguiente, tú tienes 1 menos y {R} 1 más.', amb: 'Te da la mano y luego te cuentas los dedos. Y los anillos.' },
    sinfrenos: { fac: 'C', t: 30, nom: 'El Sinfrenos', full: 'Tito el Sinfrenos', quien: 'Correcable', coste: 3, peg: 3, vida: 2, modo: 'F', lema: 'Pega nada más entrar', mia: '**Al entrar, pega ya,** sin esperar a nadie. Luego pega otra vez, con todos.', suya: '**Al entrar, pega ya,** sin esperar a nadie. Luego pega otra vez, con todos.', amb: 'Los frenos los vendió. Dice que nunca los usaba.' },
    petardo: { fac: 'C', t: 35, nom: 'El Petardo', full: 'Lucas el Petardo', quien: 'Correcable', coste: 2, peg: 3, vida: 2, modo: 'F', lema: 'Al morir, revienta: −2', mia: '**Al morir, revienta: −2 de vida a las cartas pegadas a él, las tuyas también,** y a las de {R} de su columna.', suya: '**Al morir, revienta: −2 de vida a las cartas pegadas a él, las suyas también,** y a las tuyas de su columna.', amb: 'Lleva las celdas pinchadas en serie. Se lo han dicho. Le da igual.' },
    jax: { fac: 'C', t: 40, nom: 'Jax', full: 'Jax, el novato', quien: 'Correcable', coste: 4, peg: 3, vida: 3, modo: 'D', lema: 'Esquiva el primer golpe', mia: '**Esquiva el primer golpe que le den cada ronda.** Lo que quema o revienta le hace daño igual.', suya: '**Esquiva el primer golpe que le den cada ronda.** Lo que quema o revienta le hace daño igual.', amb: 'Una rodilla que chirría, una moto a medio pagar y más suerte que cabeza.' },
    chivato: { fac: 'C', t: 45, nom: 'El Chivato', full: 'Santi el Chivato', quien: 'Piltrafa de barrio', coste: 3, peg: 2, vida: 3, modo: 'L', lema: 'Les quita su carta más cara', mia: '**Al entrar: la carta más cara de la mano de {R} vuelve al fondo de su mazo.**', suya: '**Al entrar: la carta más cara de tu mano vuelve al fondo de tu mazo.**', amb: 'Lo cuenta todo, a quien sea y casi gratis. Sigue vivo porque también cuenta lo de los demás.' },
    kinetik: { fac: 'C', t: 50, nom: 'Kinetik', full: 'Kinetik, el de La Deriva', quien: 'Correcable', coste: 5, peg: 4, vida: 6, modo: 'F', lema: 'Salva a uno y se lo cobra', mia: '**Una vez por ronda: si va a morir otra carta tuya, vuelve a tu mano y te debe 1 Voltio,** que cobras la ronda siguiente.', suya: '**Una vez por ronda: si va a morir otra carta de {R}, vuelve a su mano y les debe 1 Voltio,** que cobran la ronda siguiente.', amb: '«Tu vida no vale nada en esta torre, novato. Así que hazla valer.»' },

    primo: { fac: 'O', t: 5, nom: 'El Primo', full: 'El primo de alguien', quien: 'Orco', coste: 2, peg: 3, vida: 4, modo: 'F', lema: 'Pega y aguanta. Ya está', mia: 'No hace nada especial. **Pega y aguanta,** que para eso lo han traído.', suya: 'No hace nada especial. **Pega y aguanta,** que para eso lo han traído.', amb: 'Es primo de alguien. Aquí todo el mundo es primo de alguien.' },
    canastas: { fac: 'O', t: 10, nom: 'El Trescanastas', full: 'Richi el Trescanastas', quien: 'Orco', coste: 3, peg: 2, vida: 5, modo: 'B', lema: 'Pega a las tres columnas', mia: 'No tiene truco: **pega en barrido,** a las tres columnas a la vez.', suya: 'No tiene truco: **pega en barrido,** a las tres columnas a la vez.', amb: 'Se ganó el nombre en la cancha. Hay quien le llama «el Trescanas». Solo una vez.' },
    chapas: { fac: 'O', t: 15, nom: 'El Chapas', full: 'Ximo el Chapas', quien: 'Orco', coste: 3, peg: 3, vida: 5, modo: 'F', lema: 'Cada golpe le quita 1 menos', mia: '**Cada golpe le quita 1 menos de vida.**', suya: '**Cada golpe le quita 1 menos de vida.**', amb: 'Se ha atornillado media persiana al pecho. La otra media la lleva su hermano.' },
    abuela: { fac: 'O', t: 20, nom: 'La Abuela', full: 'La abuela del Bloque', quien: 'Orca', coste: 3, peg: 2, vida: 4, modo: 'F', lema: 'Cura 4 a tu jefe', mia: '**Al entrar: +4 de vida a {M}.**', suya: '**Al entrar: +4 de vida a {M}.**', amb: 'Tiene cuarenta y un años. En el Bloque, con eso ya eres la abuela de todos.' },
    hijo: { fac: 'O', t: 25, nom: 'El Niño de Mamá', full: 'Josemi, el niño de mamá', quien: 'Orco', coste: 2, peg: 2, vida: 4, modo: 'F', lema: 'Pegan a tu jefe: +1', mia: '**Cada golpe que le den a {M}: +1 de pegada.** Para siempre.', suya: '**Cada golpe que le des a {M}: +1 de pegada.** Para siempre.', amb: '«A mi madre, ni tocarla.» Lo dice llorando, que es cuando más pega.' },
    apuestas: { fac: 'O', t: 30, nom: 'El Apuestas', full: 'Tino el Apuestas', quien: 'Orco', coste: 2, peg: 0, vida: 5, modo: 'N', lema: 'Muere un rival: +1 Voltio', mia: 'No pega. **Cada vez que muere una carta de {R}: +1 Voltio para ti** la ronda siguiente.', suya: 'No pega. **Cada vez que muere una carta tuya: +1 Voltio para {R}** la ronda siguiente.', amb: 'Lleva las apuestas de la Picadora. Gana siempre: apuesta a que alguien pierde.' },
    machaca: { fac: 'O', t: 35, nom: 'El Machaca', full: 'Goyo el Machaca', quien: 'Orco', coste: 4, peg: 5, vida: 6, modo: 'F', lema: 'Lo que sobra, al jefe', mia: '**Si mata a una carta, lo que sobre del golpe se lo lleva {J}.**', suya: '**Si mata a una carta, lo que sobre del golpe se lo lleva {J}.**', amb: 'No sabe pegar flojo. Lo intentó una vez, con un amigo. Ya no tiene amigo.' },
    portero: { fac: 'O', t: 40, nom: 'El Portero', full: 'El portero de la Cancha', quien: 'Orco', coste: 3, peg: 3, vida: 6, modo: 'F', lema: 'El rival no mueve cartas', mia: '**Mientras esté en la mesa, {R} no pueden mover cartas.** Por aquí no pasa nadie.', suya: '**Mientras esté en la mesa, no puedes mover cartas.** Por aquí no pasa nadie.', amb: 'Está en la puerta de la Cancha. La Cancha no tiene puerta. Da igual: no pasa nadie.' },
    armario: { fac: 'O', t: 45, nom: 'El Armario', full: 'El Armario', quien: 'Orco', coste: 5, peg: 7, vida: 9, modo: 'F', lema: 'No hace nada. Ni falta', mia: 'No hace nada especial. **No le hace falta.**', suya: 'No hace nada especial. **No le hace falta.**', amb: 'Para pasar por las puertas se pone de lado. Las puertas, también.' },
    campeon: { fac: 'O', t: 50, nom: 'El Campeón', full: 'El campeón de la Picadora', quien: 'Orco', coste: 5, peg: 6, vida: 7, modo: 'F', lema: 'Reta al que más pega', mia: '**Al entrar: reta a la carta de {R} que más pega. Se pegan los dos ahí mismo,** antes que nadie.', suya: '**Al entrar: reta a tu carta que más pega. Se pegan los dos ahí mismo,** antes que nadie.', amb: 'Veintitrés noches sin irse por los rodillos. La grada ya no apuesta contra él.' },

    becario: { fac: 'A', t: 5, nom: 'El Becario', full: 'El becario', quien: 'Aether', coste: 2, peg: 3, vida: 3, modo: 'F', lema: 'No cobra. Pega igual', mia: 'No hace nada especial. **Pega porque se lo han mandado.**', suya: 'No hace nada especial. **Pega porque se lo han mandado.**', amb: 'Lleva nueve años de prueba. Le han dicho que va muy bien.' },
    sustituto: { fac: 'A', t: 10, nom: 'El Sustituto', full: 'El sustituto', quien: 'Aether', coste: 2, peg: 2, vida: 3, modo: 'F', lema: 'Si muere, vuelve a tu mano', mia: '**Si muere, vuelve a tu mano.** Mandan a otro igual.', suya: '**Si muere, vuelve a la mano de {R}.** Mandan a otro igual.', amb: 'Arriba nadie es imprescindible. Siempre hay otro esperando la mesa.' },
    retoque: { fac: 'A', t: 15, nom: 'La del Retoque', full: 'La del retoque', quien: 'Aether', coste: 2, peg: 1, vida: 3, modo: 'L', lema: 'Cura del todo a una tuya', mia: '**Al entrar: cura del todo a tu carta más herida.**', suya: '**Al entrar: cura del todo a la carta más herida de {R}.**', amb: 'Te deja como nuevo. Lo de dentro ya es cosa tuya.' },
    guardia: { fac: 'A', t: 20, nom: 'El Guardia', full: 'El Guardia Blanco', quien: 'Aether', coste: 3, peg: 1, vida: 7, modo: 'F', lema: 'Se come los golpes al jefe', mia: '**Los golpes a {M} se los lleva él.**', suya: '**Los golpes a {M} se los lleva él.**', amb: 'Armadura blanca y ni una palabra. Le pagan por estar en medio.' },
    corte: { fac: 'A', t: 25, nom: 'El del Corte', full: 'El del corte de suministro', quien: 'Aether', coste: 3, peg: 2, vida: 3, modo: 'L', lema: 'Les corta 2 Voltios', mia: '**Al entrar: {R} tienen 2 Voltios menos la ronda siguiente.**', suya: '**Al entrar: tienes 2 Voltios menos la ronda siguiente.**', amb: '«Corte por mantenimiento. Disculpen las molestias.» No hay mantenimiento.' },
    rrhh: { fac: 'A', t: 30, nom: 'El de Personal', full: 'El de Recursos Humanos', quien: 'Aether', coste: 4, peg: 1, vida: 4, modo: 'L', lema: '−1 de pegada a todas', mia: '**Al entrar: −1 de pegada a todas las cartas de {R}.**', suya: '**Al entrar: −1 de pegada a todas tus cartas.**', amb: 'Os reúne a todos para deciros que sois una gran familia. Luego cesa a tres.' },
    directo: { fac: 'A', t: 35, nom: 'El Directo', full: 'La Picadora, en directo', quien: 'Aether', coste: 3, peg: 0, vida: 3, modo: 'N', lema: 'Cada muerte cura a tu jefe', mia: 'No pega. **Cada vez que muere una carta, de quien sea: +1 de vida a {M}.**', suya: 'No pega. **Cada vez que muere una carta, de quien sea: +1 de vida a {M}.**', amb: 'Arriba lo televisan. Cada muerto sube la audiencia, y la audiencia sienta de maravilla.' },
    accionista: { fac: 'A', t: 40, nom: 'La Accionista', full: 'La accionista', quien: 'Aether', coste: 4, peg: 2, vida: 4, modo: 'L', lema: 'Tus cartas cuestan 1 menos', mia: '**Mientras esté en la mesa, tus cartas cuestan 1 Voltio menos.** Nunca menos de 1.', suya: '**Mientras esté en la mesa, las cartas de {R} cuestan 1 Voltio menos.** Nunca menos de 1.', amb: 'No ha bajado nunca. Tiene gente que baja por ella.' },
    seguridad: { fac: 'A', t: 45, nom: 'El de Seguridad', full: 'El de seguridad', quien: 'Aether', coste: 4, peg: 4, vida: 6, modo: 'F', lema: 'Pega, aguanta y sonríe', mia: 'No hace nada especial. **Pega, aguanta** y te desea un buen día.', suya: 'No hace nada especial. **Pega, aguanta** y te desea un buen día.', amb: 'Te parte la cara y te desea un buen día. Las dos cosas van en el sueldo.' },
    desinf: { fac: 'A', t: 50, nom: 'La Desinfección', full: 'La desinfección del barrio', quien: 'Aether', coste: 5, peg: 2, vida: 6, modo: 'F', lema: '−2 a todas las demás', mia: '**Al entrar: −2 de vida a todas las demás cartas, las tuyas también.**', suya: '**Al entrar: −2 de vida a todas las demás cartas, las suyas también.**', amb: 'Primero fumigan el barrio. Luego preguntan si había alguien.' }
  };

  var MODOS = {
    F: { nom: 'De frente', que: 'Pega a la primera carta de su columna: la de delante y, si delante no hay nadie, la de detrás. Con la columna vacía, pega al jefe.' },
    D: { nom: 'En diagonal', que: 'Pega a la primera carta de cada columna de al lado: la de delante y, si no hay, la de detrás. Donde la columna esté vacía, pega al jefe (una vez).' },
    B: { nom: 'Barrido', que: 'Pega a la primera carta de las tres columnas, la suya y las de al lado: la de delante y, si no hay, la de detrás. Donde la columna esté vacía, pega al jefe (una vez).' },
    L: { nom: 'De lejos', que: 'Se salta a la de delante: pega solo a la carta de detrás de su columna. Si detrás no hay nadie, pega al jefe, aunque delante haya una carta. Pega también desde detrás.' },
    C: { nom: 'Caza', que: 'Pega a la carta con menos vida, esté donde esté. Si no hay cartas, pega al jefe. Pega también desde detrás.' },
    R: { nom: 'Al más fuerte', que: 'Pega a la carta que más pega, esté donde esté. Si no hay cartas, pega al jefe. Pega también desde detrás.' },
    N: { nom: 'No pega', que: 'Esta carta no pega. Está para otra cosa.' }
  };

  var FACS = {
    C: { nom: 'Correcables', los: 'los Correcables', Los: 'Los Correcables', color: 'c',
      jefe: { id: 'tony', nom: 'Tony el Rata', corto: 'Tony', img: 'tony', a: 'a Tony', el: 'Tony', vida: 30,
        cargo: 'El jefe. Según él.',
        jefada: 'Vender a uno', jefadaQue: 'Una vez por partida: **vendes a una carta tuya. Muere y cobras 3 Voltios ya.**',
        amb: 'Vendería a su madre por dos metidas de Voltio barato.' },
      idea: 'Baratos, tramposos y con los muertos a sueldo: cada uno de los tuyos que cae, La Cepa te lo paga.' },
    O: { nom: 'Orcos', los: 'los Orcos', Los: 'Los Orcos', color: 'o',
      jefe: { id: 'madre', nom: 'La Madre', corto: 'La Madre', img: 'c_madre', a: 'a La Madre', el: 'La Madre', vida: 30,
        cargo: 'La madre de la Familia.',
        jefada: 'Collejas', jefadaQue: 'Una vez por partida: **todas tus cartas pegan con +2 esta ronda.**',
        amb: 'La Familia se hereda por la madre. Las hostias, también.' },
      idea: 'Grandes, caros y brutos. Los gordos piden su dosis cada ronda, y si no la hay, revientan.' },
    A: { nom: 'Aether', los: 'los de Aether', Los: 'Los de Aether', color: 'a',
      jefe: { id: 'primero', nom: 'Uno de los Primeros', corto: 'El Primero', img: 'c_primeros', a: 'al Primero', el: 'El Primero', vida: 30,
        cargo: 'La Dirección. Lleva aquí desde antes de la torre.',
        jefada: 'Cortar el aire', jefadaQue: 'Una vez por partida: **todas las cartas de la otra banda se quedan con la mitad de la vida.** Disculpen las molestias.',
        amb: 'Se acuerda del sol. Todas las mañanas pregunta qué tiempo hace.' },
      idea: 'Pocos, caros y finos. Pegan desde detrás y limpian de golpe. Llevan holotraje: ningún golpe les quita más de 3 de vida.',
      traje: 'Lleva holotraje: **ningún golpe le quita más de 3 de vida.**' }
  };

  var MOTES = ['El Mediahostia', 'El Grifos', 'El Dospuertas', 'El Tresmuelas', 'El Cuñas', 'El Portazo', 'El Persianas', 'El Radiador'];

  /* números generales del juego */
  var AJUSTE = {
    mano: 4,          /* cartas al empezar */
    manoMax: 7,
    roba: 1,          /* cartas que se roban por ronda */
    robaDesde: 99,    /* ronda desde la que se roban roba2 */
    roba2: 1,
    manoMin: 2,       /* si al empezar la ronda tienes menos, robas hasta llegar (pedido en la 0.42: que al final no te quedes con una sola carta) */
    vidaSuelta: { C: -8, O: 0, A: 0 },   /* vida de más o de menos de cada jefe en la bronca suelta: la mano mínima ayuda más a los baratos y esto lo cuadra (medido) */
    vidaAether: { O: [2, 3, 5], C: [8, 0, 2] },   /* y la de más del Primero según contra quién: [cartas ganadas desde las que cambia, antes, después] (medido en la 0.44, con mazos de 12) */
    recicla: true,    /* al acabarse el mazo, los muertos vuelven a él, barajados */
    viuda: 1,         /* cartas que roba La Viuda por ronda, como mucho (0 = sin tope) */
    robaVeces: 0,     /* veces por ronda que se puede robar pagando (0 = sin tope) */
    robaCuesta: 0,    /* Voltios que cuesta robar una carta de más (0 = no se puede) */
    voltMax: 6,       /* tope de Voltios por ronda */
    guarda: 1,        /* Voltios que se guardan para la ronda siguiente */
    chute: 2,         /* lo que cuesta el chute */
    chuteDa: 2,       /* pegada que da, esa ronda */
    colleja: 2,       /* la jefada de La Madre */
    venta: 3,         /* la jefada de Tony: Voltios que cobra */
    gordo: 5,         /* vida desde la que Mantenimiento te quita el aire */
    tope: 3,          /* el holotraje: lo más que le quita un golpe a una carta de Aether */
    holo: 2,          /* lo más que le quita un golpe al Holotraje */
    piropo: 3,        /* pegada que quita la Piropos */
    boom: 2,          /* lo que quita un reventón */
    desinf: 2,        /* lo que quita La Desinfección a todas las demás cartas */
    estiron: 5,       /* pegada a la que revienta el Estirón */
    calor: 10         /* ronda desde la que la bronca se calienta */
  };

  /* el mazo clásico de una banda: sus 17 cartas de siempre, sin las de la torre */
  function mazo(fac) { var out = []; for (var k in CARTAS) if (CARTAS[k].fac === fac && !CARTAS[k].t) out.push(k); return out; }

  /* ---------- modo historia ----------
     Categorías de carta: 0 morralla, 1 con nombre, 2 leyenda. Las que no salen aquí son morralla. */
  var RAREZA = { nom: ['Morralla', 'Con nombre', 'Leyenda'], de: {
    puri: 1, chato: 1, sobrevoltado: 1, subastador: 1, veterana: 2, kilo: 2, nido: 2,
    saltadientes: 1, velatorio: 1, sacudidas: 1, cazador: 1, muro: 2, vigas: 2, familia: 2,
    orconuevo: 1, escudo: 1, rifle: 1, holo: 1, trato: 2, noche: 2, fregonas: 2,
    chungo: 1, medio: 1, chupa: 1, l713: 2, dedos: 1, sinfrenos: 1, jax: 2, chivato: 1, kinetik: 2,
    canastas: 1, chapas: 1, abuela: 2, hijo: 1, apuestas: 1, machaca: 1, portero: 2, armario: 1, campeon: 2,
    sustituto: 1, retoque: 1, guardia: 2, corte: 1, rrhh: 1, directo: 1, accionista: 2, seguridad: 1, desinf: 2 } };
  /* La colección de cada banda: con qué se empieza (morralla y una sola buena, la última de la lista) y lo que se gana jugando.
     Los mazos de salida están elegidos midiendo: los tres cruces salen entre el 47 % y el 55 % (colec.js).
     Vale para la historia y para la bronca suelta. abre: la bronca de la historia que hay que ganar para que la banda aparezca. */
  var COLEC = {
    C: { inicial: ['novato', 'malnegocio', 'buitres', 'perro', 'libreta', 'jeta', 'mudanzas', 'sole', 'blas', 'fiador', 'puri'],
      botin: ['chato', 'subastador', 'sobrevoltado', 'veterana', 'kilo', 'nido'] },
    O: { inicial: ['orquillo', 'cobrador', 'estiron', 'zapas', 'rapero', 'carne', 'jessi', 'pintada', 'bidon', 'termostato', 'cazador'],
      botin: ['saltadientes', 'velatorio', 'sacudidas', 'muro', 'vigas', 'familia'] },
    A: { inicial: ['paseo', 'mudado', 'catador', 'miron', 'piropo', 'caldera', 'prueba', 'manten', 'ascenso', 'agua', 'orconuevo'],
      botin: ['holo', 'escudo', 'rifle', 'trato', 'noche', 'fregonas'], abre: 'c5', abreTxt: 'Se abre al ganar a La Madre' }
  };
  /* las cartas de la torre de cada banda, en el orden en que se ganan: la del piso 5, la del 10… */
  ['C', 'O', 'A'].forEach(function (f) { var l = []; for (var k in CARTAS) if (CARTAS[k].fac === f && CARTAS[k].t) l.push(k); COLEC[f].torre = l.sort(function (a, b) { return CARTAS[a].t - CARTAS[b].t; }); });
  /* botín de la bronca suelta: puntos por bronca y los que hacen falta para elegir carta */
  var BOTIN = { gana: 2, pierde: 1, hacen: 3 };
  /* Cada historia: la banda con la que juegas, el mazo cutre de salida, lo que se puede ganar y las broncas.
     Cada bronca: la banda de enfrente (nombre, jefe, mazo exacto, cómo de lista es la máquina), dos viñetas de antes contadas por Tony (vin; ar = ancho entre alto del dibujo, pos = qué altura del dibujo se queda si hay que recortar, de 0 arriba a 100 abajo), el remate si ganas o pierdes con su dibujo, y dos retos además de ganar.
     Retos: { t: 'vida', n } ganar con tu jefe a n de vida o más · { t: 'ronda', n } ganar en la ronda n o antes · { t: 'jefada' } ganar sin usar la jefada. */
  var HISTORIA = {
    C: {
      fac: 'C', banda: 'Los Correcables de Tony', cap: 'Capítulo 1', nom: 'El bidón', tam: 12,
      intro: 'A la banda de Tony le han mangado **el bidón de Voltio de la semana.** Sin bidón no hay motos, y sin motos esto es un club de punto.',
      inicial: COLEC.C.inicial, botin: COLEC.C.botin,
      final: 'El Voltio ha vuelto al Nido. El papel del empeño, a la estufa. Tony dice que ha sido una operación redonda: **ha recuperado lo que él mismo empeñó.**',
      broncas: [
        { id: 'c1', fac: 'C', nom: 'Los de Al Lado', los: 'los de Al Lado', Los: 'Los de Al Lado', que: 'Piltrafillas del barrio de al lado',
          jefe: { id: 'chungo', nom: 'El Chungo de Al Lado', corto: 'El Chungo', img: 'j_chungo3', a: 'al Chungo', el: 'El Chungo', vida: 16 },
          mazo: ['novato', 'malnegocio', 'buitres', 'perro', 'jeta', 'sole', 'mudanzas', 'fiador'], ia: 'facil',
          vin: [{ img: 'h_c1_1', ar: 1, pos: 55, t: 'Esta mañana faltaba **el bidón.** Un bidón entero de Voltio: el de toda la banda, el de toda la semana. Yo estaba durmiendo la mona, así que he sido el primero en indignarme.' }, { img: 'h_c1_2', ar: 0.914, pos: 60, t: 'Han sido los de Al Lado. ¿Pruebas? Son los de Al Lado.' }, { img: 'h_c1_3', ar: 1, pos: 20, t: 'Cuatro piltrafas con más boca que manos. Tú entra, reparte y, ya si eso, preguntas.' }],
          gana: 'No lo tenían. El Chungo lo ha jurado por su madre y por los dos dientes que le quedaban. Dice que lo vio pasar **camino del Perista.** Bueno: se la debíamos de otra cosa.', gimg: 'h_c1_g', gpos: 50,
          pierde: 'Te han corrido a gorrazos los de Al Lado. Los de Al Lado, chaval. Yo no he visto nada: estaba vigilando la moto.', pimg: 'h_c1_p', ppos: 50,
          retos: [{ t: 'vida', n: 22 }, { t: 'ronda', n: 7 }] },
        { id: 'c2', fac: 'C', nom: 'Los del Perista', los: 'los del Perista', Los: 'Los del Perista', que: 'El que compra lo que no es suyo, y sus matones',
          jefe: { id: 'perista', nom: 'El Perista', corto: 'El Perista', img: 'j_perista', a: 'al Perista', el: 'El Perista', vida: 12 },
          mazo: ['novato', 'buitres', 'perro', 'libreta', 'blas', 'fiador', 'jeta', 'mudanzas', 'sole', 'malnegocio'], ia: 'normal',
          vin: [{ img: 'h_c2_1', ar: 1, pos: 50, t: '**El Perista** vende todo lo que se roba en el Nido. Lo tuyo también. Y te lo vende a ti, con recibo.' }, { img: 'h_c2_2', ar: 1, pos: 50, t: 'Dice que el bidón nos lo deja al doble, por ser nosotros. Le he dicho que traíamos otra oferta. La oferta eres tú. Ojo, que paga matones. Y los matones, al contrario que tú, cobran.' }],
          gana: 'Ya lo había colocado. Con nuestro bidón ha pagado **el Peaje de los Orcos,** el muy rata. Y que conste que de ratas entiendo. De paso nos llevamos un par de cosas que tampoco eran suyas.', gimg: 'h_c2_g2', gpos: 50,
          pierde: 'El Perista te ha tasado. Dice que no llegas ni a chatarra, y que si vuelves te pone precio.', pimg: 'h_c2_p', ppos: 40,
          retos: [{ t: 'vida', n: 15 }, { t: 'jefada' }] },
        { id: 'c3', fac: 'O', nom: 'El Peaje', los: 'los del Peaje', Los: 'Los del Peaje', que: 'Orcos que cobran por pasar',
          jefe: { id: 'barreras', nom: 'Paco el Barreras', corto: 'El Barreras', img: 'j_barreras2', a: 'al Barreras', el: 'El Barreras', vida: 16 },
          mazo: ['cobrador', 'zapas', 'orquillo', 'estiron', 'carne', 'rapero', 'pintada', 'bidon'], ia: 'normal',
          vin: [{ img: 'h_c3_1b', ar: 1, pos: 40, t: 'Para bajar al Bloque hay que pasar por **Paco el Barreras.** Cobra por pasar, por mirar y por protestar. No hay cartel ni tarifa. Hay Paco.' }, { img: 'h_c3_2', ar: 1, pos: 40, t: 'Yo no pago peajes. Por principios. No tengo, pero es por principios. Mira bien dónde bajas cada carta, que este te cobra hasta por colocarte.' }],
          gana: 'Hoy ha pagado Paco, por primera vez en su vida. Le ha sentado regular. Entre diente y diente ha dicho que el bidón bajó ayer **a la Cancha.**', gimg: 'h_c3_g', gpos: 50,
          pierde: 'Has pagado el peaje. En dientes. Y encima te ha dado mal el cambio.', pimg: 'h_c3_p', ppos: 50,
          retos: [{ t: 'vida', n: 15 }, { t: 'ronda', n: 9 }] },
        { id: 'c4', fac: 'O', nom: 'La Familia de la Cancha', los: 'los de la Cancha', Los: 'Los de la Cancha', que: 'Orcos de barrio, ya en serio',
          jefe: { id: 'prima', nom: 'La Prima', corto: 'La Prima', img: 'j_prima', a: 'a La Prima', el: 'La Prima', vida: 18 },
          mazo: ['orquillo', 'rapero', 'carne', 'saltadientes', 'velatorio', 'jessi', 'muro', 'estiron', 'pintada', 'zapas', 'cobrador'], ia: 'normal',
          vin: [{ img: 'h_c4_1', ar: 1, pos: 50, t: 'Buena noticia: el bidón está en la Cancha. Mala noticia: **hay velatorio** y lo tienen de asiento. Los Orcos a sus muertos no los venden: los lloran. Mucho rato, y todos juntos.' }, { img: 'h_c4_2b', ar: 1, pos: 50, t: 'Entrar a un velatorio orco a llevarse una silla es la peor idea de la semana. Así que entra tú, que yo te cubro desde aquí. Aguanta las primeras rondas: pegan mucho y cuestan caro.' }],
          gana: 'Lo tenemos. Pesa poco. Pesa muy poco. **Está vacío.** La Prima se ríe y señala el portal del fondo: el Voltio se lo ha quedado La Madre. Y que entres, si tienes lo que hay que tener.', gimg: 'h_c4_g', gpos: 50,
          pierde: 'La Familia de la Cancha te ha enseñado la cancha. Desde el suelo. Al muerto lo siguen llorando. A ti, no.', pimg: 'h_c4_p', ppos: 50,
          retos: [{ t: 'vida', n: 12 }, { t: 'jefada' }] },
        { id: 'c5', fac: 'O', nom: 'La Madre', los: 'los Orcos', Los: 'Los Orcos', que: 'La jefa. Con todos los suyos',
          jefe: { vida: 20 }, mazo: null, ia: 'normal',   /* la misma Madre, con todas sus cartas; 20 de vida en vez de 30 para que un jugador de carne y hueso le gane 1 de cada 3 */
          vin: [{ img: 'h_c5_1', ar: 1, pos: 40, t: '**La Madre** nos recibe sentada, con nuestro Voltio debajo de la mesa y un papel en la mano. El papel dice que el bidón lo empeñó anoche un tal Tony el Rata.' }, { img: 'h_c5_2b', ar: 1, pos: 50, t: 'Firmado con una rata. Podría ser de cualquiera. Vale: fue una noche de las mías. Pero aquí las deudas se arreglan como se arregla todo. Lleva tu mejor mazo y no le regales ni un hueco.' }],
          gana: 'La Madre nos tira el Voltio a los pies y dice que no volvamos. Hemos recuperado lo que era nuestro, que ya es más de lo que solemos. Lo importante es que no se ha perdido nada. Bueno: los dientes del Chungo.', gimg: 'h_c5_g', gpos: 50,
          pierde: 'La Madre ni se ha levantado de la silla. Dice que la deuda sube, y que mañana manda a los primos a cobrar.', pimg: 'h_c5_p', ppos: 50,
          retos: [{ t: 'vida', n: 13 }, { t: 'ronda', n: 10 }] }
      ]
    }
  };
  /* la banda de enfrente de una bronca de la historia, con lo que le falte copiado de su facción */
  function bandaHist(L) {
    var F = FACS[L.fac], b = {}, k; if (!L.jefe) return null;
    for (k in F) b[k] = F[k];
    b.nom = L.nom; b.los = L.los; b.Los = L.Los; b.jefe = {}; for (k in F.jefe) b.jefe[k] = F.jefe[k]; for (k in L.jefe) b.jefe[k] = L.jefe[k];
    return b;
  }
  /* ---------- la torre: 50 pisos, los mismos para las tres bandas ----------
     Cada piso: quién manda (una carta de la casa hecha jefe, o un jefe de la historia), su norma y la vida del jefe según con qué banda subes.
     VIDAS sale de medir (bronca_herr/torre.js): jugador «persona» con las cartas que tocaría tener en ese piso. */
  var TORRE = {
    normas: {
      horno: { nom: 'El horno', que: 'Desde la ronda 5, −1 de vida a los dos jefes cada ronda.' },
      armados: { nom: 'Se entra armado', que: 'Todas las cartas entran con +1 de pegada.' },
      chutes: { nom: 'Barra libre', que: 'El chute cuesta 1 Voltio.' },
      cepa: { nom: 'La Cepa paga a todos', que: 'Por cada carta que muere, +1 Voltio de más para su banda la ronda siguiente.' },
      esporas: { nom: 'Esporas en el aire', que: 'Al acabar cada ronda, −1 de vida a todas las cartas de delante.' },
      gentio: { nom: 'Hora punta', que: 'Si empiezas la ronda con menos de 4 cartas, robas hasta tener 4.' },
      chapa: { nom: 'Chatarra para todos', que: 'Todas las cartas entran con +1 de vida.' },
      esclusa: { nom: 'De dos en dos', que: 'Cada banda baja 2 cartas por ronda, como mucho.' },
      apagon: { nom: 'Apagón', que: 'La ronda da 4 Voltios, como mucho.' },
      sobrado: { nom: 'Cable pinchado', que: 'Cada ronda, 1 Voltio de más para las dos bandas.' },
      calma: { nom: 'Sin escándalos', que: 'Nadie puede tirar de jefada.' }
    },
    zonas: [
      { nom: 'El Bloque', img: 's_bloque', que: 'Abajo del todo. El barrio de los Orcos.', pisos: [['orquillo', null], ['pintada', null], ['estiron', 'armados'], ['rapero', null], ['jessi', 'chutes'], ['bidon', 'horno'], ['muro', 'chapa'], ['termostato', 'horno'], ['saltadientes', 'armados'], ['@prima', 'horno']] },
      { nom: 'El Sumidero', img: 's_sumidero', que: 'La casa de La Cepa. Aquí se cobra por los muertos.', pisos: [['novato', 'cepa'], ['malnegocio', null], ['carne', 'esporas'], ['buitres', 'cepa'], ['sole', 'chutes'], ['cazador', 'esporas'], ['libreta', 'cepa'], ['sacudidas', 'esporas'], ['puri', 'cepa'], ['chato', 'cepa']] },
      { nom: 'La Colmena', img: 's_nido', que: 'De pared a pared y sin sitio para nadie.', pisos: [['jeta', 'gentio'], ['perro', 'chapa'], ['mudanzas', 'gentio'], ['blas', null], ['fiador', 'sobrado'], ['veterana', 'gentio'], ['sobrevoltado', 'chutes'], ['kilo', 'chapa'], ['nido', 'gentio'], ['@perista', 'sobrado']] },
      { nom: 'Las esclusas', img: 's_esclusa', que: 'El paso lo cierra el Sindicato. Y el Voltio, también.', pisos: [['@chungo', 'esclusa'], ['vigas', 'apagon'], ['orconuevo', 'esclusa'], ['familia', null], ['agua', 'apagon'], ['manten', 'esclusa'], ['@barreras', 'sobrado'], ['caldera', 'horno'], ['noche', 'apagon'], ['@madre', 'esclusa']] },
      { nom: 'Aether', img: 's_muelles', que: 'La punta. Limpio, frío y con sonrisa.', pisos: [['paseo', 'calma'], ['mudado', null], ['catador', 'sobrado'], ['piropo', 'calma'], ['miron', 'apagon'], ['ascenso', 'chapa'], ['trato', 'calma'], ['rifle', 'armados'], ['holo', 'sobrado'], ['@primero', 'calma']] }
    ],
    /* medidas con partidas simuladas (0.44: con las cartas de la torre en los dos mazos); en negativo, los pisos con el rival torpe */
    /* 0.45, pedido por Cruz: los pisos con carta (cada 5) son más duros, para que cueste unas pocas partidas: rival que piensa siempre y la vida medida para que el jugador «persona» gane el 40 % (el 33 % en los de fin de zona, menos cuanto más arriba) */
    vidas: {C:[21,17,19,25,18,-24,-28,-25,-33,24,-22,-17,-25,-23,19,-32,17,20,-25,26,-19,-23,-20,-24,24,-20,14,-27,-22,35,19,39,26,27,50,27,27,32,42,44,26,28,22,28,50,21,29,34,26,36],O:[19,16,11,21,14,-23,-24,-23,-27,21,-17,-8,-29,-15,15,-35,20,-38,-22,27,-13,-25,-12,-25,25,-15,-26,-30,-15,30,-27,-41,26,20,35,23,28,25,20,38,22,22,22,26,39,18,25,21,23,33],A:[18,17,15,20,14,-19,-23,-21,-25,18,-18,-11,-19,-19,17,-19,19,-21,-21,23,-15,-20,-17,-20,19,-17,-23,-26,-17,24,-26,-15,21,-23,20,19,19,23,-28,21,20,21,20,20,23,23,24,19,21,27]}
  };
  var CONTR = { al: function (n) { return /^El /.test(n) ? 'al ' + n.slice(3) : /^La /.test(n) ? 'a la ' + n.slice(3) : 'a ' + n; }, del: function (n) { return /^El /.test(n) ? 'del ' + n.slice(3) : /^La /.test(n) ? 'de la ' + n.slice(3) : 'de ' + n; } };
  /* el piso n (1 a 50) para la banda f: rival, mazo, norma y vida */
  function piso(n, f, vida) {
    var z = Math.floor((n - 1) / 10), Z = TORRE.zonas[z], d = Z.pisos[(n - 1) % 10], quien = d[0], fac, jefe = {}, k, F, H = HISTORIA.C.broncas, fuera = [], base;
    if (quien.charAt(0) === '@') {
      quien = quien.slice(1); base = { prima: H[3].jefe, perista: H[1].jefe, chungo: H[0].jefe, barreras: H[2].jefe, madre: FACS.O.jefe, primero: FACS.A.jefe }[quien];
      fac = { prima: 'O', barreras: 'O', madre: 'O', perista: 'C', chungo: 'C', primero: 'A' }[quien]; fuera = { prima: ['velatorio'], perista: ['subastador'], barreras: ['cobrador'] }[quien] || [];
    } else { fac = CARTAS[quien].fac; var nm = CARTAS[quien].nom; base = { id: 't_' + quien, nom: nm, corto: nm, img: 'c_' + quien, a: CONTR.al(nm), el: nm }; fuera = [quien]; }
    F = FACS[fac]; for (k in F.jefe) jefe[k] = F.jefe[k]; for (k in base) jefe[k] = base[k];
    jefe.cargo = Z.nom + ', piso ' + n + '.'; var tv = TORRE.vidas[f][n - 1]; jefe.vida = vida || Math.abs(tv);
    var banda = {}; for (k in F) banda[k] = F[k]; banda.nom = jefe.nom; banda.los = 'los ' + CONTR.del(jefe.nom); banda.Los = 'Los ' + CONTR.del(jefe.nom); if (quien === 'madre' || quien === 'primero') { banda.los = F.los; banda.Los = F.Los; } banda.jefe = jefe;
    /* el mazo de enfrente crece con la zona: más cartas de botín y, desde la segunda, también de las de la torre */
    var bot = COLEC[fac].botin, nb = [1, 2, 3, 5, 6][z], mz = COLEC[fac].inicial.concat(bot.slice(0, nb), COLEC[fac].torre.slice(0, [0, 1, 3, 5, 7][z])).filter(function (x) { return fuera.indexOf(x) < 0; });
    return { n: n, zona: z, fac: fac, jefe: jefe, banda: banda, mazo: mz, norma: d[1], ia: n <= 4 || tv < 0 ? 'facil' : 'normal', gordo: n % 10 === 0, premio: n % 5 === 0, carta: n % 5 === 0 ? COLEC[f].torre[n / 5 - 1] : null };
  }

  root.BRONCA_DATOS = { CARTAS: CARTAS, MODOS: MODOS, FACS: FACS, MOTES: MOTES, AJUSTE: AJUSTE, mazo: mazo, HISTORIA: HISTORIA, RAREZA: RAREZA, COLEC: COLEC, BOTIN: BOTIN, bandaHist: bandaHist, TORRE: TORRE, piso: piso };
})(typeof window !== 'undefined' ? window : globalThis);
