'use strict';

const planner = window.FirstVisitPlanner;
const byId = id => document.getElementById(id);
const fields = { days: byId('days'), certificate: byId('certificate'), college: byId('college') };
const storageKey = 'first-visit-scholarship-plan-v1';
const districtFaq = 'https://edistrict.kerala.gov.in/generalService.htm?event=faq';
const scholarshipFaq = 'https://egrantz.kerala.gov.in/Registration/get_allfaqs/';
const schemeCircular = 'https://egrantz.kerala.gov.in/egrantz_uploads/b7195b613dbb45e8c959460f864ef71c.pdf';
const examples = {
  initial: '4 പ്രവൃത്തി ദിവസങ്ങൾ ബാക്കി. പഴയ വരുമാന സർട്ടിഫിക്കറ്റ് ഉണ്ട്. കോളേജ് കത്ത് കിട്ടിയിട്ടില്ല.',
  accepted: 'വരുമാന സർട്ടിഫിക്കറ്റ് കോളേജ് സ്വീകരിക്കും. കോളേജ് കത്ത് കിട്ടിയിട്ടില്ല.',
};
const guide = {
  deadline: {
    title: 'Contact the institution today',
    reason: 'Your plan shows zero working days left. Ask the institution to confirm the exact cutoff and any available options.',
    source: 'e-Grantz scholarship process', url: scholarshipFaq,
  },
  'check-deadline': {
    title: 'Confirm the scholarship deadline',
    reason: 'Check the notice or ask your college for the cutoff. Enter the working days remaining so the plan can compare it with the certificate timeline.',
    source: 'e-Grantz scholarship process', url: scholarshipFaq,
  },
  verify: {
    title: 'Check the existing certificate first',
    reason: 'Look for a certificate you already have. Check its date and ask the institution whether the current scholarship accepts it. Kerala e-District lists one year of general validity.',
    source: 'e-District validity and issuance FAQ', url: districtFaq,
  },
  contact: {
    title: 'Ask the college about deadline options',
    reason: 'The time remaining is within e-District’s published six-working-day issuance limit. Confirm the applicable deadline and ask what options the institution can offer.',
    source: 'e-District validity and issuance FAQ', url: districtFaq,
  },
  request: {
    title: 'Start the income certificate request',
    reason: 'A new certificate is your longest known step. e-District lists up to six working days. Start gathering the college proof in parallel.',
    source: 'e-District validity and issuance FAQ', url: districtFaq,
  },
  college: {
    title: 'Request the college letter',
    reason: 'You confirmed the income certificate is accepted. Ask your college for the letter in the format required by the current scholarship.',
    source: 'Example e-Grantz circular for this dependency', url: schemeCircular,
  },
  review: {
    title: 'Review the e-Grantz application',
    reason: 'Both documents in this plan are marked ready. Compare them with the current scheme’s complete requirements before following the official filing process.',
    source: 'e-Grantz scholarship process', url: scholarshipFaq,
  },
};

let state;
try {
  state = planner.verifiedFacts(JSON.parse(localStorage.getItem(storageKey)) || {});
} catch {
  state = planner.verifiedFacts();
}

function loadControls(facts) {
  for (const [key, value] of Object.entries(facts)) fields[key].value = value ?? '';
}

function saveState() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    return 'Confirmed choices saved on this device.';
  } catch {
    return 'Browser storage is unavailable. This plan will last until the page closes.';
  }
}

function describe(field, value) {
  return [...fields[field].options].find(option => option.value === value)?.textContent ?? 'Unknown';
}

function render(storageMessage = '') {
  const { action, risk } = planner.nextAction(state);
  const item = guide[action];
  byId('action-title').textContent = item.title;
  byId('reason').textContent = item.reason;
  const source = byId('official-link');
  source.textContent = item.source;
  source.href = item.url;
  byId('saved-days').textContent = state.days ?? 'Unknown';
  byId('saved-certificate').textContent = describe('certificate', state.certificate);
  byId('saved-college').textContent = describe('college', state.college);
  const tightIfUnknown = action === 'verify' && state.days <= planner.certificateWindow;
  byId('parallel').textContent = tightIfUnknown
    ? 'Also request the college letter if it is pending. A fresh certificate could exceed your remaining time.'
    : risk === 'issuance' && state.college !== 'ready'
      ? 'Ask the college about the letter at the same time.'
      : '';
  byId('storage-status').textContent = storageMessage;
}

function reviewTranscript() {
  const transcript = byId('transcript').value.trim();
  const { facts, conflicts } = planner.extractFacts(transcript);
  loadControls(facts);
  if (conflicts.length) {
    const fieldNames = { days: 'working days', certificate: 'income certificate', college: 'college letter' };
    byId('feedback').textContent = 'Conflicting details about ' +
      conflicts.map(field => fieldNames[field]).join(', ') + '. Choose the correct values below.';
  } else if (Object.keys(facts).length) {
    byId('feedback').textContent = 'Suggested facts added below. Check them before saving.';
  } else {
    byId('feedback').textContent = 'Try short sentences or set the facts by hand.';
  }
}

byId('parse').addEventListener('click', reviewTranscript);
for (const [id, key] of [['sample', 'initial'], ['sample-confirmed', 'accepted']]) {
  byId(id).addEventListener('click', () => {
    byId('transcript').value = examples[key];
    reviewTranscript();
  });
}

byId('facts-form').addEventListener('submit', event => {
  event.preventDefault();
  state = planner.verifiedFacts({
    days: fields.days.valueAsNumber,
    certificate: fields.certificate.value,
    college: fields.college.value,
  });
  render(saveState());
  byId('feedback').textContent = 'Plan updated.';
});

byId('clear').addEventListener('click', () => {
  state = planner.verifiedFacts();
  loadControls(state);
  byId('transcript').value = '';
  byId('feedback').textContent = 'Plan cleared.';
  try {
    localStorage.removeItem(storageKey);
  } catch {
    // The in-page plan is already empty.
  }
  render();
});
loadControls(state);
render();
