import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, Eye, Layers, Mail, Megaphone, ShieldCheck } from 'lucide-react';
import AlienTag from '@/components/alien/AlienTag';
import { useSeo } from '@/hooks/useSeo';
import { useLanguage } from '@/i18n/LanguageContext';
import { clubCategoryLabel } from '@/i18n/content';
import { trackEvent } from '@/lib/analytics';
import {
  SPONSOR_PLANS,
  buildSponsorInventory,
  formatSponsorPrice,
  sponsorEmail,
  sponsorInquiryMailto,
  type SponsorInventoryItem,
  type SponsorPlanId,
} from '@/data/sponsorInventory';

const PLAN_ORDER: SponsorPlanId[] = ['clubs', 'conetworking', 'club'];

const PLAN_FEATURES = [
  'One card: name, one line, CTA and optional badge',
  'HTTPS link marked as sponsored',
  'Impressions and clicks grouped by slot',
  'One card per visit; shared slots rotate',
];

const INCLUDED = [
  {
    icon: Megaphone,
    title: 'One sponsor card',
    body: 'Name, one line of text, a call to action and an optional badge. No images, no third-party scripts and no cookies.',
  },
  {
    icon: ShieldCheck,
    title: 'A real, marked link',
    body: 'Your HTTPS URL opens in a new tab and carries rel="sponsored noopener noreferrer". You keep control of the destination page.',
  },
  {
    icon: Eye,
    title: 'Aggregated reporting',
    body: 'An impression counts when at least 50% of the card is visible for one second. We also count clicks on the CTA, grouped by slot and sponsor.',
  },
  {
    icon: Layers,
    title: 'Rotation, not stacking',
    body: 'A slot shows one card per visit. If several sponsors share a slot, the card rotates. An empty slot paints nothing and leaves no hole.',
  },
];

const Section: React.FC<{ children: React.ReactNode; className?: string; id?: string }> = ({ children, className = '', id }) => (
  <motion.section
    id={id}
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5 }}
    className={className}
  >
    {children}
  </motion.section>
);

