const result = document.querySelector('#result');
const form = document.querySelector('#probability-form');
const money = amount => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0, notation: amount >= 10000000 ? 'compact' : 'standard' }).format(amount).replace('T', ' Cr');
const value = id => Number(document.querySelector(id).value);

function monthlyProfile() {
  const type = document.querySelector('#income-type').value;
  const income = value('#monthly-income');
  const businessCost = type === 'business' ? value('#business-cost') : 0;
  const essentials = value('#essential-expense'), emi = value('#emi');
  const currentFund = value('#emergency-current'), months = Math.max(1, value('#emergency-months'));
  const target = (essentials + emi) * 6, gap = Math.max(0, target - currentFund);
  return { surplus: income - businessCost - essentials - emi, target, monthlyAdd: gap / months, months };
}
function sipProjection() {
  const years = value('#sip-years'), rate = Math.pow(1 + value('#return-rate') / 100, 1 / 12) - 1, stepUp = value('#step-up') / 100;
  let corpus = 0, invested = 0, monthly = value('#sip');
  for (let year = 0; year < years; year += 1) { for (let month = 0; month < 12; month += 1) { corpus = corpus * (1 + rate) + monthly; invested += monthly; } monthly *= 1 + stepUp; }
  return { corpus, invested };
}
function calculate() {
  const expense = value('#expense'), years = value('#target-years');
  const annualExpense = expense * 12 * Math.pow(1 + value('#inflation') / 100, years);
  const retirementTarget = annualExpense / (value('#withdrawal') / 100);
  const sip = sipProjection(), profile = monthlyProfile();
  const gain = Math.max(0, value('#sale') - value('#cost'));
  const taxable = Math.max(0, gain - value('#exemption'));
  const tax = taxable * (value('#tax-rate') / 100) * 1.04;
  if (![retirementTarget, sip.corpus, profile.target, tax].every(Number.isFinite) || retirementTarget < 0) { result.innerHTML = '<span class="result-label">CHECK VALUES</span><strong>—</strong><p>Please enter valid positive numbers.</p>'; return; }
  const surplus = profile.surplus >= 0 ? `${money(profile.surplus)} monthly surplus` : `${money(Math.abs(profile.surplus))} monthly shortfall`;
  result.innerHTML = `<span class="result-label">COMPLETE PLAN</span><strong>${money(retirementTarget)}</strong><span class="percentage">retirement target</span><p><b>SIP projection:</b> ${money(sip.corpus)} (${money(sip.invested)} invested).<br><br><b>Emergency fund:</b> ${money(profile.target)} target; add ${money(profile.monthlyAdd)}/month for ${profile.months} months.<br><br><b>Income:</b> ${surplus}.<br><br><b>Optional LTCG estimate:</b> ${money(tax)}.</p>`;
}
document.querySelector('#income-type').addEventListener('change', event => { const business = event.target.value === 'business'; document.querySelector('#business-cost-field').style.display = business ? '' : 'none'; document.querySelector('#gross-income-label').firstChild.textContent = business ? 'Monthly business revenue (₹) ' : 'Monthly take-home income (₹) '; calculate(); });
form.addEventListener('submit', event => { event.preventDefault(); calculate(); });
document.querySelector('#reset').addEventListener('click', () => { form.reset(); calculate(); });
document.querySelectorAll('.example').forEach(button => button.addEventListener('click', () => { const example = button.dataset.example; if (example === 'job') document.querySelector('#income-type').value = 'job'; if (example === 'business') { document.querySelector('#income-type').value = 'business'; document.querySelector('#business-cost').value = 15000; document.querySelector('#monthly-income').value = 80000; } document.querySelector('#income-type').dispatchEvent(new Event('change')); calculate(); }));
document.querySelector('#business-cost-field').style.display = 'none';
calculate();
