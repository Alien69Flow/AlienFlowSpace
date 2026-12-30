/**
 * `/api/contact` — función serverless de Vercel.
 *
 * El navegador envía el mensaje a su propio origen; la clave de Brevo vive en
 * el servidor (`BREVO_API_KEY`) y nunca viaja en el bundle. Solo se responde 2xx
 * cuando Brevo aceptó el correo transaccional. Si falta configuración se
 * devuelve 503 con `code: not_configured` y el formulario cae al modo reserva
 * (`mailto:`) en vez de fingir que el mensaje salió.
 *
 * Variables de entorno (Vercel → Settings → Environment Variables):
 *   BREVO_API_KEY        obligatoria (la misma que usa el newsletter).
 *   CONTACT_TO_EMAIL     destino del mensaje; por defecto contact@alienflow.space.
 *   BREVO_FROM_EMAIL     remitente verificado en Brevo; por defecto contact@alienflow.space.
 *   BREVO_FROM_NAME      nombre del remitente; por defecto AlienFlowSpace Contact.
 *   BREVO_API_BASE       opcional, solo para pruebas locales.
 */

interface ApiRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  statusCode: number;
  setHeader(name: string, value: string): void;
  end(chunk?: string): void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const DEFAULT_BASE = 'https://api.brevo.com/v3';
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const PROVIDER_TIMEOUT_MS = 8000;
const MAX_BODY_CHARS = 12000;

/** Límite por IP en memoria: frena abuso trivial, no es una cuota distribuida. */
const hits = new Map<string, number[]>();

const send = (res: ApiResponse, status: number, payload: Record<string, unknown>) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
};

const header = (req: ApiRequest, name: string): string => {
  const raw = req.headers?.[name] ?? req.headers?.[name.toLowerCase()];
  return Array.isArray(raw) ? (raw[0] ?? '') : (raw ?? '');
};

const clientIp = (req: ApiRequest): string => header(req, 'x-forwarded-for').split(',')[0].trim() || 'unknown';

const isRateLimited = (ip: string): boolean => {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
};

const readBody = async (req: ApiRequest): Promise<unknown> => {
  // Vercel entrega el cuerpo ya parseado cuando el Content-Type es JSON.
  if (req.body !== undefined && req.body !== null && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }

  const stream = req as unknown as NodeJS.EventEmitter & { destroy?: () => void };
  if (typeof stream.on !== 'function') return null;

  return new Promise((resolve) => {
    let raw = '';
    stream.on('data', (chunk: Buffer | string) => {
      raw += chunk.toString();
      if (raw.length > MAX_BODY_CHARS) {
        resolve(null);
        stream.destroy?.();
      }
    });
    stream.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : null);
      } catch {
        resolve(null);
      }
    });
    stream.on('error', () => resolve(null));
  });
};

const cleanLine = (value: string): string => value.replace(/[\r\n]+/g, ' ').trim();

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });

interface ContactInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface ContactOutcome {
  status: number;
  payload: Record<string, unknown>;
}

async function deliver(input: ContactInput): Promise<ContactOutcome> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  const toEmail = cleanLine(process.env.CONTACT_TO_EMAIL?.trim() || 'contact@alienflow.space');
  const fromEmail = cleanLine(process.env.BREVO_FROM_EMAIL?.trim() || 'contact@alienflow.space');
  const fromName = cleanLine(process.env.BREVO_FROM_NAME?.trim() || 'AlienFlowSpace Contact');

  if (!apiKey) {
    return { status: 503, payload: { ok: false, code: 'not_configured' } };
  }

  const base = (process.env.BREVO_API_BASE?.trim() || DEFAULT_BASE).replace(/\/+$/, '');
  const subject = input.subject ? `[Contact] ${input.subject}` : `[Contact] Message from ${input.name}`;
  const textContent = [
    `Name: ${input.name}`,
    `Email: ${input.email}`,
    `Subject: ${input.subject || '(none)'}`,
    '',
    input.message,
  ].join('\n');
  const htmlContent = `
    <p><strong>Name:</strong> ${escapeHtml(input.name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(input.email)}</p>
    <p><strong>Subject:</strong> ${escapeHtml(input.subject || '(none)')}</p>
    <hr />
    <p style="white-space: pre-wrap">${escapeHtml(input.message)}</p>
  `;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);

  try {
    const res = await fetch(`${base}/smtp/email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify({
        sender: { email: fromEmail, name: fromName },
        to: [{ email: toEmail }],
        replyTo: { email: input.email, name: input.name },
        subject,
        textContent,
        htmlContent,
      }),
      signal: controller.signal,
    });

    if (res.ok) {
      return { status: 200, payload: { ok: true } };
    }

    // No se registran datos personales ni la clave; solo el estado del proveedor.
    console.error('[contact] provider rejected the message', { status: res.status });
    return { status: 502, payload: { ok: false, code: 'provider_error' } };
  } catch (error) {
    const aborted = error instanceof Error && error.name === 'AbortError';
    console.error('[contact] provider request failed', { aborted });
    return { status: aborted ? 504 : 502, payload: { ok: false, code: 'provider_unreachable' } };
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    send(res, 405, { ok: false, code: 'method_not_allowed' });
    return;
  }

  // Un JSON con `Content-Type` obliga al navegador a un preflight: corta el
  // envío desde formularios de terceros, que es el abuso trivial aquí.
  if (!header(req, 'content-type').includes('application/json')) {
    send(res, 415, { ok: false, code: 'unsupported_media_type' });
    return;
  }

  if (isRateLimited(clientIp(req))) {
    send(res, 429, { ok: false, code: 'rate_limited' });
    return;
  }

  const body = (await readBody(req)) as Record<string, unknown> | null;
  if (!body || typeof body !== 'object') {
    send(res, 400, { ok: false, code: 'invalid_body' });
    return;
  }

  const name = typeof body.name === 'string' ? cleanLine(body.name) : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const subject = typeof body.subject === 'string' ? cleanLine(body.subject) : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > 100) {
    send(res, 400, { ok: false, code: 'invalid_name' });
    return;
  }
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    send(res, 400, { ok: false, code: 'invalid_email' });
    return;
  }
  if (subject.length > 200) {
    send(res, 400, { ok: false, code: 'invalid_subject' });
    return;
  }
  if (message.length < 10 || message.length > 2000) {
    send(res, 400, { ok: false, code: 'invalid_message' });
    return;
  }

  const outcome = await deliver({ name, email, subject, message });
  send(res, outcome.status, outcome.payload);
}
