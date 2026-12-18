// What is left of a salary in the Netherlands. The rates and tax credits stand in
// official.js as `taxYear`, with the official page that states them.
//
// An estimate for one job, for someone under state pension age who lives here all
// year. A payslip can differ: employers round, and withhold by their own tables.
import { taxYear } from '../official.js';

/** Walks through the steps of a rate table: [up to, rate] or [up to, start, rate]. */
function step(table, income) {
  let from = 0;
  for (const [to, start, rate] of table) {
    if (income <= to) return Math.max(0, start + (income - from) * rate);
    from = to;
  }
}
export function tax(income) {
  let from = 0, total = 0;
  for (const [to, rate] of taxYear.brackets) {
    total += Math.max(0, Math.min(income, to) - from) * rate;
    from = to;
  }
  return total;
}
/** Both tax credits together. They can bring the tax to nothing, never below it. */
export const credits = income => ({general: step(taxYear.general, income), labour: step(taxYear.labour, income)});
export function due(income) {
  const {general, labour} = credits(income);
  return Math.max(0, tax(income) - general - labour);
}

/**
 * The part of a yearly salary that is free of tax for people recruited abroad.
 * What is left has to be at least the salary requirement, so just above it only
 * a little is free. Below it there is nothing.
 */
export function expatFree(year, kind) {
  if (kind === 'none') return 0;
  const least = kind === 'young' ? taxYear.expatYoung : taxYear.expatSalary;
  return Math.max(0, Math.min(year * taxYear.expatShare, year - least));
}

/** `month` is gross pay; `holiday` adds the usual holiday pay; `pension` is your own share in percent. */
export function pay({month, holiday = true, expat = 'none', pension = 0}) {
  const base = month * 12;
  const extra = holiday ? base * .08 : 0;
  const year = base + extra;
  // The tax-free part is worked out over everything, and spread over it evenly.
  const saved = year * pension / 100;
  const free = expatFree(year - saved, expat);
  const net = part => {
    const share = year ? part / year : 0;
    const taxed = part - saved * share - free * share;
    return part - saved * share - due(taxed);
  };
  const withAll = net(year);
  const months = net(base);
  return {
    gross: year, base, extra, saved, free, taxed: year - saved - free,
    month: months / 12, holidayNet: withAll - months, net: withAll, tax: due(year - saved - free), ...credits(year - saved - free),
    share: year ? withAll / year : 0,
    expatTooLow: expat !== 'none' && free === 0,
  };
}

/** What is left of a raise of €100 a month. */
export const ofNextHundred = answers => pay({...answers, month: answers.month + 100}).month - pay(answers).month;
