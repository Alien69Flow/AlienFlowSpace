import React, { useState } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Send,
  Loader2,
  ShieldAlert,
  LifeBuoy,
  FileText,
  MessageSquare,
  Globe,
  Sparkles,
  Building2,
  User,
  Megaphone,
  ArrowUpRight,
  ExternalLink,
} from 'lucide-react';
import { motion } from 'framer-motion';
import NewsletterSubscription from '@/components/NewsletterSubscription';
import AlienTag from '@/components/alien/AlienTag';
import { submitContact } from '@/lib/contact';
import { trackEvent } from '@/lib/analytics';

type FormStatus =
  | { kind: 'success'; message: string }
  | { kind: 'fallback'; message: string; mailto: string }
  | { kind: 'error'; message: string }
  | null;

const socialLinks = [
  { name: 'Discord', link: '#', handle: '@AlienFlowSpace', status: 'Coming Soon' },
  { name: 'DoraHacks', link: 'https://dorahacks.io/hacker/Alien69Flow', handle: '@Alien69Flow' },
  { name: 'Facebook', link: 'https://www.facebook.com/Alien69Flow', handle: '@Alien69Flow' },
  { name: 'Farcaster', link: 'https://farcaster.xyz/alien69flow', handle: '@alien69flow' },
  { name: 'GitBook', link: 'https://alienflowspace.gitbook.io', handle: 'Docs' },
  { name: 'GitHub', link: 'https://github.com/Alien69Flow', handle: '@Alien69Flow' },
  { name: 'HackMD', link: 'https://hackmd.io/@Alien69Flow', handle: '@Alien69Flow' },
  { name: 'Instagram', link: 'https://www.instagram.com/alien69flow/', handle: '@alien69flow' },
  { name: 'LinkedIn', link: 'https://linkedin.com/company/alienflowspace', handle: 'Co & Founder', secondaryLink: 'https://linkedin.com/in/alien69flow' },
  { name: 'Reddit', link: 'https://reddit.com/user/Alien69Flow', handle: 'u/Alien69Flow' },
  { name: 'Telegram', link: 'https://t.me/AlienFlow', handle: '@AlienFlow' },
  { name: 'Threads', link: 'https://threads.net/@alien69flow', handle: '@alien69flow' },
  { name: 'TikTok', link: 'https://www.tiktok.com/@alien69flow', handle: '@alien69flow' },
  { name: 'X', link: 'https://x.com/alien69flow', handle: '@alien69flow' },
];

