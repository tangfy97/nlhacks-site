// Nominal yearly interest, monthly payments in arrears, no intermediate rounding.
export function comparePayments(principal, rate, years) {
  if (!Number.isFinite(principal) || principal < 1 || principal > 1e9 ||
      !Number.isFinite(rate) || rate < 0 || rate > 100 ||
      !Number.isInteger(years) || years < 1 || years > 50) return null;
  const months = years * 12;
  const i = rate / 1200;
  const part = principal / months;
  const payment = i ? principal * i / -Math.expm1(-months * Math.log1p(i)) : part;
  return {
    annuity: [payment, payment, i ? Math.max(0, payment * months - principal) : 0],
    linear: [part + principal * i, part * (1 + i), principal * i * (months + 1) / 2],
  };
}

const euros = new Intl.NumberFormat('en-IE', {style:'currency', currency:'EUR'});
export const paymentForm = `<section class="payments">
  <h2>Compare monthly payments</h2>
  <form autocomplete="off">
    <label>Loan (€)<input type="number" min="1" max="1000000000" step="0.01" required inputmode="decimal"></label>
    <label>Annual rate (%)<input type="number" min="0" max="100" step="0.001" required inputmode="decimal"></label>
    <label>Term (years)<input type="number" min="1" max="50" required inputmode="numeric"></label>
    <button type="submit">Compare</button>
  </form>
  <div aria-live="polite" aria-atomic="true"></div>
  <p>Fixed rate for the full term. Excludes fees, insurance and tax relief.</p>
  <a href="#guide/buy-32">Annuity and linear mortgages</a>
</section>`;

export function bindPayments(section) {
  const form = section.querySelector('form');
  const result = section.querySelector('[aria-live]');
  form.oninput = () => result.replaceChildren();
  form.onsubmit = event => {
    event.preventDefault();
    const figures = comparePayments(...Array.from(form.querySelectorAll('input'), input => input.valueAsNumber));
    if (!figures) return;
    result.innerHTML = `<table aria-label="Gross payment comparison">
      <thead><tr><th scope="col">Payment</th><th scope="col">Annuity</th><th scope="col">Linear</th></tr></thead>
      <tbody>${['First month','Last month','Total interest'].map((label,i) =>
        `<tr><th scope="row">${label}</th><td>${euros.format(figures.annuity[i])}</td><td>${euros.format(figures.linear[i])}</td></tr>`).join('')}</tbody></table>`;
  };
}
