(function (root) {
  'use strict';

  const certificateWindow = 6;
  const initial = { days: null, certificate: 'unknown', college: 'unknown' };
  const allowed = {
    certificate: ['unknown', 'absent', 'unverified', 'accepted', 'unusable'],
    college: ['unknown', 'pending', 'ready'],
  };

  function verifiedFacts(input = {}) {
    return {
      days: Number.isInteger(input.days) && input.days >= 0 && input.days <= 366 ? input.days : null,
      certificate: allowed.certificate.includes(input.certificate) ? input.certificate : initial.certificate,
      college: allowed.college.includes(input.college) ? input.college : initial.college,
    };
  }

  function dayCount(text) {
    const direct = text.match(/\b(\d{1,3})\s*(?:(?:working|business)\s+days|പ്രവൃത്തി\s*ദിവസം|പ്രവൃത്തി\s*ദിവസങ്ങൾ)/iu);
    if (direct) return Number(direct[1]);
    const names = [
      ['zero', 'പൂജ്യം'], ['one', 'ഒരു'], ['two', 'രണ്ട്'], ['three', 'മൂന്ന്'],
      ['four', 'നാല്'], ['five', 'അഞ്ച്'], ['six', 'ആറ്'], ['seven', 'ഏഴ്'],
      ['eight', 'എട്ട്'], ['nine', 'ഒമ്പത്'], ['ten', 'പത്ത്'],
    ];
    const timing = /(?:working|business)\s+days|പ്രവൃത്തി\s*ദിവസ(?:ം|ങ്ങൾ)/iu;
    const beforeDays = text.split(timing);
    if (beforeDays.length < 2) return;
    const phrase = beforeDays[0].trimEnd();
    const match = names.find(words => words.some(word => phrase === word || phrase.endsWith(' ' + word)));
    return match ? names.indexOf(match) : undefined;
  }

  function extractFacts(transcript) {
    const text = transcript.normalize('NFC').toLowerCase().replace(/’/g, "'");
    const candidates = { days: new Set(), certificate: new Set(), college: new Set() };
    const clauses = text.split(/[,.!?;\n]+|\bbut\b/u);
    for (const clause of clauses) {
      const days = dayCount(clause);
      if (Number.isInteger(days) && days <= 366) candidates.days.add(days);

      const mentionsCertificate = /income[\s-]+certificate|വരുമാന\s*സർട്ടിഫിക്കറ്റ|വരുമാന\s*സാക്ഷ്യപത്രം/iu.test(clause);
      const mentionsCollege = /college (?:letter|proof)|bonafide|bona fide|കോളേജ്\s*(?:കത്ത|സർട്ടിഫിക്കറ്റ)|ബോണഫൈഡ്/iu.test(clause);
      if (mentionsCertificate && mentionsCollege) continue;
      const uncertain = /not sure|don.t know|maybe|അറിയില്ല|ഉറപ്പില്ല|സംശയം/iu.test(clause);
      const negative = /not accepted|not usable|not valid|expired|won.t accept|സ്വീകരിക്കില്ല|കാലാവധി കഴിഞ്ഞ|സാധുവല്ല/iu.test(clause);
      const absent = /\bno\b|don.t have|do not have|missing|ഇല്ല|കിട്ടിയിട്ടില്ല|ലഭിച്ചിട്ടില്ല/iu.test(clause);
      const pending = /pending|not ready|waiting|ബാക്കി|തയ്യാറല്ല/iu.test(clause);
      const present = /\bhave\b|\bgot\b|\bready\b|\breceived\b|\bissued\b|ഉണ്ട്|ഉണ്ടു|കിട്ടി|ലഭിച്ചു|തയ്യാറായി/iu.test(clause);
      if (mentionsCertificate) {
        const accepted = /(?:college|scheme|institution)\s+(?:confirmed|will accept|accepts)|സ്ഥാപനം\s*സ്ഥിരീകരിച്ചു|കോളേജ്\s*സ്വീകരിക്കും/iu.test(clause);
        if (uncertain) candidates.certificate.add('unknown');
        else if (negative) candidates.certificate.add('unusable');
        else if (accepted) candidates.certificate.add('accepted');
        else if (absent) candidates.certificate.add('absent');
        else if (present) candidates.certificate.add('unverified');
      }
      if (mentionsCollege) {
        if (uncertain) candidates.college.add('unknown');
        else if (pending || absent) candidates.college.add('pending');
        else if (present) candidates.college.add('ready');
      }
    }

    const facts = {};
    const conflicts = [];
    for (const [key, values] of Object.entries(candidates)) {
      if (values.size > 1) conflicts.push(key);
      else if (values.size === 1) facts[key] = [...values][0];
    }
    return { facts, conflicts };
  }

  function nextAction(input) {
    const { days, certificate, college } = verifiedFacts(input);
    const risk = days === 0
      ? 'deadline'
      : days !== null && days <= certificateWindow && ['absent', 'unusable'].includes(certificate)
        ? 'issuance'
        : null;
    if (risk === 'deadline') return { action: 'deadline', risk };
    if (days === null) return { action: 'check-deadline', risk };
    if (certificate === 'unknown' || certificate === 'unverified') return { action: 'verify', risk };
    if (risk === 'issuance') return { action: 'contact', risk };
    if (certificate !== 'accepted') return { action: 'request', risk };
    if (college !== 'ready') return { action: 'college', risk };
    return { action: 'review', risk };
  }

  const api = { certificateWindow, initial, verifiedFacts, extractFacts, nextAction };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FirstVisitPlanner = api;
})(globalThis);