const EMPTY_FORM = { name: '', email: '', subject: '', message: '' };
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Contact: React.FC = () => {
  const { tr } = useLanguage();
  const displayHandle = (handle: string) => (handle === 'Docs' || handle === 'Co & Founder' ? tr(handle) : handle);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formStatus, setFormStatus] = useState<FormStatus>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const totalChannels = socialLinks.length;
  const activeChannels = socialLinks.filter((item) => item.link !== '#' && item.status !== 'Coming Soon').length;
  const pendingChannels = totalChannels - activeChannels;
  const channelSummary = tr('{total} official channels · {active} active · {pending} coming soon')
    .replace('{total}', String(totalChannels))
    .replace('{active}', String(activeChannels))
    .replace('{pending}', String(pendingChannels));

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) errors.name = tr('Name must be at least 2 characters');
    if (formData.name.length > 100) errors.name = tr('Name must be less than 100 characters');
    if (!emailRegex.test(formData.email)) errors.email = tr('Please enter a valid email address');
    if (formData.subject.length > 200) errors.subject = tr('Subject must be less than 200 characters');
    if (!formData.message.trim() || formData.message.trim().length < 10) errors.message = tr('Message must be at least 10 characters');
    if (formData.message.length > 2000) errors.message = tr('Message must be less than 2000 characters');
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus(null);
    if (!validateForm()) return;

    trackEvent('cta_click', { cta: 'contact_form_submit', page: 'contact' });
    setIsSubmitting(true);
    const result = await submitContact(formData);
    setIsSubmitting(false);

    if (result.status === 'ok') {
      setFormStatus({
        kind: 'success',
        message: tr('Message sent. We received your message and will reply to your email.'),
      });
      setFormData(EMPTY_FORM);
      setFormErrors({});
      return;
    }

    if (result.status === 'fallback') {
      const reason = result.reason === 'not_configured'
        ? tr('Automatic sending is not available right now.')
        : tr('We could not send the message automatically.');
      setFormStatus({
        kind: 'fallback',
        message: `${reason} ${tr('No message has been sent. Your email app will open with a draft to contact@alienflow.space; press Send there to finish.')}`,
        mailto: result.mailto,
      });
      window.location.href = result.mailto;
      return;
    }

    setFormStatus({ kind: 'error', message: tr(result.message) });
  };

  return (
    <div className="min-h-screen pb-20 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 pt-12">
        {/* Hero */}
        <motion.section initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} className="text-center mb-12 py-8">
          <div className="flex items-center justify-center gap-3 mb-4 flex-wrap">
            <AlienTag color="green">{tr("CONTACT")}</AlienTag>
            <AlienTag color="muted">{tr("CONNECT")}</AlienTag>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-nasalization text-alien-green mb-6 af-heading-underline inline-block">
            {tr("Contact Us")}{' '}</h1>
          <p className="max-w-2xl mx-auto text-gray-300 leading-relaxed">
            {tr("Have questions or want to join the")}{' '}<span className="text-alien-green font-nasalization">Δlieπ</span><span className="text-alien-gold font-nasalization">FlΦw</span><span className="text-alien-green font-nasalization"> $pac€</span><span className="text-alien-gold font-nasalization"> DAO</span>{tr("? Write to us or use any of the channels below.")}</p>
        </motion.section>

        {/* Quick Access */}
        <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }} className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="w-5 h-5 text-alien-gold" />
            <h2 className="text-xl font-nasalization text-alien-gold">{tr("Quick Access")}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border-l border-t border-af-border-hairline">
            <a href="https://alienflowspace.gitbook.io" target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('cta_click', { cta: 'contact_documentation', page: 'contact' })} className="border-r border-b border-af-border-hairline p-6 bg-af-surface/20 hover:bg-af-surface/40 transition-colors flex flex-col items-center text-center group">
              <div className="mb-3"><FileText className="w-5 h-5 text-alien-gold" /></div>
              <h3 className="text-alien-gold font-nasalization text-base mb-1">{tr("Documentation")}</h3>
              <p className="text-af-text-muted text-xs">{tr("Complete guides & tutorials")}</p>
            </a>
            <Link to="/privacy-policy" onClick={() => trackEvent('cta_click', { cta: 'contact_privacy_policy', page: 'contact' })} className="border-r border-b border-af-border-hairline p-6 bg-af-surface/20 hover:bg-af-surface/40 transition-colors flex flex-col items-center text-center group">
              <div className="mb-3"><ShieldAlert className="w-5 h-5 text-alien-green" /></div>
              <h3 className="text-alien-gold font-nasalization text-base mb-1">{tr("Privacy Policy")}</h3>
              <p className="text-af-text-muted text-xs">{tr("Data protection & transparency")}</p>
            </Link>
            <a href="mailto:contact@alienflow.space?subject=Support%20Request" onClick={() => trackEvent('cta_click', { cta: 'contact_support_email', page: 'contact' })} className="border-r border-b border-af-border-hairline p-6 bg-af-surface/20 hover:bg-af-surface/40 transition-colors flex flex-col items-center text-center group">
              <div className="mb-3"><LifeBuoy className="w-5 h-5 text-alien-gold" /></div>
              <h3 className="text-alien-gold font-nasalization text-base mb-1">{tr("Support Center")}</h3>
              <p className="text-af-text-muted text-xs">{tr("contact@alienflow.space")}</p>
            </a>
          </div>
        </motion.section>

        {/* Sponsorships */}
        <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }} className="mb-12">
          <div className="border border-af-border bg-af-surface/20 p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-5">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <Megaphone className="w-5 h-5 text-alien-gold" />
                <h2 className="text-xl font-nasalization text-alien-gold">{tr("Sponsor a Club")}</h2>
              </div>
              <p className="text-sm text-gray-300 leading-relaxed">
                {tr("One sponsor card per club, or one on Clubs and CoNetWorKing. It is a plain card: no cookies, no third-party scripts and no tracking pixels. Tell us the club and campaign dates and we will send the available placement details.")}{' '}</p>
              <Link
                to="/sponsors"
                onClick={() => trackEvent('cta_click', { cta: 'contact_sponsors_page', page: 'contact' })}
                className="text-alien-green hover:underline inline-flex items-center gap-1 text-sm mt-3"
              >
                {tr("See all 24 sponsor slots and monthly rates")}{' '}<ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
            <a
              href="mailto:contact@alienflow.space?subject=Sponsorship%20inquiry%20-%20AlienFlowSpace"
              onClick={() => trackEvent('cta_click', { cta: 'contact_sponsor_inquiry', page: 'contact' })}
              className="af-pill af-pill-outline !py-2.5 !px-5 max-w-full whitespace-normal text-center leading-snug self-start md:self-auto inline-flex items-center gap-2"
            >
              {tr("Ask about a slot")}{' '}<ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </motion.section>

        {/* Official Channels */}
        <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }} className="mb-12">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-4">
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-alien-green" />
              <h2 className="text-xl font-nasalization text-alien-green">{tr("Official Channels")}</h2>
            </div>
            <p className="text-sm text-af-text-muted" role="status">{channelSummary}</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-0 border-l border-t border-af-border-hairline">
            {socialLinks.map((item) => {
              const isComingSoon = item.status === 'Coming Soon';
              if (item.secondaryLink) {
                return (
                  <div key={item.name} className="border-r border-b border-af-border-hairline p-4 bg-af-surface/10 flex flex-col items-center">
                    <span className="text-xs font-nasalization text-alien-gold mb-1">{item.name}</span>
                    <span className="text-[11px] text-af-text-muted mb-3">{displayHandle(item.handle)}</span>
                    <div className="flex gap-1.5 w-full">
                      <a href={item.link} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('cta_click', { cta: 'contact_channel', page: 'contact', channel: `${item.name} Company` })} className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 border border-af-border-hairline hover:border-alien-green/40 transition-colors text-[11px] text-gray-300 hover:text-white">
                        <Building2 className="w-3 h-3" /> {tr("Company")}{' '}</a>
                      <a href={item.secondaryLink} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('cta_click', { cta: 'contact_channel', page: 'contact', channel: `${item.name} Founder` })} className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 border border-af-border-hairline hover:border-alien-gold/40 transition-colors text-[11px] text-gray-300 hover:text-white">
                        <User className="w-3 h-3" /> {tr("Founder")}{' '}</a>
                    </div>
                  </div>
                );
              }
              if (isComingSoon) {
                return (
                  <div key={item.name} aria-disabled="true" className="border-r border-b border-af-border-hairline p-4 bg-af-surface/10 flex flex-col items-center text-center opacity-40">
                    <span className="self-end text-[11px] font-nasalization bg-af-surface-2/40 px-1.5 py-0.5 uppercase tracking-wider text-af-text-muted mb-1">{tr("Soon")}</span>
                    <Globe className="w-5 h-5 text-af-text-muted mb-2" aria-hidden="true" />
                    <span className="text-xs font-nasalization text-alien-gold mb-0.5">{item.name}</span>
                    <span className="text-[11px] text-af-text-muted">{displayHandle(item.handle)}</span>
                  </div>
                );
              }
              return (
                <a key={item.name} href={item.link} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('cta_click', { cta: 'contact_channel', page: 'contact', channel: item.name })} className="border-r border-b border-af-border-hairline p-4 bg-af-surface/10 hover:bg-af-surface/30 transition-colors flex flex-col items-center text-center group">
                  <ExternalLink className="w-4 h-4 text-af-text-muted group-hover:text-alien-green transition-colors mb-2" aria-hidden="true" />
                  <span className="text-xs font-nasalization text-alien-gold mb-0.5">{item.name}</span>
                  <span className="text-[11px] text-af-text-muted">{displayHandle(item.handle)}</span>
                </a>
              );
            })}
          </div>
        </motion.section>

        {/* Contact form */}
        <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }} className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <MessageSquare className="w-5 h-5 text-alien-gold" />
            <h2 className="text-xl font-nasalization text-alien-gold">{tr("Send a message")}</h2>
          </div>
          <div className="max-w-2xl border border-af-border bg-af-surface/20 p-6 md:p-8">
            <p className="text-sm text-gray-300 mb-6">
              {(() => {
                const [beforeEmail, afterEmail = ''] = tr('Write to {email} or use this form. If automatic sending is unavailable, your email app will open with a draft and you must press Send there.').split('{email}');
                return (
                  <>
                    {beforeEmail}
                    <a href="mailto:contact@alienflow.space" onClick={() => trackEvent('cta_click', { cta: 'contact_email', page: 'contact' })} className="text-alien-green hover:underline">contact@alienflow.space</a>
                    {afterEmail}
                  </>
                );
              })()}</p>
            <form onSubmit={handleFormSubmit} className="space-y-4" aria-label={tr("Contact form")}>
              <div>
                <label htmlFor="contact-name" className="block text-xs font-nasalization uppercase tracking-wider text-alien-gold mb-1.5">{tr("Name")}</label>
                <Input
                  id="contact-name"
                  placeholder={tr("Your name")}
                  autoComplete="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  maxLength={100}
                  aria-invalid={!!formErrors.name}
                  aria-describedby={formErrors.name ? 'contact-name-error' : undefined}
                  className="bg-af-surface/40 border-af-border text-white focus:border-alien-green/60 focus:outline-none font-nasalization text-sm"
                  style={{ borderRadius: 0 }}
                />
                {formErrors.name && <p id="contact-name-error" className="text-red-400 text-xs mt-1">{formErrors.name}</p>}
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-xs font-nasalization uppercase tracking-wider text-alien-gold mb-1.5">{tr("Email")}</label>
                <Input
                  id="contact-email"
                  placeholder={tr("you@example.com")}
                  autoComplete="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  maxLength={255}
                  aria-invalid={!!formErrors.email}
                  aria-describedby={formErrors.email ? 'contact-email-error' : undefined}
                  className="bg-af-surface/40 border-af-border text-white focus:border-alien-green/60 focus:outline-none font-nasalization text-sm"
                  style={{ borderRadius: 0 }}
                />
                {formErrors.email && <p id="contact-email-error" className="text-red-400 text-xs mt-1">{formErrors.email}</p>}
              </div>
              <div>
                <label htmlFor="contact-subject" className="block text-xs font-nasalization uppercase tracking-wider text-alien-gold mb-1.5">{tr("Subject (optional)")}</label>
                <Input
                  id="contact-subject"
                  placeholder={tr("What is this about?")}
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  maxLength={200}
                  aria-invalid={!!formErrors.subject}
                  aria-describedby={formErrors.subject ? 'contact-subject-error' : undefined}
                  className="bg-af-surface/40 border-af-border text-white focus:border-alien-green/60 focus:outline-none font-nasalization text-sm"
                  style={{ borderRadius: 0 }}
                />
                {formErrors.subject && <p id="contact-subject-error" className="text-red-400 text-xs mt-1">{formErrors.subject}</p>}
              </div>
              <div>
                <label htmlFor="contact-message" className="block text-xs font-nasalization uppercase tracking-wider text-alien-gold mb-1.5">{tr("Message")}</label>
                <Textarea
                  id="contact-message"
                  placeholder={tr("Your message...")}
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  maxLength={2000}
                  aria-invalid={!!formErrors.message}
                  aria-describedby={formErrors.message ? 'contact-message-error' : undefined}
                  className="bg-af-surface/40 border-af-border text-white focus:border-alien-green/60 focus:outline-none font-nasalization text-sm resize-none"
                  style={{ borderRadius: 0 }}
                />
                {formErrors.message && <p id="contact-message-error" className="text-red-400 text-xs mt-1">{formErrors.message}</p>}
              </div>

              {formStatus && formStatus.kind === 'success' && (
                <div role="status" aria-live="polite" className="border border-alien-green/40 bg-alien-green/10 p-3 text-sm text-alien-green">
                  {formStatus.message}
                </div>
              )}
              {formStatus && formStatus.kind === 'fallback' && (
                <div role="status" aria-live="polite" className="border border-alien-gold/40 bg-alien-gold/10 p-3 text-sm text-alien-gold">
                  <p>{formStatus.message}</p>
                  <a href={formStatus.mailto} onClick={() => trackEvent('cta_click', { cta: 'contact_email_draft_again', page: 'contact' })} className="inline-flex items-center gap-1.5 mt-2 text-alien-green hover:underline">
                    {tr("Open the email draft again")}{' '}<ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
              {formStatus && formStatus.kind === 'error' && (
                <div role="alert" className="border border-red-400/40 bg-red-400/10 p-3 text-sm text-red-300">
                  {formStatus.message}
                </div>
              )}

              <button type="submit" disabled={isSubmitting} className="w-full af-pill af-pill-primary !py-3 !justify-center disabled:opacity-50">
                {isSubmitting ? <Loader2 className="animate-spin mr-2 w-4 h-4" /> : <Send className="mr-2 w-4 h-4" />}
                {tr(isSubmitting ? 'Sending...' : 'Send message')}
              </button>
            </form>
          </div>
        </motion.section>

        {/* Newsletter */}
        <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }} className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="w-5 h-5 text-alien-gold" />
            <h2 className="text-xl font-nasalization text-alien-gold">{tr("Stay Connected")}</h2>
          </div>
          <div className="max-w-xl mx-auto">
            <NewsletterSubscription />
          </div>
        </motion.section>
      </div>
    </div>
  );
};

export default Contact;
