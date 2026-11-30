const numberWords = [
  ['zero', 'പൂജ്യം'], ['one', 'ഒരു', 'ഒന്ന്'], ['two', 'രണ്ട്', 'രണ്ടു'],
  ['three', 'മൂന്ന്', 'മൂന്നു'], ['four', 'നാല്', 'നാലു'], ['five', 'അഞ്ച്', 'അഞ്ചു'],
  ['six', 'ആറ്', 'ആറു'], ['seven', 'ഏഴ്', 'ഏഴു'], ['eight', 'എട്ട്', 'എട്ടു'],
  ['nine', 'ഒമ്പത്', 'ഒൻപത്'], ['ten', 'പത്ത്', 'പത്തു'],
];
const wordValues = new Map(numberWords.flatMap((words, index) => words.map(word => [word, index])));
const amount = `([+-]?\\p{Nd}+(?:[.,]\\p{Nd}+)*|${[...wordValues.keys()].join('|')})`;
const workingDays = '(?:(?:working|business)[-\\s]+days?\\b|(?:പ്രവൃത്തി|പ്രവർത്തി)\\s*ദിവസ[\\p{M}\\p{L}]*)';
const leadingCount = new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])${amount}\\s*${workingDays}`, 'gu');
const labelledCount = new RegExp(`${workingDays}(?:\\s+(?:left|remaining))?\\s*:\\s*${amount}(?![\\p{L}\\p{M}\\p{N}])`, 'gu');
const unsafePrefix = /(?:\b(?:about|around|roughly|approximately|almost|at least|at most|more than|less than|up to|under|over|between|not|maybe|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|takes?|processing time(?: is)?)\s+|(?:ഏകദേശം|മുതൽ|വരെ|പതിനഞ്ച്|ഇരുപത്|നൂറ്)\s*|\p{Nd}\s*(?:-|–|—|\/|to|or|and)?\s*|[-–—]\s*)$/u;
const unsafeSuffix = new RegExp(`^\\s*(?:(?:[-–—/]|\\b(?:or|to)\\b|മുതൽ|വരെ)\\s*${amount}|\\b(?:approximately|maybe|or fewer|or more|to process|to issue|to get|to receive)\\b|ഏകദേശം)`, 'u');
const namedDays = new RegExp(workingDays, 'u');
const vagueDays = /\b(?:calendar\s+)?days?\s+(?:left|remaining)\b|\b(?:deadline|due)\s+(?:today|tomorrow)\b|ദിവസ(?:ം|ങ്ങൾ)\s*(?:ബാക്കി|മാത്രം)(?=\s|$)/u;

const certificate = /\bincome[\s-]+certificate\b|വരുമാന\s*(?:സർട്ടിഫിക്കറ്റ|സാക്ഷ്യപത്ര)/u;
const college = /\b(?:college\s+(?:letter|proof)|bona\s*fide|the letter)\b|കോളേജ(?:ിൽ\s*നിന്നുള്ള|്)\s*(?:കത്ത|സർട്ടിഫിക്കറ്റ)|ബോണഫൈഡ്/u;
const uncertain = /\b(?:not sure|unsure|don.t know|do not know|maybe|might|may|uncertain)\b|അറിയില്ല|ഉറപ്പില്ല|സംശയം/u;
const present = /\b(?:have|got|ready|received|issued|available|in hand)\b|ഉണ്ട്|ഉണ്ടു|കിട്ടി|ലഭിച്ചു|തയ്യാറായി|കൈവശമ/u;
const absent = /\b(?:no|don.t have|do not have|missing|pending|waiting|not ready|not yet|not received|hasn.t arrived|has not arrived|haven.t received|haven.t got|yet to (?:arrive|receive))\b|ഇല്ല|കിട്ടിയിട്ടില്ല|ലഭിച്ചിട്ടില്ല|തയ്യാറല്ല|ബാക്കി/u;
const unconfirmed = /\b(?:not|never)\s+(?:yet\s+)?(?:confirmed|expired|rejected)|\bnot\s+yet\s+accepted|\b(?:acceptance|validity)\s+(?:is\s+)?(?:unconfirmed|unchecked)|സ്ഥിരീകരിച്ചിട്ടില്ല/u;
const unusable = /\b(?:not accepted|not usable|not valid|expired|rejected|won.t accept|will not accept)\b|സ്വീകരിക്കില്ല|കാലാവധി കഴിഞ്ഞു|സാധുവല്ല/u;
const accepted = /\b(?:college|scheme|institution)\s+(?:confirmed|will accept|accepts|approved)\b|(?:സ്ഥാപനം|കോളേജ്)\s*സ്ഥിരീകരിച്ചു|കോളേജ്\s*സ്വീകരിക്കും/u;
const expectedLater = /\b(?:will|should|expected to)\s+(?:be\s+)?(?:ready|arrive|available|issued|receive)\b|\b(?:tomorrow|next week)\b|നാളെ|കിട്ടും|ലഭിക്കും/u;
const stillNeeded = /\b(?:need|have)\s+to\s+(?:request|get|obtain|ask for|apply for|collect|receive)\b|കിട്ടണം|ലഭിക്കണം|വാങ്ങണം|അപേക്ഷിക്കണം/u;

function normalizeDigits(text) {
  return text.normalize('NFKC').replace(/[൦-൯]/gu, digit => String(digit.codePointAt(0) - 0x0D66));
}

export function readDayEntry(input) {
  const value = numberValue(normalizeDigits(input).trim());
  return /^\p{Nd}{1,3}$/u.test(input.trim()) && value <= 366 ? value : null;
}

function asksOrConditions(text) {
  return text.includes('?') || /\b(?:if|whether)\b|ആണോ|എങ്കിൽ/u.test(text);
}

function numberValue(value) {
  return wordValues.get(value) ?? (/^\d{1,3}$/.test(value) ? Number(value) : undefined);
}

function workingDayCount(text) {
  if (!namedDays.test(text)) return vagueDays.test(text) ? 'review' : undefined;
  if (asksOrConditions(text)) return 'review';
  const matches = [...text.matchAll(leadingCount), ...text.matchAll(labelledCount)];
  if (!matches.length) return 'review';
  const values = new Set();
  for (const match of matches) {
    const value = numberValue(match[1]);
    if (value === undefined || value > 366 || unsafePrefix.test(text.slice(0, match.index)) ||
      unsafeSuffix.test(text.slice(match.index + match[0].length))) return 'review';
    values.add(value);
  }
  return values.size === 1 ? values.values().next().value : 'review';
}

function certificateStatus(text) {
  if (uncertain.test(text) || asksOrConditions(text)) return 'unknown';
  if (unconfirmed.test(text)) return 'unverified';
  if (unusable.test(text)) return 'unusable';
  if ((expectedLater.test(text) || stillNeeded.test(text)) && !accepted.test(text)) return 'absent';
  if (absent.test(text) && !accepted.test(text)) return 'absent';
  if (accepted.test(text) && !absent.test(text)) return 'accepted';
  if (absent.test(text)) return 'review';
  if (present.test(text)) return 'unverified';
}

function collegeStatus(text) {
  if (uncertain.test(text) || asksOrConditions(text)) return 'unknown';
  if (absent.test(text) || expectedLater.test(text) || stillNeeded.test(text)) return 'pending';
  if (present.test(text)) return 'ready';
}

export function readUpdate(transcript) {
  const text = normalizeDigits(transcript).replace(/[\u200B\uFEFF]/gu, '').replace(/[’‘]/gu, "'").toLowerCase();
  const candidates = { days: new Set(), certificate: new Set(), college: new Set() };
  const sentences = text.split(/(?<=\?)|[!;\n•]+|[,.](?!\d)|\bbut\b|പക്ഷേ/u);
  for (const sentence of sentences) {
    const days = workingDayCount(sentence);
    if (days !== undefined) candidates.days.add(days);
    const clauses = sentence.split(/\band\b|എന്നാൽ/u);
    const separateDocuments = clauses.length > 1 && clauses.every(clause => {
      return (certificate.test(clause) && certificateStatus(clause)) || (college.test(clause) && collegeStatus(clause));
    });
    for (const clause of separateDocuments ? clauses : [sentence]) {
      const mentionsCertificate = certificate.test(clause);
      const mentionsCollege = college.test(clause);
      if (mentionsCertificate && mentionsCollege) {
        candidates.certificate.add('review');
        candidates.college.add('review');
      } else if (mentionsCertificate) candidates.certificate.add(certificateStatus(clause) ?? 'review');
      else if (mentionsCollege) candidates.college.add(collegeStatus(clause) ?? 'review');
    }
  }

  const facts = {};
  const conflicts = [];
  for (const [key, values] of Object.entries(candidates)) {
    if (values.size > 1 || values.has('review')) conflicts.push(key);
    else if (values.size === 1) facts[key] = values.values().next().value;
  }
  return { facts, conflicts };
}
