// Moving here: the sentence people complete, the three stages and every task.
// Answers pick tasks. Nothing here decides what someone is entitled to.
// Links and time limits come from official.js.
import { lastDay, validDate } from './dates.js';
import { limit, official } from './official.js';
import { countries, group } from './passports.js';

// Each question exists because its answers lead to different tasks, and a test
// checks that they do. `say` is how the answer reads inside the sentence.
const choice = (id, label, say = label[0].toLowerCase() + label.slice(1)) => ({id, label, say});
export const questions = [
  { id: 'passport', label: 'Passport', before: 'My passport is from', empty: 'choose a country', options: countries.map(({id, label}) => choice(id, label, label)) },
  { id: 'reason', label: 'Reason for moving', before: 'I’m moving', empty: 'choose a reason', options: [
    choice('job', 'A job with a Dutch employer', 'for a job here'),
    choice('posting', 'A posting by my employer abroad', 'for a posting by my employer'),
    choice('business', 'My own business', 'for my own business'),
    choice('search', 'Looking for work', 'to find work'),
    choice('study', 'Study', 'to study'),
    choice('family', 'Joining my partner or family', 'to join my partner or family'),
    choice('exchange', 'Au pair or working holiday', 'for an exchange year'),
    choice('other', 'Something else', 'for another reason')] },
  { id: 'job', label: 'Job while studying', before: 'Besides studying, I’ll have', empty: 'a paid job or not', applies: a => a.reason === 'study', options: [
    choice('no', 'No paid job'), choice('yes', 'A paid job')] },
  { id: 'sponsor', label: 'Passport of the person you join', before: 'The person I’m joining is', empty: 'choose a nationality',
    applies: a => a.reason === 'family' && group(a.passport) !== 'free', options: [
      choice('dutch', 'Dutch', 'Dutch'), choice('eu', 'From another EU or EEA country, or Switzerland', 'from another EU country'),
      choice('other', 'From any other country', 'from outside the EU')] },
  { id: 'stay', label: 'Length of stay', before: 'I’ll stay', empty: 'choose how long', options: [
    choice('long', `Longer than ${limit.stay}`), choice('mid', `Between ${limit.shortStay} and ${limit.stay}`),
    choice('short', `Up to ${limit.shortStay}`)] },
  { id: 'home', label: 'Where you will live', before: 'I’ll live', empty: 'choose where', options: [
    choice('rent', 'In a rented home'), choice('host', 'With someone I know'), choice('own', 'In a home I own', 'in a home I own')] },
  { id: 'arrival', label: 'Arrival date', before: 'I arrive on', past: 'I arrived on', type: 'date' },
];
// What comes along. None of these is as normal an answer as all of them.
export const bringing = [['kids', 'Children'], ['car', 'A car'], ['dog', 'A dog'], ['cat', 'A cat'], ['goods', 'Belongings from outside the EU'],
  ['medicine', 'Prescription medicine'], ['licence', 'A driving licence from outside the EU']].map(([id, label]) => ({id, label}));
// Two limits do not start on the day someone arrives. Their task asks for the day.
export const otherDates = { work: 'First working day', contract: 'Contract starts' };

// The first version stored positions in a list. Keep what still means the same.
function migrate(old) {
  return {reason: ['job', 'study', 'family', 'business'][old.reason], job: ['yes', 'no'][old.job], home: ['rent'][old.rent], stay: ['long'][old.stay],
    bring: [old.who >= 2 && 'kids', ...['car', 'dog', 'cat', 'goods', 'medicine', 'licence'].filter((_, i) => Array.isArray(old.bring) && old.bring.includes(i))]};
}
const isOld = value => ['passport', 'stay', 'reason', 'job', 'rent', 'who', 'stage'].some(key => typeof value[key] === 'number') || value.bring?.some?.(item => typeof item === 'number');

