import './planner.js';
import { createPlanEngine, nextDayDelay, today } from './plan.mjs';
import { actions, en, messages, ml, samples, sourceFor } from './copy.mjs';
import { setupPdfEditor } from './pdf-editor.mjs';
import { readDayEntry, readUpdate } from './dictation.mjs';

const el = id => document.getElementById(id);
const localized = document.querySelectorAll('[data-text]');
const localizedLabels = document.querySelectorAll('[data-label]');
const pageCopy = { en, ml };
const transcript = el('transcript');
const planner = globalThis.FirstVisitPlanner;
const { readPlan, recommend } = createPlanEngine(planner);
const planKey = 'first-visit-product-plan';
const versionKey = 'first-visit-product-backup-version';
const langKey = 'first-visit-product-language';
const defaults = planner.initial;
const controls = { days: el('days'), certificate: el('certificate'), college: el('college') };
function readLocal(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function writeLocal(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    return true;
  } catch { return false; }
}

let plan;
try { plan = readPlan(JSON.parse(readLocal(planKey))); } catch { plan = null; }
let version = readLocal(versionKey);
let language = document.documentElement.lang === 'ml' || readLocal(langKey) === 'ml' ? 'ml' : 'en';
let pending = false;
let backupConflict = false;
let renderedDay;
let dayTimer;
let daysCheckedOn = null;
let reviewedText = '';
let sampleMode = false;
const unresolved = new Set();

function status(id, key, failed = false) {
  const node = el(id);
  if (node.dataset.message === key && node.hasAttribute('data-error') === failed) return;
  node.dataset.message = key;
  node.textContent = messages[language][key] || '';
  node.toggleAttribute('data-error', failed);
}

function applyFacts(facts) {
  for (const [key, value] of Object.entries(facts)) {
    if (controls[key]) {
      controls[key].value = value ?? '';
      resolveField(key);
    }
  }
  if (Object.hasOwn(facts, 'days')) daysCheckedOn = facts.days === null ? null : facts.checkedOn ?? today();
}

function flagField(key, { clear = true } = {}) {
  unresolved.add(key);
  if (clear) controls[key].value = '';
  controls[key].setAttribute('aria-invalid', 'true');
  el(`${key}-note`).hidden = false;
}

function resolveField(key) {
  unresolved.delete(key);
  controls[key].removeAttribute('aria-invalid');
  el(`${key}-note`).hidden = true;
}

function showTranscriptActions() {
  const hasText = Boolean(transcript.value.trim());
  el('review').disabled = !hasText;
  el('clear-transcript').hidden = !transcript.value;
  el('sample').disabled = hasText && !sampleMode;
  el('follow-demo').disabled = hasText && !sampleMode;
}

function renderDraftStatus() {
  const newTranscript = transcript.value.trim() && transcript.value !== reviewedText;
  const changed = plan && plan.checkedOn === renderedDay && (newTranscript ||
    readDayEntry(controls.days.value) !== plan.days ||
    controls.certificate.value !== plan.certificate || controls.college.value !== plan.college);
  el('draft-note').hidden = !changed;
  el('result-label').textContent = pageCopy[language][changed ? 'savedPlan' : 'next'];
}

function render() {
  const now = new Date();
  renderedDay = today(now);
  const result = recommend(plan, now);
  const words = actions[result.action];
  [el('next-title').textContent, el('next-reason').textContent] = words[language];
  const source = sourceFor(words.source, language);
  el('official').href = source.url;
  el('official').textContent = source.title;
  const checkingCertificate = ['verify', 'check-certificate'].includes(result.action);
  const parallel = plan && plan.college !== 'ready' &&
    (result.action === 'contact' || (checkingCertificate && plan.days <= planner.certificateWindow));
  el('parallel').hidden = !parallel;
  el('parallel').textContent = parallel ? messages[language].parallel : '';
  el('summary').hidden = !plan;
  if (plan) {
    el('summary-days').textContent = plan.days;
    el('summary-cert').textContent = [...controls.certificate.options].find(option => option.value === plan.certificate).textContent;
    el('summary-college').textContent = [...controls.college.options].find(option => option.value === plan.college).textContent;
    el('summary-date').textContent = new Intl.DateTimeFormat(language === 'ml' ? 'ml-IN' : 'en-IN', {
      dateStyle: 'medium', timeZone: 'UTC',
    }).format(new Date(plan.checkedOn));
  }
  el('plan-actions').hidden = !plan;
  el('backup').disabled = pending || !plan || backupConflict;
  el('replace-backup').hidden = !backupConflict || !plan;
  el('replace-backup').disabled = pending;
  el('restore').disabled = pending;
  el('remove-backup').disabled = pending;
  renderDraftStatus();
}

