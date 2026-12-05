import { allBands, spanishMetalBands } from "./bands.js";

export const sections = [
  {
    id: "bandas",
    path: "/bandas",
    label: "Bandas",
    eyebrow: "LOS CIMIENTOS",
    title: "30 bandas, un universo de riffs.",
    description: "Una ruta global por los clásicos, las escenas extremas, el metal melódico, el nu metal y las bandas que cantan desde España. Cada grupo tiene una insignia original no oficial.",
    items: allBands
  },
  {
    id: "subgeneros",
    path: "/subgeneros",
    label: "Subgéneros",
    eyebrow: "MUCHOS CAMINOS, UN MISMO RUIDO",
    title: "Encuentra tu forma de sonar.",
    description: "El metal es un universo. Empieza por una puerta y sigue el riff hasta donde te lleve.",
    items: [
      { id: "genre-thrash", title: "Thrash metal", meta: "Velocidad · precisión · actitud", category: "Rápido y afilado", description: "Riffs cortantes, baterías aceleradas y una energía nacida en la escena underground." , icon: "⚡", accent: "steel" },
      { id: "genre-death", title: "Death metal", meta: "Técnica · intensidad · oscuridad", category: "Extremo", description: "Una vertiente extrema que explora la técnica, la velocidad y los registros más graves." , icon: "💀", accent: "blood" },
      { id: "genre-black", title: "Black metal", meta: "Atmósfera · crudeza · misterio", category: "Extremo", description: "Capas ásperas y una atmósfera que convierte cada escucha en un paisaje." , icon: "🌑", accent: "violet" },
      { id: "genre-power", title: "Power metal", meta: "Melodía · épica · velocidad", category: "Melódico", description: "Coros enormes, melodías veloces y relatos de fantasía a todo volumen." , icon: "🗡️", accent: "gold" },
      { id: "genre-doom", title: "Doom metal", meta: "Peso · espacio · paciencia", category: "Lento y pesado", description: "Tiempos lentos y guitarras densas para dejar que cada nota pese." , icon: "🏚️", accent: "violet" },
      { id: "genre-speed", title: "Speed metal", meta: "Impulso · riffs · carretera", category: "Rápido y afilado", description: "La urgencia del rock llevada al límite de la velocidad." , icon: "🚀", accent: "ember" },
      { id: "genre-progressive", title: "Metal progresivo", meta: "Cambios · detalle · exploración", category: "Experimental", description: "Estructuras inesperadas y músicos que disfrutan explorando cada compás." , icon: "🌀", accent: "acid" },
      { id: "genre-folk", title: "Folk metal", meta: "Tradición · melodía · celebración", category: "Melódico", description: "Instrumentos y melodías tradicionales se encuentran con la potencia del metal." , icon: "🌿", accent: "gold" }
    ]
  },
  {
    id: "albumes",
    path: "/albumes",
    label: "Discos",
    eyebrow: "ESCUCHA ESENCIAL",
    title: "Álbumes que se escuchan de principio a fin.",
    description: "Una selección para volver a la aguja, descubrir un clásico o encontrar el disco que todavía no sabías que necesitabas.",
    items: [
      { id: "album-master-of-puppets", title: "Master of Puppets", meta: "Metallica · 1986", category: "Thrash metal", description: "Una obra de precisión, tensión y riffs que se quedan contigo." , icon: "🕷️", accent: "blood" },
      { id: "album-paranoid", title: "Paranoid", meta: "Black Sabbath · 1970", category: "Heavy metal", description: "Canciones directas y oscuras de una banda que cambió el mapa." , icon: "🌑", accent: "violet" },
      { id: "album-number-of-the-beast", title: "The Number of the Beast", meta: "Iron Maiden · 1982", category: "Heavy metal", description: "Un clásico de guitarras gemelas, estribillos enormes y relatos épicos." , icon: "🔢", accent: "ember" },
      { id: "album-reign-in-blood", title: "Reign in Blood", meta: "Slayer · 1986", category: "Thrash metal", description: "Breve, feroz y decisivo: una descarga sin relleno." , icon: "🩸", accent: "blood" },
      { id: "album-rust-in-peace", title: "Rust in Peace", meta: "Megadeth · 1990", category: "Thrash metal", description: "Riffs intrincados y solos que se cruzan como cuchillas." , icon: "☠️", accent: "acid" },
      { id: "album-british-steel", title: "British Steel", meta: "Judas Priest · 1980", category: "Heavy metal", description: "Ganchos afilados y una colección de himnos inmortales." , icon: "🔩", accent: "steel" },
      { id: "album-vulgar-display", title: "Vulgar Display of Power", meta: "Pantera · 1992", category: "Groove metal", description: "Un golpe seco de groove, peso y riffs enormes." , icon: "👊", accent: "ember" },
      { id: "album-ace-of-spades", title: "Ace of Spades", meta: "Motörhead · 1980", category: "Speed metal", description: "Rock and roll crudo y veloz que no necesita presentación." , icon: "♠️", accent: "gold" }
    ]
  },
  {
    id: "canciones",
    path: "/canciones",
    label: "Canciones",
    eyebrow: "SUBE EL VOLUMEN",
    title: "Riffs que reconoces en el primer segundo.",
    description: "Diez puntos de entrada a un catálogo inmenso. Dale al play donde quieras y sigue desde ahí.",
    items: [
      { id: "song-enter-sandman", title: "Enter Sandman", meta: "Metallica · 1991", category: "Thrash metal", description: "Un riff inconfundible abre uno de los grandes himnos de estadio." , icon: "🌙", accent: "steel" },
      { id: "song-hallowed-be-thy-name", title: "Hallowed Be Thy Name", meta: "Iron Maiden · 1982", category: "Heavy metal", description: "Un viaje narrativo que crece hasta un final de guitarras gemelas." , icon: "⏳", accent: "ember" },
      { id: "song-ace-of-spades", title: "Ace of Spades", meta: "Motörhead · 1980", category: "Speed metal", description: "Tres minutos de velocidad, actitud y rock sin pulir." , icon: "♠️", accent: "gold" },
      { id: "song-raining-blood", title: "Raining Blood", meta: "Slayer · 1986", category: "Thrash metal", description: "Una tormenta de riffs que se convirtió en referencia del metal extremo." , icon: "🌧️", accent: "blood" },
      { id: "song-holy-diver", title: "Holy Diver", meta: "Dio · 1983", category: "Heavy metal", description: "Un estribillo gigante y una voz que llena cualquier escenario." , icon: "🐉", accent: "violet" },
      { id: "song-breaking-the-law", title: "Breaking the Law", meta: "Judas Priest · 1980", category: "Heavy metal", description: "Un riff sencillo, directo y listo para corear en directo." , icon: "🔨", accent: "steel" },
      { id: "song-symphony-of-destruction", title: "Symphony of Destruction", meta: "Megadeth · 1992", category: "Thrash metal", description: "Un groove oscuro que avanza con precisión milimétrica." , icon: "☠️", accent: "acid" },
      { id: "song-walk", title: "Walk", meta: "Pantera · 1992", category: "Groove metal", description: "Peso y espacio en uno de los riffs más reconocibles del groove." , icon: "🐂", accent: "ember" },
      { id: "song-iron-man", title: "Iron Man", meta: "Black Sabbath · 1970", category: "Heavy metal", description: "Una figura de guitarra que parece caminar por sí sola." , icon: "🤖", accent: "violet" },
      { id: "song-madhouse", title: "Madhouse", meta: "Anthrax · 1985", category: "Thrash metal", description: "Velocidad y humor negro con toda la energía de la escena de Nueva York." , icon: "☢️", accent: "gold" }
    ]
  },
  {
    id: "guitarristas",
    path: "/guitarristas",
    label: "Guitarras",
    eyebrow: "MANOS QUE DEJAN MARCA",
    title: "Seis guitarras, seis maneras de romper el silencio.",
    description: "Riffs, solos y estilos propios: una pequeña guía de quienes hicieron hablar a las seis cuerdas.",
    items: [
      { id: "guitar-tony-iommi", title: "Tony Iommi", meta: "Black Sabbath", category: "Riff · origen", description: "Su forma de tocar definió una nueva manera de entender el peso y la oscuridad." , icon: "🤘", accent: "violet" },
      { id: "guitar-kirk-hammett", title: "Kirk Hammett", meta: "Metallica", category: "Solo · melodía", description: "Frases melódicas y solos que forman parte del ADN de Metallica." , icon: "⚡", accent: "steel" },
      { id: "guitar-dave-mustaine", title: "Dave Mustaine", meta: "Megadeth", category: "Riff · precisión", description: "Riffs angulares y una ejecución reconocible desde la primera nota." , icon: "☠️", accent: "acid" },
      { id: "guitar-kerry-king", title: "Kerry King", meta: "Slayer", category: "Velocidad · intensidad", description: "Un estilo frontal que empujó el thrash hacia terrenos más extremos." , icon: "🔥", accent: "blood" },
      { id: "guitar-dimebag-darrell", title: "Dimebag Darrell", meta: "Pantera", category: "Groove · carácter", description: "Un sonido enorme, expresivo y lleno de personalidad." , icon: "🐂", accent: "ember" },
      { id: "guitar-glenn-tipton", title: "Glenn Tipton", meta: "Judas Priest", category: "Armonía · solo", description: "Parte esencial del diálogo de guitarras gemelas de Judas Priest." , icon: "🔨", accent: "gold" }
    ]
  },
  {
    id: "vocalistas",
    path: "/vocalistas",
    label: "Voces",
    eyebrow: "VOCES IMPOSIBLES DE CONFUNDIR",
    title: "El metal también se reconoce por su voz.",
    description: "De los agudos que cortan el aire a las voces graves que hacen temblar el suelo.",
    items: [
      { id: "voice-bruce-dickinson", title: "Bruce Dickinson", meta: "Iron Maiden", category: "Voz · narración", description: "Una voz teatral y poderosa al frente de historias que parecen películas." , icon: "🎤", accent: "ember" },
      { id: "voice-dio", title: "Ronnie James Dio", meta: "Dio · Black Sabbath", category: "Voz · fantasía", description: "Potencia, claridad y una presencia vocal inconfundible." , icon: "🐉", accent: "violet" },
      { id: "voice-rob-halford", title: "Rob Halford", meta: "Judas Priest", category: "Voz · agudos", description: "Una de las voces más emblemáticas y expansivas del heavy metal." , icon: "📢", accent: "steel" },
      { id: "voice-james-hetfield", title: "James Hetfield", meta: "Metallica", category: "Voz · ritmo", description: "Una voz áspera y rítmica que acompaña riffs hechos para el directo." , icon: "⚡", accent: "gold" },
      { id: "voice-ozzy-osbourne", title: "Ozzy Osbourne", meta: "Black Sabbath", category: "Voz · carácter", description: "Un timbre único que ayudó a dar identidad a los primeros clásicos del género." , icon: "🦇", accent: "violet" },
      { id: "voice-tom-araya", title: "Tom Araya", meta: "Slayer", category: "Voz · intensidad", description: "Una interpretación urgente que se convirtió en parte del sonido de Slayer." , icon: "🔥", accent: "blood" }
    ]
  },
  {
    id: "festivales",
    path: "/festivales",
    label: "Festivales",
    eyebrow: "EL METAL SE VIVE EN DIRECTO",
    title: "Lugares donde el ruido se vuelve comunidad.",
    description: "Festivales europeos para tener en el radar. Consulta siempre las webs oficiales para fechas y entradas actualizadas.",
    items: [
      { id: "fest-wacken", title: "Wacken Open Air", meta: "Wacken · Alemania", category: "Festival", description: "Una cita de referencia para fans del metal de todo el mundo." , icon: "🎪", accent: "steel" },
      { id: "fest-hellfest", title: "Hellfest", meta: "Clisson · Francia", category: "Festival", description: "Un encuentro de gran formato con una programación amplia y diversa." , icon: "🔥", accent: "blood" },
      { id: "fest-download", title: "Download Festival", meta: "Reino Unido", category: "Festival", description: "Un clásico del calendario británico dedicado al rock y al metal." , icon: "🎸", accent: "gold" },
      { id: "fest-resurrection", title: "Resurrection Fest", meta: "Viveiro · Galicia", category: "Festival", description: "Una de las grandes citas de música pesada en España." , icon: "☠️", accent: "ember" },
      { id: "fest-bloodstock", title: "Bloodstock Open Air", meta: "Reino Unido", category: "Festival", description: "Un festival centrado en el metal, su escena y su comunidad." , icon: "🩸", accent: "blood" }
    ]
  },
  {
    id: "videos",
    path: "/videos",
    label: "Documentales",
    eyebrow: "DETRÁS DEL VOLUMEN",
    title: "Historias para mirar con los oídos abiertos.",
    description: "Documentales y películas para acercarse a distintas escenas, bandas y momentos de la historia del metal.",
    items: [
      { id: "doc-some-kind-of-monster", title: "Some Kind of Monster", meta: "Metallica · documental", category: "Banda", description: "Una mirada al proceso creativo y a las tensiones de una banda en transformación." , icon: "🎬", accent: "steel" },
      { id: "doc-flight-666", title: "Flight 666", meta: "Iron Maiden · documental", category: "Gira", description: "La logística y la vida de una gira mundial vista desde dentro." , icon: "✈️", accent: "ember" },
      { id: "doc-until-light", title: "Until the Light Takes Us", meta: "Escena noruega · documental", category: "Escena", description: "Un retrato de la escena black metal noruega y su contexto." , icon: "🌑", accent: "violet" },
      { id: "doc-headbangers-journey", title: "Metal: A Headbanger's Journey", meta: "Metal · documental", category: "Historia", description: "Un recorrido por las raíces, las escenas y las preguntas que rodean al metal." , icon: "🎥", accent: "gold" }
    ]
  },
  {
    id: "playlists",
    path: "/playlists",
    label: "Playlists",
    eyebrow: "PULSA PLAY",
    title: "Una ruta para cada estado de ánimo.",
    description: "Listas editoriales para orientarte. Son propuestas de escucha, no reproductores integrados.",
    items: [
      { id: "playlist-classics", title: "Clásicos del metal", meta: "50 canciones · para empezar", category: "Esenciales", description: "Riffs y voces que ayudan a entender de dónde viene el género." , icon: "🤘", accent: "ember" },
      { id: "playlist-spanish", title: "Metal en español", meta: "30 canciones · escena local", category: "En español", description: "Una primera vuelta por bandas que cantan en nuestra lengua." , icon: "🇪🇸", accent: "gold" },
      { id: "playlist-extreme", title: "Metal extremo", meta: "40 canciones · sin freno", category: "Intensidad alta", description: "Una selección para cuando el riff pide ir un poco más lejos." , icon: "💀", accent: "blood" },
      { id: "playlist-power", title: "Power metal épico", meta: "35 canciones · grandes coros", category: "Melódico", description: "Melodías rápidas, estribillos grandes y horizontes fantásticos." , icon: "🗡️", accent: "violet" },
      { id: "playlist-ballads", title: "Baladas de metal", meta: "25 canciones · lado B", category: "Melódico", description: "Un recorrido más pausado por el lado melódico del metal." , icon: "🖤", accent: "steel" }
    ]
  },
  {
    id: "metal-espanol",
    path: "/metal-espanol",
    label: "Metal español",
    eyebrow: "ESCENA DE AQUÍ",
    title: "El metal también habla en español.",
    description: "Bandas de distintas épocas y estilos que forman parte de la historia del metal hecho en España. Cada grupo incluye una insignia original no oficial.",
    items: spanishMetalBands
  }
];

export const allItems = [...new Map(sections.flatMap((section) => section.items).map((item) => [item.id, item])).values()];

export const featuredItems = [
  "album-master-of-puppets",
  "band-black-sabbath",
  "album-number-of-the-beast",
  "band-iron-maiden"
].map((id) => allItems.find((item) => item.id === id)).filter(Boolean);
