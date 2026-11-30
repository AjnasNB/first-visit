export const sources = {
  certificate: 'https://edistrict.kerala.gov.in/generalService.htm?event=faq',
  scholarship: 'https://egrantz.kerala.gov.in/Registration/get_allfaqs/',
  notices: 'https://egrantz.kerala.gov.in/#scholarships',
};
const indiaDate = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Kolkata',
});

export function today(now = new Date()) {
  const parts = Object.fromEntries(indiaDate.formatToParts(now).map(({ type, value }) => [type, value]));
  return [parts.year, parts.month, parts.day].join('-');
}

export function nextDayDelay(now = new Date()) {
  const midnight = new Date(`${today(now)}T00:00:00+05:30`);
  return midnight.getTime() + 86_400_000 - now.getTime();
}

export function createPlanEngine(planner) {
  function readPlan(input, now = new Date()) {
    if (!input || typeof input !== 'object') return null;
    const facts = planner.verifiedFacts(input);
    const checkedOn = input.checkedOn;
    if (
      facts.days === null || facts.certificate !== input.certificate || facts.college !== input.college ||
      typeof checkedOn !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(checkedOn)
    ) return null;
    const parsedDate = new Date(checkedOn);
    if (!Number.isFinite(+parsedDate) || parsedDate.toISOString().slice(0, 10) !== checkedOn || checkedOn > today(now)) {
      return null;
    }
    return { ...facts, checkedOn };
  }

  function recommend(plan, now = new Date()) {
    if (!plan) return { action: 'check-deadline', risk: null };
    if (plan.checkedOn !== today(now)) return { action: 'refresh', risk: null };
    if (plan.days === 0 && plan.certificate === 'accepted' && plan.college === 'ready') {
      return { action: 'submit-today', risk: 'deadline' };
    }
    const result = planner.nextAction(plan);
    if (result.action === 'verify' && plan.certificate === 'unknown') return { ...result, action: 'check-certificate' };
    if (result.action === 'college' && plan.college === 'unknown') return { ...result, action: 'check-letter' };
    return result;
  }
  return { readPlan, recommend };
}
