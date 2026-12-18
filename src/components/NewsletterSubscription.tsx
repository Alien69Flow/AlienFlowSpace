import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Send, CheckCircle, AlertTriangle } from 'lucide-react';
import AlienTag from '@/components/alien/AlienTag';
import { sfx } from '@/lib/sound';
import { trackEvent } from '@/lib/analytics';
import { useLanguage } from '@/i18n/LanguageContext';
import { richText, richEmail } from '@/i18n/rich';
import {
  isValidEmail,
  buildMailtoUrl,
  contactEmail,
  submitNewsletter,
} from '@/lib/newsletter';

type Status = 'idle' | 'submitting' | 'subscribed' | 'confirmEmail' | 'error';

const ERROR_KEYS: Record<string, string> = {
  'That address looks incomplete — please check it and try again.': 'home.news.errorInvalid',
  'That address was rejected — please check it and try again.': 'home.news.errorRejected',
  'Too many attempts from this connection. Please try again in a few minutes.': 'home.news.errorRate',
  'We could not save your address just now. Please try again in a moment.': 'home.news.errorSave',
  'The request timed out. Please try again.': 'home.news.errorTimeout',
  'We could not reach the server. Please check your connection and try again.': 'home.news.errorNetwork',
};

const NewsletterSubscription: React.FC = () => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const [alreadySubscribed, setAlreadySubscribed] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [fallbackMailto, setFallbackMailto] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();

    if (!isValidEmail(trimmed)) {
      sfx.error();
      setStatus('error');
      setMessage(t('home.news.errorInvalid'));
      return;
    }

    setStatus('submitting');
    setMessage('');
    setEmail(trimmed);
    trackEvent('newsletter_submit', { source: 'brevo' });

    const result = await submitNewsletter(trimmed);

    if (result.status === 'ok') {
      sfx.success();
      setAlreadySubscribed(result.alreadySubscribed);
      setConfirmationSent(result.confirmationSent);
      if (result.alreadySubscribed) {
        trackEvent('newsletter_success', { mode: 'already' });
      } else if (result.confirmationSent) {
        trackEvent('newsletter_success', { mode: 'confirm' });
      } else {
        trackEvent('newsletter_success', { mode: 'new' });
      }
      setStatus('subscribed');
      return;
    }

    if (result.status === 'fallback') {
      // El servidor no está configurado: no fingimos un alta. Se ofrece el
      // mensaje listo para enviar desde el correo del visitante.
      setFallbackMailto(result.mailto);
      trackEvent('newsletter_fallback');
      setStatus('confirmEmail');
      return;
    }

    sfx.error();
    trackEvent('newsletter_error', { reason: result.status });
    setStatus('error');
    setMessage(result.message);
  };

  const errorKey = ERROR_KEYS[message];
  const errorText = errorKey ? t(errorKey) : message;

  if (status === 'subscribed') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="border border-alien-green/40 bg-af-surface/30 p-8 text-center"
        role="status"
        aria-live="polite"
      >
        <CheckCircle className="w-12 h-12 text-alien-green mx-auto mb-4" />
        <h3 className="text-xl font-nasalization text-alien-green mb-2">
          {alreadySubscribed
            ? t('home.news.alreadyTitle')
            : confirmationSent
              ? t('home.news.oneStep')
              : t('home.news.onList')}
        </h3>
        <p className="text-sm text-af-text-muted">
          {alreadySubscribed
            ? richEmail(t('home.news.alreadyBody'), email.trim())
            : confirmationSent
              ? richEmail(t('home.news.confirmBody'), email.trim())
              : richEmail(t('home.news.savedBody'), email.trim())}
        </p>
      </motion.div>
    );
  }

  if (status === 'confirmEmail') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="border border-af-border bg-af-surface/30 p-6 md:p-8"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-center gap-3 mb-4">
          <Mail className="w-5 h-5 text-alien-gold" />
          <h3 className="text-lg font-nasalization text-alien-gold">{t('home.news.oneStep')}</h3>
        </div>
        <p className="af-prose af-prose-dim text-sm mb-4">
          {richText(t('home.news.confirmIntro'), 'font-semibold text-foreground')}
        </p>
        <a
          href={fallbackMailto || buildMailtoUrl(email)}
          className="af-pill af-pill-primary !py-3 !justify-center w-full"
        >
          <Send className="w-4 h-4" /> {t('home.news.openEmail')}
        </a>
        <p className="text-xs text-af-text-muted mt-4 text-center">
          {t('home.news.orWrite')} <span className="text-foreground">{contactEmail}</span>
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="border border-af-border bg-af-surface/30 p-6 md:p-8"
    >
      <div className="flex items-center gap-3 mb-2">
        <AlienTag color="gold">{t('home.news.tag')}</AlienTag>
      </div>
      <div className="flex items-center gap-3 mb-6">
        <Mail className="w-5 h-5 text-alien-gold" />
        <div>
          <h3 className="text-lg font-nasalization text-alien-gold">{t('home.news.title')}</h3>
          <p className="text-xs text-af-text-muted">{t('home.news.subtitle')}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <label htmlFor="newsletter-email" className="sr-only">
          {t('home.news.label')}
        </label>
        <input
          id="newsletter-email"
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === 'error') setStatus('idle');
          }}
          aria-invalid={status === 'error'}
          aria-describedby={status === 'error' ? 'newsletter-status' : undefined}
          placeholder={t('home.news.placeholder')}
          className="w-full px-4 py-3 bg-af-surface-2/50 border border-af-border text-foreground focus:border-alien-green focus:outline-none font-nasalization text-sm transition-colors placeholder:text-af-text-muted"
          style={{ borderRadius: 0 }}
        />

        <button
          type="submit"
          disabled={status === 'submitting'}
          className="w-full af-pill af-pill-primary !py-3 !justify-center disabled:opacity-50"
        >
          {status === 'submitting' ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-af-bg/30 border-t-af-bg rounded-full animate-spin" />
              {t('home.news.submitting')}
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Send className="w-4 h-4" />
              {t('home.news.submit')}
            </span>
          )}
        </button>
      </form>

      <div id="newsletter-status" role="alert" aria-live="assertive">
        {status === 'error' && (
          <p className="flex items-start gap-2 text-xs text-af-danger mt-3">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-px" />
            <span>
              {errorText}{' '}
              <a
                href={buildMailtoUrl(email)}
                className="underline hover:text-alien-gold"
              >
                {t('home.news.writeInstead')}
              </a>
              .
            </span>
          </p>
        )}
      </div>

      <p className="text-xs text-af-text-muted mt-4 text-center">
        {t('home.news.nospam')}
      </p>
    </motion.div>
  );
};

export default NewsletterSubscription;
