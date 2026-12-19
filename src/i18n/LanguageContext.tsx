import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { SupportedLang } from '@/lib/seo';
import { DEFAULT_LANG } from '@/lib/seo';
import { contentTranslations } from '@/i18n/content';
import { academyPartnerCount } from '@/data/partners';

export interface LanguageOption {
  lang: SupportedLang;
  /** Nombre en su propio idioma. */
  name: string;
  /** Etiqueta corta para el boton. */
  short: string;
  /** Bandera local: no depende de ningun servicio externo. */
  flag: string;
}

/** Las siete lenguas del selector, en el orden en que se muestran. */
export const LANGUAGES: LanguageOption[] = [
  { lang: 'en', name: 'English', short: 'EN', flag: '/flags/us.svg' },
  { lang: 'es', name: 'Español', short: 'ES', flag: '/flags/es.svg' },
  { lang: 'pt', name: 'Português', short: 'PT', flag: '/flags/pt.svg' },
  { lang: 'fr', name: 'Français', short: 'FR', flag: '/flags/fr.svg' },
  { lang: 'zh', name: '中文', short: 'ZH', flag: '/flags/cn.svg' },
  { lang: 'hi', name: 'हिन्दी', short: 'HI', flag: '/flags/in.svg' },
  { lang: 'ja', name: '日本語', short: 'JA', flag: '/flags/jp.svg' },
];

interface LanguageContextValue {
  lang: SupportedLang;
  setLang: (lang: SupportedLang) => void;
  t: (key: string) => string;
  /** Ruta sin el prefijo de idioma (p. ej. /es/clubs -> /clubs). */
  cleanPath: (pathname: string) => string;
}

