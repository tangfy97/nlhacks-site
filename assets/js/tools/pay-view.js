// From the salary in the contract to what arrives in the bank.
import { officialLink, pick, text } from '../flow-ui.js';
import { official, taxYear } from '../official.js';
import { count } from '../motion.js';
import { ofNextHundred, pay } from './pay.js';
import { amount } from './letter.js';
import { euro, fault } from './ui.js';

const least = 500, most = 20000, mostPension = 30;
const options = {
  per: [{id: 'month', say: 'a month'}, {id: 'year', say: 'a year'}],
  holiday: [{id: 'yes', say: 'with holiday pay on top'}, {id: 'no', say: 'with holiday pay included'}],
  expat: [{id: 'none', say: 'no tax-free part'}, {id: 'full', say: 'the 30% ruling'}, {id: 'young', say: 'the 30% ruling, under 30 with a master’s degree'}],
};
const start = {per: 'month', month: 4000, holiday: true, expat: 'none', pension: 0};
const tab = {
  read() { try { return {...start, ...JSON.parse(sessionStorage.getItem('nlhacks-pay'))}; } catch { return {...start}; } },
  write(value) { try { sessionStorage.setItem('nlhacks-pay', JSON.stringify(value)); } catch { /* It only saves typing. */ } },
};
const percent = share => new Intl.NumberFormat('en-IE', {style: 'percent', maximumFractionDigits: 0}).format(share);

/** The table of the page without JavaScript. */
export const payTable = () => `<table class="pay-table"><thead><tr><th scope="col">Before tax, a month</th><th scope="col">In your bank, a month</th><th scope="col">Holiday pay, after tax</th></tr></thead><tbody>${
  [2000, 2500, 3000, 3500, 4000, 4500, 5000, 5500, 6000, 7000, 8000, 9000, 10000, 12000].map(month => { const result = pay({month}); return `<tr><th scope="row">${euro(month)}</th><td>${euro(result.month)}</td><td>${euro(result.holidayNet)}</td></tr>`; }).join('')}</tbody></table>`;

