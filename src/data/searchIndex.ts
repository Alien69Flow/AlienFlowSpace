import { academyPartnersIndex } from './academyCatalog';
import {
  artFlow,
  bioFlow,
  codeFlow,
  coldWallets,
  deSciFlow,
  energyFlow,
  hotWallets,
  metaFlow,
  quantumComputing,
  reFlow,
  socialFlow,
  weedFlow,
  xFlow,
  type Platform,
} from './partners';
import { clubAnchorId } from '@/lib/clubAnchor';

export type SearchKind = 'page' | 'club' | 'partner';

export interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  keywords: string;
  path: string;
  kind: SearchKind;
  /** Clave de traducciÃ³n opcional para el tÃ­tulo (se resuelve con t())). */
  titleKey?: string;
  /** Clave de traducciÃ³n opcional para el subtÃ­Ã­ulo (se resuelve con t()). */
  subtitleKey?: string;
}

const PAGES: SearchEntry[] = [
  { id: 'page-home', title: 'Home', subtitle: 'AlienFlowSpace DAO', keywords: 'home inicio dao web3 defi ecosystem', path: '/', kind: 'page', titleKey: 'nav.home', subtitleKey: 'search.sub.home' },
  { id: 'page-about', title: 'About Us', subtitle: 'DAO mission, Web 3/4/5 and governance', keywords: 'about nosotros dao mission governance', path: '/about', kind: 'page', titleKey: 'nav.about', subtitleKey: 'search.sub.about' },
  { id: 'page-academy', title: 'Academy', subtitle: 'Learning modules and platform catalogue', keywords: 'academy academia learn courses. platforms education', path: '/academy', kind: 'page', titleKey: 'nav.academy', subtitleKey: 'search.sub.academy' },
  { id: 'page-clubs', title: 'Clubs', subtitle: 'Specialized community hubs', keywords: 'clubs comunidades rwa privacy aiflow cashflow', path: '/clubs', kind: 'page', titleKey: 'nav.clubs', subtitleKey: 'search.sub.clubs' },
  { id: 'page-conetworking', title: 'CoNetWorKing', subtitle: 'DeFi services, DEX and partner network', keywords: 'conetworking networking defi dex partners dao', path: '/conetworking', kind: 'page', titleKey: 'nav.conetworking', subtitleKey: 'search.sub.conetworking' },
  { id: 'page-alientrip', title: 'AlienTrip', subtitle: 'Ecosystem experiences and tools', keywords: 'alientrip trip travel experiences', path: '/alien-trip', kind: 'page', titleKey: 'nav.alienTrip', subtitleKey: 'search.sub.alientrip' },
  { id: 'page-contact', title: 'Contact', subtitle: 'Support, channels and sponsorships', keywords: 'contact contacto support sponsorship patrocinio', path: '/contact', kind: 'page', titleKey: 'nav.contact', subtitleKey: 'search.sub.contact' },
  { id: 'page-privacy', title: 'Privacy Policy', subtitle: 'Data protection and cookies', keywords: 'privacy privacidad policy cookies legal', path: '/privacy-policy', kind: 'page', titleKey: 'footer.privacy', subtitleKey: 'search.sub.privacy' },
  { id: 'page-terms', title: 'Terms of Service', subtitle: 'Terms for using the site and DAO services', keywords: 'terms terminos service legal', path: '/terms-of-service', kind: 'page', titleKey: 'footer.terms', subtitleKey: 'search.sub.terms' },
];