const translations: Record<SupportedLang, Record<string, string>> = {
  en: {
    'nav.home': 'Home',
    'nav.about': 'About',
    'nav.academy': 'Academy',
    'nav.clubs': 'Clubs',
    'nav.conetworking': 'CoNetWorKing',
    'nav.alienTrip': 'AlienTrip',
    'nav.contact': 'Contact',
    'menu.menu': 'Menu',
    'menu.search': 'Search',
    'menu.spaces': 'Spaces',
    'menu.ecosystemSpaces': 'Ecosystem spaces',
    'menu.navigate': 'Navigate',
    'menu.preferences': 'Preferences',
    'menu.language': 'Language',
    'menu.selectLanguage': 'Select language',
    'menu.interface': 'Interface',
    'menu.appsWallet': 'Apps & wallet',
    'menu.closeMenu': 'Close menu',
    'menu.openMenu': 'Open navigation menu',
    'space.academy.short': `Master blockchain, DeFi and sustainability with ${academyPartnerCount} learning platforms and tools`,
    'space.clubs.short': 'Join specialized communities for crypto, gaming, music and more',
    'space.conetworking.short': 'Connect with aligned people and projects to build together',
    'sound.label': 'Interface sound',
    'sound.on': 'Turn interface sound on',
    'sound.off': 'Turn interface sound off',
    'footer.tagline': 'Uniting diverse blockchain domains under a cosmic governance structure. Building the future of decentralized finance across the multiverse.',
    'footer.navigation': 'Navigation',
    'footer.resources': 'Resources',
    'footer.documentation': 'Documentation',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms of Service',
    'footer.poweredBy': 'Powered by',
    'footer.rights': 'All rights reserved',
    'cta.joinDao': 'Join the DAO',
    'cta.connectWallet': 'Connect Wallet',
    'menu.walletShort': 'Wallet',
    'cta.exploreEcosystem': 'Explore the Ecosystem',
    'cta.getStarted': 'Get Started',
    'newsletter.title': 'Join the Cosmic Newsletter',
    'newsletter.subtitle': 'Get the latest DAO updates, token news and ecosystem insights',
    'newsletter.placeholder': 'Your email address',
    'newsletter.submit': 'Subscribe',
    'cookie.title': 'Cookie Notice',
    'cookie.desc': 'We use cookies to improve your experience, analyze site traffic and provide personalized content. By clicking “Accept”, you consent to our use of cookies.',
    'cookie.learnMore': 'Learn more',
    'cookie.decline': 'Decline',
    'cookie.accept': 'Accept',
    'cookie.close': 'Close',
    'a11y.skipToContent': 'Skip to content',
    'menu.primaryNav': 'Primary navigation',
    'menu.mobileNav': 'Mobile navigation',
    'menu.livePrices': 'Live cryptocurrency prices',
    'wallet.opening': 'Opening wallet',
    'wallet.manage': 'Manage wallet',
    'notFound.tag': 'Lost in space',
    'notFound.desc': 'It seems you got lost in space. This dimension does not exist in our multiverse.',
    'notFound.home': 'Back to home',
  },
  es: {
    'nav.home': 'Inicio',
    'nav.about': 'Sobre nosotros',
    'nav.academy': 'Academia',
    'nav.clubs': 'Clubs',
    'nav.conetworking': 'CoNetWorKing',
    'nav.alienTrip': 'AlienTrip',
    'nav.contact': 'Contacto',
    'menu.menu': 'Menú',
    'menu.search': 'Buscar',
    'menu.spaces': 'Espacios',
    'menu.ecosystemSpaces': 'Espacios del ecosistema',
    'menu.navigate': 'Navegar',
    'menu.preferences': 'Preferencias',
    'menu.language': 'Idioma',
    'menu.selectLanguage': 'Seleccionar idioma',
    'menu.interface': 'Interfaz',
    'menu.appsWallet': 'Apps y wallet',
    'menu.closeMenu': 'Cerrar menú',
    'menu.openMenu': 'Abrir menú de navegación',
    'space.academy.short': `Domina blockchain, DeFi y sostenibilidad con ${academyPartnerCount} plataformas de aprendizaje`,
    'space.clubs.short': 'Únete a comunidades especializadas de cripto, gaming, música y más',
    'space.conetworking.short': 'Conecta con personas y proyectos afines para construir juntos',
    'sound.label': 'Sonido de interfaz',
    'sound.on': 'Activar sonido de interfaz',
    'sound.off': 'Desactivar sonido de interfaz',
    'footer.tagline': 'Uniendo diversos dominios blockchain bajo una estructura de gobernanza cósmica. Construyendo el futuro de las finanzas descentralizadas en el multiverso.',
    'footer.navigation': 'Navegación',
    'footer.resources': 'Recursos',
    'footer.documentation': 'Documentación',
    'footer.privacy': 'Política de privacidad',
    'footer.terms': 'Términos de servicio',
    'footer.poweredBy': 'Con la tecnología de',
    'footer.rights': 'Todos los derechos reservados',
    'cta.joinDao': 'Únete a la DAO',
    'cta.connectWallet': 'Conectar wallet',
    'menu.walletShort': 'Wallet',
    'cta.exploreEcosystem': 'Explorar el ecosistema',
    'cta.getStarted': 'Comenzar',
    'newsletter.title': 'Únete al boletín cósmico',
    'newsletter.subtitle': 'Recibe las últimas noticias de la DAO, tokens e ideas del ecosistema',
    'newsletter.placeholder': 'Tu correo electrónico',
    'newsletter.submit': 'Suscribirse',
    'cookie.title': 'Aviso de cookies',
    'cookie.desc': 'Usamos cookies para mejorar tu experiencia, analizar el tráfico del sitio y ofrecer contenido personalizado. Al pulsar «Aceptar», consientes su uso.',
    'cookie.learnMore': 'Más información',
    'cookie.decline': 'Rechazar',
    'cookie.accept': 'Aceptar',
    'cookie.close': 'Cerrar',
    'a11y.skipToContent': 'Saltar al contenido',
    'menu.primaryNav': 'Navegación principal',
    'menu.mobileNav': 'Navegación móvil',
    'menu.livePrices': 'Precios de criptomonedas en vivo',
    'wallet.opening': 'Abriendo wallet',
    'wallet.manage': 'Gestionar wallet',
    'notFound.tag': 'Perdido en el espacio',
    'notFound.desc': 'Parece que te has perdido en el espacio. Esta dimensión no existe en nuestro multiverso.',
    'notFound.home': 'Volver al inicio',
  },
  pt: {
    'nav.home': 'Início',
    'nav.about': 'Sobre nós',
    'nav.academy': 'Academia',
    'nav.clubs': 'Clubs',
    'nav.conetworking': 'CoNetWorKing',
    'nav.alienTrip': 'AlienTrip',
    'nav.contact': 'Contato',
    'menu.menu': 'Menu',
    'menu.search': 'Buscar',
    'menu.spaces': 'Espaços',
    'menu.ecosystemSpaces': 'Espaços do ecossistema',
    'menu.navigate': 'Navegar',
    'menu.preferences': 'Preferências',
    'menu.language': 'Idioma',
    'menu.selectLanguage': 'Selecionar idioma',
    'menu.interface': 'Interface',
    'menu.appsWallet': 'Apps e carteira',
    'menu.closeMenu': 'Fechar menu',
    'menu.openMenu': 'Abrir menu de navegação',
    'space.academy.short': `Domine blockchain, DeFi e sustentabilidade com ${academyPartnerCount} plataformas de aprendizado`,
    'space.clubs.short': 'Junte-se a comunidades especializadas em cripto, games, música e mais',
    'space.conetworking.short': 'Conecte-se com pessoas e projetos alinhados para construir juntos',
    'sound.label': 'Som da interface',
    'sound.on': 'Ativar som da interface',
    'sound.off': 'Desativar som da interface',
    'footer.tagline': 'Unindo diversos domínios blockchain sob uma estrutura de governança cósmica. Construindo o futuro das finanças descentralizadas no multiverso.',
    'footer.navigation': 'Navegação',
    'footer.resources': 'Recursos',
    'footer.documentation': 'Documentação',
    'footer.privacy': 'Política de privacidade',
    'footer.terms': 'Termos de serviço',
    'footer.poweredBy': 'Desenvolvido por',
    'footer.rights': 'Todos os direitos reservados',
    'cta.joinDao': 'Junte-se à DAO',
    'cta.connectWallet': 'Conectar carteira',
    'menu.walletShort': 'Carteira',
    'cta.exploreEcosystem': 'Explorar o ecossistema',
    'cta.getStarted': 'Começar',
    'newsletter.title': 'Junte-se ao boletim cósmico',
    'newsletter.subtitle': 'Receba as últimas notícias da DAO, tokens e insights do ecossistema',
    'newsletter.placeholder': 'Seu endereço de email',
    'newsletter.submit': 'Inscrever-se',
    'cookie.title': 'Aviso de cookies',
    'cookie.desc': 'Usamos cookies para melhorar sua experiência, analisar o tráfego do site e oferecer conteúdo personalizado. Ao clicar em «Aceitar», você concorda com o uso de cookies.',
    'cookie.learnMore': 'Saiba mais',
    'cookie.decline': 'Recusar',
    'cookie.accept': 'Aceitar',
    'cookie.close': 'Fechar',
    'a11y.skipToContent': 'Pular para o conteúdo',
    'menu.primaryNav': 'Navegação principal',
    'menu.mobileNav': 'Navegação móvel',
    'menu.livePrices': 'Preços de criptomoedas ao vivo',
    'wallet.opening': 'Abrindo carteira',
    'wallet.manage': 'Gerenciar carteira',
    'notFound.tag': 'Perdido no espaço',
    'notFound.desc': 'Parece que você se perdeu no espaço. Esta dimensão não existe no nosso multiverso.',
    'notFound.home': 'Voltar ao início',
  },
  fr: {
    'nav.home': 'Accueil',
    'nav.about': 'À propos',
    'nav.academy': 'Académie',
    'nav.clubs': 'Clubs',
    'nav.conetworking': 'CoNetWorKing',
    'nav.alienTrip': 'AlienTrip',
    'nav.contact': 'Contact',
    'menu.menu': 'Menu',
    'menu.search': 'Rechercher',
    'menu.spaces': 'Espaces',
    'menu.ecosystemSpaces': "Espaces de l'écosystème",
    'menu.navigate': 'Naviguer',
    'menu.preferences': 'Préférences',
    'menu.language': 'Langue',
    'menu.selectLanguage': 'Choisir la langue',
    'menu.interface': 'Interface',
    'menu.appsWallet': 'Apps et portefeuille',
    'menu.closeMenu': 'Fermer le menu',
    'menu.openMenu': 'Ouvrir le menu de navigation',
    'space.academy.short': `Maîtrisez la blockchain, la DeFi et la durabilité avec ${academyPartnerCount} plateformes`,
    'space.clubs.short': 'Rejoignez des communautés spécialisées crypto, gaming, musique et plus',
    'space.conetworking.short': 'Connectez-vous avec des personnes et projets alignés pour construire ensemble',
    'sound.label': "Son de l'interface",
    'sound.on': "Activer le son de l'interface",
    'sound.off': "Désactiver le son de l'interface",
    'footer.tagline': "Unir divers domaines blockchain sous une gouvernance cosmique. Construire l'avenir de la finance décentralisée dans le multivers.",
    'footer.navigation': 'Navigation',
    'footer.resources': 'Ressources',
    'footer.documentation': 'Documentation',
    'footer.privacy': 'Politique de confidentialité',
    'footer.terms': "Conditions d'utilisation",
    'footer.poweredBy': 'Propulsé par',
    'footer.rights': 'Tous droits réservés',
    'cta.joinDao': 'Rejoindre la DAO',
    'cta.connectWallet': 'Connecter le portefeuille',
    'menu.walletShort': 'Portefeuille',
    'cta.exploreEcosystem': "Explorer l'écosystème",
    'cta.getStarted': 'Commencer',
    'newsletter.title': 'Rejoindre le bulletin cosmique',
    'newsletter.subtitle': "Recevez les dernières nouvelles de la DAO, des tokens et de l'écosystème",
    'newsletter.placeholder': 'Votre adresse email',
    'newsletter.submit': "S'abonner",
    'cookie.title': 'Avis sur les cookies',
    'cookie.desc': 'Nous utilisons des cookies pour améliorer votre expérience, analyser le trafic du site et proposer du contenu personnalisé. En cliquant sur « Accepter », vous consentez à leur utilisation.',
    'cookie.learnMore': 'En savoir plus',
    'cookie.decline': 'Refuser',
    'cookie.accept': 'Accepter',
    'cookie.close': 'Fermer',
    'a11y.skipToContent': 'Aller au contenu',
    'menu.primaryNav': 'Navigation principale',
    'menu.mobileNav': 'Navigation mobile',
    'menu.livePrices': 'Cours des cryptomonnaies en direct',
    'wallet.opening': 'Ouverture du portefeuille',
    'wallet.manage': 'Gérer le portefeuille',
    'notFound.tag': "Perdu dans l'espace",
    'notFound.desc': "Vous semblez vous être perdu dans l'espace. Cette dimension n'existe pas dans notre multivers.",
    'notFound.home': "Retour à l'accueil",
  },
  zh: {
    'nav.home': '首页',
    'nav.about': '关于我们',
    'nav.academy': '学院',
    'nav.clubs': '俱乐部',
    'nav.conetworking': 'CoNetWorKing',
    'nav.alienTrip': 'AlienTrip',
    'nav.contact': '联系我们',
    'menu.menu': '菜单',
    'menu.search': '搜索',
    'menu.spaces': '空间',
    'menu.ecosystemSpaces': '生态系统空间',
    'menu.navigate': '导航',
    'menu.preferences': '偏好设置',
    'menu.language': '语言',
    'menu.selectLanguage': '选择语言',
    'menu.interface': '界面',
    'menu.appsWallet': '应用与钱包',
    'menu.closeMenu': '关闭菜单',
    'menu.openMenu': '打开导航菜单',
    'space.academy.short': `通过${academyPartnerCount}个学习平台掌握区块链、DeFi与可持续发展`,
    'space.clubs.short': '加入加密、游戏、音乐等专业社区',
    'space.conetworking.short': '与志同道合的人和项目一起建设',
    'sound.label': '界面声音',
    'sound.on': '开启界面声音',
    'sound.off': '关闭界面声音',
    'footer.tagline': '在宇宙治理结构下连接多元区块链领域，构建跨多元宇宙的去中心化金融未来。',
    'footer.navigation': '导航',
    'footer.resources': '资源',
    'footer.documentation': '文档',
    'footer.privacy': '隐私政策',
    'footer.terms': '服务条款',
    'footer.poweredBy': '技术支持',
    'footer.rights': '版权所有',
    'cta.joinDao': '加入DAO',
    'cta.connectWallet': '连接钱包',
    'menu.walletShort': '钱包',
    'cta.exploreEcosystem': '探索生态系统',
    'cta.getStarted': '开始使用',
    'newsletter.title': '加入宇宙通讯',
    'newsletter.subtitle': '获取最新的DAO动态、代币新闻和生态系统洞察',
    'newsletter.placeholder': '您的邮箱地址',
    'newsletter.submit': '订阅',
    'cookie.title': 'Cookie 提示',
    'cookie.desc': '我们使用 Cookie 来改善您的体验、分析网站流量并提供个性化内容。点击“接受”即表示您同意我们使用 Cookie。',
    'cookie.learnMore': '了解更多',
    'cookie.decline': '拒绝',
    'cookie.accept': '接受',
    'cookie.close': '关闭',
    'a11y.skipToContent': '跳到主要内容',
    'menu.primaryNav': '主导航',
    'menu.mobileNav': '移动导航',
    'menu.livePrices': '实时加密货币价格',
    'wallet.opening': '正在打开钱包',
    'wallet.manage': '管理钱包',
    'notFound.tag': '迷失太空',
    'notFound.desc': '看来你在太空中迷路了。这个维度不存在于我们的多元宇宙中。',
    'notFound.home': '返回首页',
  },
  hi: {
    'nav.home': 'होम',
    'nav.about': 'हमारे बारे में',
    'nav.academy': 'अकादमी',
    'nav.clubs': 'क्लब्स',
    'nav.conetworking': 'CoNetWorKing',
    'nav.alienTrip': 'AlienTrip',
    'nav.contact': 'संपर्क',
    'menu.menu': 'मेनू',
    'menu.search': 'खोजें',
    'menu.spaces': 'स्पेस',
    'menu.ecosystemSpaces': 'इकोसिस्टम स्पेस',
    'menu.navigate': 'नेविगेट करें',
    'menu.preferences': 'प्राथमिकताएं',
    'menu.language': 'भाषा',
    'menu.selectLanguage': 'भाषा चुनें',
    'menu.interface': 'इंटरफ़ेस',
    'menu.appsWallet': 'ऐप्स और वॉलेट',
    'menu.closeMenu': 'मेनू बंद करें',
    'menu.openMenu': 'नेविगेशन मेनू खोलें',
    'space.academy.short': `${academyPartnerCount} लर्निंग प्लेटफॉर्म کے साथ ब्लॉकचेन, DeFi और सस्टेनेबिलिटी में महारत हासिल करें`,
    'space.clubs.short': 'क्रिप्टो, गेमिंग, संगीत और अन्य के लिए विशेष समुदायों में शामिल हों',
    'space.conetworking.short': 'मिलते-जुलते लोगों और प्रोजेक्ट्स से जुड़कर साथ मिलकर बनाएं',
    'sound.label': 'इंटरफ़ेस ध्वनि',
    'sound.on': 'इंटरफ़ेस ध्वनि चालू करें',
    'sound.off': 'इंटरफ़ेस ध्वनि बंद करें',
    'footer.tagline': 'विविध ब्लॉकचेन डोमेन को एक ब्रह्मांडीय शासन ढांचे के तहत जोड़ना। मल्टीवर्स में विकेंद्रीकृत वित्त का भविष्य बनाना।',
    'footer.navigation': 'नेविगेशन',
    'footer.resources': 'संसाधन',
    'footer.documentation': 'दस्तावेज़',
    'footer.privacy': 'गोपनीयता नीति',
    'footer.terms': 'सेवा की शर्तें',
    'footer.poweredBy': 'द्वारा संचालित',
    'footer.rights': 'सर्वाधिकार सुरक्षित',
    'cta.joinDao': 'DAO में शामिल हों',
    'cta.connectWallet': 'वॉलेट कनेक्ट करें',
    'menu.walletShort': 'वॉलेट',
    'cta.exploreEcosystem': 'पारिस्थितिकी तंत्र खोजें',
    'cta.getStarted': 'शुरू करें',
    'newsletter.title': 'ब्रह्मांडीय न्यूज़लेटर में शामिल हों',
    'newsletter.subtitle': 'DAO अपडेट, टोकन समाचार और पारिस्थितिकी तंत्र की जानकारी प्राप्त करें',
    'newsletter.placeholder': 'आपका ईमेल पता',
    'newsletter.submit': 'सदस्यता लें',
    'cookie.title': 'कुकी सूचना',
    'cookie.desc': 'हम आपके अनुभव को बेहतर बनाने, साइट ट्रैफ़िक का विश्लेषण करने और व्यक्तिगत सामग्री देने के लिए कुकीज़ का उपयोग करते हैं। “स्वीकार करें” पर क्लिक करके आप कुकीज़ के उपयोग की सहमति देते हैं।',
    'cookie.learnMore': 'और जानें',
    'cookie.decline': 'मना करें',
    'cookie.accept': 'स्वीकार करें',
    'cookie.close': 'बंद करें',
    'a11y.skipToContent': 'मुख्य सामग्री पर जाएं',
    'menu.primaryNav': 'मुख्य नेविगेशन',
    'menu.mobileNav': 'मोबाइल नेविगेशन',
    'menu.livePrices': 'लाइव क्रिप्टोकरेंसी कीमतें',
    'wallet.opening': 'वॉलेट खुल रहा है',
    'wallet.manage': 'वॉलेट प्रबंधित करें',
    'notFound.tag': 'अंतरिक्ष में खो गए',
    'notFound.desc': 'लगता है आप अंतरिक्ष में खो गए हैं। हमारे मल्टीवर्स में यह आयाम मौजूद नहीं है।',
    'notFound.home': 'होम पर वापस जाएं',
  },
  ja: {
    'nav.home': 'ホーム',
    'nav.about': '私たちについて',
    'nav.academy': 'アカデミー',
    'nav.clubs': 'クラブ',
    'nav.conetworking': 'CoNetWorKing',
    'nav.alienTrip': 'AlienTrip',
    'nav.contact': 'お問い合わせ',
    'menu.menu': 'メニュー',
    'menu.search': '検索',
    'menu.spaces': 'スペース',
    'menu.ecosystemSpaces': 'エコシステムスペース',
    'menu.navigate': 'ナビゲート',
    'menu.preferences': '環境設定',
    'menu.language': '言語',
    'menu.selectLanguage': '言語を選択',
    'menu.interface': 'インターフェース',
    'menu.appsWallet': 'アプリとウォレット',
    'menu.closeMenu': 'メニューを閉じる',
    'menu.openMenu': 'ナビゲーションメニューを開く',
    'space.academy.short': `${academyPartnerCount}の学習プラットフォームでブロックチェーン、DeFi、サステナビリティを学ぶ`,
    'space.clubs.short': 'クリプト、ゲーム、音楽などの専門コミュニティに参加',
    'space.conetworking.short': '同じ志を持つ人やプロジェクトとつながり、一緒に築く',
    'sound.label': 'インターフェースサウンド',
    'sound.on': 'サウンドをオンにする',
    'sound.off': 'サウンドをオフにする',
    'footer.tagline': '多様なブロックチェーンの領域を宇宙規模のガバナンス構造の下でつなぎ、マルチバースにおける分散型金融の未来を築きます。',
    'footer.navigation': 'ナビゲーション',
    'footer.resources': 'リソース',
    'footer.documentation': 'ドキュメント',
    'footer.privacy': 'プライバシーポリシー',
    'footer.terms': '利用規約',
    'footer.poweredBy': '提供',
    'footer.rights': '全著作権所有',
    'cta.joinDao': 'DAOに参加',
    'cta.connectWallet': 'ウォレット接続',
    'menu.walletShort': 'ウォレット',
    'cta.exploreEcosystem': 'エコシステムを探る',
    'cta.getStarted': 'はじめる',
    'newsletter.title': 'コズミックニュースレターに参加',
    'newsletter.subtitle': 'DAOの最新情報、トークンニュース、エコシステムの洞察を入手',
    'newsletter.placeholder': 'メールアドレス',
    'newsletter.submit': '購読',
    'cookie.title': 'Cookie のお知らせ',
    'cookie.desc': '当サイトでは、体験の向上、アクセス解析、パーソナライズされたコンテンツの提供のために Cookie を使用しています。「同意」をクリックすると、Cookie の使用に同意したことになります。',
    'cookie.learnMore': '詳しく見る',
    'cookie.decline': '拒否',
    'cookie.accept': '同意',
    'cookie.close': '閉じる',
    'a11y.skipToContent': '本文へスキップ',
    'menu.primaryNav': 'メインナビゲーション',
    'menu.mobileNav': 'モバイルナビゲーション',
    'menu.livePrices': '暗号通貨のリアルタイム価格',
    'wallet.opening': 'ウォレットを開いています',
    'wallet.manage': 'ウォレットを管理',
    'notFound.tag': '宇宙で迷子',
    'notFound.desc': '宇宙で迷子になったようですね。この次元は私たちの多元宇宙に存在しません。',
    'notFound.home': 'ホームに戻る',
  },
};

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

