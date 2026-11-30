import { sources } from './plan.mjs';

export const ml = {
  skip: 'പ്ലാനറിലേക്ക് പോകുക', navPlanner: 'പ്ലാനർ', navPdf: 'PDF എഡിറ്റർ',
  topic: 'കേരളത്തിലെ സ്കോളർഷിപ്പുകൾ', title: 'ഇനി എന്ത് ചെയ്യണം?',
  intro: 'കൈവശമുള്ള രേഖകളും ബാക്കിയുള്ള സമയവും പറഞ്ഞോ ടൈപ്പ് ചെയ്തോ നൽകുക. ആദ്യം ചെയ്യേണ്ട കാര്യം First Visit കാണിക്കും.',
  routeTitle: 'ഈ പ്ലാൻ പരിഗണിക്കുന്ന സ്കോളർഷിപ്പിന് വേണ്ട രേഖകൾ',
  routeCertificate: 'വരുമാന സർട്ടിഫിക്കറ്റ്', routeCollege: 'കോളേജിൽ നിന്നുള്ള കത്ത്',
  update: 'രേഖകളുടെ സ്ഥിതി പറയുക', updateLabel: 'മലയാളത്തിലോ ഇംഗ്ലീഷിലോ എഴുതുക അല്ലെങ്കിൽ പറയുക',
  voiceHint: 'Wispr Flow വാക്കുകൾ എഴുത്താക്കുമ്പോൾ കർസർ ഈ ബോക്സിൽ തന്നെ വയ്ക്കുക. ബാക്കിയുള്ള പ്രവൃത്തി ദിവസങ്ങളും തയ്യാറായ രേഖകളും പറയുക.',
  flowGuide: 'Wispr Flow ഉപയോഗിച്ച് പറയുന്നതെങ്ങനെ?',
  flowLanguage: 'മലയാളത്തിൽ പറയാൻ Wispr Flow ഭാഷാ ക്രമീകരണത്തിൽ മലയാളം തിരയുക. ഈ പേജിലെ ഭാഷാ ബട്ടൺ പേജിന്റെ ഭാഷ മാത്രം മാറ്റും.',
  flowShortcut: 'കമ്പ്യൂട്ടറിലെ ഷോർട്ട്കട്ട്, iPhone-ലെ Flow കീബോർഡ്, അല്ലെങ്കിൽ Android-ലെ Flow Bubble ഉപയോഗിക്കുക. പറഞ്ഞത് എഴുത്തായി വരുന്നതുവരെ കാത്തിരിക്കുക.',
  flowPrivacy: 'രേഖകളുടെ സ്ഥിതി മാത്രം പറയുക. പേരുകളും ഐഡി നമ്പറുകളും പറയേണ്ടതില്ല. Wispr Flow ശബ്ദം എഴുത്താക്കും. First Visit എഴുത്ത് ഈ പേജിൽ പരിശോധിക്കും, സൂക്ഷിക്കില്ല.',
  flowHelp: 'Wispr Flow നിർദ്ദേശങ്ങൾ', flowRecovery: 'എഴുത്ത് വന്നില്ലെങ്കിൽ',
  review: 'വിവരങ്ങൾ പരിശോധിക്കുക', clearTranscript: 'എഴുത്ത് നീക്കുക', trySample: 'ഉദാഹരണം കാണുക',
  followSample: 'തുടർ ഉദാഹരണം', samplesLabel: 'മാതൃകാ ഉദാഹരണങ്ങൾ',
  confirm: 'വിവരങ്ങൾ സ്ഥിരീകരിക്കുക', days: 'ബാക്കിയുള്ള പ്രവൃത്തി ദിവസങ്ങൾ',
  daysNote: 'ബാക്കിയുള്ള പ്രവൃത്തി ദിവസങ്ങളുടെ കൃത്യമായ എണ്ണം നൽകുക.',
  documentNote: 'രേഖയുടെ ഇപ്പോഴത്തെ സ്ഥിതി തിരഞ്ഞെടുക്കുക. അറിയില്ലെങ്കിൽ ഉറപ്പില്ല എന്ന് തിരഞ്ഞെടുക്കാം.',
  certificate: 'വരുമാന സർട്ടിഫിക്കറ്റ്', college: 'കോളേജിൽ നിന്നുള്ള കത്ത്', checked: 'അവസാനം പരിശോധിച്ചത്',
  unknown: 'ഉറപ്പില്ല', absent: 'സർട്ടിഫിക്കറ്റ് വേണം', unverified: 'കൈവശമുണ്ട്, സ്വീകരിക്കുമോ എന്ന് ഉറപ്പില്ല',
  accepted: 'സ്വീകരിക്കുമെന്ന് കോളേജ് സ്ഥിരീകരിച്ചു', unusable: 'കാലാവധി കഴിഞ്ഞു അല്ലെങ്കിൽ സ്വീകരിക്കില്ല',
  pending: 'ലഭിച്ചിട്ടില്ല', ready: 'കൈവശമുണ്ട്', calculate: 'പ്ലാൻ പുതുക്കുക', next: 'അടുത്ത നടപടി',
  print: 'പ്ലാൻ പ്രിന്റ് ചെയ്യുക', clear: 'ഈ ഉപകരണത്തിലെ പകർപ്പ് നീക്കുക',
  cloudTitle: 'സ്വകാര്യ ബാക്കപ്പ് സൂക്ഷിക്കുക',
  cloudAbout: 'സ്ഥിരീകരിച്ച നാല് വിവരങ്ങൾ 30 ദിവസം വരെ സൂക്ഷിക്കാം. ഇതേ ബ്രൗസറിൽ തിരിച്ചെടുക്കാം. പറഞ്ഞ കാര്യങ്ങളുടെ പകർപ്പും PDF ഫയലുകളും ബാക്കപ്പിൽ ഉണ്ടാകില്ല.',
  backup: 'ബാക്കപ്പ് ചെയ്യുക', replaceBackup: 'ഈ പ്ലാൻ ബാക്കപ്പായി സൂക്ഷിക്കുക',
  restore: 'ബാക്കപ്പ് തിരിച്ചെടുക്കുക', remove: 'ബാക്കപ്പ് നീക്കുക',
  pdfTitle: 'PDF തയ്യാറാക്കുക', pdfDesc: 'PDF പേജുകൾ ക്രമീകരിക്കുക, തിരിക്കുക അല്ലെങ്കിൽ ഒഴിവാക്കുക. ഫയൽ ഈ ബ്രൗസറിൽ തന്നെ തുടരും.',
  choosePdf: 'ഒരു PDF തിരഞ്ഞെടുക്കുക', pdfLimit: 'പരമാവധി 25 MB, 100 പേജുകൾ. സ്കാൻ ചെയ്ത രേഖകൾക്ക് പുതിയ പകർപ്പ് ഉപയോഗിക്കുക. ഒപ്പിട്ട PDF ഫയലുകളും പൂരിപ്പിക്കാവുന്ന ഫോമുകളും യഥാർത്ഥ രൂപത്തിൽ സൂക്ഷിക്കുക.',
  exportPdf: 'എഡിറ്റ് ചെയ്ത PDF ഡൗൺലോഡ് ചെയ്യുക',
  disclaimer: 'ഇത് ഒരു സ്വതന്ത്ര ടൂളാണ്. നിലവിലെ സ്കോളർഷിപ്പ് അറിയിപ്പ് പരിശോധിച്ച് ഔദ്യോഗിക പോർട്ടലിൽ അപേക്ഷിക്കുക.',
  sourceScholarship: 'e-Grantz സംശയോത്തരങ്ങൾ', sourceCertificate: 'കേരള e-District സംശയോത്തരങ്ങൾ',
};

