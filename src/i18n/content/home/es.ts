import type { HomeKey } from './en';

// Español: portada y etiquetas restantes de Academy.
const homeEs: Record<HomeKey, string> = {
  'home.hero.tag1': 'Descentralizado',
  'home.hero.tag2': 'Autónomo',
  'home.hero.tag3': 'Organización',
  'home.hero.lead':
    'Ventajas que impulsan los **beneficios** de conectar y elevar tu **calidad de vida** — con **ganancias** mutuas.',
  'home.hero.dao1':
    'Una DAO es una organización comunitaria: quienes participan deciden juntos qué se construye y financia — sin un dueño único.',
  'home.hero.dao2':
    'AlienFlowSpace financia tecnología sostenible: energía limpia, finanzas regenerativas y herramientas digitales abiertas. Participa desde cualquier país, sin experiencia previa en cripto.',
  'home.hero.proof1': '11 dominios del ecosistema',
  'home.hero.proof2': 'Academia, Clubs y CoNetWorKing',
  'home.hero.proof3': 'Gobernanza abierta a los miembros',
  'home.hero.cta1': 'CÓMO EMPEZAR',
  'home.hero.cta2': 'EXPLORAR EL ECOSISTEMA',
  'home.hero.link1': 'Sobre la DAO',
  'home.hero.link2': 'Manifiesto Alientrip',
  'home.hero.link3': 'Docs de GitBook',
  'home.hero.scroll': 'Desliza',
  'home.hero.scrollAria': 'Ir a empezar',

  'home.div.getStarted': 'EMPIEZA',
  'home.div.access': 'ACCESO',
  'home.div.explore': 'EXPLORA',
  'home.div.treasury': 'TESORERÍA',
  'home.div.ecosystem': 'ECOSISTEMA',
  'home.div.products': 'PRODUCTOS PROPIOS',
  'home.div.features': 'FUNCIONES',
  'home.div.participate': 'PARTICIPA',

  'home.start.tag1': '¿NUEVO AQUÍ?',
  'home.start.tag2': '3 PASOS',
  'home.start.title': 'Empieza en 3 pasos',
  'home.start.intro':
    'No necesitas entender cripto para participar. Este es el camino más corto.',
  'home.start.step': 'PASO {num}',
  'home.start.s1.t': 'Aprende lo básico',
  'home.start.s1.b':
    'La Academia reúne cursos breves sobre blockchain, finanzas y sostenibilidad para participar sin experiencia previa.',
  'home.start.s1.c': 'Abrir la Academia',
  'home.start.s2.t': 'Únete a una comunidad',
  'home.start.s2.b':
    'Los Clubs reúnen miembros en torno a un interés o misión. Elige el que encaje contigo, preséntate y empieza a colaborar.',
  'home.start.s2.c': 'Ver los Clubs',
  'home.start.s3.t': 'Participa en las decisiones',
  'home.start.s3.b':
    'Los miembros debaten propuestas en los foros y votan en las asambleas semanales. La gobernanza está abierta a todos.',
  'home.start.s3.c': 'Ver cómo funciona la gobernanza',

  'home.explore.tag1': 'PORTALES DEL ECOSISTEMA',
  'home.explore.tag2': '3 ESPACIOS',
  'home.explore.title': 'Explora los espacios',
  'home.explore.intro':
    'Descubre entornos especializados diseñados para mejorar tu viaje por el cosmos',
  'home.explore.partners': '{count} socios',
  'home.explore.enter': 'Entrar en {name}',
  'home.explore.academy.verb': 'APRENDE',
  'home.explore.academy.desc':
    'Desbloquea conocimiento cósmico con recursos educativos, cursos y tutoriales sobre blockchain, finanzas y sostenibilidad.',
  'home.explore.clubs.verb': 'PERTENECE',
  'home.explore.clubs.desc':
    'Únete a comunidades especializadas en intereses, tecnologías y misiones concretas dentro del ecosistema AlienFlowSpace.',
  'home.explore.conetworking.verb': 'COLABORA',
  'home.explore.conetworking.desc':
    'Conecta con personas, proyectos e iniciativas afines en todo el multiverso para ampliar tu red y oportunidades.',

  'home.stats.tag': 'RESERVA DE TESORERÍA',
  'home.stats.members': 'Miembros de la DAO',
  'home.stats.countries': 'Países',
  'home.stats.proposals': 'Propuestas aprobadas',

  'home.eco.tag1': '11 DOMINIOS',
  'home.eco.tag2': 'INTEROPERABLE',
  'home.eco.title': 'Ecosistema DAO',
  'home.eco.intro':
    'ΔlieπFlΦw $pac€ conecta diversos dominios descentralizados en un ecosistema coherente e interoperable.',
  'home.eco.explore': 'Explorar',
  'home.eco.biofi.d': 'Financiación e investigación descentralizada en biología.',
  'home.eco.defi.d': 'Protocolos y aplicaciones de finanzas descentralizadas.',
  'home.eco.depin.d': 'Redes de infraestructura física descentralizada.',
  'home.eco.desci.d': 'Investigación y financiación científica descentralizada.',
  'home.eco.gamefi.d': 'Finanzas de juego y ecosistemas play-to-earn.',
  'home.eco.ipfs.d': 'Sistema de archivos interplanetario para almacenamiento descentralizado.',
  'home.eco.qfs.d': 'Integración del Sistema Financiero Cuántico.',
  'home.eco.refi.d': 'Finanzas regenerativas con impacto ambiental.',
  'home.eco.rwa.d': 'Tokenización y gestión de activos del mundo real.',
  'home.eco.socialfi.d': 'Finanzas sociales para iniciativas comunitarias.',
  'home.eco.tradfi.d': 'Integración y puente con las finanzas tradicionales.',

  'home.features.tag1': '06 FUNCIONES',
  'home.features.tag2': 'AVANZADAS',
  'home.features.title': 'Funciones avanzadas',
  'home.features.intro':
    'ΔlieπFlΦw $pac€ ofrece tecnologías de vanguardia para impulsar nuestro ecosistema interestelar',
  'home.features.f1.t': 'Integración entre cadenas',
  'home.features.f1.d':
    'Opera sin problemas en múltiples blockchains con nuestra tecnología avanzada de puentes.',
  'home.features.f2.t': 'Gobernanza interplanetaria',
  'home.features.f2.d':
    'Participa en decisiones descentralizadas más allá de las fronteras planetarias con nuestra estructura DAO.',
  'home.features.f3.t': 'Transacciones ultrarrápidas',
  'home.features.f3.d':
    'Vive una finalidad de transacción casi instantánea con nuestros mecanismos de consenso optimizados y soluciones de capa 2.',
  'home.features.f4.t': 'Colaboración entre especies',
  'home.features.f4.d':
    'Nuestra plataforma está diseñada para la colaboración entre entidades diversas, con participación inclusiva.',
  'home.features.f5.t': 'Seguridad cuántica',
  'home.features.f5.d':
    'La criptografía resistente a cuántica de nueva generación protege todas las transacciones y acciones de gobernanza.',
  'home.features.f6.t': 'Analítica transparente',
  'home.features.f6.d':
    'Accede a visualización y analítica en tiempo real de toda la actividad y el rendimiento del ecosistema.',

  'home.gov.tag1': 'GOBERNANZA',
  'home.gov.tag2': 'PARTICIPA',
  'home.gov.title': 'Únete a la gobernanza cósmica',
  'home.gov.intro':
    'La DAO ΔlieπFlΦw $pac€ funciona con una gobernanza transparente y descentralizada donde todos los participantes pueden dar forma al presente de nuestro ecosistema interplanetario.',
  'home.gov.g1.t': 'Gobernanza por tokens',
  'home.gov.g1.d':
    'Ten criptotokens A₿TC para votar y crear propuestas en todos los dominios del ecosistema.',
  'home.gov.g2.t': 'Asambleas periódicas',
  'home.gov.g2.d': 'Únete a las asambleas virtuales semanales para debatir propuestas y rumbos futuros.',
  'home.gov.g3.t': 'Foros comunitarios',
  'home.gov.g3.d':
    'Contribuye a las conversaciones y al intercambio de conocimiento en nuestros foros descentralizados.',
  'home.gov.cta': 'Conecta y participa',

  'home.fin.tag1': 'ACCESO',
  'home.fin.tag2': 'LIBERTAD FINANCIERA',
  'home.fin.subtitle': 'Bendice la libertad financiera para la Tierra libre',
  'home.fin.p1': 'DESCUBRE',
  'home.fin.p2': 'ENTIENDE',
  'home.fin.p3': 'EXPLORA',
  'home.fin.p4': 'PARTICIPA',
  'home.fin.p5': 'ACCEDE',
  'home.fin.latin': '(El oro nuestro no es el oro del vulgo)',
  'home.fin.abtc.desc':
    'El criptotoken Aurum ₿itcoin actúa como colateral y derivado de Bitcoin y del oro, y aporta **escalabilidad**, ~~estabilidad~~ y **potencial de crecimiento (Φπ)**...',
  'home.fin.backed': 'Respaldado por ₿itcoin',
  'home.fin.interoperable': 'Interoperable',
  'home.fin.impartial.title': 'Dinero imparcial',
  'home.fin.impartial.subtitle': 'Justo y neutral',
  'home.fin.impartial.desc': 'Accede a recompensas por ahorrar sin perder el control.',
  'home.fin.impartial.b1': 'Soluciones autocustodiadas con propiedad total',
  'home.fin.impartial.b2': 'Mecanismos de recompensa transparentes',
  'home.fin.impartial.b3': 'Cero dependencia de intermediarios',
  'home.fin.currencies.title': 'Monedas descentralizadas',
  'home.fin.currencies.subtitle': 'Escalables y estables',
  'home.fin.currencies.desc':
    'Escalables y estables, con volatilidad para reservas seguras de valor.',
  'home.fin.currencies.b1': 'Escalabilidad probada en capa 2 y soluciones estables en capa 1',
  'home.fin.currencies.b2': 'Preservación de valor con múltiples activos',
  'home.fin.currencies.b3': 'Cobertura estratégica de la volatilidad',
  'home.fin.wealth.desc':
    'Permite **proteger su patrimonio** y disfrutar de las ventajas de una ~~economía circular descentralizada~~.',
  'home.fin.access.title': 'Acceso digital instantáneo',
  'home.fin.access.desc':
    'Accede con **criptotokens** y ~~NFT~~ para pedir y crear todo tipo de experiencias, productos y servicios según tus necesidades al instante...',
  'home.fin.exp.title': 'Experiencias',
  'home.fin.exp.desc': 'Experiencias digitales y reales únicas hechas a tu medida',
  'home.fin.prod.title': 'Productos',
  'home.fin.prod.desc': 'Acceso instantáneo a productos digitales y físicos con entrega fluida',
  'home.fin.serv.title': 'Servicios',
  'home.fin.serv.desc': 'Servicios profesionales a demanda con calidad garantizada',

  'home.news.tag': 'BOLETÍN',
  'home.news.title': 'Mantente al día',
  'home.news.subtitle':
    'Recibe las últimas noticias, lanzamientos, bonos, descuentos y novedades de la DAO',
  'home.news.label': 'Correo electrónico',
  'home.news.placeholder': 'Escribe tu correo',
  'home.news.submit': 'Suscribirse',
  'home.news.submitting': 'Suscribiendo...',
  'home.news.nospam': 'Nunca enviamos spam. Cancela cuando quieras.',
  'home.news.errorInvalid':
    'La dirección parece incompleta. Revísala e inténtalo de nuevo.',
  'home.news.errorRejected':
    'La dirección fue rechazada. Revísala e inténtalo de nuevo.',
  'home.news.errorRate':
    'Demasiados intentos desde esta conexión. Inténtalo de nuevo en unos minutos.',
  'home.news.errorSave':
    'No pudimos guardar tu dirección ahora. Inténtalo de nuevo en un momento.',
  'home.news.errorTimeout': 'La solicitud tardó demasiado. Inténtalo de nuevo.',
  'home.news.errorNetwork':
    'No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.',
  'home.news.writeInstead': 'Escríbenos directamente',
  'home.news.alreadyTitle': 'Ya estás en la lista',
  'home.news.oneStep': 'Un último paso',
  'home.news.onList': 'Estás en la lista',
  'home.news.alreadyBody': '{email} ya estaba en la lista. No hay nada más que hacer.',
  'home.news.confirmBody':
    'Enviamos un correo de confirmación a {email}. Ábrelo y confirma para unirte a la lista.',
  'home.news.savedBody':
    'Guardamos {email}. Recibirás el próximo número en cuanto salga.',
  'home.news.confirmIntro':
    'No pudimos guardar tu dirección automáticamente, así que aún no se guardó nada. Abre el mensaje preparado y pulsa **enviar**; el equipo te añadirá a mano.',
  'home.news.openEmail': 'Abrir app de correo',
  'home.news.orWrite': 'O escribe a',

  'own.home.title': 'Nuestro propio ecosistema',
  'own.home.intro':
    'Cuatro dApps propias, un token y colecciones NFT con utilidad real: todo conectado dentro de la DAO.',

  'ac.m1.tag': 'FLUJO_DATOS',
  'ac.m2.tag': 'ESPACIO_FLUJO',
  'ac.m3.tag': 'FLUJO_SALUD',
};

export default homeEs;
