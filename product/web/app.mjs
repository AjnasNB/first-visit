import './planner.js';
import { createPlanEngine, today } from './plan.mjs';
import { actions, messages, ml, sourceFor } from './copy.mjs';
import { setupPdfEditor } from './pdf-editor.mjs';

const el = id => document.getElementById(id);
const localized = [...document.querySelectorAll('[data-text]')].map(node => [node, node.dataset.text, node.textContent]);
const planner = globalThis.FirstVisitPlanner;
const { readPlan, recommend } = createPlanEngine(planner);
const planKey = 'first-visit-product-plan';
const versionKey = 'first-visit-product-backup-version';
const langKey = 'first-visit-product-language';
const defaults = planner.initial;
const controls = { days: el('days'), certificate: el('certificate'), college: el('college') };
const samples = [
  'നാല് പ്രവൃത്തി ദിവസങ്ങൾ ബാക്കി. പഴയ വരുമാന സർട്ടിഫിക്കറ്റ് ഉണ്ട്. കോളേജ് കത്ത് കിട്ടിയിട്ടില്ല.',
  'വരുമാന സർട്ടിഫിക്കറ്റ് കോളേജ് സ്വീകരിക്കും. കോളേജ് കത്ത് കിട്ടിയിട്ടില്ല.',
];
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
let language = readLocal(langKey) === 'ml' ? 'ml' : 'en';
let pending = false;
let backupConflict = false;
let renderedDay;

function status(id, key, failed = false) {
  const node = el(id);
  node.dataset.message = key;
  node.textContent = messages[language][key] || '';
  node.toggleAttribute('data-error', failed);
}

function applyFacts(facts) {
  for (const [key, value] of Object.entries(facts)) {
    if (controls[key]) controls[key].value = value ?? '';
  }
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
  const parallel = plan && plan.college !== 'ready' && (result.action === 'contact' || (result.action === 'verify' && plan.days <= 6));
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
  el('print').disabled = !plan;
  el('clear-local').disabled = !plan;
  el('backup').disabled = pending || !plan || backupConflict;
  el('replace-backup').hidden = !backupConflict || !plan;
  el('replace-backup').disabled = pending;
  el('restore').disabled = pending;
  el('remove-backup').disabled = pending;
}

function updateLanguage() {
  document.documentElement.lang = language;
  el('language').lang = language === 'en' ? 'ml' : 'en';
  el('language').textContent = language === 'en' ? 'മലയാളം' : 'English';
  for (const [node, key, english] of localized) {
    node.textContent = language === 'ml' ? ml[key] || english : english;
  }
  for (const id of ['voice-status', 'plan-status', 'cloud-status', 'pdf-status']) {
    const node = el(id);
    if (node.dataset.message) node.textContent = messages[language][node.dataset.message] || '';
  }
  el('transcript').placeholder = language === 'ml' ? samples[0] : 'Four working days left. I have an old income certificate. College letter pending.';
  render();
  pdf.refresh();
}

function extract() {
  const { facts, conflicts } = planner.extractFacts(el('transcript').value);
  applyFacts(facts);
  const key = conflicts.length ? 'conflict' : Object.keys(facts).length ? 'recognized' : 'empty';
  status('voice-status', key, conflicts.length > 0);
}

function commit(next) {
  plan = next;
  const stored = writeLocal(planKey, JSON.stringify(plan));
  render();
  status('plan-status', stored ? 'saved' : 'localError', !stored);
}

function currentDraft() {
  return JSON.stringify([el('transcript').value, ...Object.values(controls).map(control => control.value)]);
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
      commit(next);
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
el('sample').addEventListener('click', () => {
  el('transcript').value = samples[0];
  extract();
});
el('follow-demo').addEventListener('click', () => {
  el('transcript').value = samples[1];
  extract();
});
el('facts').addEventListener('submit', event => {
  event.preventDefault();
  const checked = readPlan({
    days: controls.days.valueAsNumber, certificate: controls.certificate.value,
    college: controls.college.value, checkedOn: today(),
  });
  if (checked) commit(checked);
  else status('plan-status', 'invalid', true);
});
el('language').addEventListener('click', () => {
  language = language === 'en' ? 'ml' : 'en';
  writeLocal(langKey, language);
  updateLanguage();
});
function refreshDay() {
  if (plan && renderedDay !== today()) render();
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshDay();
});
window.addEventListener('pageshow', refreshDay);
el('print').addEventListener('click', () => {
  refreshDay();
  window.print();
});
el('clear-local').addEventListener('click', () => {
  plan = null;
  writeLocal(planKey, null);
  applyFacts(defaults);
  el('transcript').value = '';
  status('voice-status', '');
  status('plan-status', 'cleared');
  render();
});
for (const [button, verb] of [['backup', 'backup'], ['replace-backup', 'replace'], ['restore', 'restore'], ['remove-backup', 'remove']]) {
  el(button).addEventListener('click', () => backupRequest(verb));
}
const pdf = setupPdfEditor(el, (key, error) => status('pdf-status', key, error), key => messages[language][key]);
applyFacts(plan || defaults);
updateLanguage();