export const messages = {
  en: {
    recognized: 'Check the suggested facts below, then update your plan.',
    empty: 'Use short sentences or fill the fields below.',
    readyToReview: 'Update received. Review the text to fill the fields below.',
    reviewBeforeSaving: 'Review the new text first, or clear it to continue with the fields below.',
    tooLong: 'Use up to 1,500 characters. A few short sentences are enough.',
    conflict: 'Confirm the marked fields before saving. Leave other values as they are if they still apply.',
    invalid: 'Enter a valid number of working days.',
    saved: 'Plan saved in this browser.', localError: 'Plan updated. This browser blocked local saving.',
    cleared: 'Device copy cleared.',
    network: 'Backup is unavailable right now. Your device copy remains available.',
    stale: 'The backup changed or expired. Your edits are still here. Restore the backup or replace it with this plan.',
    changedWhileSaving: 'An earlier version was backed up. Back up again to include your latest changes.',
    changedWhileRestoring: 'Your edits were kept. Restore again when you’re ready to load the backup.',
    noBackup: 'There is no backup for this browser.', backedUp: 'Private backup saved for 30 days.',
    restored: 'Backup restored into this plan.', deleted: 'The backup was removed.',
    pdfRead: 'Reading the PDF locally…', pdfError: 'Choose an unencrypted PDF up to 25 MB and 100 pages.',
    pdfEdit: 'Keep the pages you want, then adjust their order or rotation.',
    pdfExportError: 'Could not create the edited copy. Try reopening the original PDF.',
    pdfDone: 'Edited PDF downloaded.', page: 'Page', up: 'Move up', down: 'Move down', rotate: 'Rotate 90°',
    parallel: 'If the college letter is pending, request it in parallel.',
  },
  ml: {
    recognized: 'താഴെയുള്ള വിവരങ്ങൾ പരിശോധിച്ച ശേഷം പ്ലാൻ പുതുക്കുക.',
    empty: 'ചെറിയ വാക്യങ്ങൾ ഉപയോഗിക്കുക അല്ലെങ്കിൽ താഴെയുള്ള ഫീൽഡുകൾ പൂരിപ്പിക്കുക.',
    readyToReview: 'എഴുത്ത് ലഭിച്ചു. താഴെയുള്ള ഫീൽഡുകൾ പൂരിപ്പിക്കാൻ എഴുത്ത് പരിശോധിക്കുക.',
    reviewBeforeSaving: 'പുതിയ എഴുത്ത് പരിശോധിക്കുക. താഴെയുള്ള ഫീൽഡുകൾ നേരിട്ട് ഉപയോഗിക്കാൻ എഴുത്ത് നീക്കുക.',
    tooLong: '1,500 അക്ഷരം വരെ നൽകാം. കുറച്ച് ചെറിയ വാക്യങ്ങൾ മതി.',
    conflict: 'സൂചിപ്പിച്ച ഫീൽഡുകൾ പരിശോധിച്ച് പൂരിപ്പിക്കുക. മാറ്റമില്ലാത്ത വിവരങ്ങൾ അതേപടി വയ്ക്കാം.',
    invalid: 'പ്രവൃത്തി ദിവസങ്ങളുടെ ശരിയായ എണ്ണം നൽകുക.',
    saved: 'പ്ലാൻ ഈ ബ്രൗസറിൽ സൂക്ഷിച്ചു.', localError: 'പ്ലാൻ പുതുക്കി. ഈ ബ്രൗസറിൽ സൂക്ഷിക്കാൻ കഴിഞ്ഞില്ല.',
    cleared: 'ഉപകരണത്തിലെ പകർപ്പ് നീക്കി.',
    network: 'ഇപ്പോൾ ബാക്കപ്പ് ലഭ്യമല്ല. ഉപകരണത്തിലെ പകർപ്പ് ഉപയോഗിക്കാം.',
    stale: 'ബാക്കപ്പ് മാറി അല്ലെങ്കിൽ കാലാവധി കഴിഞ്ഞു. നിങ്ങളുടെ മാറ്റങ്ങൾ ഇവിടെയുണ്ട്. ബാക്കപ്പ് തിരിച്ചെടുക്കുകയോ ഈ പ്ലാൻ ബാക്കപ്പായി സൂക്ഷിക്കുകയോ ചെയ്യുക.',
    changedWhileSaving: 'പഴയ പതിപ്പാണ് ബാക്കപ്പ് ചെയ്തത്. പുതിയ മാറ്റങ്ങൾ ബാക്കപ്പ് ചെയ്യാൻ വീണ്ടും ശ്രമിക്കുക.',
    changedWhileRestoring: 'നിങ്ങളുടെ മാറ്റങ്ങൾ സൂക്ഷിച്ചു. ബാക്കപ്പ് ഉപയോഗിക്കാൻ വീണ്ടും തിരിച്ചെടുക്കുക.',
    noBackup: 'ഈ ബ്രൗസറിൽ ബാക്കപ്പ് ഇല്ല.', backedUp: 'സ്വകാര്യ ബാക്കപ്പ് 30 ദിവസത്തേക്ക് സൂക്ഷിച്ചു.',
    restored: 'ബാക്കപ്പ് പ്ലാനിലേക്ക് തിരിച്ചെടുത്തു.', deleted: 'ബാക്കപ്പ് നീക്കി.',
    pdfRead: 'PDF ഈ ബ്രൗസറിൽ വായിക്കുന്നു…', pdfError: '25 MB, 100 പേജ് പരിധിയിലുള്ള പാസ്‌വേഡ് ഇല്ലാത്ത PDF തിരഞ്ഞെടുക്കുക.',
    pdfEdit: 'ആവശ്യമുള്ള പേജുകൾ തിരഞ്ഞെടുത്ത് ക്രമവും ദിശയും മാറ്റുക.',
    pdfExportError: 'പകർപ്പ് തയ്യാറാക്കാൻ കഴിഞ്ഞില്ല. യഥാർത്ഥ PDF വീണ്ടും തുറക്കുക.',
    pdfDone: 'എഡിറ്റ് ചെയ്ത PDF ഡൗൺലോഡ് ചെയ്തു.', page: 'പേജ്', up: 'മുകളിലേക്ക്', down: 'താഴേക്ക്', rotate: '90° തിരിക്കുക',
    parallel: 'കോളേജ് കത്ത് ലഭിച്ചിട്ടില്ലെങ്കിൽ അതും ആവശ്യപ്പെടുക.',
  },
};

