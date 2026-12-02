(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const nf = (v, d = 1) => new Intl.NumberFormat("es-CO", { maximumFractionDigits: d, minimumFractionDigits: d }).format(v);

  proj4.defs("EPSG:9377", "+proj=tmerc +lat_0=4 +lon_0=-73 +k=0.9992 +x_0=5000000 +y_0=2000000 +ellps=GRS80 +units=m +no_defs");
  const to9377 = proj4("EPSG:4326", "EPSG:9377");
  const to3857 = proj4("EPSG:4326", "EPSG:3857");

  const BV = "76109", CALI = "76001", BOG = "11001", VALLE = "76";
  const PORT = [-77.05, 3.889];
  const PRIV = {
    "76001": 11.2, "76111": 16.4, "76892": 18.1, "76520": 14.8, "76147": 15.6,
    "76275": 19.0, "76364": 21.2, "76233": 24.5, "76109": 41.8, "76113": 38.4
  };

  const CONCEPTS = {
    socio: {
      t: "Territorio socioespacial",
      d: "Construcción histórica producida por relaciones humanas, disputas políticas, prácticas culturales y dinámicas económicas.",
      what: "Lefebvre: el espacio lo produce la sociedad. Aquí caben puerto, Estado, comunidades y memorias.",
      use: "Localizar el municipio no basta. Hay que preguntar quién produce ese lugar y con qué costos.",
      map: "Sobre el mismo suelo coinciden muelle, estero, comunas y el polígono DANE."
    },
    pregunta: {
      t: "Pregunta espacial",
      d: "Enunciado de investigación con geometría: dónde, a qué distancia, dentro de qué, alrededor de quién.",
      what: "Se vuelve espacial cuando incluye un dónde: concentración, distancia, interior o entorno.",
      use: "Decide qué capas pedir y qué dejar fuera. Sin ella el mapa acumula objetos.",
      map: "Aquí: dónde queda el puerto respecto de la ciudad, del Valle y del litoral."
    },
    capa: {
      t: "Lectura espacial y capa",
      d: "La lectura espacial interpreta el territorio como sistema de relaciones. La capa une geometría y atributos.",
      what: "Cada capa une una forma (punto, línea, polígono) con una tabla (nombre, código, área).",
      use: "Identificar, consultar y superponer. El municipio localiza; hacen falta más capas para comprender.",
      map: "El naranja es el límite DANE. El puerto es un punto en el borde de un municipio enorme."
    },
    src: {
      t: "Sistema de referencia",
      d: "Convenio que convierte coordenadas en magnitudes comparables de área y distancia.",
      what: "Los grados no son metros. Colombia mide en MAGNA-SIRGAS Origen-Nacional (EPSG:9377).",
      use: "En un informe, el área y la distancia se declaran en el sistema oficial.",
      map: "La etiqueta del municipio y la cifra sobre la línea usan MAGNA-SIRGAS."
    },
    escala: {
      t: "Escalas",
      d: "Hay dos escalas: la del mapa (cuánto se reduce el terreno) y la de la pregunta (qué recorte se analiza).",
      what: "1:10.000 ve una calle. 1:5.000.000 ve el país. Abajo del mapa, la barra de km es la escala gráfica; 1:50.000 es la numérica.",
      use: "La paz territorial pide articular recortes. Una política solo para el muelle omite la ciudad; una solo barrial omite el corredor nacional.",
      map: "Tres ventanas del mismo caso: Colombia, Valle del Cauca y Buenaventura. Cada una muestra y oculta cosas distintas."
    },
    poder: {
      t: "Espacio y poder",
      d: "El poder se ejerce también organizando el espacio: infraestructuras, fronteras, centros y periferias.",
      what: "El poder organiza centros y periferias. Lo apartado resulta de un origen declarado.",
      use: "Cambiar el centro reordena quién queda lejos. Esa decisión es analítica y política.",
      map: "Elige Bogotá, Cali o el puerto: el color de lejanía cambia."
    },
    cultura: {
      t: "Territorialidad cultural",
      d: "Formas en que un grupo construye vínculo con el espacio que habita: memoria, práctica y sentido colectivo.",
      what: "Un grupo habita el espacio con memoria y práctica. Eso convive y choca con el puerto y la vía.",
      use: "Se traduce en capas (consejo, orilla). Aquí son recortes pedagógicos, no títulos.",
      map: "Consejo y orilla muestran otro modo de habitar el mismo municipio."
    },
    geo: {
      t: "Ordenamiento y geoprocesos",
      d: "El ordenamiento decide usos del suelo. Los geoprocesos formulan con geometría qué queda dentro, cerca o fuera.",
      what: "Un geoproceso traduce una pregunta a geometría: cerca de, dentro de, fuera de.",
      use: "Hay que decir qué pregunta responde. No sustituye el tiempo de viaje ni la legitimidad.",
      map: "El anillo de 10 km alrededor del muelle pregunta quién queda cerca del puerto."
    },
    desig: {
      t: "Desigualdad espacial",
      d: "Distribución territorialmente diferenciada de oportunidades, servicios y condiciones de vida.",
      what: "La injusticia tiene dirección geográfica (Soja). El lugar de residencia condiciona derechos.",
      use: "Localizar brechas. El mapa no debe convertirse en estigma.",
      map: "Mismo Valle: Cali en tonos claros, Buenaventura en oscuros. Índice pedagógico."
    },
    paz: {
      t: "Paz territorial",
      d: "La paz se materializa en los lugares donde la violencia y el abandono reconfiguraron la vida.",
      what: "La paz se juega en los lugares: agua, salud, reconocimiento y quién queda dentro del ordenamiento.",
      use: "Un mapa de paz que solo muestra el puerto queda incompleto.",
      map: "El muelle frente al litoral: ¿ciudadanía plena o territorio de sacrificio?"
    }
  };

  const FIGS = {
    escala: `<div class="fig" aria-hidden="true">
      <svg viewBox="0 0 340 168" role="img">
        <text x="6" y="14" fill="#d4652c" font-size="10" font-weight="600">1. Escala del mapa</text>
        <rect x="6" y="22" width="150" height="58" rx="6" fill="#241e18" stroke="#c45c2a"/>
        <path d="M18 68 H142 M18 56 H110 M36 44 H142" stroke="#f0d9a8" stroke-width="1.5"/>
        <circle cx="70" cy="50" r="4" fill="#c45c2a"/>
        <text x="16" y="36" fill="#f0d9a8" font-size="8">1:10.000 · calle</text>
        <rect x="184" y="22" width="150" height="58" rx="6" fill="#241e18" stroke="#6b5e50"/>
        <path d="M214 40 C228 48 244 68 262 72 C280 64 300 42 318 36 C300 52 272 80 246 72 C228 62 214 50 214 40Z" fill="#3d8b6e"/>
        <circle cx="268" cy="58" r="2.4" fill="#c45c2a"/>
        <text x="194" y="36" fill="#a89886" font-size="8">1:5.000.000 · país</text>
        <rect x="6" y="86" width="28" height="6" fill="#f0d9a8"/>
        <rect x="34" y="86" width="28" height="6" fill="#241e18" stroke="#f0d9a8"/>
        <rect x="62" y="86" width="28" height="6" fill="#f0d9a8"/>
        <text x="94" y="92" fill="#a89886" font-size="8">gráfica</text>
        <text x="184" y="92" fill="#f3ebe1" font-size="12">1 : 50.000</text>
        <text x="248" y="92" fill="#a89886" font-size="8">numérica</text>
        <text x="6" y="116" fill="#d4652c" font-size="10" font-weight="600">2. Recorte de la pregunta</text>
        <rect x="6" y="124" width="100" height="38" rx="6" fill="#241e18" stroke="#6b5e50"/>
        <circle cx="56" cy="143" r="3" fill="#c45c2a"/>
        <text x="56" y="156" text-anchor="middle" fill="#a89886" font-size="8">Colombia</text>
        <rect x="120" y="124" width="100" height="38" rx="6" fill="#241e18" stroke="#c45c2a"/>
        <rect x="148" y="134" width="44" height="14" rx="2" fill="#c45c2a" opacity=".7"/>
        <text x="170" y="156" text-anchor="middle" fill="#f0d9a8" font-size="8">Valle</text>
        <rect x="234" y="124" width="100" height="38" rx="6" fill="#241e18" stroke="#c45c2a"/>
        <path d="M248 148 C258 136 272 134 286 140 C298 136 318 142 322 150" fill="#3d8b6e"/>
        <circle cx="252" cy="146" r="3" fill="#f0d9a8"/>
        <text x="284" y="156" text-anchor="middle" fill="#f0d9a8" font-size="8">Buenaventura</text>
      </svg>
    </div>`,
    src: `<div class="fig" aria-hidden="true">
      <svg viewBox="0 0 340 100">
        <rect x="6" y="8" width="102" height="72" rx="6" fill="#241e18" stroke="#6b5e50"/>
        <text x="14" y="26" fill="#d4652c" font-size="9">Geográfico</text>
        <text x="14" y="44" fill="#f3ebe1" font-size="10">3,89° N</text>
        <text x="14" y="58" fill="#f3ebe1" font-size="10">77,05° O</text>
        <text x="14" y="72" fill="#a89886" font-size="8">EPSG:4326 · grados</text>
        <rect x="119" y="8" width="102" height="72" rx="6" fill="#241e18" stroke="#6b5e50"/>
        <text x="127" y="26" fill="#d4652c" font-size="9">Mapa web</text>
        <text x="127" y="44" fill="#f3ebe1" font-size="10">Web Mercator</text>
        <text x="127" y="58" fill="#a89886" font-size="8">Pantalla, no área</text>
        <text x="127" y="72" fill="#a89886" font-size="8">EPSG:3857</text>
        <rect x="232" y="8" width="102" height="72" rx="6" fill="#241e18" stroke="#c45c2a"/>
        <text x="240" y="26" fill="#d4652c" font-size="9">Oficial Colombia</text>
        <text x="240" y="44" fill="#f3ebe1" font-size="10">MAGNA-SIRGAS</text>
        <text x="240" y="58" fill="#f0d9a8" font-size="9">metros · km²</text>
        <text x="240" y="72" fill="#a89886" font-size="8">EPSG:9377</text>
      </svg>
      <p class="fig-cap">El mismo punto del puerto. Solo la columna naranja sirve para informar área y distancia en Colombia.</p>
    </div>`,
    capa: `<div class="fig" aria-hidden="true">
      <svg viewBox="0 0 340 92">
        <rect x="70" y="8" width="200" height="22" rx="3" fill="#3d8b6e" opacity=".85"/>
        <text x="80" y="23" fill="#f3ebe1" font-size="10">Capa 3 · estero (polígono)</text>
        <rect x="58" y="34" width="200" height="22" rx="3" fill="#d4a24a" opacity=".9"/>
        <text x="68" y="49" fill="#1c1610" font-size="10">Capa 2 · vía (línea)</text>
        <rect x="46" y="60" width="200" height="22" rx="3" fill="#c45c2a"/>
        <text x="56" y="75" fill="#fff7f0" font-size="10">Capa 1 · municipio (polígono + tabla)</text>
      </svg>
      <p class="fig-cap">Un SIG apila capas. Cada una une una geometría (punto, línea o polígono) con atributos.</p>
    </div>`,
    geo: `<div class="fig" aria-hidden="true">
      <svg viewBox="0 0 340 88">
        <circle cx="70" cy="44" r="28" fill="none" stroke="#f0d9a8" stroke-dasharray="4 3"/>
        <circle cx="70" cy="44" r="4" fill="#c45c2a"/>
        <text x="58" y="82" fill="#a89886" font-size="9">Buffer</text>
        <rect x="130" y="28" width="36" height="28" fill="#3d8b6e" opacity=".8"/>
        <circle cx="148" cy="42" r="22" fill="#f0d9a8" opacity=".35" stroke="#f0d9a8"/>
        <text x="128" y="82" fill="#a89886" font-size="9">Cruce</text>
        <rect x="210" y="22" width="44" height="40" fill="#3d8b6e" opacity=".5"/>
        <path d="M210 42 H254" stroke="#241e18" stroke-width="16"/>
        <text x="208" y="82" fill="#a89886" font-size="9">Diferencia</text>
        <rect x="280" y="26" width="22" height="32" fill="#c45c2a"/>
        <rect x="298" y="30" width="22" height="28" fill="#c45c2a"/>
        <text x="278" y="82" fill="#a89886" font-size="9">Fusión</text>
      </svg>
      <p class="fig-cap">Geoprocesos: anillo, qué cae dentro, qué queda fuera, borrar límites internos.</p>
    </div>`
  };

  let DEP = [], MUN = [], DEPBY = {}, MUNBY = {};
  let map, mini, viewRect, graticule, layers = {}, S = {};
  let beat = 0, mode = "caso", dockPhase = "leer", labSlot = "a", labBeat = 0;
  let answered = {}, seenConcept = {}, sessionDone = false;

  const ringArea = (q) => { let s = 0; for (let i = 0; i < q.length - 1; i++) s += q[i][0] * q[i + 1][1] - q[i + 1][0] * q[i][1]; return s / 2; };
  const polysOf = (g) => g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
  function areaKm2(g) {
    let A = 0;
    for (const poly of polysOf(g)) poly.forEach((r, i) => {
      const q = r.map((c) => to9377.forward(c));
      A += (i ? -1 : 1) * Math.abs(ringArea(q));
    });
    return A / 1e6;
  }
  function distKm(a, b) {
    const p = to9377.forward(a), q = to9377.forward(b);
    return Math.hypot(p[0] - q[0], p[1] - q[1]) / 1000;
  }
  function prep(f) {
    f._a = areaKm2(f.geometry);
    f._c = turf.centroid(f).geometry.coordinates;
    return f;
  }

  function shuffleAsk(ask) {
    const items = ask.opts.map((t, i) => ({ t, ok: i === ask.a }));
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return { opts: items.map((x) => x.t), a: items.findIndex((x) => x.ok) };
  }

  const STEPS = [
    {
      id: "apertura",
      n: "1 · Territorio socioespacial",
      title: "Cómo se produce el espacio de Buenaventura",
      concept: "socio",
      story: `<p>El mapa muestra Colombia. Todavía no señalamos el municipio: primero se define la categoría con la que se lee.</p>
        <p>Lefebvre plantea que el espacio lo produce la sociedad. El <b>territorio socioespacial</b> reúne puerto, Estado, comunidades del litoral, economías legales e ilegales y memorias de la violencia. El paro cívico de 2017 se comprende dentro de esa producción histórica.</p>`,
      def: "<b>Territorio socioespacial.</b> Configuración de significados, identidades y relaciones de poder que se expresan espacialmente. El recorte municipal localiza; esta categoría interpreta.",
      ask: {
        q: "Según lo leído, el territorio socioespacial describe:",
        opts: [
          "Únicamente el límite municipal del DANE",
          "El espacio que producen el puerto, el Estado, las comunidades y sus memorias",
          "Únicamente el color de la imagen satelital"
        ],
        a: 1,
        ok: "El recorte municipal sirve para localizar. El territorio socioespacial interpreta quién produce ese lugar y con qué proyecto.",
        bad: "El límite y la imagen son datos de partida. La categoría nombra la producción social del espacio."
      }
    },
    {
      id: "pregunta",
      n: "2 · Pregunta espacial",
      title: "Traducir el paro a una pregunta que el mapa pueda trabajar",
      concept: "pregunta",
      story: `<p>Una <b>pregunta de investigación</b> orienta qué se busca y qué se deja fuera. Se vuelve <b>espacial</b> cuando incluye un dónde: concentración, distancia, interior o entorno.</p>
        <p>Ejemplo de formulación: ¿dónde se sitúa el puerto respecto de la ciudad, del Valle y de las territorialidades del litoral? El Valle del Cauca está marcado. Buenaventura se observa como margen de un departamento que concentra institución en Cali.</p>`,
      def: "<b>Pregunta espacial.</b> Pregunta de investigación con geometría. Sin ella, el mapa acumula capas y no responde un problema de conocimiento.",
      ask: {
        q: "¿Por qué este paso sitúa primero el Valle del Cauca y no un barrio de la cabecera?",
        opts: [
          "Porque el paro cívico se organizó en Cali",
          "Porque Buenaventura se comprende también como margen dentro del Valle",
          "Porque el departamento se ve más grande en la pantalla"
        ],
        a: 1,
        ok: "Es una decisión de escala: el caso se sitúa en una jerarquía regional antes de bajar al lugar.",
        bad: "La razón es analítica: colocar a Buenaventura dentro del Valle, no la estética del mapa."
      }
    },
    {
      id: "lugar",
      n: "3 · Lectura espacial",
      title: "Municipio, cabecera y puerto: tres recortes",
      concept: "capa",
      story: `<p>La <b>lectura espacial</b> identifica patrones: comercio concentrado en un punto, precariedad en las comunas, hinterland de río y manglar. En el SIG esa lectura usa <b>capas</b>: geometría unida a atributos.</p>
        <p>El polígono es el límite municipal DANE. El municipio supera los seis mil kilómetros cuadrados. La ciudad puerto ocupa el borde occidental. Distinguir esos recortes evita políticas que no aterrizan.</p>`,
      def: "<b>Capa.</b> Recorte que une una forma (punto, línea o polígono) con una tabla. Identificar es hacer clic y leer esa tabla.",
      ask: {
        q: "Al identificar el polígono naranja, ¿qué capa estás leyendo?",
        opts: [
          "El territorio cotidiano de las comunidades",
          "El límite municipal del DANE, útil para localizar e incompleto para comprender la vida",
          "El área exacta que cubrió el paro de 2017"
        ],
        a: 1,
        ok: "Es la capa municipal. Permite medir y localizar. El territorio socioespacial exige otras capas.",
        bad: "Ese polígono nombra el municipio. Ni la vida cotidiana ni el paro caben enteros en ese recorte."
      }
    },
    {
      id: "capas",
      n: "4 · Territorialidad cultural",
      title: "Territorialidades superpuestas sobre el mismo suelo",
      concept: "cultura",
      story: `<p>Cada capa nombra un actor. El Estado nombra el municipio. El capital nombra puerto y vía. Las comunidades del litoral nombran el espacio como vida, memoria y continuidad. Esa forma de habitar es la <b>territorialidad cultural</b>.</p>
        <p>El ámbar es un recorte pedagógico de consejo comunitario: sirve para pensar el traslape. El estero introduce la relación territorio naturaleza. Los imaginarios del “puerto moderno” conviven con la experiencia cotidiana de las comunas.</p>`,
      def: "<b>Superposición.</b> Varias territorialidades sobre el mismo suelo. Hacerlas visibles es un insumo del ordenamiento.",
      ask: {
        q: "Si enciendes las capas del puerto y del consejo comunitario y coinciden en el mismo lugar, ¿qué significa?",
        opts: [
          "Que el mapa está mal dibujado y hay que borrar una capa",
          "Que dos territorialidades distintas coinciden sobre el mismo suelo",
          "Que el municipio no debería existir"
        ],
        a: 1,
        ok: "Eso se llama superposición. El SIG no corrige el conflicto: lo hace visible para el análisis.",
        bad: "La coincidencia de capas expresa una disputa territorial. No es un fallo de dibujo."
      }
    },
    {
      id: "medir",
      n: "5 · Sistema de referencia",
      title: "Declarar el sistema con el que se mide",
      concept: "src",
      story: `<p>Un diagnóstico usa áreas y distancias. En grados no hay metros. El mapa web (Web Mercator) sirve para pantallas. Colombia mide en MAGNA-SIRGAS Origen-Nacional, en metros.</p>`,
      def: "<b>Sistema de referencia.</b> Convenio que convierte coordenadas en metros. Sin declararlo, las cifras no son comparables.",
      ask: {
        q: "Si debes reportar el área de Buenaventura en un informe, ¿qué cifra usas?",
        opts: [
          "El área expresada en grados de latitud y longitud",
          "El área calculada en MAGNA-SIRGAS Origen-Nacional, en km²",
          "Cualquiera, porque el dibujo se ve igual"
        ],
        a: 1,
        ok: "El mapa puede verse parecido y las magnitudes, distintas. En Colombia el sistema oficial da sentido a los kilómetros.",
        bad: "Los grados no expresan superficie. El mapa web no está diseñado para medir el país."
      }
    },
    {
      id: "escalas",
      n: "6 · Escalas",
      title: "Tres recortes, tres lecturas",
      concept: "escala",
      story: `<p>El mapa reduce el terreno: <b>1:10.000</b> ve una calle; <b>1:5.000.000</b> ve el país. La barra de km es la escala gráfica.</p>
        <p>La pregunta también tiene recorte. Pulsa y mira qué aparece y qué se oculta.</p>`,
      def: "<b>Escala.</b> Del mapa (reducción) y de la pregunta (Colombia, Valle o Buenaventura).",
      ask: {
        q: "Al pasar de la vista nacional a la municipal, ¿qué cambia en el análisis?",
        opts: [
          "Nada: el país ya contiene toda la información local",
          "Aparecen el estero, las comunas y la distancia cotidiana a Cali, que la vista nacional oculta",
          "Desaparece el océano Pacífico"
        ],
        a: 1,
        ok: "Cada escala muestra y oculta. La nacional vuelve al municipio un punto; la local muestra la vida interior.",
        bad: "Dibujar el municipio pequeño en el país no equivale a haber comprendido lo local."
      }
    },
    {
      id: "poder",
      n: "7 · Espacio y poder",
      title: "Quién se declara centro",
      concept: "poder",
      story: `<p>El color mide distancia en línea recta al centro que elijas. Distingue lejanía geométrica de tiempo de viaje y de presencia institucional. Con Bogotá o Cali, Buenaventura queda lejos. Si el centro es el puerto, Cali aparece como margen del Pacífico.</p>
        <p><b>Espacio y poder:</b> el poder organiza centros y periferias. Lo “apartado” resulta de un origen declarado. El espacio también aloja resistencias: territorialidades colectivas que disputan ese orden.</p>`,
      def: "<b>Periferia.</b> Posición relativa a un centro. Si el centro no se nombra, el abandono se presenta como dato natural.",
      ask: {
        q: "Si cambias el centro de Bogotá al puerto, ¿qué ocurre con la idea de periferia?",
        opts: [
          "Sigue igual, porque el mar determina quién queda lejos",
          "Se reordena: la periferia depende de quién se declara centro",
          "Buenaventura deja de pertenecer a Colombia"
        ],
        a: 1,
        ok: "Tres centros producen tres mapas de lo lejano. La distancia es real; el origen es una decisión política.",
        bad: "La posición costera no produce, por sí sola, abandono institucional."
      }
    },
    {
      id: "geo",
      n: "8 · Ordenamiento y geoprocesos",
      title: "Diez kilómetros alrededor del muelle",
      concept: "geo",
      story: `<p>El <b>ordenamiento</b> decide usos del suelo, corredores y zonas. Un <b>geoproceso</b> traduce una pregunta a geometría. Buffer: anillo a distancia fija. Cruce: qué cae dentro. Diferencia: qué queda fuera.</p>
        <p>Diez kilómetros alrededor del puerto preguntan si el desarrollo del muelle alcanza a quien vive al lado. El cruce no resuelve el conflicto; lo vuelve argumentable.</p>`,
      def: "<b>Geoproceso.</b> Operación geométrica al servicio de una pregunta de ordenamiento. No sustituye el tiempo de viaje ni la legitimidad política.",
      ask: {
        q: "Al cruzar el anillo de 10 km con las otras capas, ¿qué estás obteniendo?",
        opts: [
          "La solución política del paro cívico",
          "Una respuesta geométrica a qué territorialidades quedan cerca del puerto",
          "El producto interno del Valle del Cauca"
        ],
        a: 1,
        ok: "Eso es un geoproceso: traduce una pregunta de proximidad a geometría. El taller permite cambiar el radio.",
        bad: "El cruce no pacifica ni mide la economía. Muestra qué queda cerca del muelle."
      }
    },
    {
      id: "desig",
      n: "9 · Desigualdad espacial",
      title: "Ciudadanía diferenciada en el mismo departamento",
      concept: "desig",
      story: `<p>El color es un índice pedagógico de privación, distinto de un censo. Cali aparece en tonos claros; Buenaventura, en tonos oscuros. La brecha cubre agua, salud, seguridad y reconocimiento.</p>
        <p>La <b>desigualdad espacial</b> territorializa el acceso a derechos. La <b>cohesión territorial</b> busca que el lugar de residencia no predetermine una ciudadanía de segunda. El desplazamiento y la violencia urbana han reforzado esa geografía.</p>`,
      def: "<b>Justicia espacial.</b> La injusticia tiene dirección geográfica (Soja). El mapa localiza brechas; el estigma las convierte en destino.",
      ask: {
        q: "Cali aparece en tonos claros y Buenaventura en tonos oscuros. ¿Qué indica esa diferencia?",
        opts: [
          "Un problema de colores del mapa",
          "Una desigualdad espacial: el lugar de residencia condiciona el acceso a derechos",
          "Que el Valle debería dividirse en dos departamentos"
        ],
        a: 1,
        ok: "La paleta traduce un patrón histórico. La respuesta institucional consiste en redistribuir condiciones, no en redibujar límites.",
        bad: "Ni la paleta ni partir el departamento agotan el problema. El mapa localiza una brecha de ciudadanía."
      }
    },
    {
      id: "cierre",
      n: "10 · Paz territorial",
      title: "Memoria, naturaleza y ciudadanía en el mapa de la paz",
      concept: "paz",
      story: `<p>Los conceptos se articulan en el caso. Territorio socioespacial: el muelle y la orilla se producen juntos y de modo desigual. Pregunta espacial: un dónde. Lectura y capa: el polígono ayuda y exige más recortes. Escalas: el puerto es nacional y el agua es local. Espacio y poder: la periferia tiene centro. Territorialidad cultural y memoria: hay quienes ya habitaban el estero. Geoprocesos: el traslape se muestra. Desigualdad: Cali y Buenaventura no viven el mismo departamento.</p>
        <p>La <b>paz territorial</b> evalúa ese conjunto. La geografía crítica advierte el riesgo de territorios de sacrificio. El mapa de la paz incluye salud, memoria, naturaleza y territorialidades colectivas.</p>`,
      def: "<b>Paz territorial.</b> Criterio de lectura: el desarrollo del muelle se juzga también por la ciudadanía que produce en el litoral.",
      ask: {
        q: "En un proceso de paz territorial, ¿cuál es el uso incorrecto del mapa?",
        opts: [
          "Mostrar el límite municipal del DANE",
          "Presentar el polígono y el puerto como si agotaran el territorio",
          "Calcular distancias en el sistema oficial"
        ],
        a: 1,
        ok: "El límite y la medida hacen falta. El uso incorrecto es tratar el recorte administrativo como si fuera toda la vida del lugar.",
        bad: "Mostrar el límite y medir con rigor forman parte del oficio. El uso incorrecto es dar el territorio por cerrado."
      }
    }
  ];

  function styleDept(opt = {}) {
    return {
      color: opt.line || "#efe6d8",
      weight: opt.w || 0.9,
      fillColor: opt.fill || "#2c241c",
      fillOpacity: opt.fo ?? 0.22,
      lineJoin: "round",
      lineCap: "round",
      smoothFactor: 1.6
    };
  }
  function styleMun(fill) {
    return {
      color: "#1a1612",
      weight: 0.6,
      fillColor: fill || "#c9a36a",
      fillOpacity: 0.52,
      lineJoin: "round",
      lineCap: "round",
      smoothFactor: 1.4
    };
  }

  function clearOverlays() {
    Object.keys(layers).forEach((k) => {
      if (layers[k] && map.hasLayer(layers[k])) map.removeLayer(layers[k]);
    });
    layers = {};
  }
  function addGeo(id, gj, style, onEach) {
    if (layers[id]) map.removeLayer(layers[id]);
    layers[id] = L.geoJSON(gj, {
      style: typeof style === "function" ? style : () => style,
      pointToLayer: (f, latlng) => L.circleMarker(latlng, {
        radius: f.properties._r || 8, color: "#1c1814", weight: 1.5,
        fillColor: f.properties._fill || "#c45c2a", fillOpacity: 0.95
      }),
      onEachFeature: (f, layer) => {
        layer.on("mouseover", () => {
          if (layer.setStyle) layer.setStyle({ weight: 1.8, fillOpacity: Math.min((layer.options.fillOpacity || 0.4) + 0.14, 0.8) });
          if (layer.bringToFront) layer.bringToFront();
        });
        layer.on("mouseout", () => { try { if (layers[id]) layers[id].resetStyle(layer); } catch (e) {} });
        if (onEach) onEach(f, layer);
      }
    }).addTo(map);
    return layers[id];
  }
  function addPin(lnglat, name, dir = "right") {
    if (!layers.pins) layers.pins = L.layerGroup().addTo(map);
    const off = { right: [12, 0], left: [-12, 0], top: [0, -12], bottom: [0, 12] }[dir] || [12, 0];
    L.circleMarker([lnglat[1], lnglat[0]], {
      radius: 6, color: "#f0d9a8", weight: 1.6, fillColor: "#c45c2a", fillOpacity: 0.95
    }).bindTooltip(esc(name), {
      permanent: true, className: "gis-tip", direction: dir, offset: off, opacity: 1
    }).addTo(layers.pins);
  }
  function addPlaceLabel(lnglat, name, anchor = [0, 18]) {
    if (!layers.pins) layers.pins = L.layerGroup().addTo(map);
    L.marker([lnglat[1], lnglat[0]], {
      interactive: false, keyboard: false, zIndexOffset: 500,
      icon: L.divIcon({ className: "gis-lab", html: `<span>${esc(name)}</span>`, iconSize: [0, 0], iconAnchor: anchor })
    }).addTo(layers.pins);
  }
  function addDistLine(a, b, id = "linea") {
    addGeo(id, turf.lineString([a, b]), { color: "#f0d9a8", weight: 2.6, dashArray: "7 8" });
    const d = distKm(a, b);
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (!layers.pins) layers.pins = L.layerGroup().addTo(map);
    L.marker([mid[1], mid[0]], {
      interactive: false, keyboard: false, zIndexOffset: 700,
      icon: L.divIcon({
        className: "gis-km",
        html: `<span>${nf(d, 0)} km</span>`,
        iconSize: [96, 26],
        iconAnchor: [48, 13]
      })
    }).addTo(layers.pins);
    return d;
  }
  function flyGis(f, extra = {}) {
    const b = turf.bbox(f);
    map.flyToBounds([[b[1], b[0]], [b[3], b[2]]], {
      paddingTopLeft: [48, 20],
      paddingBottomRight: [28, 88],
      duration: 1.2,
      easeLinearity: 0.2,
      maxZoom: extra.maxZoom || 11
    });
  }
  function fitFeat(f, extra) { flyGis(f, extra); }
  function setHud(h) {
    const el = $("#hud");
    if (!el) return;
    el.innerHTML = (h || "").replace(/<br\s*\/?>/gi, " · ");
  }
  function setLegend(h) {
    const el = $("#legend");
    if (!el) return;
    el.innerHTML = `<span><i style="border:1px solid #cbbba8;background:transparent"></i>Municipios DANE</span>` + (h || "");
  }

  function intersectSafe(a, b) {
    try {
      return { ok: true, feat: turf.intersect(a, b) || null };
    } catch (e) {
      return { ok: false, feat: null };
    }
  }

  function seed(lng, lat, km, props, clip) {
    let c = turf.buffer(turf.point([lng, lat]), km, { units: "kilometers" });
    const clipRes = intersectSafe(c, clip);
    if (clipRes.ok && clipRes.feat) c = clipRes.feat;
    c.properties = props;
    return c;
  }

  function buildScenario() {
    const bv = MUNBY[BV], cali = MUNBY[CALI], bog = MUNBY[BOG], valle = DEPBY[VALLE];
    const valleMuns = MUN.filter((f) => f.properties.dcode === VALLE);
    const town = turf.point(PORT, { nombre: "Cabecera y puerto", _fill: "#f0d9a8", _r: 8 });
    const via = turf.lineString([cali._c, [-76.72, 3.72], [-76.9, 3.8], PORT], { nombre: "Vía al mar" });
    let estero = turf.buffer(turf.lineString([[-77.4, 3.95], [-77.2, 3.92], [-77.05, 3.89], [-76.9, 3.78]]), 6, { units: "kilometers" });
    const esteroClip = intersectSafe(estero, bv);
    if (esteroClip.ok && esteroClip.feat) estero = esteroClip.feat;
    estero.properties = { nombre: "Estero y manglar" };
    const consejo = seed(-77.15, 3.55, 14, { nombre: "Consejo comunitario rural del litoral", tipo: "territorio colectivo" }, bv);
    const bajamar = seed(-77.06, 3.88, 3.2, { nombre: "Orilla urbana", tipo: "comunas sobre el estero" }, bv);
    S = { bv, cali, bog, valle, valleMuns, town, via, estero, consejo, bajamar };
  }

  function layerCard(items) {
    $("#layers-card").innerHTML = `<b>Capas · clic para encender</b>` +
      items.map((it) => `<label class="layerrow"><input type="checkbox" data-ly="${it.id}" ${it.on ? "checked" : ""}> ${esc(it.name)}</label>`).join("");
    $$("#layers-card input").forEach((inp) => {
      inp.onchange = () => {
        if (!layers[inp.dataset.ly]) return;
        if (inp.checked) {
          layers[inp.dataset.ly].addTo(map);
          setHud("Encendida: " + inp.parentNode.textContent.trim());
        } else map.removeLayer(layers[inp.dataset.ly]);
      };
    });
  }

  function paintColombia(markValle) {
    clearOverlays();
    addGeo("muns", { type: "FeatureCollection", features: MUN }, (f) => {
      const on = markValle && f.properties.dcode === VALLE;
      return {
        color: on ? "#f0d9a8" : "#5a4e42",
        weight: on ? 0.65 : 0.25,
        fillColor: on ? "#c45c2a" : "#2a241e",
        fillOpacity: on ? 0.48 : 0.32,
        lineJoin: "round",
        lineCap: "round",
        smoothFactor: 1.3
      };
    }, (f, layer) => {
      layer.on("click", () => {
        const dep = f.properties.dname || f.properties.name;
        setHud(`${esc(dep)} · ${esc(f.properties.name)}`);
        if (f.properties.dcode === VALLE) {
          flyGis({ type: "FeatureCollection", features: S.valleMuns }, { maxZoom: 8 });
          if (STEPS[beat].id === "pregunta") {
            answered.preguntaClick = true;
            const toAsk = $("#to-ask");
            if (toAsk) {
              toAsk.disabled = false;
              toAsk.removeAttribute("title");
            }
          }
        }
      });
    });
    if (markValle && S.valleMuns) flyGis({ type: "FeatureCollection", features: S.valleMuns }, { maxZoom: 8 });
    else map.flyTo([4.5, -74.1], 5.7, { duration: 1.35, easeLinearity: 0.2 });
  }

  function showMap() {
    const id = STEPS[beat].id;
    $("#layers-card").innerHTML = "";
    setLegend("");
    if (!S.bv) return;

    if (id === "apertura") {
      paintColombia(false);
      setHud("Colombia · límites municipales DANE");
      setLegend(`<span><i style="background:#3a2e24;border:1px solid #efe6d8"></i>Departamentos</span>`);
    }
    if (id === "pregunta") {
      paintColombia(true);
      setHud("Valle del Cauca. Clic para identificar; el mapa se acerca al departamento.");
    }
    if (id === "lugar") {
      clearOverlays();
      addGeo("valleM", { type: "FeatureCollection", features: S.valleMuns }, styleMun("#4a3c32"));
      addGeo("bv", S.bv, { color: "#f0d9a8", weight: 2, fillColor: "#c45c2a", fillOpacity: 0.45 }, (f, layer) => {
        layer.on("click", () => {
          setHud(`<b>Buenaventura</b> · DANE ${BV} · ${nf(f._a, 0)} km²`);
        });
      });
      addGeo("town", S.town);
      addPin(PORT, "Puerto", "left");
      addPlaceLabel(S.bv._c, "Municipio de Buenaventura", [0, 10]);
      fitFeat(S.bv, { maxZoom: 10 });
      setHud("Clic en el polígono naranja: es el límite municipal DANE.");
      setLegend(`<span><i style="background:#c45c2a"></i>Límite municipal</span><span><i style="background:#f0d9a8;border-radius:50%"></i>Cabecera / puerto</span>`);
    }
    if (id === "capas") {
      clearOverlays();
      addGeo("bv", S.bv, { color: "#efe6d8", weight: 1.3, fillColor: "#2a241e", fillOpacity: 0.35 });
      addGeo("estero", S.estero, { color: "#3d8b6e", weight: 1, fillColor: "#3d8b6e", fillOpacity: 0.4 });
      addGeo("consejo", S.consejo, { color: "#d4a24a", weight: 1.3, fillColor: "#d4a24a", fillOpacity: 0.4 });
      addGeo("bajamar", S.bajamar, { color: "#4f8fb8", weight: 1.2, fillColor: "#4f8fb8", fillOpacity: 0.4 });
      addGeo("via", S.via, { color: "#f3ebe1", weight: 3 });
      addGeo("town", S.town);
      addPin(PORT, "Puerto", "left");
      addPlaceLabel([-77.28, 3.94], "Estero y manglar", [70, 8]);
      fitFeat(S.bv, { maxZoom: 10 });
      layerCard([
        { id: "bv", name: "Municipio", on: true },
        { id: "estero", name: "Estero", on: true },
        { id: "town", name: "Puerto", on: true },
        { id: "via", name: "Vía al mar", on: false },
        { id: "consejo", name: "Consejo comunitario", on: false },
        { id: "bajamar", name: "Orilla urbana", on: false }
      ]);
      ["via", "consejo", "bajamar"].forEach((k) => layers[k] && map.removeLayer(layers[k]));
      setHud("Clic en las casillas de la derecha: enciende vía, consejo y orilla. Mira cómo se pisan.");
      setLegend(`<span><i style="background:#3d8b6e"></i>Estero (verde)</span><span><i style="background:#d4a24a"></i>Consejo (ámbar)</span><span><i style="background:#4f8fb8"></i>Orilla (azul)</span><span><i style="background:#c45c2a;width:8px;height:8px;border-radius:50%"></i>Puerto</span>`);
    }
    if (id === "medir") {
      clearOverlays();
      addGeo("bv", S.bv, { color: "#c45c2a", weight: 2, fillColor: "#c45c2a", fillOpacity: 0.4 });
      addGeo("town", S.town);
      const a9 = S.bv._a;
      let A = 0;
      for (const poly of polysOf(S.bv.geometry)) poly.forEach((r, i) => {
        const q = r.map((c) => to3857.forward(c));
        A += (i ? -1 : 1) * Math.abs(ringArea(q));
      });
      const d = addDistLine(S.bog._c, PORT);
      addPin(PORT, "Puerto", "left");
      addPin(S.bog._c, "Bogotá", "right");
      flyGis({ type: "FeatureCollection", features: [S.bv, turf.point(S.bog._c)] }, { maxZoom: 7 });
      setHud(`Área MAGNA: ${nf(a9, 0)} km² · mapa web: ${nf(A / 1e6, 0)} km² · línea: ${nf(d, 0)} km`);
      setLegend(`<span><i style="background:#c45c2a"></i>Municipio (${nf(a9, 0)} km² MAGNA)</span><span><i style="background:#c45c2a;width:8px;height:8px;border-radius:50%"></i>Puerto y Bogotá</span><span><i style="border-top:2px dashed #f0d9a8;height:0;background:transparent;width:18px"></i>Distancia ${nf(d, 0)} km</span>`);
    }
    if (id === "escalas") paintScale("pais");
    if (id === "poder") paintPower(BOG);
    if (id === "geo") {
      clearOverlays();
      addGeo("bv", S.bv, { color: "#efe6d8", weight: 1.2, fillColor: "#2a241e", fillOpacity: 0.3 });
      addGeo("estero", S.estero, { color: "#3d8b6e", weight: 1, fillColor: "#3d8b6e", fillOpacity: 0.35 });
      addGeo("consejo", S.consejo, { color: "#d4a24a", weight: 1.2, fillColor: "#d4a24a", fillOpacity: 0.35 });
      addGeo("bajamar", S.bajamar, { color: "#4f8fb8", weight: 1.2, fillColor: "#4f8fb8", fillOpacity: 0.4 });
      addGeo("buf", turf.buffer(turf.point(PORT), 10, { units: "kilometers" }), { color: "#f0d9a8", weight: 2, dashArray: "4 4", fillColor: "#f0d9a8", fillOpacity: 0.12 });
      addGeo("town", S.town);
      addPin(PORT, "Muelle", "left");
      addPlaceLabel([-76.88, 4.02], "Anillo 10 km", [0, 12]);
      addPlaceLabel([-77.15, 3.48], "Consejo", [0, 8]);
      fitFeat(S.bv, { maxZoom: 10 });
      setHud("El círculo punteado son 10 km desde el muelle. Clic en Cruzar el anillo.");
      setLegend(`<span><i style="border:1px dashed #f0d9a8;background:rgba(240,217,168,.2)"></i>Anillo 10 km</span><span><i style="background:#d4a24a"></i>Consejo (ámbar)</span><span><i style="background:#4f8fb8"></i>Orilla (azul)</span><span><i style="background:#3d8b6e"></i>Estero (verde)</span>`);
    }
    if (id === "desig") paintIneq();
    if (id === "cierre") {
      paintColombia(true);
      addGeo("bv", S.bv, { color: "#f0d9a8", weight: 2, fillColor: "#c45c2a", fillOpacity: 0.7 });
      map.flyTo([3.9, -76.2], 6.2, { duration: 1.1 });
      setHud("El caso queda abierto en el taller.");
    }
  }

  function paintScale(level) {
    clearOverlays();
    if (level === "pais") {
      paintColombia(true);
      setHud("Escala nacional · Valle del Cauca respecto del país");
    } else if (level === "dep") {
      addGeo("mun", { type: "FeatureCollection", features: S.valleMuns }, (f) => styleMun(
        f.properties.code === BV ? "#c45c2a" : f.properties.code === CALI ? "#f0d9a8" : "#5a4a3a"
      ));
      addPin(S.cali._c, "Cali", "right");
      addPin(PORT, "Buenaventura", "left");
      flyGis({ type: "FeatureCollection", features: S.valleMuns }, { maxZoom: 8 });
      setHud("Escala del Valle · Cali (claro) y Buenaventura (naranja)");
      setLegend(`<span><i style="background:#c45c2a"></i>Buenaventura</span><span><i style="background:#f0d9a8"></i>Cali</span><span><i style="background:#5a4a3a"></i>Otros municipios del Valle</span>`);
    } else {
      addGeo("bv", S.bv, { color: "#c45c2a", weight: 2, fillColor: "#c45c2a", fillOpacity: 0.25 });
      addGeo("estero", S.estero, { color: "#3d8b6e", weight: 1, fillColor: "#3d8b6e", fillOpacity: 0.4 });
      addGeo("town", S.town);
      addPin(PORT, "Puerto", "left");
      addPlaceLabel(S.bv._c, "Municipio de Buenaventura");
      fitFeat(S.bv, { maxZoom: 9 });
      setHud("Escala municipal: el puerto ocupa el borde occidental del polígono.");
      setLegend(`<span><i style="background:#c45c2a"></i>Municipio</span><span><i style="background:#3d8b6e"></i>Estero</span>`);
    }
  }

  function paintPower(code) {
    clearOverlays();
    const center = code === BV ? { _c: PORT, properties: { name: "Buenaventura" } }
      : code === CALI ? S.cali : S.bog;
    const max = Math.max(...S.valleMuns.map((f) => distKm(f._c, center._c)));
    addGeo("mun", { type: "FeatureCollection", features: S.valleMuns }, (f) => {
      const t = distKm(f._c, center._c) / max;
      const fill = t < 0.28 ? "#3d2a1e" : t < 0.5 ? "#8a4a2a" : t < 0.75 ? "#d4a24a" : "#f0d9a8";
      return styleMun(fill);
    });
    addGeo("centro", turf.point(center._c, { nombre: center.properties.name, _fill: "#c45c2a", _r: 10 }));
    addPin(center._c, "Centro: " + center.properties.name, "right");
    addPin(PORT, "Buenaventura", "left");
    flyGis({ type: "FeatureCollection", features: S.valleMuns }, { maxZoom: 8 });
    setHud(`Centro: ${esc(center.properties.name)} · Buenaventura a ${nf(distKm(PORT, center._c), 0)} km`);
    setLegend(`<span><i style="background:#3d2a1e"></i>Cerca del centro</span><span><i style="background:#f0d9a8"></i>Lejos del centro</span>`);
  }

  function paintIneq() {
    clearOverlays();
    const feats = S.valleMuns.filter((f) => PRIV[f.properties.code] != null);
    const cols = ["#f3e6c8", "#e0c07a", "#c9843a", "#a34a1c", "#6b2410"];
    const br = [16, 22, 30, 38];
    const cls = (x) => { let i = 0; while (i < br.length && x >= br[i]) i++; return i; };
    addGeo("mun", { type: "FeatureCollection", features: feats }, (f) => styleMun(cols[cls(PRIV[f.properties.code])]), (f, layer) => {
      layer.on("click", () => {
        setHud(`<b>${esc(f.properties.name)}</b><br>Privación (escenario): ${nf(PRIV[f.properties.code], 1)}`);
      });
    });
    fitFeat({ type: "FeatureCollection", features: feats });
    addPin(S.cali._c, "Cali", "right");
    addPin(PORT, "Buenaventura", "left");
    setLegend(cols.map((c, i) => `<span><i style="background:${c}"></i>${i === 0 ? "menor privación" : i === 4 ? "mayor" : ""}</span>`).join(""));
    setHud("Haz clic en Cali y en Buenaventura y compara.");
  }

  function runGeo() {
    const buf = turf.buffer(turf.point(PORT), 10, { units: "kilometers" });
    const hits = [];
    let failed = 0;
    for (const a of [S.consejo, S.bajamar, S.estero]) {
      const r = intersectSafe(a, buf);
      if (!r.ok) { failed += 1; continue; }
      if (r.feat) { r.feat.properties = { nombre: a.properties.nombre }; hits.push(r.feat); }
    }
    addGeo("res", { type: "FeatureCollection", features: hits }, { color: "#f0d9a8", weight: 2, fillColor: "#f0d9a8", fillOpacity: 0.7 });
    const at = hits.reduce((s, f) => s + areaKm2(f.geometry), 0);
    if (failed) {
      setHud(`El cruce no se pudo calcular (${failed} capa${failed === 1 ? "" : "s"}). El anillo sigue visible; no es un recorte vacío.`);
    } else {
      setHud(`Listo: ${hits.length} recortes dentro del anillo · ${nf(at, 1)} km². Lo claro toca el puerto.`);
    }
    setLegend(`<span><i style="background:#f0d9a8"></i>Dentro del anillo</span><span><i style="background:#3d8b6e"></i>Estero</span><span><i style="background:#d4a24a"></i>Consejo</span><span><i style="background:#4f8fb8"></i>Orilla</span>`);
    answered.geoRun = true;
  }

  function showConcept(id) {
    const c = CONCEPTS[id];
    if (!c) return;
    $("#c-t").textContent = c.t;
    $("#c-body").innerHTML = `${FIGS[id] || ""}
      <p class="c-lead">${esc(c.d)}</p>
      <div class="c-tiles">
        <div><b>Idea</b><p>${esc(c.what)}</p></div>
        <div><b>Para qué</b><p>${esc(c.use)}</p></div>
        <div><b>En el mapa</b><p>${esc(c.map)}</p></div>
      </div>`;
    $("#concept").hidden = false;
  }

  function renderDock() {
    const dock = $("#dock-scroll"), nav = $("#dock-nav");
    if (mode === "glosario") {
      dock.innerHTML = sessionDone
        ? `<p class="step">Cierre</p><h1>La sesión termina aquí</h1>
          <p>Ya recorriste el caso y le preguntaste al mapa. Si quieres, reabre una palabra. No hay un paso más: el mapa sigue abierto para mirar.</p>`
        : `<p class="step">Conceptos</p><h1>Las palabras que el mapa ya usó</h1>
          <p>Abre un concepto para releerlo: qué es, cómo se usa y cómo se vio en Buenaventura.</p>`;
      dock.innerHTML += `<div class="concept-list">${Object.entries(CONCEPTS).map(([id, c]) =>
        `<button data-c="${id}"><b>${esc(c.t)}</b><span>${esc(c.d)}</span></button>`).join("")}</div>`;
      nav.innerHTML = sessionDone
        ? `<button class="btn" id="back-lab">Al taller</button><button class="btn pri" id="back">Al recorrido</button>`
        : `<button class="btn" id="back">Al recorrido</button>`;
      const back = $("#back"); if (back) back.onclick = () => setMode("caso");
      const backLab = $("#back-lab"); if (backLab) backLab.onclick = () => setMode("taller");
      $$("[data-c]").forEach((b) => b.onclick = () => showConcept(b.dataset.c));
      return;
    }
    if (mode === "taller") { renderTaller(dock, nav); return; }

    const s = STEPS[beat];
    let ask = s.ask;
    const tools = `
      ${s.id === "escalas" ? `<div class="row">${[["pais", "Colombia"], ["dep", "Valle del Cauca"], ["loc", "Buenaventura"]].map(([id, n]) => `<button class="btn sm" data-sc="${id}">${n}</button>`).join("")}</div>` : ""}
      ${s.id === "poder" ? `<div class="row">${[[BOG, "Bogotá"], [CALI, "Cali"], [BV, "El puerto"]].map(([id, n]) => `<button class="btn sm" data-pw="${id}">${n}</button>`).join("")}</div>` : ""}
      ${s.id === "geo" ? `<p class="do-click">Clic en el botón. El mapa deja solo lo que cae dentro de los 10 km.</p><button class="btn pri cta" id="run-geo">Cruzar el anillo</button>` : ""}`;

    if (dockPhase === "leer") {
      dock.innerHTML = `
        <p class="step">${esc(s.n)}</p>
        <h1>${esc(s.title)}</h1>
        <div class="story">${s.story}</div>
        ${FIGS[s.concept] || ""}
        ${tools}
        <div class="def">${s.def}</div>
        <button class="linkish" id="more-c">Ampliar el concepto</button>`;
      const needValle = s.id === "pregunta" && !answered.preguntaClick;
      nav.innerHTML = `<button class="btn" id="prev" ${beat === 0 ? "disabled" : ""}>Atrás</button>
        <button class="btn pri" id="to-ask"${needValle ? ` disabled title="Primero identifica el Valle en el mapa"` : ""}>Comprobar</button>`;
    } else {
      ask = shuffleAsk(s.ask);
      dock.innerHTML = `
        <p class="step">${esc(s.n)} · Comprobar</p>
        <h1>${esc(s.title)}</h1>
        ${tools}
        <div class="ask" id="ask">
          <p class="do-click">Clic en A, B o C.</p>
          <p class="ask-q">${esc(s.ask.q)}</p>
          <div class="ask-opts">${ask.opts.map((o, i) => `<button data-i="${i}"><span class="opt-l">${"ABC"[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>
          <p class="hint" id="ahint">Elige una opción. El recuadro dirá si es correcta o no.</p>
        </div>`;
      nav.innerHTML = `<button class="btn" id="prev">Atrás</button>
        <button class="btn pri" id="next" disabled>${beat === STEPS.length - 1 ? "Abrir el taller" : "Siguiente"}</button>`;
    }

    const goPrev = () => {
      if (dockPhase === "preguntar") { dockPhase = "leer"; renderAll({ keepMap: true }); return; }
      beat = Math.max(0, beat - 1); dockPhase = "leer"; renderAll();
    };
    const prev = $("#prev"); if (prev) prev.onclick = goPrev;
    const toAsk = $("#to-ask");
    if (toAsk) toAsk.onclick = () => { dockPhase = "preguntar"; renderAll({ keepMap: true }); };
    const next = $("#next");
    if (next) next.onclick = () => {
      if (beat === STEPS.length - 1) { labBeat = 0; setMode("taller"); return; }
      beat += 1; dockPhase = "leer"; renderAll();
    };
    $$("[data-sc]").forEach((b) => b.onclick = () => paintScale(b.dataset.sc));
    $$("[data-pw]").forEach((b) => b.onclick = () => paintPower(b.dataset.pw));
    const rg = $("#run-geo"); if (rg) rg.onclick = runGeo;
    const more = $("#more-c"); if (more) more.onclick = () => showConcept(s.concept);
    $$(".ask-opts button[data-i]").forEach((b) => b.onclick = () => {
      const i = +b.dataset.i, ok = i === ask.a;
      $$(".ask-opts button[data-i]").forEach((x) => x.classList.remove("ok", "bad"));
      b.classList.add(ok ? "ok" : "bad");
      const h = $("#ahint");
      h.className = "hint " + (ok ? "ok" : "bad");
      h.innerHTML = ok
        ? `<strong>Correcto.</strong> ${esc(s.ask.ok)}`
        : `<strong>Todavía no.</strong> ${esc(s.ask.bad)} Puedes elegir otra opción.`;
      if (ok) {
        answered[s.id] = true;
        if ($("#next")) $("#next").disabled = false;
      }
    });
  }

  function munPoint(f) { return f.properties.code === BV ? PORT : f._c; }

  function renderTaller(dock, nav) {
    const LAB_Q = [
      { id: "buffer", title: "Cercanía al puerto" },
      { id: "inter", title: "Quién entra al anillo" },
      { id: "dist", title: "Distancia entre municipios" }
    ];
    labBeat = Math.max(0, Math.min(labBeat, LAB_Q.length - 1));
    const muns = S.valleMuns.slice().sort((a, b) => a.properties.name.localeCompare(b.properties.name, "es"));
    const opts = muns.map((f) => `<option value="${esc(f.properties.code)}">${esc(f.properties.name)}</option>`).join("");
    dock.innerHTML = `
      <p class="step" id="lab-step"></p>
      <h1 id="lab-title"></h1>
      <p>Verde = estero. Ámbar = consejo. Azul = orilla. Punto = muelle. Son apoyos de clase, no títulos oficiales.</p>
      <div class="lab-q">
        ${LAB_Q.map((q, i) => `<button type="button" data-i="${i}"><b>${i + 1} de 3</b> ${q.title}</button>`).join("")}
      </div>
      <div class="gcard" id="lab-box"></div>`;

    const fillBox = () => {
      const op = LAB_Q[labBeat].id;
      if (op === "dist") {
        $("#lab-box").innerHTML = `
          <p class="do-click">Clic en dos municipios del Valle, o elígelos en las listas.</p>
          <label class="f">Desde<select id="lab-a">${opts}</select></label>
          <label class="f">Hasta<select id="lab-b">${opts}</select></label>
          <button class="btn pri cta" id="lab-d">Medir</button>
          <p class="hint" id="lab-msg"></p>`;
        $("#lab-a").value = BV;
        $("#lab-b").value = CALI;
        $("#lab-d").onclick = labMeasure;
        labDistBase();
        return;
      }
      const txt = op === "buffer"
        ? "Mueve la barra: el círculo crece desde el muelle. Eso es un anillo (buffer)."
        : "El cruce deja en claro solo la parte verde, ámbar o azul que cae dentro del círculo.";
      $("#lab-box").innerHTML = `
        <p>${txt}</p>
        <label class="f">Radio desde el muelle (3 a 40 km)
          <input type="range" id="lab-r" min="3" max="40" value="10">
        </label>
        <p class="hint" id="lab-rv" style="border:0;padding:4px 0 8px;min-height:0">10 km</p>
        <p class="hint ok" id="lab-msg"></p>`;
      $("#lab-r").oninput = (e) => {
        $("#lab-rv").textContent = e.target.value + " km";
        labRun(op, +e.target.value);
      };
      labBase();
      labRun(op, 10);
    };

    const paintNav = () => {
      const last = labBeat >= LAB_Q.length - 1;
      nav.innerHTML = `<button class="btn" id="lab-prev">${labBeat === 0 ? "Al recorrido" : "Atrás"}</button>
        <button class="btn pri" id="lab-next">${last ? "Cerrar la sesión" : "Siguiente"}</button>`;
      $("#lab-prev").onclick = () => {
        if (labBeat === 0) { setMode("caso"); return; }
        labBeat -= 1;
        syncLab();
      };
      $("#lab-next").onclick = () => {
        if (labBeat >= LAB_Q.length - 1) { sessionDone = true; setMode("glosario"); return; }
        labBeat += 1;
        syncLab();
      };
    };
    const syncLab = () => {
      const q = LAB_Q[labBeat];
      const step = $("#lab-step"), title = $("#lab-title");
      if (step) step.textContent = `Taller · ${labBeat + 1} de 3`;
      if (title) title.textContent = q.title;
      $$(".lab-q button").forEach((b) => b.classList.toggle("on", +b.dataset.i === labBeat));
      fillBox();
      paintNav();
    };
    $$(".lab-q button").forEach((b) => b.onclick = () => {
      labBeat = +b.dataset.i;
      syncLab();
    });
    syncLab();
  }

  function labLegend(extra) {
    setLegend(
      `<span><i style="background:#3d8b6e"></i>Estero (verde)</span>
       <span><i style="background:#d4a24a"></i>Consejo (ámbar)</span>
       <span><i style="background:#4f8fb8"></i>Orilla (azul)</span>
       <span><i style="background:#c45c2a;width:8px;height:8px;border-radius:50%"></i>Muelle</span>` + (extra || "")
    );
  }

  function labBase() {
    clearOverlays();
    addGeo("bv", S.bv, { color: "#efe6d8", weight: 1.2, fillColor: "#2a241e", fillOpacity: 0.3 });
    addGeo("estero", S.estero, { color: "#3d8b6e", weight: 1, fillColor: "#3d8b6e", fillOpacity: 0.4 });
    addGeo("consejo", S.consejo, { color: "#d4a24a", weight: 1, fillColor: "#d4a24a", fillOpacity: 0.4 });
    addGeo("bajamar", S.bajamar, { color: "#4f8fb8", weight: 1, fillColor: "#4f8fb8", fillOpacity: 0.45 });
    addPin(PORT, "Muelle", "left");
    addPlaceLabel([-77.28, 3.94], "Estero", [60, 8]);
    addPlaceLabel([-77.15, 3.48], "Consejo", [0, 8]);
    fitFeat(S.bv, { maxZoom: 10 });
    setHud("Verde estero · ámbar consejo · azul orilla · punto muelle.");
    labLegend();
    layerCard([
      { id: "bv", name: "Municipio", on: true },
      { id: "estero", name: "Estero (verde)", on: true },
      { id: "consejo", name: "Consejo (ámbar)", on: true },
      { id: "bajamar", name: "Orilla (azul)", on: true }
    ]);
  }

  function labDistBase() {
    clearOverlays();
    labSlot = "a";
    addGeo("mun", { type: "FeatureCollection", features: S.valleMuns }, (f) => styleMun(
      f.properties.code === BV ? "#c45c2a" : f.properties.code === CALI ? "#d4a24a" : "#4a3c32"
    ), (f, layer) => {
      layer.on("click", () => {
        const a = $("#lab-a"), b = $("#lab-b");
        if (!a || !b) return;
        if (labSlot === "a") {
          a.value = f.properties.code;
          labSlot = "b";
          setHud("Primero: " + f.properties.name + ". Clic en el segundo municipio.");
          return;
        }
        b.value = f.properties.code;
        labSlot = "a";
        labMeasure();
      });
    });
    addPin(PORT, "Puerto", "left");
    addPin(S.cali._c, "Cali", "right");
    flyGis({ type: "FeatureCollection", features: S.valleMuns }, { maxZoom: 8 });
    setLegend(`<span><i style="background:#c45c2a"></i>Buenaventura</span><span><i style="background:#d4a24a"></i>Cali</span><span><i style="background:#4a3c32"></i>Valle · clic para medir</span>`);
    setHud("Clic en un municipio del Valle, o usa las listas.");
    $("#layers-card").innerHTML = "";
  }

  function labMeasure() {
    const ca = $("#lab-a")?.value, cb = $("#lab-b")?.value;
    const a = MUNBY[ca] || S.valleMuns.find((f) => f.properties.code === ca);
    const b = MUNBY[cb] || S.valleMuns.find((f) => f.properties.code === cb);
    const msg = $("#lab-msg");
    if (!a || !b) { if (msg) msg.textContent = "Elige dos municipios."; return; }
    if (layers.labline) map.removeLayer(layers.labline);
    if (layers.pins) { map.removeLayer(layers.pins); layers.pins = null; }
    const pa = munPoint(a), pb = munPoint(b);
    const km = addDistLine(pa, pb, "labline");
    addPin(pa, a.properties.name, "left");
    addPin(pb, b.properties.name, "right");
    flyGis({ type: "FeatureCollection", features: [turf.point(pa), turf.point(pb)] }, { maxZoom: 9 });
    if (msg) {
      msg.className = "hint ok";
      msg.innerHTML = `<strong>Resultado.</strong> ${esc(a.properties.name)} y ${esc(b.properties.name)}: ${nf(km, 1)} km en línea recta (MAGNA-SIRGAS). El viaje por carretera es otra magnitud.`;
    }
    setHud(`${esc(a.properties.name)} – ${esc(b.properties.name)}: ${nf(km, 1)} km`);
  }

  function labRun(op, R) {
    const msg = $("#lab-msg");
    try {
      if (layers.res) map.removeLayer(layers.res);
      if (layers.buf) map.removeLayer(layers.buf);
      const ring = turf.buffer(turf.point(PORT), R, { units: "kilometers" });
      if (op === "buffer") {
        addGeo("buf", ring, { color: "#f0d9a8", weight: 2, dashArray: "5 4", fillColor: "#f0d9a8", fillOpacity: 0.16 });
        const ak = areaKm2(ring.geometry);
        if (msg) {
          msg.className = "hint ok";
          msg.innerHTML = `<strong>Qué ves.</strong> Todo lo que está a ${R} km o menos del muelle (${nf(ak, 0)} km²). Sube la barra hasta 40 km si quieres un anillo más amplio.`;
        }
        labLegend(`<span><i style="border:1px dashed #f0d9a8;background:rgba(240,217,168,.3)"></i>Anillo ${R} km</span>`);
        setHud(`Anillo de ${R} km desde el muelle`);
        return;
      }
      addGeo("buf", ring, { color: "#f0d9a8", weight: 1.4, dashArray: "5 4", fillColor: "#f0d9a8", fillOpacity: 0.08 });
      const res = [], names = [];
      let failed = 0;
      for (const a of [S.estero, S.consejo, S.bajamar]) {
        const r = intersectSafe(a, ring);
        if (!r.ok) { failed += 1; continue; }
        if (r.feat) { r.feat.properties = { nombre: a.properties.nombre }; res.push(r.feat); names.push(a.properties.nombre); }
      }
      addGeo("res", { type: "FeatureCollection", features: res }, { color: "#f0d9a8", weight: 2, fillColor: "#f0d9a8", fillOpacity: 0.72 });
      const at = res.reduce((s, f) => s + (f.geometry ? areaKm2(f.geometry) : 0), 0);
      if (msg) {
        if (failed) {
          msg.className = "hint bad";
          msg.innerHTML = `<strong>No se pudo cruzar.</strong> El anillo se dibujó, pero el recorte falló en ${failed} capa${failed === 1 ? "" : "s"}. Prueba otro radio.`;
        } else {
          msg.className = "hint ok";
          msg.innerHTML = res.length
            ? `<strong>Qué ves.</strong> Lo claro está dentro de ${R} km: ${names.join("; ")} (${nf(at, 1)} km²).`
            : `<strong>Qué ves.</strong> Con ${R} km nadie entra. Sube el radio.`;
        }
      }
      labLegend(`<span><i style="border:1px dashed #f0d9a8;background:transparent"></i>Anillo ${R} km</span><span><i style="background:#f0d9a8"></i>Dentro del anillo</span>`);
      setHud(`Cruce a ${R} km`);
    } catch (e) { if (msg) msg.textContent = "No se pudo dibujar."; }
  }

  function setMode(m) {
    mode = m;
    $$(".modes button").forEach((b) => {
      b.classList.toggle("on", b.dataset.mode === m);
      b.setAttribute("aria-pressed", String(b.dataset.mode === m));
    });
    renderAll();
  }

  function furthestOpenBeat() {
    let i = 0;
    while (i < STEPS.length - 1 && answered[STEPS[i].id]) i += 1;
    return i;
  }

  function renderDots() {
    const open = furthestOpenBeat();
    $("#dots").innerHTML = STEPS.map((s, i) =>
      `<li><button data-i="${i}" class="${i === beat ? "on" : answered[s.id] ? "done" : i > open ? "locked" : ""}" title="${esc(s.title)}" ${i > open ? "disabled" : ""}></button></li>`
    ).join("");
    $$("#dots button").forEach((b) => b.onclick = () => {
      const i = +b.dataset.i;
      if (i > furthestOpenBeat()) return;
      beat = i; dockPhase = "leer"; setMode("caso");
    });
  }

  function renderAll(opts = {}) {
    $("#concept").hidden = true;
    renderDots();
    renderDock();
    if (opts.keepMap) return;
    if (mode === "caso") showMap();
    if (mode === "glosario") {
      paintColombia(true);
      addGeo("bv", S.bv, { color: "#f0d9a8", weight: 2, fillColor: "#c45c2a", fillOpacity: 0.6 });
      addPin(PORT, "Buenaventura");
    }
  }

  function syncScale() {
    const bar = $("#gv-scale-bar"), lab = $("#gv-scale-l"), num = $("#gv-scale-n");
    if (!map || !bar) return;
    const lat = map.getCenter().lat;
    const mpp = 156543.03392 * Math.cos((lat * Math.PI) / 180) / Math.pow(2, map.getZoom());
    const raw = mpp * 88;
    const nice = [100, 200, 500, 1e3, 2e3, 5e3, 1e4, 2e4, 5e4, 1e5, 2e5, 5e5, 1e6, 2e6];
    let best = nice[0];
    for (const n of nice) if (Math.abs(n - raw) < Math.abs(best - raw)) best = n;
    bar.style.width = Math.max(28, Math.round(best / mpp)) + "px";
    lab.textContent = best >= 1000 ? `${best / 1000} km` : `${best} m`;
    const denom = Math.round((mpp * 96) / 0.0254);
    if (num) num.textContent = `Escala numérica 1:${nf(denom, 0)}`;
  }

  function drawGraticule() {
    if (!map) return;
    if (graticule) map.removeLayer(graticule);
    const b = map.getBounds().pad(0.08);
    const z = map.getZoom();
    const step = z < 5 ? 10 : z < 7 ? 5 : z < 9 ? 2 : z < 11 ? 1 : 0.5;
    const west = Math.floor(b.getWest() / step) * step;
    const east = Math.ceil(b.getEast() / step) * step;
    const south = Math.floor(b.getSouth() / step) * step;
    const north = Math.ceil(b.getNorth() / step) * step;
    const st = { color: "#120e0a", weight: 0.9, opacity: 0.55, interactive: false };
    const lines = [];
    for (let lon = west; lon <= east + 1e-6; lon += step) {
      lines.push(L.polyline([[south, lon], [north, lon]], st));
    }
    for (let lat = south; lat <= north + 1e-6; lat += step) {
      lines.push(L.polyline([[lat, west], [lat, east]], st));
    }
    graticule = L.layerGroup(lines).addTo(map);
  }

  const COL_FRAME = L.latLngBounds([-4.23, -79.05], [12.52, -66.85]);

  function viewOnColombia() {
    const view = map.getBounds();
    const south = Math.max(view.getSouth(), COL_FRAME.getSouth());
    const north = Math.min(view.getNorth(), COL_FRAME.getNorth());
    const west = Math.max(view.getWest(), COL_FRAME.getWest());
    const east = Math.min(view.getEast(), COL_FRAME.getEast());
    if (south >= north || west >= east) return COL_FRAME;
    const box = L.latLngBounds([south, west], [north, east]);
    const coverLat = (north - south) / (COL_FRAME.getNorth() - COL_FRAME.getSouth());
    const coverLng = (east - west) / (COL_FRAME.getEast() - COL_FRAME.getWest());
    if (coverLat > 0.92 && coverLng > 0.92) return COL_FRAME;
    return box;
  }

  function frameMini() {
    if (!mini) return;
    mini.fitBounds(COL_FRAME, { padding: [10, 10], animate: false, maxZoom: 5 });
  }

  function initMini() {
    const el = $("#minimap");
    if (!el || mini) return;
    mini = L.map(el, {
      zoomControl: false, attributionControl: false,
      dragging: false, scrollWheelZoom: false, doubleClickZoom: false,
      boxZoom: false, keyboard: false
    });
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 10 }).addTo(mini);
    if (DEP.length) {
      L.geoJSON({ type: "FeatureCollection", features: DEP }, {
        style: { color: "#f0d9a8", weight: 0.7, fillColor: "#2a241e", fillOpacity: 0.18, interactive: false }
      }).addTo(mini);
    }
    viewRect = L.rectangle(COL_FRAME, {
      color: "#e07038", weight: 2, fillColor: "#c45c2a", fillOpacity: 0.18, interactive: false
    }).addTo(mini);
    requestAnimationFrame(() => {
      mini.invalidateSize();
      frameMini();
      syncMini();
    });
  }

  function syncMini() {
    if (!mini || !viewRect) return;
    viewRect.setBounds(viewOnColombia());
  }

  function initMap() {
    map = L.map("map", { zoomControl: false, attributionControl: false }).setView([4.6, -74], 5.5);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 18
    }).addTo(map);
    L.control.zoom({ position: "topleft" }).addTo(map);
    map.on("mousemove", (e) => {
      const lat = e.latlng.lat, lng = e.latlng.lng;
      const el = $("#gv-xy");
      if (el) el.textContent = `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? "N" : "S"}  ${Math.abs(lng).toFixed(4)}° ${lng >= 0 ? "E" : "O"}`;
    });
    map.on("moveend zoomend", () => { drawGraticule(); syncMini(); syncScale(); });
    drawGraticule();
    syncScale();
  }

  async function loadJSON(name) {
    const url = new URL(name, window.location.href);
    const r = await fetch(url);
    if (!r.ok) throw new Error("No se encontró " + name + " (" + r.status + ")");
    return r.json();
  }

  async function loadGeo() {
    const [d, m] = await Promise.all([loadJSON("dptos.json"), loadJSON("mpios.json")]);
    DEP = d.features.map(prep);
    MUN = m.features.map(prep);
    DEP.forEach((f) => { DEPBY[f.properties.code] = f; });
    MUN.forEach((f) => { MUNBY[f.properties.code] = f; });
    buildScenario();
  }

  async function startSession() {
    $("#relato").hidden = true;
    $("#app").hidden = false;
    $("#dock-scroll").innerHTML = `<p class="step">Preparando el mapa</p><h1>Cargando los límites municipales</h1><p>En un momento aparece Colombia y el primer concepto.</p>`;
    initMap();
    try {
      await loadGeo();
      $("#load")?.remove();
      initMini();
      setLegend("");
      renderAll();
      requestAnimationFrame(() => { map.invalidateSize(); if (mini) mini.invalidateSize(); });
    } catch (e) {
      const el = $("#load");
      if (el) el.textContent = "No se cargaron los mapas. Abre el sitio por https (GitHub Pages) o con un servidor local. " + e.message;
    }
  }

  $("#cover-date").textContent = new Intl.DateTimeFormat("es-CO", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
  $("#btn-entrar").onclick = () => { $("#portada").hidden = true; $("#relato").hidden = false; };
  $("#btn-recorrer").onclick = startSession;

  $$(".modes button").forEach((b) => b.onclick = () => setMode(b.dataset.mode));
  $("#c-ok").onclick = () => { $("#concept").hidden = true; };
  $("#concept").addEventListener("click", (e) => { if (e.target.id === "concept") $("#concept").hidden = true; });
  $("#modal-x").onclick = () => { $("#modal").hidden = true; };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { $("#concept").hidden = true; $("#modal").hidden = true; }
  });
})();
