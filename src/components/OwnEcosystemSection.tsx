import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Coins,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Layers,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import AlienTag from '@/components/alien/AlienTag';
import { trackEvent } from '@/lib/analytics';
import { dapps, nftCollections, token, tokenomics } from '@/data/ecosystem';
import { formatPrice, merchProducts, STORE_LABEL } from '@/data/merch';
import { clubsCatalog, clubPath } from '@/data/clubs';
import { useLanguage } from '@/i18n/LanguageContext';

interface OwnEcosystemSectionProps {
  /** Varies the copy and layout emphasis per page. */
  variant?: 'home' | 'about' | 'alien-trip' | 'academy' | 'clubs' | 'conetworking';
  className?: string;
}

const dappBackdrops: Record<string, string> = {
  aitor: '/lovable-uploads/AcademyBG.webp',
  ace: '/lovable-uploads/ClubsBG.webp',
  adex: '/lovable-uploads/AboutBG.webp',
  atrip: '/lovable-uploads/CoNetWorKingBG.webp',
};

const hostOf = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url.replace(/^https?:\/\//, '');
  }
};

const panelClass =
  'border-r border-b border-af-border-hairline bg-af-surface/25 p-5 md:p-6 hover:bg-af-surface/35 transition-colors';

const OwnEcosystemSection: React.FC<OwnEcosystemSectionProps> = ({
  variant = 'home',
  className = '',
}) => {
  const { t, tr } = useLanguage();
  const localizedTitle = t(`own.${variant}.title`);
  const localizedIntro = t(`own.${variant}.intro`);

  const ecoClub = clubsCatalog.find((club) => club.id === 'eco');
  const ecoClubUrl = ecoClub ? clubPath(ecoClub) : '/clubs';
  const featuredMerch = merchProducts.slice(0, 4);

  const trackOutbound = (name: string, source: string) =>
    trackEvent('outbound_click', {
      partner: name,
      host: 'alienflow.space',
      page: variant,
      source: 'ecosystem',
    });

  const plans = [
    { key: 'public', Icon: Globe },
    { key: 'token', Icon: Coins },
    { key: 'passport', Icon: ShieldCheck },
  ] as const;

  return (
    <section className={`af-hairline relative overflow-hidden py-12 md:py-16 ${className}`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.12]"
        style={{ backgroundImage: 'url(/lovable-uploads/EMWBack.webp)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/40 via-black/75 to-black"
      />

      <div className="container relative mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          viewport={{ once: true, margin: '-80px' }}
          className="mb-8 md:mb-10"
        >
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <AlienTag color="gold">{t('own.dapps')}</AlienTag>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold font-nasalization text-alien-green tracking-tight af-heading-underline inline-block">
            {localizedTitle}
          </h2>
          <p className="af-prose af-prose-dim max-w-2xl mt-4 text-sm">{localizedIntro}</p>
        </motion.div>

        {/* dApps with live preview, background, domain and direct CTA */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          {dapps.map((dapp, index) => {
            const dappType = t(`own.dapp.${dapp.id}.type`);
            return (
              <motion.article
                key={dapp.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="group flex flex-col overflow-hidden border border-af-border-hairline bg-af-surface/25 hover:bg-af-surface/40 transition-colors"
              >
                <div className="relative h-44 sm:h-52 overflow-hidden border-b border-af-border-hairline">
                  <img
                    src={dappBackdrops[dapp.id] ?? dappBackdrops.aitor}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full object-cover opacity-30 transition-opacity duration-500 group-hover:opacity-45"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/45 to-black/10" />
                  <div className="relative z-10 flex h-full flex-col justify-between p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-alien-green/30 bg-black/55 px-2.5 py-1 text-[10px] font-nasalization uppercase tracking-wider text-alien-green backdrop-blur-sm">
                        <Sparkles className="h-3 w-3" />
                        {dappType}
                      </span>
                      <span className="rounded-full border border-white/10 bg-black/45 px-2 py-0.5 font-mono text-[10px] text-white/60 backdrop-blur-sm">
                        {hostOf(dapp.url)}
                      </span>
                    </div>
                    <div className="flex items-end justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] text-white/65 truncate">{dapp.url.replace(/^https?:\/\//, '')}</p>
                      </div>
                      <div className="flex h-24 w-24 sm:h-28 sm:w-28 flex-shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-black/45 p-3 shadow-2xl backdrop-blur-sm transition-transform duration-500 group-hover:-translate-y-1">
                        <img
                          src={dapp.image}
                          alt={t('own.dapp.alt').replace('{name}', dapp.name).replace('{type}', dappType)}
                          className="h-full w-full object-contain"
                          loading="lazy"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5 md:p-6">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="text-xl font-bold font-nasalization text-alien-gold">{dapp.name}</h3>
                    <span className="text-[11px] font-nasalization uppercase tracking-wider text-af-text-muted/70 border border-af-border-hairline px-2 py-0.5">
                      {dappType}
                    </span>
                  </div>
                  <p className="text-sm text-gray-300 leading-relaxed mb-2">{t(`own.dapp.${dapp.id}.desc`)}</p>
                  <p className="text-xs text-alien-green/80 leading-relaxed mb-4">{t(`own.dapp.${dapp.id}.utility`)}</p>
                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-af-border-hairline/70 pt-4">
                    <a
                      href={dapp.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackOutbound(dapp.name, 'dapp')}
                      className="inline-flex items-center gap-1.5 text-[11px] font-nasalization uppercase tracking-wider text-alien-green hover:text-white transition-colors"
                    >
                      {t('own.visit').replace('{name}', dapp.name)} <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Token + tokenomics and Web3 domains */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className={`${panelClass} lg:col-span-2 relative overflow-hidden`}
          >
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-alien-green/10 blur-3xl" />
            <div className="relative">
              <div className="mb-2 flex items-center gap-2">
                <Coins className="h-5 w-5 text-alien-gold" />
                <h3 className="text-lg font-bold font-nasalization text-alien-gold">{t('own.tokens.title')}</h3>
                <span className="ml-auto rounded-full border border-alien-green/30 px-2 py-0.5 text-[10px] font-nasalization uppercase tracking-wider text-alien-green">
                  {token.name}
                </span>
              </div>
              <p className="text-sm text-gray-300 leading-relaxed mb-2">{t('own.token.desc')}</p>
              <p className="text-xs text-af-text-muted/80 leading-relaxed mb-4">{t('own.tokens.note')}</p>

              <div className="grid sm:grid-cols-2 gap-2.5 mb-4">
                {Array.from({ length: token.utilityCount }, (_, index) => (
                  <div key={index} className="border border-af-border-hairline bg-black/25 p-3">
                    <p className="text-xs font-semibold text-alien-gold">{t(`own.tu.${index}.t`)}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-gray-400">{t(`own.tu.${index}.d`)}</p>
                  </div>
                ))}
              </div>

              <div className="flex h-2.5 w-full overflow-hidden rounded-full border border-white/10 bg-black/40">
                {tokenomics.map((item, index) => (
                  <div
                    key={index}
                    style={{ width: `${item.value}%`, backgroundColor: item.color }}
                    title={`${t(`own.tok.${index}`)} ${item.value}%`}
                  />
                ))}
              </div>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-4 gap-y-1.5">
                {tokenomics.map((item, index) => (
                  <div key={index} className="flex items-center gap-1.5 text-[11px] text-gray-400">
                    <span className="h-2 w-2 flex-shrink-0 rounded-sm" style={{ backgroundColor: item.color }} />
                    <span className="min-w-0 break-words leading-tight">{t(`own.tok.${index}`)}</span>
                    <span className="ml-auto font-mono text-white/60">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className={panelClass}
          >
            <div className="mb-2 flex items-center gap-2">
              <Globe className="h-5 w-5 text-alien-gold" />
              <h3 className="text-lg font-bold font-nasalization text-alien-gold">{t('own.domains.title')}</h3>
            </div>
            <p className="text-xs text-af-text-muted/80 leading-relaxed mb-4">{t('own.domains.note')}</p>
            <ul className="divide-y divide-af-border-hairline border border-af-border-hairline bg-black/25">
              {dapps.map((dapp) => (
                <li key={dapp.id}>
                  <a
                    href={dapp.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackOutbound(dapp.name, 'domain')}
                    className="flex items-center justify-between gap-3 px-3 py-3 hover:bg-af-surface/40 transition-colors group"
                  >
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-alien-gold group-hover:text-alien-green transition-colors">
                        {dapp.name}
                      </span>
                      <span className="block truncate font-mono text-[10px] text-gray-400">{hostOf(dapp.url)}</span>
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 flex-shrink-0 text-af-text-muted group-hover:text-alien-green transition-colors" />
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* NFT collections */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className={`${panelClass} mb-5`}
        >
          <div className="mb-3 flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-alien-gold" />
            <h3 className="text-lg font-bold font-nasalization text-alien-gold">{t('own.nfts.title')}</h3>
            <span className="ml-auto text-[10px] font-nasalization uppercase tracking-wider text-af-text-muted/70">
              OpenSea · NFT
            </span>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {nftCollections.map((nft) => (
              <article
                key={nft.id}
                className="flex flex-col sm:flex-row gap-4 border border-af-border-hairline bg-black/25 p-4"
              >
                <div className="h-28 w-28 flex-shrink-0 overflow-hidden rounded-xl border border-af-border-hairline bg-white/5 flex items-center justify-center">
                  <img
                    src={nft.image}
                    alt={t('own.nft.alt').replace('{name}', nft.name)}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-nasalization text-base text-alien-gold">{nft.name}</h4>
                    <span className="border border-af-border-hairline px-2 py-0.5 text-[10px] uppercase tracking-wider text-white/60">
                      {nft.items}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-gray-300">{t(`own.nft.${nft.id === 'alien69flow' ? 'alien69flow' : 'passport'}.desc`)}</p>
                  <ul className="mt-2.5 space-y-1">
                    {Array.from({ length: nft.utilityCount }, (_, index) => (
                      <li key={index} className="flex gap-1.5 text-[11px] leading-relaxed text-alien-green/85">
                        <Check className="mt-0.5 h-3 w-3 flex-shrink-0" />
                        <span>
                          <span className="text-white/80">{t(`own.nft.${nft.id === 'alien69flow' ? 'alien69flow' : 'passport'}.u${index}.t`)}:</span>{' '}
                          {t(`own.nft.${nft.id === 'alien69flow' ? 'alien69flow' : 'passport'}.u${index}.d`)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={nft.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackOutbound(nft.name, 'nft')}
                    className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-nasalization uppercase tracking-wider text-af-text-muted hover:text-alien-green transition-colors"
                  >
                    {t('own.visit').replace('{name}', nft.name)} <ArrowRight className="h-3 w-3" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </motion.div>

        {/* Merch and smart contracts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className={panelClass}
          >
            <div className="mb-3 flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-alien-gold" />
              <h3 className="text-lg font-bold font-nasalization text-alien-gold">{t('own.merch.title')}</h3>
              <span className="ml-auto text-[10px] font-nasalization uppercase tracking-wider text-af-text-muted/70">
                Printify · Printful
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {featuredMerch.map((product) => {
                const price = formatPrice(product.price);
                return (
                  <div
                    key={product.id}
                    className="flex items-center gap-3 border border-af-border-hairline bg-black/25 p-2.5"
                  >
                    <img
                      src={product.image}
                      alt={tr(product.name)}
                      className="h-14 w-14 flex-shrink-0 rounded-lg border border-af-border-hairline object-cover"
                      loading="lazy"
                    />
                    <div className="min-w-0">
                      <p className="break-words text-[11px] font-semibold leading-snug text-white/85">{tr(product.name)}</p>
                      <p className="break-words text-[10px] leading-snug text-gray-400">
                        {STORE_LABEL[product.store ?? 'other']}
                        {price ? ` · ${price}` : ''}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            <a
              href={ecoClubUrl}
              className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-nasalization uppercase tracking-wider text-alien-green hover:text-white transition-colors"
            >
              {t('own.merch.cta')} <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className={panelClass}
          >
            <div className="mb-2 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-alien-green" />
              <h3 className="text-lg font-bold font-nasalization text-alien-gold">{t('own.contracts.title')}</h3>
            </div>
            <p className="text-sm leading-relaxed text-gray-300">{t('own.contracts.note')}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {['A₿TC', 'NFT', 'DAO', 'dApps'].map((item) => (
                <span
                  key={item}
                  className="border border-af-border-hairline bg-black/25 px-2.5 py-1 text-[10px] font-nasalization uppercase tracking-wider text-alien-green/85"
                >
                  {item}
                </span>
              ))}
            </div>
            <p className="mt-4 border-l-2 border-alien-green/50 pl-3 text-[11px] leading-relaxed text-af-text-muted/80">
              A₿TC · {token.name} · DAO Passport · Alien69Flow
            </p>
          </motion.div>
        </div>

        {/* Access plans */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className={panelClass}
        >
          <div className="mb-2 flex items-center gap-2">
            <Layers className="h-5 w-5 text-alien-gold" />
            <h3 className="text-lg font-bold font-nasalization text-alien-gold">{t('own.plans.title')}</h3>
          </div>
          <p className="mb-4 max-w-3xl text-xs leading-relaxed text-af-text-muted/80">{t('own.plans.note')}</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {plans.map(({ key, Icon }) => (
              <div key={key} className="flex flex-col border border-af-border-hairline bg-black/25 p-4">
                <div className="mb-2 flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center border border-af-border-hairline bg-af-surface/40">
                    <Icon className="h-4 w-4 text-alien-green" />
                  </span>
                  <h4 className="font-nasalization text-base text-alien-gold">{t(`own.plan.${key}`)}</h4>
                </div>
                <p className="text-xs leading-relaxed text-gray-300">{t(`own.plan.${key}.d`)}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default OwnEcosystemSection;