/** Keeps only answers that still exist. */
export function validAnswers(value) {
  if (!value || typeof value !== 'object') return {};
  const given = isOld(value) ? migrate(value) : value;
  const kept = questions.flatMap(({id, options, type}) =>
    (type === 'date' ? validDate(given[id]) : options.some(option => option.id === given[id])) ? [[id, given[id]]] : []);
  for (const id of Object.keys(otherDates)) if (validDate(given[id])) kept.push([id, given[id]]);
  const bring = Array.isArray(given.bring) ? bringing.map(item => item.id).filter(id => given.bring.includes(id)) : [];
  return {...Object.fromEntries(kept), ...(bring.length ? {bring} : {})};
}

export const stages = [
  { id: 'before', label: 'Before you move' },
  { id: 'arrival', label: 'On arrival' },
  { id: 'settling', label: 'Settling in' },
];

// Tasks marked `travel` only make sense before the move.
const task = (id, label, due, how, documents, keys, guide, more = {}) =>
  ({id, label, due, how, documents, links: keys.filter(Boolean).map(official), guide, ...more});

const permits = {
  job: ['Your employer usually applies for you. Ask which permit it will use and whether the IND recognises it as a sponsor.', 'Signed contract, monthly salary before tax and diplomas.', ['skilled', 'blueCard', 'paidWork']],
  posting: ['Your employer applies for you. Ask which permit fits your posting.', 'Employment contract and a letter about the posting.', ['transfer', 'permits']],
  business: ['You apply yourself. Citizens of the US and Japan can use a treaty with easier conditions.', 'Business plan, financial forecast and proof of your qualifications.', ['business']],
  search: ['After a recent degree or research, you may be able to get a permit for an orientation year. Otherwise you usually need an employer first.', 'Diploma and the date you graduated.', ['orientation', 'permits']],
  study: ['Your university applies for you. Ask when it needs your documents and proof of money.', 'Admission letter and proof that you can support yourself.', ['student']],
  family: ['Your partner or parent in the Netherlands usually applies as your sponsor.', 'Proof of your relationship and your sponsor’s income.', ['partner', 'permits']],
  exchange: ['An au pair agency recognised by the IND applies for an au pair. A working holiday is only for some nationalities.', 'Passport and your plans for the exchange.', ['holiday', 'auPair']],
  other: ['Find the permit that matches your reason for moving. A visa for a short visit does not let you live or work here.', 'Passport and proof of why you are moving.', ['permits']],
};