const CLUBS: Array<{ name: string; category: string; keywords: string }> = [
  { name: 'È« Academy', category: 'Academy', keywords: 'education learning courses' },
  { name: 'È« AIFlow', category: 'AI', keywords: 'ai artificial intelligence tools assistants' },
  { name: 'â« AdsFlow', category: 'Ads', keywords: 'advertising ads marketing' },
  { name: 'È« ArtFlow', category: 'Music & Art NFTs', keywords: 'art music nft audio' },
  { name: 'â« CashFlow', category: 'CashFlow', keywords: 'cash wallets defi earning staking' },
  { name: 'â« EcoFlow', category: 'DOA', keywords: 'eco sustainability reft merchandise shop' },
  { name: 'È« GameFlow', category: 'GameFi', keywords: 'games gaming esports gamefi' },
  { name: 'â«yçE–Œ	ËØ]YÛÜNˆ	ÕÙ[™\ÜÉËÙ^]ÛÜ™Îˆ	ØØ[›˜Xš\ÈÙ[™\ÜÈYYXØ[	ÈKˆÈ˜[YNˆ	ò*È›İÈ

Ó”Ñ•ÊIËØ]YÛÜNˆ	ĞY[	ËÙ^]ÛÜ™Îˆ	ØY[œÙÈÜ™X]ÜœÉÈKˆÈ˜[YNˆ	ò*Èš[Ñ›İÉËØ]YÛÜNˆ	Ğš[ÕXÚ	ËÙ^]ÛÜ™Îˆ	Øš[İXÚš[ÛÙŞHÙ[›ÛZXÜÉÈKˆÈ˜[YNˆ	øªÂ6öFTfÆ÷rrÂ6FVv÷'“¢tFWfVÆ÷ÖVçBrÂ¶W—v÷&G3¢v6öFRFWfVÆ÷ÖVçBFWfVÆ÷W'2÷Vâ6÷W&6RrÒÀ¢²æÖS¢~*²FFfÆ÷rrÂ6FVv÷'“¢tFF66–Væ6RrÂ¶W—v÷&G3¢vFFæÇ—F–72&W6V&6‚66–Væ6RrÒÀ¢²æÖS¢~*°•M¥±½Üœ°…Ñ•½Éäè€M¥•¹”œ°­•åİ½É‘Ìè€‘•Í¤Í¥•¹”É•Í•…É ½Á•¸…•ÍÌœô°(€ì¹…µ”è€Ÿ"¬¹•Éå±½Üœ°…Ñ•½Éäè€¹•Éäœ°­•åİ½É‘Ìè€•¹•ÉäÉ•¹•İ…‰±”É¥œô°(€ì¹…µ”è€Ÿ"¬M½¥…±±½Üœ°…Ñ•½Éäè€M¥…°œ°­•åİ½É‘Ìè€Í½¥…°¹•Ñİ½É­Ì½µµÕ¹¥Ñäœô°(€ì¹…µ”è€Ÿ"¬!•…±Ñ¡±½Üœ°…Ñ•½Éäè€!•…±Ñ¡…É”œ°­•åİ½É‘Ìè€¡•…±Ñ ¡•…±Ñ¡…É”µ•‘¥…°œô°(€ì¹…µ”è€ŸŠ¬5•Ñ…±½Üœ°…Ñ•½Éäè€5•Ñ…Ù•ÉÍ”œ°­•åİ½É‘Ìè€µ•Ñ…Ù•ÉÍ”ÙÈ…ÈÙ¥ÉÑÕ…°İ½É±‘Ìœô°(€ì¹…µ”è€Ÿ"¬MÁ…•±½Üœ°…Ñ•½Éäè€MÁ…”œ°­•åİ½É‘Ìè€ÍÁ…”½Íµ¥Œ…ÍÑÉ½¹½µäÍ¥•¹”œô°(€ì¹…µ”è€ŸŠ¬ QU…¹ÑÕµ±½Üœ°…Ñ•½Éäè€EÕ…¹ÑÕ´œ°­•åİ½É‘Ìè€ÅÕ…¹ÑÕ´½µÁÕÑ¥¹œÉåÁÑ½É…Á¡äœô°(€ì¹…µ”è€Ÿ"¬I•±½Üœ°…Ñ•½Éäè€MÕÍÑ…¥¹…‰¥±¥Ñäœ°­•åİ½É‘Ìè€É•™ĞÉ••¹•É…Ñ¥½¸±¥µ…Ñ”½¹Í•ÉÙ…Ñ¥½¸œô°(€ì¹…µ”è€Ÿ"¬I]±½Üœ°…Ñ•½Éäè€I]œ°­•åİ½É‘Ìè€Éİ„É•…°İ½É±…ÍÍ•ÑÌÑ½­•¹¥é•ÑÉ•…ÍÕÉ¥•ÌÉ•…°•ÍÑ…Ñ”œô°(€ì¹…µ”è€Ÿ"¬AÉ¥Ù…å±½Üœ°…Ñ•½Éäè€AÉ¥Ù…äœ°­•åİ½É‘Ìè€ÁÉ¥Ù…äÁÉ¥Ù…Ñ”Í•ÕÉ¥Ñä•¹ÉåÁÑ¥½¸ÙÁ¸…¹½¹åµ½ÕÌœô°)tì()½¹ÍĞaQI}I=UALèÉÉ…äñì±ÕˆèÍÑÉ¥¹œìÁ…ÉÑ¹•ÉÌèA±…Ñ™½Éµmtôø€ôl(€ì±Õˆè€ŸŠ¬ÉÑ±½Üœ°Á…ÉÑ¹•ÉÌè…ÉÑ±½Üô°(€ì±Õˆè€ŸŠ¬	¥½±½Üœ°Á…ÉÑ¹•ÉÌè‰¥½±½Üô°(€ì±Õˆè€ŸŠ¬…Í¡±½Üœ°Á…ÉÑ¹•ÉÌèl¸¸¹½±‘]…±±•ÑÌ°€¸¸¹¡½Ñ]…±±•ÑÍtô°(€ì±Õˆè€Ÿ"¬½‘•±½Üœ°Á…ÉÑ¹•ÉÌè½‘•±½Üô°(€ì±Õˆè€ŸŠ¬•M¥±½Üœ°Á…ÉÑ¹•ÉÌè‘•M¥±½Üô°(€ì±Õˆè€Ÿ"¬¹•Éå±½Üœ°Á…ÉÑ¹•ÉÌè•¹•Éå±½Üô°(€ì±Õˆè€Ÿ"¬5•Ñ…±½Üœ°Á…ÉÑ¹•ÉÌèµ•Ñ…±½Üô°(€ì±Õˆè€ŸŠ¬EÕ…¹ÑÕµ±½Üœ°Á…ÉÑ¹•ÉÌèÅÕ…¹ÑÕµ½µÁÕÑ¥¹œô°(€ì±Õˆè€Ÿ"¬I•±½Üœ°Á…ÉÑ¹•ÉÌèÉ•±½Üô°(€ì±Õˆè€ŸŠ¬ SocialFlow', partners: socialFlow },
  { club: 'â« WeedFlow', partners: weedFlow },
  { club: 'â«›İÈ

Ó”Ñ•ÊIË\™\œÎˆ›İÈK—NÂ‚˜ÛÛœİ[šY\ÎˆÙX\˜Ú[V×HHË‹‹”QÑT×NÂ˜ÛÛœİÙY[”\™\’Ù^\ÈH™]ÈÙ]İš[™ÏŠ
NÂ˜ÛÛœİÙ^SÙˆH
\™\ˆXÚÏ]›Ü›K	Û˜[YIÈ	İ\›	ÏŠHOˆ	Ü\™\‹›˜[Y__	Ü\™\‹\›ÏÈ	ÉßXÂ‚™›Üˆ
ÛÛœİÛXˆÙˆÓP”ÊHÂˆ[šY\Ëœ\Ú
ÂˆYˆÛX‹IØÛX[˜ÚÜ’Y
ÛX‹›˜[YJ_Xˆ]NˆÛX‹›˜[YKˆİX]Nˆ	ØÛX‹˜Ø]YÛÜ_HÛX˜ˆÙ^]ÛÜ™Îˆ	ØÛX‹›˜[Y_H	ØÛX‹˜Ø]YÛÜ_H	ØÛX‹šÙ^]ÛÜ™ßHÛXœØˆ]ˆØÛXœÈÉØÛX[˜ÚÜœÒY
ÛX‹›˜[YJ_XˆÚ[™ˆ	ØÛX‰ËˆJNÂŸB‚™›Üˆ
ÛÛœİ[HÙˆXØY[^T\™\œÒ[™^
HÂˆÛÛœİÈ\™\‹Ø]YÛÜKÛYÈHH[NÂˆÙY[”\™\’Ù^\Ë˜Y
Ù^SÙŠ\™\ŠJNÂˆ[šY\Ëœ\Ú
ÂˆYˆ\™\‹IÜÛYßXˆ]Nˆ\™\‹›˜[YKˆİX]Nˆ	ØØ]YÛÜK›X™[IÜ\™\‹™\ØÜš\[ÛˆÈ0ªÈ	Ü\™\‹™\ØÜš\[ÛŸXˆ	ÉßXˆÙ^]ÛÜ™Îˆ	Ü\™\‹›˜[Y_H	Ü\™\‹™\ØÜš\[ÛˆÏÈ	ÉßH	Ü\™\‹™ÛXZ[ˆÏÈ	ÉßH	ØØ]YÛÜK›X™[HXØY[^Xˆ]ˆØXØY[^KÉÜÛYßXˆÚ[™ˆ	Ü\™\‰ËˆJNÂŸB‚™›Üˆ
ÛÛœİÜ›İ\ÙˆVWÑÔ“ÕTÊHÂˆÛÛœİ[˜ÚÜˆHÛX[˜ÚÜœÒY
Ü›İ\˜ÛXŠNÂˆ›Üˆ
ÛÛœİ\™\ˆÙˆÜ›İ\œ\™\œÊHÂˆÛÛœİÙ^HHÙ^SÙŠ\™\ŠNÂˆYˆ
ÙY[”\™\’Ù^\Ëš\ÊÙ^JJHÛÛ[YNÂˆÙY[”\™\’Ù^\Ë˜Y
Ù^JNÂˆ[šY\Ëœ\Ú
ÂˆYˆ\™\‹XÛX‹IØ[˜ÚÜŸKIÜ\™\‹›˜[Y_Xˆ]Nˆ\™\‹›˜[YKˆİX]Nˆ	ÙÜ›İ\˜ÛX‹œ™\XÙJ×³¥Ê‹Ë	ÉÊ_IÜ\™\‹™\ØÜš\[ÛˆÈ0­È	Ü\™\‹™\ØÜš\[ÛŸXˆ	ÉßXˆÙ^]ÛÜ™Îˆ	Ü\™\‹›˜[Y_H	Ü\™\‹™\ØÜš\[ÛˆÏÈ	ÉßH	Ü\™\‹™ÛXZ[ˆÏÈ	ÉßH	ÙÜ›İ\˜ÛXŸHÛXœØˆ]ˆØÛXœÈÉØ[˜ÚÜŸXˆÚ[™ˆ	Ü\™\‰ËˆJNÂˆBŸB‚™^ÜÛÛœİÑPTÒÑS•’QTÎˆÙX\˜Ú[V×HH[šY\ÎÂ‚™^ÜÛÛœİÙX\˜Ú[šY\ÈH
˜]Îˆİš[™Ë[Z]HÌ
NˆÙX\˜Ú[V×HOˆÂˆÛÛœİ]Y\HH˜]Ëš[J
KÓİÙ\Ø\ÙJ
NÂˆYˆ
\]Y\JHÂˆ™]\›ˆÑPTÒÑS•’QTË™š[\Š
[JHOˆ[KšÚ[™OOH	Ü\™\‰ÊKœÛXÙJLŠNÂˆBˆÛÛœİÚÙ[œÈH]Y\KœÜ]
×ÊËÊK™š[\Š›ÛÛX[ŠNÂˆ™]\›ˆÑPTÒÑS•’QTÂˆ›X\

[JHOˆÂˆÛÛœİ]HH[K]KÓİÙ\Ø\ÙJ
NÂˆÛÛœİ^\İXÚÈH	İ]_H	Ù[KœİX]_H	Ù[KšÙ^]ÛÜ™ßXÓİÙ\Ø\ÙJ
NÂˆYˆ
]ÚÙ[œË™]™\J
ÚÙ[ŠHOˆ^\İXÚËš[˜ÛY\ÊÚÙ[ŠJJH™]\›ˆ[Âˆ]ØÛÜ™HHÂˆYˆ
]HOOH]Y\JHØÛÜ™H
ÏHLÂˆ[ÙHYˆ
]Kœİ\ÕÚ]
]Y\JJHØÛÜ™H
ÏHŒÂˆ[ÙHYˆ
]Kš[˜ÛY\Ê]Y\JJHØÛÜ™H
ÏHÂˆYˆ
[KšÚ[™OOH	ÜYÙIÊHØÛÜ™H
ÏHÂˆYˆ
[KšÚ[™OOH	ØÛX‰ÊHØÛÜ™H
ÏHNÂˆ™]\›ˆÈ[KØÛÜ™HNÂˆJBˆ™š[\Š
][JNˆ][H\ÈÈ[NˆÙX\˜Ú[NÈØÛÜ™Nˆ[X™\ˆHOˆ›ÛÛX[Š][JJBˆœÛÜ

KŠHOˆ‹œØÛÜ™HHKœØÛÜ™HK™[K]K›ØØ[PÛÛ\\™J‹™[K]JJBˆœÛXÙJ[Z]
Bˆ›X\

][JHOˆ][K™[JNÂŸNÂ