const InventoryTable: React.FC<{
  title: string;
  items: SponsorInventoryItem[];
  translate: (key: string) => string;
}> = ({ title, items, translate }) => {
  const { tr } = useLanguage();
  return (
  <div className="mb-8 last:mb-0">
    <h3 className="text-lg font-nasalization text-alien-green mb-3">{tr(title)}</h3>
    <div className="border border-af-border bg-af-surface/20 overflow-x-auto">
      <table className="w-full min-w-[900px] text-sm">
        <caption className="sr-only">{tr(title)}</caption>
        <thead>
          <tr className="border-b border-af-border-hairline text-left text-[10px] uppercase tracking-[0.16em] text-af-text-muted">
            <th scope="col" className="px-4 py-3 font-semibold">{tr('Slot')}</th>
            <th scope="col" className="px-4 py-3 font-semibold">{tr('Where it appears')}</th>
            <th scope="col" className="px-4 py-3 font-semibold">{tr('Category')}</th>
            <th scope="col" className="px-4 py-3 font-semibold text-right">{tr('Rate')}</th>
            <th scope="col" className="px-4 py-3 font-semibold">{tr('Status')}</th>
            <th scope="col" className="px-4 py-3 font-semibold text-right">{tr('Action')}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const plan = SPONSOR_PLANS[item.plan];
            return (
              <tr key={item.slot} className="border-b border-af-border-hairline last:border-b-0 hover:bg-af-surface/30 transition-colors">
                <th scope="row" className="px-4 py-3 text-left align-top font-normal">
                  <code className="font-mono text-xs text-alien-gold whitespace-nowrap">{item.slot}</code>
                </th>
                <td className="px-4 py-3 align-top text-gray-300">
                  <span className="block">{tr(item.placement)}</span>
                  <Link
                    to={item.path}
                    className="mt-1 inline-flex items-center gap-1 text-xs text-alien-green hover:text-alien-gold transition-colors"
                  >
                    {tr('Open page')} <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </td>
                <td className="px-4 py-3 align-top text-gray-300">
                  {item.type === 'club' ? clubCategoryLabel(translate, item.category) : '—'}
                </td>
                <td className="px-4 py-3 align-top text-right whitespace-nowrap text-alien-gold">
                  {formatSponsorPrice(plan)}
                  <span className="text-af-text-muted"> / {tr('mo')}</span>
                </td>
                <td className="px-4 py-3 align-top whitespace-nowrap">
                  <span
                    className={`inline-flex border px-2 py-0.5 text-[10px] uppercase tracking-wider ${
                      item.activeSponsors
                        ? 'border-alien-green/40 text-alien-green'
                        : 'border-af-border text-af-text-muted'
                    }`}
                  >
                    {item.activeSponsors ? tr('{count} active · rotation').replace('{count}', String(item.activeSponsors)) : tr('Open')}
                  </span>
                </td>
                <td className="px-4 py-3 align-top text-right">
                  <a
                    href={sponsorInquiryMailto(item.slot)}
                    onClick={() => trackEvent('cta_click', { cta: 'sponsor_slot_inquiry', page: 'sponsors', slot: item.slot, plan: item.plan })}
                    className="af-pill af-pill-outline !py-1.5 !px-3 !text-[11px] whitespace-nowrap"
                  >
                    {tr('Ask')} <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </div>
  );
};

const Sponsors: React.FC = () => {
  const { lang, t, tr } = useLanguage();
  useSeo({ lang });

  const inventory = useMemo(() => buildSponsorInventory(), []);
  const pageSlots = inventory.filter((item) => item.type === 'page');
  const clubSlots = inventory.filter((item) => item.type === 'club');
  const plans = PLAN_ORDER.map((id) => SPONSOR_PLANS[id]);

  return (
    <div className="min-h-screen pb-20 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 pt-12">
        <motion.section
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-12 py-8"
        >
          <div className="flex items-center justify-center gap-3 mb-4 flex-wrap">
            <AlienTag color="gold">{tr('SPONSORS')}</AlienTag>
            <AlienTag color="green">{tr('RATES')}</AlienTag>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-nasalization text-alien-green mb-6 af-heading-underline inline-block">
            {tr('Sponsor a slot')}
          </h1>
          <p className="max-w-2xl mx-auto text-gray-300 leading-relaxed">
            {tr('Put your brand on pages that already exist. Your card is part of the page: no third-party scripts, no cookies and no tracking pixels.')}
          </p>
          <p className="max-w-2xl mx-auto mt-3 text-sm text-af-text-muted">
            {tr('{total} slots across the site: {clubs} inside club cards on Clubs and {pages} page slots at the bottom of Clubs and CoNetWorKing.')
              .replace('{total}', String(inventory.length))
              .replace('{clubs}', String(clubSlots.length))
              .replace('{pages}', String(pageSlots.length))}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a href="#inventory" onClick={() => trackEvent('cta_click', { cta: 'sponsors_see_slots', page: 'sponsors' })} className="af-pill af-pill-primary !py-2.5 !px-5">
              {tr('See all slots')} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href={sponsorInquiryMailto()} onClick={() => trackEvent('cta_click', { cta: 'sponsors_ask', page: 'sponsors' })} className="af-pill af-pill-outline !py-2.5 !px-5">
              {tr('Ask about a slot')} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </motion.section>

        <Section className="mb-14">
          <span className="block mb-1 text-[10px] tracking-[0.2em] uppercase text-alien-green">{tr('RATES')}</span>
          <h2 id="rates-title" className="text-2xl md:text-3xl font-nasalization text-alien-gold mb-2">
            {tr('Monthly launch rates')}
          </h2>
          <p className="max-w-2xl text-sm text-af-text-muted mb-6">
            {tr('Prices in EUR per month, excluding VAT. We confirm availability and the final rate by email before any campaign is published.')}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border-l border-t border-af-border-hairline">
            {plans.map((plan) => (
              <article
                key={plan.id}
                className={`border-r border-b border-af-border-hairline p-6 bg-af-surface/20 flex flex-col ${
                  plan.id === 'clubs' ? 'md:border-t-2 md:border-t-alien-gold' : ''
                }`}
              >
                <span className="text-[10px] uppercase tracking-[0.16em] text-af-text-muted mb-2">
                  {plan.id === 'club' ? tr('{count} slots').replace('{count}', String(clubSlots.length)) : tr('1 page slot')}
                </span>
                <h3 className="text-lg font-nasalization text-alien-gold mb-1">{tr(plan.name)}</h3>
                <p className="mb-3">
                  <span className="text-3xl font-nasalization text-alien-green">{formatSponsorPrice(plan)}</span>
                  <span className="text-sm text-af-text-muted"> / {tr(plan.period)}</span>
                </p>
                <p className="text-sm text-gray-300 leading-relaxed mb-4">{tr(plan.summary)}</p>
                <ul className="space-y-2 text-sm text-gray-300 mb-6 flex-1">
                  {PLAN_FEATURES.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-alien-green shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{tr(feature)}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href={sponsorInquiryMailto(plan.id === 'club' ? undefined : plan.id)}
                  onClick={() => trackEvent('cta_click', { cta: 'sponsors_plan_inquiry', page: 'sponsors', plan: plan.id })}
                  className="af-pill af-pill-outline !py-2.5 !px-5 justify-center self-start"
                >
                  {tr('Ask about this slot')} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
          <p className="mt-3 text-xs text-af-text-muted">
            {tr('Each sponsor pays the monthly rate for its slot. When several sponsors share a slot, the card rotates between them; one card shows per visit.')}
          </p>
        </Section>

        <Section className="mb-14 scroll-mt-28" id="inventory">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
            <div>
              <span className="block mb-1 text-[10px] tracking-[0.2em] uppercase text-alien-green">{tr('INVENTORY')}</span>
              <h2 id="inventory-title" className="text-2xl md:text-3xl font-nasalization text-alien-gold">
                {tr('All {count} sponsor slots').replace('{count}', String(inventory.length))}
              </h2>
            </div>
            <p className="max-w-xl text-sm text-af-text-muted">
              {tr('This list is built from the same slot list that renders the sponsor cards. No hidden placements and no extra pages.')}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-0 border-l border-t border-af-border-hairline mb-6">
            <div className="border-r border-b border-af-border-hairline p-4 bg-af-surface/20">
              <span className="block text-[10px] uppercase tracking-[0.16em] text-af-text-muted">{tr('Total slots')}</span>
              <strong className="block mt-1 text-2xl font-nasalization text-alien-gold">{inventory.length}</strong>
            </div>
            <div className="border-r border-b border-af-border-hairline p-4 bg-af-surface/20">
              <span className="block text-[10px] uppercase tracking-[0.16em] text-af-text-muted">{tr('Club slots')}</span>
              <strong className="block mt-1 text-2xl font-nasalization text-alien-gold">{clubSlots.length}</strong>
            </div>
            <div className="border-r border-b border-af-border-hairline p-4 bg-af-surface/20">
              <span className="block text-[10px] uppercase tracking-[0.16em] text-af-text-muted">{tr('Page slots')}</span>
              <strong className="block mt-1 text-2xl font-nasalization text-alien-gold">{pageSlots.length}</strong>
            </div>
            <div className="border-r border-b border-af-border-hairline p-4 bg-af-surface/20">
              <span className="block text-[10px] uppercase tracking-[0.16em] text-af-text-muted">{tr('Currency')}</span>
              <strong className="block mt-1 text-2xl font-nasalization text-alien-gold">EUR</strong>
            </div>
          </div>

          <InventoryTable title="Page slots" items={pageSlots} translate={t} />
          <InventoryTable title="Club slots" items={clubSlots} translate={t} />
        </Section>

        <Section className="mb-14">
          <span className="block mb-1 text-[10px] tracking-[0.2em] uppercase text-alien-green">{tr('WHAT YOU GET')}</span>
          <h2 id="included-title" className="text-2xl md:text-3xl font-nasalization text-alien-gold mb-6">
            {tr('What every slot includes')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border-l border-t border-af-border-hairline">
            {INCLUDED.map((item) => (
              <div key={item.title} className="border-r border-b border-af-border-hairline p-5 bg-af-surface/20">
                <div className="flex items-center gap-3 mb-2">
                  <item.icon className="h-5 w-5 text-alien-green shrink-0" aria-hidden="true" />
                  <h3 className="text-base font-nasalization text-alien-gold">{tr(item.title)}</h3>
                </div>
                <p className="text-sm text-gray-300 leading-relaxed">{tr(item.body)}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section className="mb-8">
          <div className="border border-af-border bg-af-surface/20 p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <Mail className="h-5 w-5 text-alien-gold" aria-hidden="true" />
                <h2 className="text-xl font-nasalization text-alien-gold">{tr('How to book')}</h2>
              </div>
              <p className="text-sm text-gray-300 leading-relaxed">
                {tr('Email us with the slot ID, campaign dates and the texts. We confirm availability first, then publish the card with the agreed start and end dates.')}
              </p>
              <p className="mt-2 text-sm text-gray-300 leading-relaxed">
                {tr('Send: slot ID, start and end date, sponsor name, one-line text, HTTPS URL, CTA text and an optional badge.')}
              </p>
              <p className="mt-2 text-xs text-af-text-muted">
                {tr('No traffic or click guarantees. The sponsor card never changes the editorial content.')}
              </p>
              <p className="mt-4 text-sm">
                <a href={`mailto:${sponsorEmail}`} onClick={() => trackEvent('cta_click', { cta: 'sponsors_email', page: 'sponsors' })} className="text-alien-green hover:underline">
                  {sponsorEmail}
                </a>
                <span className="text-af-text-muted"> · {tr('or use the')} </span>
                <Link to="/contact" onClick={() => trackEvent('cta_click', { cta: 'sponsors_contact_page', page: 'sponsors' })} className="text-alien-green hover:underline">
                  {tr('contact page')}
                </Link>
              </p>
            </div>
            <a
              href={sponsorInquiryMailto()}
              onClick={() => trackEvent('cta_click', { cta: 'sponsors_check_slot', page: 'sponsors' })}
              className="af-pill af-pill-primary !py-3 !px-6 whitespace-nowrap self-start md:self-auto inline-flex items-center gap-2"
            >
              {tr('Check a slot')} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </Section>
      </div>
    </div>
  );
};

export default Sponsors;