function updateLanguage() {
  document.documentElement.lang = language;
  el('language').lang = language === 'en' ? 'ml' : 'en';
  el('language').textContent = language === 'en' ? 'മലയാളം' : 'English';
  const words = pageCopy[language];
  document.title = words.pageTitle;
  for (const node of localized) {
    const label = words[node.dataset.text];
    if (node.textContent !== label) node.textContent = label;
  }
  for (const node of localizedLabels) node.setAttribute('aria-label', words[node.dataset.label]);
  const homePath = language === 'ml' ? './ml' : './';
  el('home').href = homePath;
  const target = new URL(homePath, location.href);
  target.search = location.search;
  target.hash = location.hash;
  if (target.href !== location.href) history.replaceState(history.state, '', target);
  writeLocal(langKey, language);
  for (const id of ['voice-status', 'plan-status', 'cloud-status', 'pdf-status']) {
    const node = el(id);
    if (node.dataset.message) node.textContent = messages[language][node.dataset.message] || '';
  }
  transcript.placeholder = samples[language][0];
  render();
  pdf.refresh();
}

function extract() {
  if (transcript.value.length > 1500) {
    status('voice-status', 'tooLong', true);
    transcript.focus();
    return;
  }
  const { facts, conflicts } = readUpdate(transcript.value);
  const hasFacts = Object.keys(facts).length > 0;
  reviewedText = transcript.value;
  applyFacts(facts);
  for (const key of conflicts) flagField(key);
  const key = unresolved.size ? 'conflict' : hasFacts ? 'recognized' : 'empty';
  status('voice-status', key, unresolved.size > 0);
  renderDraftStatus();
  if (unresolved.size) controls[unresolved.values().next().value].focus();
  else el('confirm-title').focus();
}

function clearTranscript() {
  transcript.value = '';
  reviewedText = '';
  sampleMode = false;
  showTranscriptActions();
  status('voice-status', unresolved.size ? 'conflict' : '', unresolved.size > 0);
}

function commit(next) {
  plan = next;
  const stored = writeLocal(planKey, JSON.stringify(plan));
  render();
  status('plan-status', stored ? 'saved' : 'localError', !stored);
}

function currentDraft() {
  return JSON.stringify([transcript.value, ...Object.values(controls).map(control => control.value)]);
}

async function backupRequest(operation) {
  if (pending) return;
  const originalPlan = plan;
  const draft = currentDraft();
  pending = true;
  render();
  status('cloud-status', '');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const send = request => fetch('./api/plan', { ...request, signal: controller.signal });
    const method = { backup: 'PUT', replace: 'PUT', restore: 'GET', remove: 'DELETE' }[operation];
    let targetVersion = version;
    if (operation === 'replace') {
      const latest = await send({ method: 'GET' });
      if (!latest.ok) throw new Error('Backup unavailable');
      targetVersion = (await latest.json()).version || null;
    }
    const request = method === 'PUT'
      ? { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ version: targetVersion, plan: originalPlan }) }
      : { method };
    const response = await send(request);
    if (response.status === 409) {
      backupConflict = true;
      status('cloud-status', 'stale', true);
      return;
    }
    if (!response.ok) throw new Error('Backup unavailable');
    const data = await response.json();
    if (operation === 'restore' && data.plan && (plan !== originalPlan || currentDraft() !== draft)) {
      status('cloud-status', 'changedWhileRestoring');
      return;
    }
    backupConflict = false;
    version = data.version || null;
    writeLocal(versionKey, version);
    if (method === 'PUT') status('cloud-status', plan === originalPlan ? 'backedUp' : 'changedWhileSaving');
    else if (operation === 'remove') status('cloud-status', 'deleted');
    else if (!data.plan) status('cloud-status', 'noBackup');
    else {
      const next = readPlan(data.plan);
      if (!next) throw new Error('Invalid backup');
      applyFacts(next);
      clearTranscript();
      commit(next);
      refreshDay();
      status('cloud-status', 'restored');
    }
  } catch {
    status('cloud-status', 'network', true);
  } finally {
    clearTimeout(timeout);
    pending = false;
    render();
  }
}

