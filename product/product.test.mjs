import assert from 'node:assert/strict';
import test from 'node:test';
import planner from '../planner.js';
import worker from './worker.mjs';
import { createPlanEngine, nextDayDelay, today } from './web/plan.mjs';

const { readPlan, recommend } = createPlanEngine(planner);
const time = new Date('2026-11-29T19:30:00Z');
const good = { days: 4, certificate: 'unusable', college: 'pending', checkedOn: '2026-11-30' };

test('plan freshness follows India time and requires a real past or current date', () => {
  assert.equal(today(time), '2026-11-30');
  assert.equal(readPlan({ ...good, checkedOn: '2026-12-01' }, time), null);
  assert.equal(readPlan({ ...good, checkedOn: '2026-02-31' }, time), null);
  assert.equal(recommend(readPlan(good, time), time).action, 'contact');
  assert.equal(recommend(readPlan({ ...good, checkedOn: '2026-11-29' }, time), time).action, 'refresh');
});

test('the open planner can refresh at midnight in India', () => {
  assert.equal(nextDayDelay(new Date('2026-11-29T18:29:59.250Z')), 750);
  assert.equal(nextDayDelay(new Date('2026-11-29T18:30:00.000Z')), 86_400_000);
});

test('only confirmed fields are allowed through the plan serializer', () => {
  assert.deepEqual(readPlan({ ...good, transcript: 'discard me', applicantId: 'discard me' }, time), good);
  assert.equal(readPlan({ ...good, certificate: 'guessed' }, time), null);
  assert.equal(readPlan({ ...good, days: 1.5 }, time), null);
});

test('the deadline-day plan distinguishes ready documents from missing proof', () => {
  const lastDay = { ...good, days: 0, certificate: 'accepted', college: 'ready' };
  assert.deepEqual(recommend(lastDay, time), { action: 'submit-today', risk: 'deadline' });
  assert.equal(recommend({ ...lastDay, college: 'pending' }, time).action, 'deadline');
  assert.equal(recommend({ ...lastDay, checkedOn: '2026-11-29' }, time).action, 'refresh');
});

test('unknown document status prompts a check before requesting a duplicate', () => {
  assert.equal(recommend({ ...good, certificate: 'unknown' }, time).action, 'check-certificate');
  assert.equal(recommend({ ...good, certificate: 'accepted', college: 'unknown' }, time).action, 'check-letter');
  assert.equal(recommend({ ...good, certificate: 'accepted', college: 'pending' }, time).action, 'college');
  assert.equal(recommend({ ...good, days: 0, certificate: 'unknown' }, time).action, 'deadline');
});

test('backup rejects cross-site writes and oversized bodies before database access', async () => {
  const url = 'https://firstvisit.ajnasnb.com/api/plan';
  const foreign = await worker.fetch(new Request(url, {
    method: 'DELETE', headers: { Origin: 'https://example.org' },
  }), {});
  assert.equal(foreign.status, 403);
  const oversized = await worker.fetch(new Request(url, {
    method: 'PUT', headers: { Origin: new URL(url).origin, 'Content-Type': 'application/json' },
    body: 'x'.repeat(1100),
  }), {});
  assert.equal(oversized.status, 400);
});

test('anonymous reads return no backup and API responses are never cacheable', async () => {
  const result = await worker.fetch(new Request('https://firstvisit.ajnasnb.com/api/plan'), {});
  assert.deepEqual(await result.json(), { plan: null });
  assert.equal(result.headers.get('Cache-Control'), 'no-store');
  assert.equal(result.headers.get('X-Content-Type-Options'), 'nosniff');
});

test('only English and Malayalam page responses carry the matching locale header', async () => {
  const env = {
    ASSETS: { fetch: request => new Response(new URL(request.url).pathname) },
  };
  const origin = 'https://firstvisit.ajnasnb.com';
  for (const [route, locale] of [['/', 'en'], ['/ml', 'ml']]) {
    const response = await worker.fetch(new Request(origin + route), env);
    assert.equal(response.headers.get('Content-Language'), locale);
    assert.equal(await response.text(), route);
  }
  const resource = await worker.fetch(new Request(origin + '/app.mjs'), env);
  assert.equal(resource.headers.get('Content-Language'), null);
});
