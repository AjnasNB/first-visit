import assert from 'node:assert/strict';
import test from 'node:test';
import { readDayEntry, readUpdate } from './web/dictation.mjs';

test('Malayalam script, local digits, and formatted labels converge on the same facts', () => {
  const expected = { facts: { days: 4, certificate: 'unverified', college: 'pending' }, conflicts: [] };
  for (const phrase of [
    'നാല് പ്രവൃത്തി ദിവസങ്ങൾ ബാക്കി. പഴയ വരുമാന സർട്ടിഫിക്കറ്റ് ഉണ്ട്. കോളേജ് കത്ത് കിട്ടിയിട്ടില്ല.',
    '൪ പ്രവൃത്തിദിവസങ്ങൾ ബാക്കി; വരുമാന സർട്ടിഫിക്കറ്റ് കൈവശമുണ്ട്. കോളേജിൽ നിന്നുള്ള കത്ത് ലഭിച്ചിട്ടില്ല.',
    '• Working days left: 4\n• Income certificate: I have it\n• College letter: pending',
    'നാലു പ്രവർത്തി ദിവസം ബാക്കി, വരുമാന സർട്ടിഫിക്കറ്റ് ഉണ്ട്, കോളേജ് കത്ത് കിട്ടിയിട്ടില്ല',
  ]) assert.deepEqual(readUpdate(phrase), expected, phrase);
});

test('a follow-up extracts only the changed facts and recognizes explicit college confirmation', () => {
  assert.deepEqual(readUpdate('വരുമാന സർട്ടിഫിക്കറ്റ് കോളേജ് സ്വീകരിക്കും. കോളേജ് കത്ത് കിട്ടിയിട്ടില്ല.'), {
    facts: { certificate: 'accepted', college: 'pending' }, conflicts: [],
  });
  assert.deepEqual(readUpdate('The college confirmed it accepts the income certificate, but the letter hasn’t arrived.'), {
    facts: { certificate: 'accepted', college: 'pending' }, conflicts: [],
  });
});

test('unsafe time estimates never become an exact count', () => {
  for (const phrase of [
    '4 days left', '4 calendar days left', '-4 working days', '3.5 working days', '1,200 working days',
    '3 or 4 working days', 'between 3 and 4 working days', '3–4 working days', 'about 4 working days',
    'four working days and five working days', 'Working days: ?', '൩ മുതൽ ൪ പ്രവൃത്തി ദിവസങ്ങൾ',
    'twenty one working days', 'four working days to process the certificate', 'five working days or fewer',
    'A fresh certificate takes 6 working days.',
  ]) assert.deepEqual(readUpdate(phrase), { facts: {}, conflicts: ['days'] }, phrase);
  assert.deepEqual(readUpdate('2 documents ready. 4 working days.'), { facts: { days: 4 }, conflicts: [] });
});

test('no, not ready, and uncertainty never imply acceptance or readiness', () => {
  const cases = [
    ['The college has not confirmed the income certificate.', { certificate: 'unverified' }],
    ['Income certificate is not expired.', { certificate: 'unverified' }],
    ['The college said it might accept my income certificate.', { certificate: 'unknown' }],
    ['കോളേജ് കത്ത് ഇതുവരെ കിട്ടിയിട്ടില്ല.', { college: 'pending' }],
    ['Income certificate not ready.', { certificate: 'absent' }],
    ['No income certificate and college letter pending.', { certificate: 'absent', college: 'pending' }],
    ['The college letter will be ready on Monday.', { college: 'pending' }],
    ['വരുമാന സർട്ടിഫിക്കറ്റ് സ്വീകരിക്കുമെന്ന് ഉറപ്പില്ല.', { certificate: 'unknown' }],
  ];
  for (const [phrase, facts] of cases) assert.deepEqual(readUpdate(phrase), { facts, conflicts: [] }, phrase);
  assert.deepEqual(readUpdate('I have both the income certificate and college letter.'), { facts: {}, conflicts: ['certificate', 'college'] });
  assert.deepEqual(readUpdate('College letter ready. College letter pending.'), { facts: {}, conflicts: ['college'] });
});

test('requests and conditional wording cannot be mistaken for completed documents', () => {
  const cases = [
    ['I have to get my college letter.', { college: 'pending' }],
    ['I still need to request the income certificate.', { certificate: 'absent' }],
    ['If the college accepts my income certificate, I can apply.', { certificate: 'unknown' }],
    ['കോളേജ് കത്ത് കിട്ടണം.', { college: 'pending' }],
    ['Income certificate ready. I also need to email it.', { certificate: 'unverified' }],
  ];
  for (const [phrase, facts] of cases) assert.deepEqual(readUpdate(phrase), { facts, conflicts: [] }, phrase);
});

test('questions and uncertainty about deadlines stay in the review flow', () => {
  for (const phrase of ['Do I have 4 working days?', '4 working days?', 'Working days left: 4 maybe']) {
    assert.deepEqual(readUpdate(phrase), { facts: {}, conflicts: ['days'] }, phrase);
  }
  assert.deepEqual(readUpdate('Does the college accept the income certificate?'), {
    facts: { certificate: 'unknown' }, conflicts: [],
  });
});

test('manual correction accepts Malayalam digits while rejecting estimates and invalid counts', () => {
  for (const [input, value] of [['൦', 0], [' ൧൨ ', 12], ['３６６', 366], ['0', 0], ['366', 366]]) {
    assert.equal(readDayEntry(input), value, input);
  }
  for (const input of ['', '൩൬൭', '367', '-4', '3.5', '3–4', '4 days', '4e1', 'four']) {
    assert.equal(readDayEntry(input), null, input);
  }
});
