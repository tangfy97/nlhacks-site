// From the salary in the contract to what arrives in the bank.
import { officialLink, pick, text } from '../flow-ui.js';
import { official, taxYear } from '../official.js';
import { count } from '../motion.js';
import { ofNextHundred, pay } from './pay.js';
import { euro } from './ui.js';

const least = 500, most = 20000;
const options = {
  holiday: [{id: 'yes', say: 'with holiday pay on top'}, {id: 'no', say: 'with holiday pay included'}],
  expat: [{id: 'none', say: 'no tax-free part'}, {id: 'full', say: 'the 30% ruling'}, {id: 'young', say: 'the 30% ruling, under 30 with a master’s degree'}],
};
const start = {month: 4000, holiday: true, expat: 'none', pension: 0};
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
      <label class="pay-month"><span>My salary a month, before tax</span><span class="money">€ <input name="month" type="text" inputmode="numeric" autocomplete="off" value="${answers.month}"></span></label>
      <input class="pay-slide" type="range" min="2000" max="12000" step="50" value="${answers.month}" aria-label="Salary a month, before tax">
      <p class="clause"><span class="clause-start">It is</span> ${pick('holiday', 'Holiday pay', options.holiday, answers.holiday ? 'yes' : 'no')}</p>
      <p class="clause"><span class="clause-start">I have</span> ${pick('expat', 'Tax-free part for people recruited abroad', options.expat, answers.expat)}</p>
      <p class="clause"><label><span class="clause-start">I pay</span> <input name="pension" type="text" inputmode="decimal" autocomplete="off" size="4" value="${answers.pension}" aria-label="Pension, percentage of my salary"> % towards my pension</label></p></form>
    <div class="pay-result"><p class="pay-sum"><b></b><span>a month in your bank</span></p>
      <div class="pay-bar" aria-hidden="true"><span class="is-net"></span><span class="is-saved"></span><span class="is-tax"></span></div>
      <table class="pay-rows"><caption>A whole year</caption><tbody></tbody></table><p class="pay-next"></p><p class="pay-note" role="status"></p>
      <ul class="official-links">${[official(taxYear.link), official('expat'), official('holidayPayRule')].map(officialLink).join('')}</ul>
      <p class="pay-limits">An estimate for ${taxYear.year}, for one job, if you live here all year and do not get a state pension yet. Your payslip can differ.</p></div></div>`;
  const $ = selector => root.querySelector(selector);

  function draw() {
    const result = pay(answers);
    count($('.pay-sum b'), euro(result.month));
    const share = value => `${(result.gross ? value / result.gross : 0) * 100}%`;
    $('.is-net').style.width = share(result.net);
    $('.is-saved').style.width = share(result.saved);
    $('.is-tax').style.width = share(result.tax);
    const rows = [['Salary before tax', result.base], ...(result.extra ? [['Holiday pay before tax', result.extra]] : []), ...(result.saved ? [['Pension, your part', -result.saved]] : []), ['Tax', -result.tax], ['In your bank', result.net, 'sum'], ...(result.extra ? [['Of which holiday pay', result.holidayNet, 'part']] : []), ...(result.free ? [['Free of tax, from the 30% ruling', result.free, 'part']] : [])];
    $('.pay-rows tbody').innerHTML = rows.map(([label, value, kind = '']) => `<tr class="${kind && 'is-' + kind + '-row'}"><th scope="row">${label}</th><td>${euro(value)}</td></tr>`).join('');
    $('.pay-next').innerHTML = `Of a raise of €100 a month you keep <b>${euro(ofNextHundred(answers))}</b>.`;
    $('.pay-note').innerHTML = result.expatTooLow ? text(`With this salary the ruling gives you nothing. You need more than ${euro(answers.expat === 'young' ? taxYear.expatYoung : taxYear.expatSalary)} a year after the tax-free part.`) : '';
    tab.write(answers);
    return result;
  }
  const amount = value => Number(value.replace(/[^\d]/g, ''));
  let wait;
  const tell = () => { clearTimeout(wait); wait = setTimeout(() => announce(`${euro(pay(answers).month)} a month in your bank, ${percent(pay(answers).share)} of your salary`), 700); };

  root.addEventListener('input', ({target}) => {
    if (target.name === 'month' || target.matches('.pay-slide')) {
      const value = amount(target.value);
      const other = target.name === 'month' ? $('.pay-slide') : $('[name=month]');
      other.value = value;
      const wrong = target.name === 'month' && (value < least || value > most);
      $('[name=month]').toggleAttribute('aria-invalid', false);
      if (wrong) $('[name=month]').setAttribute('aria-invalid', 'true');
      $('.pay-note').textContent = wrong ? `Fill in a monthly salary between ${euro(least)} and ${euro(most)}.` : '';
      if (wrong) return;
      answers.month = value;
    } else if (target.name === 'pension') answers.pension = Math.min(30, Math.max(0, parseFloat(target.value.replace(',', '.')) || 0));
    else return;
    draw(); tell();
  });
  root.addEventListener('change', ({target}) => {
    if (!options[target.name]) return;
    if (target.name === 'holiday') answers.holiday = target.value === 'yes'; else answers.expat = target.value;
    target.closest('.pick').querySelector('.pick-text').innerHTML = text(options[target.name].find(({id}) => id === target.value).say);
    draw(); tell();
  });
  root.addEventListener('submit', event => event.preventDefault());
  draw();
}