el('review').addEventListener('click', extract);
transcript.addEventListener('input', () => {
  sampleMode = false;
  showTranscriptActions();
  if (transcript.value.trim() && transcript.value !== reviewedText) status('voice-status', 'readyToReview');
  else status('voice-status', unresolved.size ? 'conflict' : '', unresolved.size > 0);
  renderDraftStatus();
});
el('clear-transcript').addEventListener('click', () => {
  clearTranscript();
  renderDraftStatus();
  transcript.focus();
});
for (const [id, index] of [['sample', 0], ['follow-demo', 1]]) {
  el(id).addEventListener('click', () => {
    sampleMode = true;
    transcript.value = samples[language][index];
    showTranscriptActions();
    extract();
  });
}
for (const [name, control] of Object.entries(controls)) {
  control.addEventListener('input', () => {
    renderDraftStatus();
    if (name === 'days') {
      daysCheckedOn = today();
      if (readDayEntry(control.value) === null) return;
    }
    if (control.validity.valid) resolveField(name);
    if (!unresolved.size && el('voice-status').dataset.message === 'conflict') status('voice-status', 'recognized');
  });
}
el('facts').addEventListener('submit', event => {
  event.preventDefault();
  if (transcript.value.trim() && transcript.value !== reviewedText) {
    status('voice-status', 'reviewBeforeSaving', true);
    el('review').focus();
    return;
  }
  refreshDay();
  const days = readDayEntry(controls.days.value);
  if (days === null) {
    flagField('days', { clear: false });
    controls.days.focus();
    return;
  }
  if (unresolved.size) {
    controls[unresolved.values().next().value].reportValidity();
    return;
  }
  const checked = readPlan({
    days, certificate: controls.certificate.value,
    college: controls.college.value, checkedOn: today(),
  });
  if (!checked) {
    status('plan-status', 'invalid', true);
    return;
  }
  clearTranscript();
  commit(checked);
  el('next-title').focus();
});
el('language').addEventListener('click', () => {
  language = language === 'en' ? 'ml' : 'en';
  updateLanguage();
});
function refreshDay() {
  const current = today();
  if (controls.days.value && daysCheckedOn !== current) flagField('days');
  if (plan && renderedDay !== current) render();
}
function watchDay() {
  clearTimeout(dayTimer);
  refreshDay();
  dayTimer = setTimeout(watchDay, nextDayDelay());
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) watchDay();
});
window.addEventListener('pageshow', watchDay);
el('print').addEventListener('click', () => {
  refreshDay();
  window.print();
});
el('clear-local').addEventListener('click', () => {
  plan = null;
  writeLocal(planKey, null);
  applyFacts(defaults);
  clearTranscript();
  status('plan-status', 'cleared');
  render();
  transcript.focus();
});
for (const [button, verb] of [['backup', 'backup'], ['replace-backup', 'replace'], ['restore', 'restore'], ['remove-backup', 'remove']]) {
  el(button).addEventListener('click', () => backupRequest(verb));
}
const pdf = setupPdfEditor(el, (key, error) => status('pdf-status', key, error), key => messages[language][key]);
applyFacts(plan || defaults);
updateLanguage();
watchDay();
showTranscriptActions();
