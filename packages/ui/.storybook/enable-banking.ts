import { createHash, createSign, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import {
  createServer as createHttpServer,
  type IncomingMessage,
  type Server,
  type ServerResponse
} from 'node:http';
import { createServer as createHttpsServer } from 'node:https';
import { homedir } from 'node:os';
import { parseEnv } from 'node:util';
import { loadEnv, type Plugin } from 'vite';

// The bank stories' back end, in Storybook's own server: Enable Banking takes no call from a browser, and wants each
// one signed with the private key of an app registered there. The key stays here, and the page only gets what it shows.
//
// packages/ui/.env.local gives a settings file for each environment:
//   ENABLE_BANKING_SANDBOX=~/sandbox.env          made-up banks
//   ENABLE_BANKING_PRODUCTION=~/production.env    the accounts linked to the app in Enable Banking's Control Panel
// with EB_APP_ID, EB_KEY_PATH, and EB_REDIRECT_URL, a localhost address that the app allows. A production app allows
// only https ones, which also need TLS_CERT and TLS_KEY; the browser asks once to accept a self-signed certificate.

const api = 'https://api.enablebanking.com';
const day = 86_400_000;

type SettingsType = Record<string, string | undefined>;

interface IApproval {
  environment: string;
  settle: (query: URLSearchParams) => void;
  answer: Promise<URLSearchParams>;
}

class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Storybook also answers the local network, and any site open in this browser can call it: only a story of this
// machine may.
const isStory = ({ headers, socket }: IncomingMessage) =>
  headers['sec-fetch-site'] === 'same-origin' &&
  /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(headers.host ?? '') &&
  /^(::1|(::ffff:)?127\.0\.0\.1)$/.test(socket.remoteAddress ?? '');

const closingPage = `<!doctype html>
<title>Bank</title>
<p>You can close this window.</p>
<script>
  history.replaceState(null, '', location.pathname);
  window.close();
</script>`;

const fileOf = (path = '') =>
  readFileSync(path.replace(/^~/, homedir()), 'utf8');

const base64Url = (value: object) =>
  Buffer.from(JSON.stringify(value)).toString('base64url');

const signedToken = ({ EB_APP_ID, EB_KEY_PATH }: SettingsType) => {
  const now = Math.floor(Date.now() / 1000);
  const text = [
    base64Url({ typ: 'JWT', alg: 'RS256', kid: EB_APP_ID }),
    base64Url({
      iss: 'enablebanking.com',
      aud: 'api.enablebanking.com',
      iat: now,
      exp: now + 600
    })
  ].join('.');
  const signature = createSign('RSA-SHA256')
    .update(text)
    .sign(fileOf(EB_KEY_PATH), 'base64url');
  return `${text}.${signature}`;
};

const call = async (
  settings: SettingsType,
  method: string,
  path: string,
  body?: object
) => {
  const response = await fetch(`${api}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${signedToken(settings)}`,
      'Content-Type': 'application/json'
    },
    body: body && JSON.stringify(body)
  });
  const answer = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new HttpError(response.status, answer.message ?? response.statusText);
  }
  return answer;
};

const bodyOf = async (request: IncomingMessage) => {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(chunk as Buffer);
  return JSON.parse(Buffer.concat(chunks).toString() || '{}');
};

