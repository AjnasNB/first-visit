'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { extractFacts, nextAction, verifiedFacts } = require('./planner.js');

test('Malayalam dictation stages deadline and evidence as unverified', () => {
  const result = extractFacts('4 പ്രവൃത്തി ദിവസങ്ങൾ ബാക്കി. പഴയ വരുമാന സർട്ടിഫിക്കറ്റ് ഉണ്ട്. കോളേജ് കത്ത് കിട്ടിയിട്ടില്ല.');
  assert.deepEqual(result, { facts: { days: 4, certificate: 'unverified', college: 'pending' }, conflicts: [] });
  assert.equal(nextAction(result.facts).action, 'verify');
});

test('a confirmed spoken update changes the next step and preserves days', () => {
  const update = extractFacts('വരുമാന സർട്ടിഫിക്കറ്റ് കോളേജ് സ്വീകരിക്കും. കോളേജ് കത്ത് കിട്ടിയിട്ടില്ല.');
  assert.deepEqual(update.facts, { certificate: 'accepted', college: 'pending' });
  assert.equal(nextAction({ days: 4, ...update.facts }).action, 'college');
});

test('remaining time changes next step when a certificate is missing', () => {
  assert.equal(nextAction({ days: 4, certificate: 'absent' }).action, 'contact');
  assert.equal(nextAction({ days: 6, certificate: 'absent' }).action, 'contact');
  assert.equal(nextAction({ days: 9, certificate: 'absent' }).action, 'request');
});

test('time and official review guardrails are explicit', () => {
  assert.equal(nextAction({ days: 0, certificate: 'accepted' }).action, 'deadline');
  assert.equal(nextAction({ certificate: 'accepted', college: 'ready' }).action, 'check-deadline');
  assert.equal(nextAction({ days: 4, certificate: 'accepted', college: 'ready' }).action, 'review');
});

test('conflicting speech never overwrites a staged fact', () => {
  const result = extractFacts('Four working days. Five working days. I have an income certificate. No income certificate.');
  assert.deepEqual(result, { facts: {}, conflicts: ['days', 'certificate'] });
});

test('calendar days are not silently treated as working days', () => {
  assert.deepEqual(extractFacts('4 days left').facts, {});
  assert.deepEqual(extractFacts('The certificate is not sure.').facts, {});
  assert.deepEqual(extractFacts('നാല് പ്രവൃത്തി ദിവസങ്ങൾ ബാക്കി.').facts, { days: 4 });
});

test('untrusted saved state is reduced to allowed facts', () => {
  assert.deepEqual(verifiedFacts({ days: -5, certificate: 'issued', college: 'ready', transcript: 'sensitive' }), {
    days: null, certificate: 'unknown', college: 'ready',
  });
});
