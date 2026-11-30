const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, 'checklist.html'), 'utf8');
const script = source.match(/<script>([\s\S]+?)<\/script>/)[1];
const app = vm.runInNewContext(`${script}\n({parseTranscript, documentStatuses, normalize, buildResult, samples})`, {
  window: {},
  document: {
    getElementById: () => ({ addEventListener() {}, setAttribute() {}, replaceChildren() {} }),
    documentElement: {},
    querySelectorAll: () => [],
    createElement: () => ({ addEventListener() {}, append() {}, setAttribute() {} }),
  },
});

test('Malayalam transcript detects attached verbs and a missing document', () => {
  const request = app.parseTranscript(app.samples[0].ml[1]);
  assert.equal(request.scholarship, true);
  assert.equal(request.statuses.ration, 'have');
  assert.equal(request.statuses.salary, 'missing');
  assert.equal(request.statuses.form16, 'unknown');
});

test('mixed-language corrections preserve other reviewed facts', () => {
  const request = app.parseTranscript(app.samples[0].ml[1]);
  Object.assign(request.statuses, app.documentStatuses(app.normalize('Form 16 ഉണ്ട്.')));
  assert.equal(request.statuses.ration, 'have');
  assert.equal(request.statuses.salary, 'missing');
  assert.equal(request.statuses.form16, 'have');
  assert.match(app.buildResult(request).documents.join(' '), /ഫോം 16/);
});

test('a later explicit correction overrides the earlier statement', () => {
  const request = app.parseTranscript(app.samples[1].ml[1]);
  assert.equal(request.statuses.ration, 'have');
  assert.equal(request.statuses.salary, 'missing');
});

test('English inputs and uncertainty produce useful operator questions', () => {
  const initial = app.parseTranscript(app.samples[0].en[1]);
  assert.equal(initial.statuses.salary, 'missing');
  assert.equal(initial.statuses.ration, 'have');
  const uncertain = app.parseTranscript(app.samples[2].en[1]);
  assert.equal(uncertain.statuses.other, 'unknown');
  assert.equal(app.buildResult(uncertain).questions.length, 3);
});

test('ambiguous clauses never mark documents as confirmed', () => {
  const request = app.parseTranscript('I need an income certificate. I have a ration card and salary certificate.');
  assert.equal(request.statuses.ration, 'unknown');
  assert.equal(request.statuses.salary, 'unknown');
});

test('non-income requests and unclear input are rejected', () => {
  for (const message of ['', 'I need a birth certificate', 'റേഷൻ കാർഡുണ്ട്.', 'income certificate and caste certificate']) {
    assert.equal(app.parseTranscript(message), null);
  }
});