export const enableBanking = (): Plugin => {
  // one person on one machine: what is under way stays in memory
  const approvals = new Map<string, IApproval>();
  const sessions = new Map<string, string>();
  const validities = new Map<string, number>();
  let files: Record<string, string> = {};
  let listener: Server | undefined;

  const settingsOf = (environment: string) => {
    const name = `ENABLE_BANKING_${environment.toUpperCase()}`;
    if (!files[name]) {
      throw new HttpError(
        404,
        `Set ${name} in packages/ui/.env.local, then start Storybook again`
      );
    }
    return parseEnv(fileOf(files[name])) as SettingsType;
  };

  const stopListening = () => {
    listener?.close();
    listener?.closeIdleConnections();
    listener = undefined;
  };

  // The bank sends the person back to the app's address, on a port of its own: this server listens there meanwhile.
  const listen = (settings: SettingsType) =>
    new Promise<void>((resolve, reject) => {
      stopListening();
      const address = new URL(settings.EB_REDIRECT_URL ?? '');
      const handle = (request: IncomingMessage, response: ServerResponse) => {
        const url = new URL(request.url ?? '/', address);
        const approval = approvals.get(url.searchParams.get('state') ?? '');
        if (url.pathname !== address.pathname || !approval) {
          response.writeHead(404).end();
          return;
        }
        response
          .writeHead(200, {
            'Content-Type': 'text/html; charset=utf-8',
            Connection: 'close'
          })
          .end(closingPage, () => approval.settle(url.searchParams));
      };
      listener =
        address.protocol === 'https:'
          ? createHttpsServer(
              {
                cert: fileOf(settings.TLS_CERT),
                key: fileOf(settings.TLS_KEY)
              },
              handle
            )
          : createHttpServer(handle);
      listener.once('error', reject);
      listener.listen(Number(address.port), '127.0.0.1', resolve);
    });

  const routes: Record<
    string,
    (query: URLSearchParams, request: IncomingMessage) => Promise<unknown>
  > = {
    'GET /banks': async (query) => {
      const country = query.get('country') ?? '';
      const { aspsps } = await call(
        settingsOf(query.get('environment') ?? ''),
        'GET',
        `/aspsps?country=${encodeURIComponent(country)}&psu_type=personal`
      );
      return aspsps.map((bank: Record<string, any>) => {
        validities.set(
          `${bank.country}/${bank.name}`,
          bank.maximum_consent_validity * 1000
        );
        const { name, logo } = bank;
        return { name, country: bank.country, logo };
      });
    },

    // Gives the page where the person approves the access.
    'POST /approvals': async (_query, request) => {
      const { environment, name, country } = await bodyOf(request);
      const settings = settingsOf(environment);
      await listen(settings);
      const state = randomUUID();
      const validity = validities.get(`${country}/${name}`) ?? 90 * day;
      const { url } = await call(settings, 'POST', '/auth', {
        // an hour less than the bank's longest, which counts from its own clock
        access: {
          valid_until: new Date(Date.now() + validity - day / 24).toISOString()
        },
        aspsp: { name, country },
        state,
        redirect_url: settings.EB_REDIRECT_URL,
        psu_type: 'personal'
      });
      const { promise, resolve } = Promise.withResolvers<URLSearchParams>();
      approvals.set(state, { environment, settle: resolve, answer: promise });
      return { url, state };
    },

    // Answers once the person has approved the access, with the accounts.
    'GET /accounts': async (query) => {
      const state = query.get('state') ?? '';
      const approval = approvals.get(state);
      if (!approval) throw new HttpError(404, 'This approval is over');
      const given = await approval.answer;
      approvals.delete(state);
      stopListening();
      const code = given.get('code');
      if (!code) {
        throw new HttpError(
          403,
          given.get('error_description') ?? given.get('error') ?? 'Not approved'
        );
      }
      const session = await call(
        settingsOf(approval.environment),
        'POST',
        '/sessions',
        { code }
      );
      sessions.set(approval.environment, session.session_id);
      return {
        validUntil: session.access.valid_until,
        accounts: session.accounts.map((account: Record<string, any>) => ({
          id: account.uid,
          name: [
            account.details || account.product || account.name || 'Account',
            account.currency
          ]
            .filter(Boolean)
            .join(' · '),
          number:
            account.account_id?.iban ??
            account.account_id?.other?.identification
        }))
      };
    },

    // Every transaction of an account since a date, or as far back as the bank goes: only what tells them apart.
    'GET /transactions': async (query) => {
      const from = query.get('from');
      const path = `/accounts/${encodeURIComponent(query.get('account') ?? '')}/transactions`;
      const settings = settingsOf(query.get('environment') ?? '');
      const found: { id: string; date: string }[] = [];
      let next: string | undefined;
      do {
        const search = new URLSearchParams(
          from ? { date_from: from } : { strategy: 'longest' }
        );
        if (next) search.set('continuation_key', next);
        const page = await call(settings, 'GET', `${path}?${search}`);
        for (const one of page.transactions ?? []) {
          found.push({
            id:
              one.entry_reference ??
              createHash('sha256').update(JSON.stringify(one)).digest('hex'),
            date: one.booking_date ?? one.value_date ?? one.transaction_date
          });
        }
        next = page.continuation_key;
      } while (next);
      return found;
    },

    // Gives up what is under way, and the access itself.
    'DELETE /accounts': async (query) => {
      const environment = query.get('environment') ?? '';
      for (const [state, approval] of approvals) {
        if (approval.environment !== environment) continue;
        approval.settle(new URLSearchParams({ error: 'Given up' }));
        approvals.delete(state);
      }
      stopListening();
      const session = sessions.get(environment);
      sessions.delete(environment);
      if (session) {
        await call(settingsOf(environment), 'DELETE', `/sessions/${session}`);
      }
      return {};
    }
  };

  return {
    name: 'enable-banking',
    configResolved: ({ root }) => {
      files = loadEnv('development', root, 'ENABLE_BANKING_');
    },
    configureServer: ({ middlewares }) => {
      middlewares.use('/enable-banking', (request, response) => {
        const url = new URL(request.url ?? '/', 'http://localhost');
        const route = routes[`${request.method} ${url.pathname}`];
        const answer = async () => {
          if (!isStory(request)) {
            throw new HttpError(403, 'Only for the stories of this machine');
          }
          if (!route) throw new HttpError(404, 'Unknown');
          return route(url.searchParams, request);
        };
        const send = (status: number, body: unknown) =>
          response
            .writeHead(status, { 'Content-Type': 'application/json' })
            .end(JSON.stringify(body));
        answer().then(
          (body) => send(200, body),
          (error: Error) =>
            send(error instanceof HttpError ? error.status : 500, {
              message: error.message
            })
        );
      });
    }
  };
};
