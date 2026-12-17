import { limit, official } from './official.js';

// Most letters about official matters are in Dutch. People know who sent one
// before they know what it says, so that is where the help starts.
const letter = (id, sender, meaning, how, keys, guide) => ({id, sender, meaning, how, links: keys.map(official), guide});
export const letters = [
  letter('belastingdienst', 'Belastingdienst', 'Tax office',
    'If it says aangifte (tax return), you have to file one, even if you expect to pay nothing. The date in the letter is your deadline.', ['mForm', 'mustFile'], 'tax-return'),
  letter('cak', 'CAK', 'Office for uninsured people',
    `You seem to have no Dutch health insurance. Act within ${limit.cakLetter}, even if you think you are exempt.`, ['cakFine', 'assess'], 'health-insurance'),
  letter('cjib', 'CJIB', 'Office that collects fines',
    'Usually a traffic fine. Pay or object before the date in the letter, because the amount goes up each time you are late.', ['finePay', 'fineObject'], 'fines'),
  letter('deurwaarder', 'Deurwaarder', 'Bailiff',
    'Someone says you owe money. Look for a court date and reply before it, even if you think it is a mistake. Get free legal advice now.', ['bailiff', 'debtHelp', 'lawHelp'], 'debts'),
  letter('toeslagen', 'Dienst Toeslagen', 'Benefits office',
    'Check that the income and the people in your household are right. If you get too much, you have to pay it back later.', ['allowanceChange'], 'allowances'),
  letter('digid', 'DigiD', 'Your login for the government',
    `This is your activation code. Use it within ${limit.digid} of applying, or you have to start again.`, ['digidCode'], 'digid'),
  letter('duo', 'DUO', 'Education office',
    'If it says inburgering, it is about civic integration. Check when your time starts and reply by the date in the letter.', ['integrate', 'mustIntegrate'], 'civic-integration'),
  letter('gemeente', 'Gemeente', 'Municipality',
    'Often about your registration or your local taxes. Check whether there is a date to reply or pay by.', ['council', 'municipalTax'], 'local-taxes'),
  letter('ind', 'IND', 'Immigration service',
    'It can be an appointment, a request for documents or a decision. Reply by the date in the letter.', ['biometrics', 'collect', 'permitTime'], 'residence-permit'),
  letter('rdw', 'RDW', 'Vehicle authority',
    'About your car or driving licence. It can be a warning that the inspection or the insurance has run out, which can lead to a fine.', ['carTest', 'carCover', 'carPause'], 'car'),
  letter('svb', 'SVB', 'Social insurance bank',
    'Usually about child benefit, or about whether you are insured here.', ['childBenefit', 'assess'], 'allowances'),
  letter('uwv', 'UWV', 'Employee insurance agency',
    'About a benefit, illness or your dismissal. If your employer wants to end your contract, you can reply before the date in the letter. Do that.', ['dismissed', 'unemployment', 'sickBenefit'], 'losing-your-job'),
  letter('waterschap', 'Waterschap', 'Water authority',
    'This is your water tax bill. Check that the number of people in your home is right.', ['waterBill', 'waterBoard'], 'local-taxes'),
];
