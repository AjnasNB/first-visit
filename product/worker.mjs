import planner from '../planner.js';
import { createPlanEngine } from './web/plan.mjs';

const { readPlan, recommend } = createPlanEngine(planner);

const retention = 30 * 86400;
const tokenPattern = /^[0-9a-f]{64}$/;
const versionPattern = /^[0-9a-f-]{36}$/;
const protections = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; img-src 'self' data:; script-src 'self'; style-src 'self'; connect-src 'self'; font-src 'self'",
};

function json(value, status = 200, extra = {}) {
  return Response.json(value, { status, headers: { ...protections, 'Cache-Control': 'no-store', ...extra } });
}

function error(status, code) {
  return json({ error: code }, status);
}

function sessionName(url) {
  return url.protocol === 'https:' ? '__Host-fv_session' : 'fv_session';
}

function browserToken(request, url) {
  const sessionCookie = sessionName(url);
  const cookies = (request.headers.get('Cookie') || '').split(';');
  const value = cookies.find(cookie => cookie.trim().startsWith(sessionCookie + '='))?.trim().slice(sessionCookie.length + 1);
  return tokenPattern.test(value ?? '') ? value : null;
}

function hex(bytes) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

async function hash(token) {
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))));
}

function cookie(value, ttl, url) {
  return sessionName(url) + '=' + value + '; Max-Age=' + ttl + '; Path=/; HttpOnly; SameSite=Strict' +
    (url.protocol === 'https:' ? '; Secure' : '');
}

async function body(request) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '') || !request.body) {
    return null;
  }
  const reader = request.body.getReader();
  const buffer = new Uint8Array(1024);
  let size = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (size + value.length > buffer.length) {
        await reader.cancel();
        return null;
      }
      buffer.set(value, size);
      size += value.length;
    }
    return JSON.parse(new TextDecoder().decode(buffer.subarray(0, size)));
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

function readResponse(row) {
  const plan = { days: row.working_days, certificate: row.certificate, college: row.college, checkedOn: row.checked_on };
  return { plan, version: row.version, recommendation: recommend(plan) };
}

async function planApi(request, env, url) {
  if (!['GET', 'PUT', 'DELETE'].includes(request.method)) {
    return json({ error: 'method' }, 405, { Allow: 'GET, PUT, DELETE' });
  }
  const write = request.method !== 'GET';
  if (write && request.headers.get('Origin') !== url.origin) return error(403, 'origin');
  const token = browserToken(request, url);
  if (!token && !write) return json({ plan: null });
  if (write && env.SAVE_LIMIT) {
    const limit = await env.SAVE_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'local' });
    if (!limit.success) return error(429, 'try-later');
  }
  const now = Math.floor(Date.now() / 1000);
  if (request.method === 'DELETE') {
    if (token) await env.PLANS.prepare('DELETE FROM plans WHERE session_hash = ?').bind(await hash(token)).run();
    return json({ plan: null }, 200, { 'Set-Cookie': cookie('', 0, url) });
  }
  if (request.method === 'GET') {
    const row = await env.PLANS.prepare('SELECT working_days, certificate, college, checked_on, version FROM plans WHERE session_hash = ? AND expires_at > ?')
      .bind(await hash(token), now).first();
    return json(row ? readResponse(row) : { plan: null });
  }

  const input = await body(request);
  const plan = readPlan(input?.plan);
  const versionValid = input?.version === null || (typeof input?.version === 'string' && versionPattern.test(input.version));
  if (!plan || !versionValid) return error(400, 'invalid-plan');
  const key = token || hex(crypto.getRandomValues(new Uint8Array(32)));
  const sessionHash = await hash(key);
  const version = crypto.randomUUID();
  const expiry = now + retention;
  const { days, certificate, college, checkedOn } = plan;
  const result = input.version
    ? await env.PLANS.prepare(`UPDATE plans SET working_days = ?, certificate = ?, college = ?, checked_on = ?, version = ?, expires_at = ?
        WHERE session_hash = ? AND version = ? AND expires_at > ?`)
      .bind(days, certificate, college, checkedOn, version, expiry, sessionHash, input.version, now).run()
    : await env.PLANS.prepare(`INSERT INTO plans (working_days, certificate, college, checked_on, version, expires_at, session_hash)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(session_hash) DO UPDATE SET working_days = excluded.working_days,
          certificate = excluded.certificate, college = excluded.college, checked_on = excluded.checked_on,
          version = excluded.version, expires_at = excluded.expires_at WHERE plans.expires_at <= ?`)
      .bind(days, certificate, college, checkedOn, version, expiry, sessionHash, now).run();
  if (result.meta.changes === 0) return error(409, 'plan-changed');
  return json({ plan, version, recommendation: recommend(plan) }, 200, { 'Set-Cookie': cookie(key, retention, url) });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      try {
        if (url.pathname === '/api/health' && request.method === 'GET') {
          await env.PLANS.prepare('SELECT version FROM plans LIMIT 1').first();
          return json({ status: 'ok' });
        }
        if (url.pathname === '/api/plan') return await planApi(request, env, url);
        return error(404, 'not-found');
      } catch (err) {
        console.error('First Visit API unavailable', { path: url.pathname, name: err.name });
        return error(503, 'unavailable');
      }
    }
    const asset = await env.ASSETS.fetch(request);
    const response = new Response(asset.body, asset);
    for (const [key, value] of Object.entries(protections)) response.headers.set(key, value);
    const language = { '/': 'en', '/ml': 'ml' }[url.pathname];
    if (language && (asset.ok || asset.status === 304)) response.headers.set('Content-Language', language);
    return response;
  },
  async scheduled(controller, env) {
    await env.PLANS.prepare('DELETE FROM plans WHERE expires_at <= ?')
      .bind(Math.floor(controller.scheduledTime / 1000)).run();
  },
};