export const actions = {
  'check-deadline': {
    en: ['Confirm the scholarship deadline', 'Check the current notice or ask your college. Enter the remaining working days so the planner can compare your options.'],
    ml: ['സ്കോളർഷിപ്പ് അവസാന തീയതി ഉറപ്പാക്കുക', 'നിലവിലെ അറിയിപ്പ് പരിശോധിക്കുകയോ കോളേജിൽ ചോദിക്കുകയോ ചെയ്യുക. ബാക്കിയുള്ള പ്രവൃത്തി ദിവസങ്ങൾ നൽകുക.'],
    source: 'scholarship',
  },
  refresh: {
    en: ['Refresh the days remaining', 'This plan was last checked on an earlier day. Update your working days before relying on the recommendation.'],
    ml: ['ബാക്കിയുള്ള ദിവസങ്ങൾ പുതുക്കുക', 'ഈ പ്ലാൻ നേരത്തേ പരിശോധിച്ചതാണ്. ശുപാർശ ഉപയോഗിക്കുന്നതിന് മുമ്പ് പ്രവൃത്തി ദിവസങ്ങളുടെ എണ്ണം പുതുക്കുക.'],
    source: 'scholarship',
  },
  verify: {
    en: ['Check the existing certificate first', 'If you already have a certificate, check its issue date and confirm that this scholarship accepts it. Kerala e-District lists a general validity of one year.'],
    ml: ['കൈവശമുള്ള സർട്ടിഫിക്കറ്റ് ആദ്യം പരിശോധിക്കുക', 'നൽകിയ തീയതിയും ഈ സ്കോളർഷിപ്പിന് അത് സ്വീകരിക്കുമോ എന്നും പരിശോധിക്കുക. കേരള e-District പ്രകാരം പൊതുവായ കാലാവധി ഒരു വർഷമാണ്.'],
    source: 'certificate',
  },
  contact: {
    en: ['Ask the college about deadline options', 'A fresh income certificate has a published issuance window of up to six working days. Ask the institution what options are available before spending time on a trip.'],
    ml: ['സമയപരിധിയെക്കുറിച്ച് കോളേജിൽ ചോദിക്കുക', 'പുതിയ വരുമാന സർട്ടിഫിക്കറ്റ് നൽകാൻ ആറു പ്രവൃത്തി ദിവസം വരെ വേണ്ടിവരാം. യാത്രയ്ക്ക് മുമ്പ് ലഭ്യമായ മാർഗങ്ങൾ കോളേജിൽ ചോദിക്കുക.'],
    source: 'certificate',
  },
  deadline: {
    en: ['Contact the institution today', 'This plan shows zero working days left. Confirm the cutoff time and ask what options remain.'],
    ml: ['ഇന്ന് തന്നെ കോളേജുമായി ബന്ധപ്പെടുക', 'പ്രവൃത്തി ദിവസങ്ങൾ ബാക്കിയില്ല. കൃത്യമായ അവസാന സമയവും ലഭ്യമായ മാർഗങ്ങളും ചോദിക്കുക.'],
    source: 'scholarship',
  },
  'submit-today': {
    en: ['Check the cutoff and submit if open', 'Both documents in your plan are ready. Check the official cutoff now. If applications are still open, review the full requirements and submit through e-Grantz.'],
    ml: ['അവസാന സമയം പരിശോധിച്ച് അപേക്ഷിക്കുക', 'പ്ലാനിലെ രണ്ട് രേഖകളും തയ്യാറാണ്. ഔദ്യോഗിക അവസാന സമയം ഇപ്പോൾ പരിശോധിക്കുക. അപേക്ഷ സ്വീകരിക്കുന്നുണ്ടെങ്കിൽ പൂർണ്ണ നിബന്ധനകൾ പരിശോധിച്ച് e-Grantz വഴി സമർപ്പിക്കുക.'],
    source: 'scholarship',
  },
  request: {
    en: ['Start the income certificate request', 'The published window is up to six working days. Start the request and prepare the college letter at the same time.'],
    ml: ['വരുമാന സർട്ടിഫിക്കറ്റിന് അപേക്ഷിക്കുക', 'ആറു പ്രവൃത്തി ദിവസം വരെ വേണ്ടിവരാം. അപേക്ഷയോടൊപ്പം കോളേജ് കത്തും തയ്യാറാക്കുക.'],
    source: 'certificate',
  },
  college: {
    en: ['Request the college letter', 'You confirmed the income certificate is accepted. Ask the college for the letter required by this scholarship.'],
    ml: ['കോളേജിൽ നിന്നുള്ള കത്ത് ആവശ്യപ്പെടുക', 'വരുമാന സർട്ടിഫിക്കറ്റ് സ്വീകരിക്കുമെന്ന് നിങ്ങൾ സ്ഥിരീകരിച്ചു. സ്കോളർഷിപ്പിന് വേണ്ട കത്ത് കോളേജിൽ നിന്ന് ആവശ്യപ്പെടുക.'],
    source: 'scholarship',
  },
  review: {
    en: ['Review the e-Grantz application', 'Both documents in this plan are ready. Compare them with the current scholarship’s full list before filing through e-Grantz.'],
    ml: ['e-Grantz അപേക്ഷ പരിശോധിക്കുക', 'ഈ പ്ലാനിലെ രണ്ട് രേഖകളും തയ്യാറാണ്. അപേക്ഷിക്കുന്നതിന് മുമ്പ് സ്കോളർഷിപ്പിന്റെ പൂർണ്ണ രേഖാപട്ടിക പരിശോധിക്കുക.'],
    source: 'scholarship',
  },
};

export function sourceFor(key, language) {
  const titles = {
    certificate: ['Kerala e-District FAQ', ml.sourceCertificate],
    scholarship: ['e-Grantz FAQ', ml.sourceScholarship],
    example: ['Example e-Grantz circular', 'e-Grantz മാതൃകാ സർക്കുലർ'],
  };
  return { url: sources[key], title: titles[key][language === 'ml' ? 1 : 0] };
}
