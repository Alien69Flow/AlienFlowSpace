/**
 * Contact form submission — framework-free logic, kept out of the component so
 * it can be reasoned about and tested without a browser.
 *
 * The rule it enforces: a message is only reported as sent when the server
 * really accepted it. If the endpoint is not configured, the visitor gets a
 * pre-filled `mailto:` message instead of a fake success. Network errors and
 * rate limits are reported as errors and never as success.
 *
 * The address goes to `POST /api/contact`, a Vercel function that holds the
 * Brevo key server-side (see api/contact.ts).
 */

export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type ContactResult =
  | { status: 'ok' }
  | { status: 'fallback'; mailto: string; reason: 'not_configured' | 'provider' }
  | { status: 'invalid'; message: string }
  | { status: 'error'; message: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const DEFAULT_TIMEOUT_MS = 12000;
const CONTACT_TO = 'contact@alienflow.space';

export const contactEndpoint =
  (import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined)?.trim() ||
  (import.meta.env.PROD ? '/api/contact' : '');

export const isValidContactEmail = (value: string) => EMAIL_RE.test(value.trim());

export const buildContactMailto = (data: ContactMessage, to: string = CONTACT_TO): string => {
  const subject = data.subject.trim() || `Message from ${data.name.trim()}`;
  const body = `FROM: ${data.name.trim()}\nEMAIL: ${data.email.trim()}\n\n${data.message.trim()}`;
  return (
    `mailto:${to}` +
    `?subject=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(body)}`
  );
};

interface Options {
  endpoint?: string;
  contactEmail?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  isDev?: boolean;
}

interface ServerAnswer {
  ok?: boolean;
  code?: string;
}

export async function submitContact(
  data: ContactMessage,
  options: Options = {}
): Promise<ContactResult> {
  const name = data.name.trim();
  const email = data.email.trim();
  const subject = data.subject.trim();
  const message = data.message.trim();
  const endpoint = (options.endpoint ?? contactEndpoint).trim();
  const to = options.contactEmail || CONTACT_TO;
  const doFetch = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  if (name.length < 2) {
    return { status: 'invalid', message: 'Please enter your name (at least 2 characters).' };
  }
  if (!isValidContactEmail(email)) {
    return { status: 'invalid', message: 'Please enter a valid email address.' };
  }
  if (subject.length > 200) {
    return { status: 'invalid', message: 'Please keep the subject under 200 characters.' };
  }
  if (message.length < 10) {
    return { status: 'invalid', message: 'Please write a message of at least 10 characters.' };
  }
  if (message.length > 2000) {
    return { status: 'invalid', message: 'Please keep the message under 2000 characters.' };
  }

  const payload = { name, email, subject, message };

  // No endpoint configured: never fake a send. Hand the visitor a pre-filled
  // message so the lead still reaches a human.
  if (!endpoint) {
    if (options.isDev ?? import.meta.env.DEV) {
      console.warn(
        '[Contact] no endpoint configured: the form runs in email-app fallback mode ' +
          'and sends nothing. Configure the server-side endpoint before publishing.'
      );
    }
    return { status: 'fallback', mailto: buildContactMailto(payload, to), reason: 'not_configured' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await doFetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    let answer: ServerAnswer = {};
    try {
      answer = (await res.json()) as ServerAnswer;
    } catch {
      answer = {};
    }

    if (res.ok) {
      return { status: 'ok' };
    }

    if (answer.code === 'not_configured') {
      return { status: 'fallback', mailto: buildContactMailto(payload, to), reason: 'not_configured' };
    }

    if (res.status === 400) {
      return { status: 'invalid', message: 'Please check the form fields and try again.' };
    }

    if (res.status === 429) {
      return {
        status: 'error',
        message: 'Too many attempts from this connection. Please try again in a few minutes.',
      };
    }

    if (res.status >= 500) {
      return { status: 'fallback', mailto: buildContactMailto(payload, to), reason: 'provider' };
    }

    return {
      status: 'error',
      message: 'We could not send your message just now. Please try again in a moment.',
    };
  } catch (error) {
    const aborted =
      error instanceof Error && (error.name === 'AbortError' || error.message.includes('aborted'));
    return {
      status: 'error',
      message: aborted
        ? 'The request timed out. Please try again.'
        : 'We could not reach the server. Please check your connection and try again.',
    };
  } finally {
    clearTimeout(timer);
  }
}