const IS_SUPPORTED_LANG = (value: string | null): value is SupportedLang =>
  Boolean(value) && LANGUAGES.some((option) => option.lang === value);

const LANG_PREFIX = /^\/(en|es|pt|fr|zh|hi|ja)(\/|$)/;

/** Ruta sin el prefijo de idioma: /es/clubs -> /clubs, /ja -> /. */
export function stripLangFromPath(pathname: string): string {
  const clean = pathname.replace(LANG_PREFIX, '/');
  return clean.startsWith('/') ? clean : `/${clean}`;
}

const STORAGE_KEY = 'af-lang';

function readStoredLang(): SupportedLang | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return IS_SUPPORTED_LANG(stored) ? stored : null;
  } catch {
    return null;
  }
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<SupportedLang>(() => {
    if (typeof window === 'undefined') return DEFAULT_LANG;
    return readStoredLang() ?? DEFAULT_LANG;
  });

  const store = useCallback((next: SupportedLang) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* private mode: the language still applies for this visit */
    }
  }, []);

  // El idioma elegido se guarda y se publica en <html lang>. Las URLs siguen
  // siendo las canónicas en inglés: el selector cambia los textos de interfaz.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    document.documentElement.lang = lang;
    store(lang);
  }, [lang, store]);

  const setLang = useCallback((newLang: SupportedLang) => {
    setLangState(newLang);
    store(newLang);
    if (typeof window !== 'undefined') {
      document.documentElement.lang = newLang;
    }
  }, [store]);

  const t = useCallback((key: string): string => {
    return (
      translations[lang]?.[key] ||
      contentTranslations[lang]?.[key] ||
      translations[DEFAULT_LANG]?.[key] ||
      contentTranslations[DEFAULT_LANG]?.[key] ||
      key
    );
  }, [lang]);

  const cleanPath = useCallback((pathname: string) => stripLangFromPath(pathname), []);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, cleanPath }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