export function mount(root, {announce}) {
  const answers = tab.read();
  root.innerHTML = `<div class="tool-split pay-split"><form class="sentence pay-ask">
      <div class="pay-month"><p class="clause"><span class="clause-start">My salary</span> ${pick('per', 'Salary a month or a year', options.per, answers.per)}<span class="clause-start">, before tax</span></p><span class="money">€ <input name="month" type="text" inputmode="decimal" autocomplete="off"></span></div>
      <input class="pay-slide" type="range">
      <p class="clause"><span class="clause-start">It is</span> ${pick('holiday', 'Holiday pay', options.holiday, answers.holiday ? 'yes' : 'no')}</p>
      <p class="clause"><span class="clause-start">I have</span> ${pick('expat', 'Tax-free part for people recruited abroad', options.expat, answers.expat)}</p>
      <p class="clause"><label><span class="clause-start">I pay</span> <input name="pension" type="text" inputmode="decimal" autocomplete="off" size="4" value="${answers.pension}" aria-label="Pension, percentage of my salary"> % towards my pension</label></p></form>
    <div class="pay-result"><p class="pay-sum"><b></b><span>a month in your bank</span></p>
      <div class="pay-bar" aria-hidden="true"><span class="is-net"></span><span class="is-saved"></span><span class="is-tax"></span></div>
      <table class="pay-rows"><caption>A whole year</caption><tbody></tbody></table><p class="pay-next"></p><p class="pay-note" role="status"></p>
      <ul class="official-links">${[official(taxYear.link), official('expat'), official('holidayPayRule')].map(officialLink).join('')}</ul>
      <p class="pay-limits">An estimate for ${taxYear.year}, for one job, if you live here all year and do not get a state pension yet. Your payslip can differ.</p></div></div>`;
  const $ = selector => root.querySelector(selector);

  // People know their salary by the month or by the year. The sums use the month.
  const times = () => answers.per === 'year' ? 12 : 1;
  function unit() {
    const label = `My salary a ${answers.per}, before tax`;
    $('[name=month]').setAttribute('aria-label', label);
    const slide = $('.pay-slide');
    slide.setAttribute('aria-label', label.replace('My salary', 'Salary'));
    Object.assign(slide, {min: 2000 * times(), max: 12000 * times(), step: 50 * (times() > 1 ? 10 : 1)});
    slide.value = answers.month * times();
  }

  function draw() {
    const result = pay(answers);
    count($('.pay-sum b'), euro(result.month));
    const share = value => `${(result.gross ? value / result.gross : 0) * 100}%`;
    $('.is-net').style.width = share(result.net);
    $('.is-saved').style.width = share(result.saved);
    $('.is-tax').style.width = share(result.tax);
    const rows = [['Salary before tax', result.base], ...(result.extra ? [['Holiday pay before tax', result.extra]] : []), ...(result.saved ? [['Pension, your part', -result.saved, 'saved']] : []), ['Tax', -result.tax, 'tax'], ['In your bank', result.net, 'sum'], ...(result.extra ? [['Of which holiday pay', result.holidayNet, 'part']] : []), ...(result.free ? [['Free of tax, from the 30% ruling', result.free, 'part']] : [])];
    $('.pay-rows tbody').innerHTML = rows.map(([label, value, kind = '']) => `<tr class="${kind && 'is-' + kind + '-row'}"><th scope="row">${label}</th><td>${euro(value)}</td></tr>`).join('');
    $('.pay-next').innerHTML = `Of a raise of €100 a month you keep <b>${euro(ofNextHundred(answers))}</b>.`;
    $('.pay-note').innerHTML = result.expatTooLow ? text(`With this salary the ruling gives you nothing. You need more than ${euro(answers.expat === 'young' ? taxYear.expatYoung : taxYear.expatSalary)} a year after the tax-free part.`) : '';
    tab.write(answers);
    return result;
  }
  // While an answer is wrong there is no result. An old one would look like the new one.
  const none = () => {
    $('.pay-sum b').textContent = '–';
    for (const cell of root.querySelectorAll('.pay-rows td, .pay-next b')) cell.textContent = '–';
    for (const part of root.querySelectorAll('.pay-bar span')) part.style.width = 0;
    $('.pay-note').textContent = '';
  };
  const fields = {
    month: {value: typed => Math.round(amount(typed)) / times(), fine: value => value >= least && value <= most, get say() { return `Fill in a ${answers.per}ly salary between ${euro(least * times())} and ${euro(most * times())}.`; }},
    pension: {value: typed => typed.trim() ? Number(typed.replace(/[%\s]/g, '').replace(',', '.')) : 0, fine: value => value >= 0 && value <= mostPension, say: `Fill in a number from 0 to ${mostPension}.`},
  };
  const wrong = () => Object.keys(fields).filter(name => !fields[name].fine(fields[name].value($(`[name=${name}]`).value)));
  /** Under the answer itself. Halfway through a number is no mistake yet, so it waits. */
  const check = () => {
    if (!root.isConnected) return;
    const names = wrong();
    for (const name of Object.keys(fields)) fault($(`[name=${name}]`), names.includes(name) ? fields[name].say : '', {after: $(`[name=${name}]`).closest('label, .pay-month'), announce});
    if (names.length) { clearTimeout(wait); none(); }
  };
  let wait, late;
  const tell = () => { clearTimeout(wait); wait = setTimeout(() => announce(`${euro(pay(answers).month)} a month in your bank, ${percent(pay(answers).share)} of your salary`), 700); };

  root.addEventListener('input', ({target}) => {
    if (target.matches('.pay-slide')) $('[name=month]').value = target.value;
    else if (!fields[target.name]) return;
    clearTimeout(late);
    if (wrong().length) { clearTimeout(wait); late = setTimeout(check, 900); return; }
    check();
    for (const name of Object.keys(fields)) answers[name] = fields[name].value($(`[name=${name}]`).value);
    if (target.name === 'month') $('.pay-slide').value = answers.month * times();
    draw(); tell();
  });
  root.addEventListener('change', ({target}) => {
    if (fields[target.name]) { clearTimeout(late); check(); }
    if (!options[target.name]) return;
    if (target.name === 'per') {
      // A yearly salary typed as a monthly one stays as it is once someone says so.
      const before = wrong().includes('month');
      answers.per = target.value;
      if (before && !wrong().includes('month')) answers.month = fields.month.value($('[name=month]').value);
      else $('[name=month]').value = Math.round(answers.month * times());
      unit();
      check();
    } else if (target.name === 'holiday') answers.holiday = target.value === 'yes'; else answers.expat = target.value;
    target.closest('.pick').querySelector('.pick-text').innerHTML = text(options[target.name].find(({id}) => id === target.value).say);
    if (wrong().length) { tab.write(answers); return; }
    draw(); tell();
  });
  root.addEventListener('submit', event => event.preventDefault());
  $('[name=month]').value = Math.round(answers.month * times());
  unit();
  draw();
}