export function movingStages(answers = {}) {
  const {passport, stay, reason, job, home, sponsor, bring = []} = answers;
  const rules = group(passport);
  const free = rules === 'free';
  const brings = id => bring.includes(id);
  const short = stay === 'short';
  // Only a longer stay leads to the municipal register.
  const resident = stay !== 'short' && stay !== 'mid';
  const studyOnly = reason === 'study' && job !== 'yes';
  // Someone who joins an EU citizen falls under EU rules: no MVV and no exam.
  const euFamily = reason === 'family' && sponsor === 'eu' && !free;
  const entryVisa = rules === 'mvv' && !euFamily;
  const entry = entryVisa ? ' You usually also need an MVV (entry visa), so wait for the decision before you travel.'
    : rules === 'permit' ? ' You do not need an MVV (entry visa), but you do need the permit to live here.' : '';
  const [route, proof, routeLinks] = permits[reason] ?? permits.other;
  const employed = reason === 'job' || reason === 'study' && job === 'yes';

  // Not everyone has to take out Dutch insurance.
  const cover = reason === 'posting' ? task('insurance', 'Check in which country you are insured', 'Before you travel',
      'If your employer abroad posts you here, you often stay insured at home. Ask your employer for an A1 certificate.',
      'Employment contract and A1 certificate.', ['workInsure', 'assess'], 'health-insurance')
      : reason === 'exchange' ? task('insurance', 'Check whether you need Dutch health insurance', 'Before you travel',
        'It depends on what you do here. A paid job usually means that you need it.',
        'Policy details from home and any contract.', ['assess', 'insure'], 'health-insurance')
      : studyOnly ? task('insurance', 'Check your student health cover', 'Before your cover at home ends',
      'If you only study, you usually cannot take out Dutch basic insurance. You need cover from home or a student policy. A paid job usually changes this.',
      'Proof of your current insurance and what it covers here.', ['studentInsure', 'assess'], 'health-insurance')
      : !resident && !employed && reason ? task('insurance', 'Check that you are covered here', 'Before you travel',
        'On a short stay without a Dutch job you usually stay insured at home. Ask your insurer what it covers in the Netherlands.',
        'Policy details or European health card.', ['assess'], 'health-insurance')
      : undefined;

  const before = [
    entryVisa && reason === 'family' && !short && task('exam', 'Check whether you need the exam abroad', 'Before you apply for the MVV',
      `Many partners must pass a basic exam about Dutch language and society first. Apply for the MVV within ${limit.examValid} of the result.`,
      'Passport and any diploma that could exempt you.', ['examAbroad', 'examBook'], 'civic-integration', {travel: true}),
    !free && short && task('permit', 'Check your visa and right to work', 'Before you travel',
      `Up to ${limit.shortStay}, you may need a short-stay visa, and paid work usually needs a TWV (employment permit). To stay longer, you need a residence permit.`,
      'Passport, travel dates and any job offer.', ['shortWork', 'permits'], 'residence-permit'),
    !free && !euFamily && !short && task('permit', rules ? 'Arrange your residence permit' : 'Check whether you need a residence permit', 'Before you travel',
      (rules ? '' : 'With a passport from the EU, the EEA or Switzerland you do not need one. ') + route + entry, proof, routeLinks, 'residence-permit'),
    !short && task('documents', 'Collect your birth and marriage certificates', 'Before you travel',
      'Get originals for everyone who is moving. Check whether they need to be legalised or translated. Dutch, English, French and German are usually accepted as they are.',
      'Birth, marriage, divorce and adoption records that apply to you.', ['translation', 'apostille'], 'documents'),
    home === 'host' || home === 'own' ? resident && task('home', 'Check that you can register at your address', 'Before you travel',
      home === 'host' ? 'You register where you really live. Ask the person you stay with for written consent.' : 'You register where you really live. Keep the deed that shows the home is yours.',
      home === 'host' ? 'Your host’s signed consent and a copy of their ID.' : 'Purchase deed.', ['brp'], 'bsn')
      : task('home', 'Find a home', 'Start early',
        'Ask your employer or university for help first. Before you pay, check who owns the home, whether you can register there and what the rent includes.',
        'Budget, moving date and proof of income.', [reason === 'study' && 'studentHome', 'rentSteps', 'owner'], 'renting'),
    task('budget', 'Set money aside for the first month', 'Before you travel',
      home === 'host' || home === 'own' ? 'Plan for travel, insurance and local taxes. Your first salary may arrive weeks after you do.'
        : `Plan for the first rent and a deposit of up to ${limit.deposit}, plus travel, furniture and insurance. Your first salary may arrive weeks after you do.`,
      'Quotes for moving, rent and insurance.', ['premium'], 'budget', {travel: true}),
    brings('kids') && !short && task('school', 'Look for a school or childcare', 'Start early',
      'School is compulsory from the first day of the month after a child turns five. Most start at four. Ask about language classes for newcomers. For childcare, choose a provider in the official register, or you cannot get the allowance.',
      'Each child’s ID, school reports and BSN once you have it.', ['school', 'schoolAge', 'childcare']),
    brings('goods') && task('goods', 'Arrange customs relief for your belongings', `Import within ${limit.customsMove} of moving`,
      `You can bring used belongings without import duty if you have lived outside the EU for long enough and owned them for at least ${limit.customsOwned}. Your moving company files the declaration.`,
      'Signed inventory and proof of your move.', ['customs'], null, {deadline: ['customsMove', 'arrival']}),
    (brings('dog') || brings('cat')) && task('pet', 'Get your pet ready to travel', 'Start months ahead',
      `Chip first, then vaccinate against rabies, then wait at least ${limit.rabies}. From some countries your pet also needs a blood test and a wait of at least ${limit.rabiesTest}.`,
      'Vaccination record and an EU pet passport or health certificate.', ['petEU', 'petWorld'], null, {travel: true}),
    brings('medicine') && task('medicine', 'Check the rules for your medicine', 'Before you travel',
      'Bring medicine for your own use in its original packaging. If it falls under the Opiumwet (Opium Act), you need an official statement before you travel.',
      'Prescription and the name of each active ingredient.', ['medicine'], null, {travel: true}),
    cover,
  ];

  const arrival = [
    !resident ? task('bsn', 'Get a BSN for a short stay', 'Before your first payday',
      (free ? 'Book at any municipality with a desk for non-residents.' : rules ? `Book in ${limit.shortDesk}. Only those two register people without a European passport for a short stay.`
        : `With a European passport you can book at any desk for non-residents. With any other passport, only in ${limit.shortDesk}.`) + ' You get your BSN (citizen service number) at the desk.',
      'Passport and your address abroad.', ['rni'], 'bsn')
      : task('bsn', 'Register with your municipality', `Within ${limit.register} of arriving`,
        'Book as early as you can and keep the confirmation. Everyone who moved with you must come along. You get your BSN (citizen service number) here.' + (rules === 'permit' || euFamily ? ' Still waiting for a permit you need? Then the time limit does not apply yet.' : ''),
        `Passport, proof of address${free ? '' : ', proof of your right to stay'} and original certificates.`, ['council', 'brp'], 'bsn', {deadline: ['register', 'arrival']}),
    euFamily && !short && task('permit', 'Apply as family of an EU citizen', 'Soon after you arrive',
      'You do not need an MVV (entry visa). You ask the IND to check your right to stay under EU law.',
      'Proof of your relationship, and the passport or ID card of the person you join.', ['euFamily'], 'residence-permit'),
    brings('dog') && !short && task('dog', 'Register your dog', `Within ${limit.dog} of arriving`,
      'Get a UBN (keeper number) from the RVO, then visit a vet, who files the registration. You need DigiD for this, so call the RVO if yours will not arrive in time.',
      'Dog’s passport or certificate and chip number.', ['dog'], null, {deadline: ['dog', 'arrival']}),
    rules && !free && !euFamily && !short && task('card', 'Collect your residence card', 'When the IND invites you',
      'Give your photo and fingerprints if you have not done so abroad. Check the details and the work rights on the card before you leave the desk.',
      'Passport and the letter from the IND.', ['biometrics', 'collect'], 'residence-permit'),
    entryVisa && !short && task('tb', 'Check whether you need a TB test', 'Soon after you get your permit',
      'Many nationalities are exempt. If yours is not, book with the GGD (public health service).',
      'Passport, permit and the TB form from your application.', ['tb'], 'residence-permit'),
    (!short || employed) && task('bank', 'Choose a bank account', 'Before your first salary or rent payment',
      'A euro account from another EU country works for salary and rent. For a Dutch account, check first whether the bank needs your BSN.',
      'ID, Dutch address and BSN if you have it.', ['iban', 'basicAccount'], 'bank-account'),
    brings('car') && task('car', 'Register your car', 'Before you drive it here',
      'Once you live here, you usually cannot drive with foreign plates. Apply for any tax exemption before the RDW inspects the car.',
      'Original registration papers, ID and proof of insurance.', ['plates', 'carImport', 'carTax']),
    !short && task('gp', 'Register with a GP', 'Before you need one',
      'Call a huisarts (GP) near your home and ask whether they take new patients. If every practice is full, ask your insurer for help.',
      'ID, insurance details and a list of your medicines.', ['findGP', 'urgent'], 'gp'),
    !cover && task('insurance', 'Take out health insurance', reason === 'study' ? `Within ${limit.insure} of starting work` : `Within ${limit.insure} of arriving`,
        'Do it sooner if you can. Your cover and premium go back to the start date if you are on time. After that they do not, and you pay earlier bills yourself.',
        'BSN, address and the date you moved or started work.', ['insure', 'assess'], 'health-insurance', {deadline: ['insure', reason === 'study' ? 'work' : 'arrival']}),
    reason === 'job' && task('ruling', 'Ask your employer about the expat tax scheme', `Within ${limit.expat} of starting work`,
      'If you were recruited from abroad, part of your salary may be tax-free. You apply together. You do not have to wait for your BSN.',
      'Contract, CV and proof of where you lived before you moved.', ['expat', 'expatForm'], '30-percent', {deadline: ['expat', 'work']}),
    reason === 'business' && task('company', 'Register your business', 'When you start your business',
      'Most new businesses have to be in the KVK (Chamber of Commerce) register. You need an appointment.',
      'ID, address and a description of what you do.', ['company']),
  ];

  const settling = !resident ? [] : [
    task('digid', 'Activate DigiD', `Within ${limit.digid} of applying`,
      'DigiD is your login for the government, health care and taxes. The code comes by post to your registered address, usually within five working days.',
      'BSN, registered address and a phone that gets text messages.', ['digid'], 'digid'),
    (!home || home === 'rent') && task('rent', 'Check whether your rent is too high', `Within ${limit.rentReview} of your contract starting`,
      'Many rents have a legal maximum based on points. Compare yours with the points list your landlord has to give you.',
      'Contract, rent without extras and the points list.', ['rentCheck', 'rentReview'], 'rental-contract', {deadline: ['rentReview', 'contract']}),
    task('allowances', 'Check which allowances you can get', 'By 31 December of the following year',
      'You may get help with health insurance, rent or childcare. It depends on your income, savings and household. Childcare has a much shorter deadline.',
      'Expected income for the year, savings on 1 January and DigiD.', ['allowances', 'allowanceDates'], 'allowances'),
    brings('kids') && task('childbenefit', 'Claim child benefit', 'Soon after you move',
      'Most parents who live or work here can claim kinderbijslag (child benefit) for children under 18. It is paid every quarter.',
      'BSN for you and your children, and DigiD.', ['childBenefit'], 'allowances'),
    brings('licence') && task('licence', 'Check how long your driving licence is valid', `Within ${limit.licence} of arriving`,
      'Apply to exchange it well before the date. An application does not give you extra time. Some countries’ licences cannot be exchanged, and then you take the Dutch tests.',
      'Original licence, passport photo and ID.', ['licenceSwap', 'licenceUse'], null, {deadline: ['licence', 'arrival']}),
    rules && !free && reason === 'family' && task('integration', 'Find out if you must do civic integration', 'When DUO writes to you',
      'People who come for a partner or family often have to. If it applies to you, DUO sends a letter and your municipality makes a plan with you. You usually have ' + limit.integrate + '.',
      'Residence card and any diplomas.', ['integrate'], 'civic-integration'),
    task('tax', 'File your first tax return', 'In the year after you move',
      'Use the return for people who moved during the year. You report income from before and after the move.',
      'Income statements from here and abroad, and your moving date.', ['mForm'], 'tax-return'),
  ];

  return [before, arrival, settling].map((tasks, index) => ({...stages[index], tasks: tasks.filter(Boolean)}));
}

/** The last day for a task, if its limit has one and we know the day it starts. */
export function dueDate({deadline: [key, from] = []}, answers) {
  return key && validDate(answers[from]) ? lastDay(answers[from], limit[key]) : undefined;
}

/** Every task someone could get, for saved progress, old links and search. */
export const allTasks = [...new Map([{passport: 'CN', reason: 'family', bring: bringing.map(item => item.id)}, {reason: 'business'}, {reason: 'job'}]
  .flatMap(answers => movingStages(answers).flatMap((stage, index) => stage.tasks.map(task => [task.id, {...task, stage: index}])))).values()];
