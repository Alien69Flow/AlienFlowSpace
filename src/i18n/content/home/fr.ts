import type { HomeKey } from './en';

// Français : page d'accueil et derniers libellés d'Academy.
const homeFr: Record<HomeKey, string> = {
  'home.hero.tag1': 'Décentralisé',
  'home.hero.tag2': 'Autonome',
  'home.hero.tag3': 'Organisation',
  'home.hero.lead':
    'Des avantages qui renforcent les **bénéfices** de se connecter et d’élever votre **qualité de vie** — avec des **profits** mutuels.',
  'home.hero.dao1':
    'Une DAO est une organisation communautaire : ses participants décident ensemble de ce qui est construit et financé — sans propriétaire unique.',
  'home.hero.dao2':
    'AlienFlowSpace finance une technologie durable : énergie propre, finance régénérative et outils numériques ouverts. Participez depuis n’importe quel pays, sans expérience préalable de la crypto.',
  'home.hero.proof1': '11 domaines de l’écosystème',
  'home.hero.proof2': 'Académie, Clubs et CoNetWorKing',
  'home.hero.proof3': 'Gouvernance ouverte aux membres',
  'home.hero.cta1': 'COMMENT COMMENCER',
  'home.hero.cta2': 'EXPLORER L’ÉCOSYSTÈME',
  'home.hero.link1': 'À propos de la DAO',
  'home.hero.link2': 'Manifeste Alientrip',
  'home.hero.link3': 'Docs GitBook',
  'home.hero.scroll': 'Défiler',
  'home.hero.scrollAria': 'Aller à Commencer',

  'home.div.getStarted': 'COMMENCER',
  'home.div.access': 'ACCÈS',
  'home.div.explore': 'EXPLORER',
  'home.div.treasury': 'TRÉSORERIE',
  'home.div.ecosystem': 'ÉCOSYSTÈME',
  'home.div.products': 'NOS PRODUITS',
  'home.div.features': 'FONCTIONNALITÉS',
  'home.div.participate': 'PARTICIPER',

  'home.start.tag1': 'NOUVEAU ICI ?',
  'home.start.tag2': '3 ÉTAPES',
  'home.start.title': 'Commencez en 3 étapes',
  'home.start.intro':
    'Vous n’avez pas besoin de comprendre la crypto pour participer. Voici le chemin le plus court.',
  'home.start.step': 'ÉTAPE {num}',
  'home.start.s1.t': 'Apprenez les bases',
  'home.start.s1.b':
    'L’Académie propose de courts cours sur la blockchain, la finance et la durabilité pour participer sans expérience préalable.',
  'home.start.s1.c': 'Ouvrir l’Académie',
  'home.start.s2.t': 'Rejoignez une communauté',
  'home.start.s2.b':
    'Les Clubs réunissent des membres autour d’un intérêt ou d’une mission. Choisissez celui qui vous convient, présentez-vous et commencez à collaborer.',
  'home.start.s2.c': 'Parcourir les Clubs',
  'home.start.s3.t': 'Participez aux décisions',
  'home.start.s3.b':
    'Les membres débattent des propositions sur les forums et votent aux assemblées hebdomadaires. La gouvernance est ouverte à tous.',
  'home.start.s3.c': 'Voir comment fonctionne la gouvernance',

  'home.explore.tag1': 'PORTAILS DE L’ÉCOSYSTÈME',
  'home.explore.tag2': '3 ESPACES',
  'home.explore.title': 'Explorer les espaces',
  'home.explore.intro':
    'Découvrez des environnements spécialisés conçus pour enrichir votre voyage à travers le cosmos',
  'home.explore.partners': '{count} partenaires',
  'home.explore.enter': 'Entrer dans {name}',
  'home.explore.academy.verb': 'APPRENDRE',
  'home.explore.academy.desc':
    'Débloquez un savoir cosmique grâce à des ressources pédagogiques, des cours et des tutoriels sur la blockchain, la finance et la durabilité.',
  'home.explore.clubs.verb': 'APPARTENIR',
  'home.explore.clubs.desc':
    'Rejoignez des communautés spécialisées autour d’intérêts, de technologies et de missions précis au sein de l’écosystème AlienFlowSpace.',
  'home.explore.conetworking.verb': 'COLLABORER',
  'home.explore.conetworking.desc':
    'Connectez-vous à des personnes, projets et initiatives partageant les mêmes idées dans tout le multivers pour élargir votre réseau et vos opportunités.',

  'home.stats.tag': 'RÉSERVE DU TRÉSOR',
  'home.stats.members': 'Membres de la DAO',
  'home.stats.countries': 'Pays',
  'home.stats.proposals': 'Propositions adoptées',

  'home.eco.tag1': '11 DOMAINES',
  'home.eco.tag2': 'INTEROPÉRABLE',
  'home.eco.title': 'Écosystème DAO',
  'home.eco.intro':
    'ΔlieπFlΦw $pac€ relie divers domaines décentralisés dans un écosystème cohérent et interopérable.',
  'home.eco.explore': 'Explorer',
  'home.eco.biofi.d': 'Financement et recherche décentralisés en biologie.',
  'home.eco.defi.d': 'Protocoles et applications de finance décentralisée.',
  'home.eco.depin.d': 'Réseaux d’infrastructure physique décentralisée.',
  'home.eco.desci.d': 'Recherche et financement scientifique décentralisés.',
  'home.eco.gamefi.d': 'Finance du jeu et écosystèmes play-to-earn.',
  'home.eco.ipfs.d': 'Système de fichiers interplanétaire pour le stockage décentralisé.',
  'home.eco.qfs.d': 'Intégration du Système financier quantique.',
  'home.eco.refi.d': 'Finance régénérative à impact environnemental.',
  'home.eco.rwa.d': 'Tokenisation et gestion d’actifs réels.',
  'home.eco.socialfi.d': 'Finance sociale pour les initiatives communautaires.',
  'home.eco.tradfi.d': 'Intégration et passerelle avec la finance traditionnelle.',

  'home.features.tag1': '06 FONCTIONNALITÉS',
  'home.features.tag2': 'AVANCÉES',
  'home.features.title': 'Fonctionnalités avancées',
  'home.features.intro':
    'ΔlieπFlΦw $pac€ propose des technologies de pointe pour soutenir notre écosystème interstellaire',
  'home.features.f1.t': 'Intégration multichain',
  'home.features.f1.d':
    'Opérez sans friction sur plusieurs blockchains grâce à notre technologie avancée de ponts.',
  'home.features.f2.t': 'Gouvernance interplanétaire',
  'home.features.f2.d':
    'Participez à des décisions décentralisées au-delà des frontières planétaires avec notre structure DAO.',
  'home.features.f3.t': 'Transactions ultra-rapides',
  'home.features.f3.d':
    'Profitez d’une finalité de transaction quasi instantanée grâce à nos mécanismes de consensus optimisés et nos solutions de couche 2.',
  'home.features.f4.t': 'Collaboration multi-espèces',
  'home.features.f4.d':
    'Notre plateforme est conçue pour la collaboration entre entités diverses, avec une participation inclusive.',
  'home.features.f5.t': 'Sécurité quantique',
  'home.features.f5.d':
    'La cryptographie post-quantique de nouvelle génération protège toutes les transactions et actions de gouvernance.',
  'home.features.f6.t': 'Analytique transparente',
  'home.features.f6.d':
    'Accédez à la visualisation et à l’analyse en temps réel de toute l’activité et des performances de l’écosystème.',

  'home.gov.tag1': 'GOUVERNANCE',
  'home.gov.tag2': 'PARTICIPER',
  'home.gov.title': 'Rejoignez la gouvernance cosmique',
  'home.gov.intro':
    'La DAO ΔlieπFlΦw $pac€ repose sur une gouvernance transparente et décentralisée où chaque participant peut façonner le présent de notre écosystème interplanétaire.',
  'home.gov.g1.t': 'Gouvernance par jetons',
  'home.gov.g1.d':
    'Détenez des cryptojetons A₿TC pour voter et créer des propositions dans tous les domaines de l’écosystème.',
  'home.gov.g2.t': 'Assemblées régulières',
  'home.gov.g2.d':
    'Participez aux assemblées virtuelles hebdomadaires pour discuter des propositions et des orientations.',
  'home.gov.g3.t': 'Forums communautaires',
  'home.gov.g3.d':
    'Contribuez aux échanges et au partage de connaissances sur nos forums décentralisés.',
  'home.gov.cta': 'Se connecter et participer',

  'home.fin.tag1': 'ACCÈS',
  'home.fin.tag2': 'LIBERTÉ FINANCIÈRE',
  'home.fin.subtitle': 'Bénissez la liberté financière pour la Terre libre',
  'home.fin.p1': 'DÉCOUVRIR',
  'home.fin.p2': 'COMPRENDRE',
  'home.fin.p3': 'EXPLORER',
  'home.fin.p4': 'PARTICIPER',
  'home.fin.p5': 'ACCÉDER',
  'home.fin.latin': '(Notre or n’est pas l’or du vulgaire)',
  'home.fin.abtc.desc':
    'Le cryptojeton Aurum ₿itcoin sert de collatéral et de dérivé du Bitcoin et de l’or, offrant **l’évolutivité**, ~~la stabilité~~ et **le potentiel de croissance (Φπ)**...',
  'home.fin.backed': 'Adossé au ₿itcoin',
  'home.fin.interoperable': 'Interopérable',
  'home.fin.impartial.title': 'Monnaie impartiale',
  'home.fin.impartial.subtitle': 'Juste et neutre',
  'home.fin.impartial.desc': 'Accédez à des récompenses pour épargner, sans perdre le contrôle.',
  'home.fin.impartial.b1': 'Solutions autocustodiales avec pleine propriété',
  'home.fin.impartial.b2': 'Mécanismes de récompense transparents',
  'home.fin.impartial.b3': 'Zéro dépendance aux intermédiaires',
  'home.fin.currencies.title': 'Monnaies décentralisées',
  'home.fin.currencies.subtitle': 'Évolutives et stables',
  'home.fin.currencies.desc':
    'Évolutives et stables, avec de la volatilité pour des réserves de valeur sûres.',
  'home.fin.currencies.b1': 'Évolutivité éprouvée en couche 2 et solutions stables en couche 1',
  'home.fin.currencies.b2': 'Préservation de valeur multi-actifs',
  'home.fin.currencies.b3': 'Couverture stratégique de la volatilité',
  'home.fin.wealth.desc':
    'Permet de **sécuriser son patrimoine** tout en profitant d’une ~~économie circulaire décentralisée~~.',
  'home.fin.access.title': 'Accès numérique instantané',
  'home.fin.access.desc':
    'Accédez avec des **cryptojetons** et des ~~NFT~~ pour commander et créer tout type d’expériences, produits et services selon vos besoins, instantanément...',
  'home.fin.exp.title': 'Expériences',
  'home.fin.exp.desc': 'Expériences numériques et réelles uniques adaptées à vous',
  'home.fin.prod.title': 'Produits',
  'home.fin.prod.desc': 'Accès instantané à des produits numériques et physiques livrés sans friction',
  'home.fin.serv.title': 'Services',
  'home.fin.serv.desc': 'Services professionnels à la demande avec qualité garantie',

  'home.news.tag': 'NEWSLETTER',
  'home.news.title': 'Restez informé',
  'home.news.subtitle':
    'Recevez les dernières nouvelles, sorties, bonus, réductions et mises à jour de la DAO',
  'home.news.label': 'Adresse email',
  'home.news.placeholder': 'Entrez votre email',
  'home.news.submit': 'S’abonner',
  'home.news.submitting': 'Abonnement...',
  'home.news.nospam': 'Jamais de spam. Désabonnez-vous à tout moment.',
  'home.news.errorInvalid': 'L’adresse semble incomplète. Vérifiez-la et réessayez.',
  'home.news.errorRejected': 'L’adresse a été refusée. Vérifiez-la et réessayez.',
  'home.news.errorRate':
    'Trop de tentatives depuis cette connexion. Réessayez dans quelques minutes.',
  'home.news.errorSave':
    'Impossible d’enregistrer votre adresse pour le moment. Réessayez dans un instant.',
  'home.news.errorTimeout': 'La demande a expiré. Réessayez.',
  'home.news.errorNetwork':
    'Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.',
  'home.news.writeInstead': 'Écrivez-nous directement',
  'home.news.alreadyTitle': 'Vous êtes déjà sur la liste',
  'home.news.oneStep': 'Une dernière étape',
  'home.news.onList': 'Vous êtes sur la liste',
  'home.news.alreadyBody': '{email} était déjà sur la liste — il n’y a rien d’autre à faire.',
  'home.news.confirmBody':
    'Nous avons envoyé un email de confirmation à {email}. Ouvrez-le et confirmez pour rejoindre la liste.',
  'home.news.savedBody':
    'Nous avons enregistré {email}. Vous recevrez le prochain numéro dès sa sortie.',
  'home.news.confirmIntro':
    'Nous n’avons pas pu enregistrer votre adresse automatiquement, rien n’a donc encore été stocké. Ouvrez le message prêt et appuyez sur **envoyer** ; l’équipe vous ajoutera à la main.',
  'home.news.openEmail': 'Ouvrir l’app email',
  'home.news.orWrite': 'Ou écrivez à',

  'own.home.title': 'Notre propre écosystème',
  'own.home.intro':
    'Quatre dApps maison, un jeton et des collections NFT à utilité réelle — tout est connecté au sein de la DAO.',

  'ac.m1.tag': 'FLUX_DONNÉES',
  'ac.m2.tag': 'ESPACE_FLUX',
  'ac.m3.tag': 'FLUX_SANTÉ',
};

export default homeFr;
