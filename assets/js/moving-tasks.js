// Moving here: the questions, the three stages and every task.
// Answers pick tasks. Nothing here decides what someone is entitled to.
// Links and time limits come from official.js.
import { limit, official } from './official.js';

export const questions = [
  { id: 'passport', title: 'Which passport will you use?', list: true, options: [
    'Dutch, EU, EEA or Swiss', 'Australian, British, Canadian, Japanese, New Zealand, South Korean or US', 'Another passport'] },
  { id: 'stay', title: 'How long will you stay?', options: [`${limit.stay} or longer`, `Less than ${limit.stay}`] },
  { id: 'reason', title: 'Why are you moving?', options: ['Work', 'Study', 'Partner or family', 'My own business', 'Something else'] },
  { id: 'job', title: 'Will you have a paid job while you study?', options: ['Yes', 'No'], applies: answers => answers.reason === 1 },
  { id: 'rent', title: 'Will you rent a home?', options: ['Yes', 'No'] },
  { id: 'who', title: 'Who is coming?', options: ['Just me', 'With my partner', 'With children', 'Partner and children'] },
  { id: 'bring', title: 'What are you bringing?', multiple: true, options: [
    'A car', 'A dog', 'A cat', 'Belongings from outside the EU', 'Prescription medicine', 'A foreign driving licence'] },
  { id: 'stage', title: 'Where are you now?', list: true, options: ['Planning the move', 'Just arrived', 'Here for a few months'] },
];

export const screens = [
  { label: 'About you', questions: ['passport', 'stay'] },
  { label: 'Your move', questions: ['reason', 'job', 'rent'] },
  { label: 'Coming along', questions: ['who', 'bring'] },
  { label: 'Where you are', questions: ['stage'] },
  { label: 'What you’ve done', questions: [] },
];

// Saved answers may predate a change to the questions.
export function validAnswers(value) {
  return Object.fromEntries(questions.flatMap(({id, options, multiple}) => {
    const answer = value?.[id];
    const valid = item => Number.isInteger(item) && Boolean(options[item]);
    if (multiple) return Array.isArray(answer) && answer.every(valid) ? [[id, answer]] : [];
    return valid(answer) ? [[id, answer]] : [];
  }));
}

export const stages = [
  { id: 'before', label: 'Before you move', goal: 'before you move',
    trap: 'Do not pay for a home until someone you trust has seen it and you have checked who owns it.' },
  { id: 'arrival', label: 'On arrival', goal: 'in your first weeks',
    trap: 'The time limit for health insurance does not start when your BSN arrives. It starts when you have to be insured, often the day you move or start work.' },
  { id: 'settling', label: 'Settling in', goal: 'as you settle in',
    trap: 'Allowances are paid in advance. If you earn more than you estimated, you pay the difference back.' },
];

// Tasks marked `travel` only make sense before the move.
const task = (id, label, due, how, documents, keys, guide, more = {}) =>
  ({id, label, due, how, documents, links: keys.filter(Boolean).map(official), guide, ...more});

const permits = [
  ['Your employer usually applies for you. Ask which permit it will use and whether the IND recognises it as a sponsor.', 'Signed contract, monthly salary before tax and diplomas.', ['skilled', 'blueCard']],
  ['Your university applies for you. Ask when it needs your documents and proof of money.', 'Admission letter and proof that you can support yourself.', ['student']],
  ['Your partner or parent in the Netherlands usually applies as your sponsor. If they are an EU citizen living here, a different procedure applies.', 'Proof of your relationship and your sponsor’s income.', ['partner', 'euFamily']],
  ['You apply yourself. Citizens of the US and Japan can use a treaty with easier conditions.', 'Business plan, financial forecast and proof of your qualifications.', ['business']],
  ['Find the permit that matches your reason for moving. A visa for a short visit does not let you live or work here.', 'Passport and proof of why you are moving.', ['permits']],
];

export function movingStages(answers = {}) {
  const {passport, stay, reason, job, rent, who, bring = []} = answers;
  const eu = passport === 0;
  const foreign = passport > 0;
  const short = stay === 1;
  const kids = who >= 2;
  const studyOnly = reason === 1 && job !== 0;
  const entry = passport === 2 ? ' You probably also need an MVV (entry visa), so wait for the decision before you travel.'
    : passport === 1 ? ' You do not need an MVV (entry visa), but you do need the permit to live here.' : '';
  const [route, proof, routeLinks] = permits[reason] ?? permits[4];

  const before = [
    !eu && short && task('permit', 'Check your visa and right to work', 'Before you travel',
      `Up to ${limit.shortStay}, you may need a short-stay visa, and paid work usually needs a TWV (employment permit). To stay longer, you need a residence permit.`,
      'Passport, travel dates and any job offer.', ['shortWork', 'permits'], 'residence-permit'),
    !eu && !short && task('permit', 'Arrange your residence permit', 'Before you travel', route + entry, proof, routeLinks, 'residence-permit'),
    passport === 2 && reason === 2 && !short && task('exam', 'Check whether you need the exam abroad', 'Before you apply for the MVV',
      `Many partners must pass a basic exam about Dutch language and society first. Apply for the MVV within ${limit.examValid} of the result.`,
      'Passport and any diploma that could exempt you.', ['examAbroad', 'examBook'], 'civic-integration', {travel: true}),
    !short && task('documents', 'Collect your birth and marriage certificates', 'Before you travel',
      'Get originals for everyone who is moving. Check whether they need to be legalised or translated. Dutch, English, French and German are usually accepted as they are.',
      'Birth, marriage, divorce and adoption records that apply to you.', ['translation', 'apostille'], 'documents'),
    rent === 1 ? !short && task('home', 'Check that you can register at your address', 'Before you travel',
      'You register where you really live. If you are staying with someone, ask them for written consent.',
      'Purchase deed, or your host’s signed consent and copy of their ID.', ['brp'], 'bsn')
      : task('home', 'Find a home', 'Start early',
        'Ask your employer or university for help first. Before you pay, check who owns the home, whether you can register there and what the rent includes.',
        'Budget, moving date and proof of income.', [reason === 1 && 'studentHome', 'rentSteps', 'owner'], 'renting'),
    task('budget', 'Set money aside for the first month', 'Before you travel',
      rent === 1 ? 'Plan for travel, insurance and local taxes. Your first salary may arrive weeks after you do.'
        : `Plan for the first rent and a deposit of up to ${limit.deposit}, plus travel, furniture and insurance. Your first salary may arrive weeks after you do.`,
      'Quotes for moving, rent and insurance.', ['premium'], 'budget', {travel: true}),
    kids && !short && task('school', 'Look for a school or childcare', 'Start early',
      'School is compulsory from the first day of the month after a child turns five. Most start at four. Ask about language classes for newcomers. For childcare, choose a provider in the official register, or you cannot get the allowance.',
      'Each child’s ID, school reports and BSN once you have it.', ['school', 'schoolAge', 'childcare']),
    bring.includes(3) && task('goods', 'Arrange customs relief for your belongings', `Import within ${limit.customsMove} of moving`,
      `You can bring used belongings without import duty if you have lived outside the EU for long enough and owned them for at least ${limit.customsOwned}. Your moving company files the declaration.`,
      'Signed inventory and proof of your move.', ['customs']),
    (bring.includes(1) || bring.includes(2)) && task('pet', 'Get your pet ready to travel', 'Start months ahead',
      `Chip first, then vaccinate against rabies, then wait at least ${limit.rabies}. From some countries your pet also needs a blood test and a wait of at least ${limit.rabiesTest}.`,
      'Vaccination record and an EU pet passport or health certificate.', ['petEU', 'petWorld'], null, {travel: true}),
    bring.includes(4) && task('medicine', 'Check the rules for your medicine', 'Before you travel',
      'Bring medicine for your own use in its original packaging. If it falls under the Opiumwet (Opium Act), you need an official statement before you travel.',
      'Prescription and the name of each active ingredient.', ['medicine'], null, {travel: true}),
  ];

  const arrival = [
    short ? task('bsn', 'Get a BSN for a short stay', 'Before your first payday',
      (eu ? 'Book at any municipality with a desk for non-residents.' : foreign ? `Book in ${limit.shortDesk}. Only those two register people without a European passport for a short stay.`
        : `With a European passport you can book at any desk for non-residents. With any other passport, only in ${limit.shortDesk}.`) + ' You get your BSN (citizen service number) at the desk.',
      'Passport and your address abroad.', ['rni'], 'bsn')
      : task('bsn', 'Register with your municipality', `Within ${limit.register} of arriving`,
        'Book as early as you can and keep the confirmation. Everyone who moved with you must come along. You get your BSN (citizen service number) through this registration.',
        `Passport, proof of address${eu ? '' : ', proof of your right to stay'} and original certificates.`, ['council', 'brp'], 'bsn'),
    foreign && !short && task('card', 'Collect your residence card', 'When the IND invites you',
      'Give your photo and fingerprints if you have not done so abroad. Check the details and the work rights on the card before you leave the desk.',
      'Passport and the letter from the IND.', ['biometrics', 'collect'], 'residence-permit'),
    passport === 2 && !short && task('tb', 'Check whether you need a TB test', 'Soon after you get your permit',
      'Many nationalities are exempt. If yours is not, book with the GGD (public health service).',
      'Passport, permit and the TB form from your application.', ['tb'], 'residence-permit'),
    studyOnly ? task('insurance', 'Check your student health cover', 'Before your cover at home ends',
      'If you only study, you usually cannot take out Dutch basic insurance. You need cover from home or a student policy. A paid job usually changes this.',
      'Proof of your current insurance and what it covers here.', ['studentInsure', 'assess'], 'health-insurance')
      : short && reason > 1 ? task('insurance', 'Check that you are covered here', 'Before you travel',
        'On a short stay without a Dutch job you usually stay insured at home. Ask your insurer what it covers in the Netherlands.',
        'Policy details or European health card.', ['assess'], 'health-insurance')
      : task('insurance', 'Take out health insurance', `Within ${limit.insure}`,
        'Do it sooner if you can. Your cover and premium go back to the start date if you are on time. After that they do not, and you pay earlier bills yourself.',
        'BSN, address and the date you moved or started work.', ['insure', 'assess'], 'health-insurance'),
    task('gp', 'Register with a GP', 'Before you need one',
      'Call a huisarts (GP) near your home and ask whether they take new patients. If every practice is full, ask your insurer for help.',
      'ID, insurance details and a list of your medicines.', ['findGP', 'urgent'], 'gp'),
    reason === 0 && task('ruling', 'Ask your employer about the expat tax scheme', `Within ${limit.expat} of starting work`,
      'If you were recruited from abroad, part of your salary may be tax-free. You apply together. You do not have to wait for your BSN.',
      'Contract, CV and proof of where you lived before you moved.', ['expat', 'expatForm'], '30-percent'),
    task('bank', 'Choose a bank account', 'Before your first salary or rent payment',
      'A euro account from another EU country works for salary and rent. For a Dutch account, check first whether the bank needs your BSN.',
      'ID, Dutch address and BSN if you have it.', ['iban', 'basicAccount'], 'bank-account'),
    bring.includes(0) && task('car', 'Register your car', 'Before you drive it here',
      'Once you live here, you usually cannot drive with foreign plates. Apply for any tax exemption before the RDW inspects the car.',
      'Original registration papers, ID and proof of insurance.', ['plates', 'carImport', 'carTax']),
    bring.includes(1) && !short && task('dog', 'Register your dog', `Within ${limit.dog} of arriving`,
      'Get a UBN (keeper number) from the RVO, then visit a vet, who files the registration. You need DigiD for this, so call the RVO if yours will not arrive in time.',
      'Dog’s passport or certificate and chip number.', ['dog']),
  ];

  const settling = short ? [] : [
    task('digid', 'Activate DigiD', `Within ${limit.digid} of applying`,
      'DigiD is your login for the government, health care and taxes. The code comes by post to your registered address, usually within five working days.',
      'BSN, registered address and a phone that gets text messages.', ['digid'], 'digid'),
    rent !== 1 && task('rent', 'Check whether your rent is too high', `Within ${limit.rentReview} of your contract starting`,
      'Many rents have a legal maximum based on points. Compare yours with the points list your landlord has to give you.',
      'Contract, rent without extras and the points list.', ['rentCheck', 'rentReview'], 'rental-contract'),
    task('allowances', 'Check which allowances you can get', 'By 31 December of the following year',
      'You may get help with health insurance, rent or childcare. It depends on your income, savings and household. Childcare has a much shorter deadline.',
      'Expected income for the year, savings on 1 January and DigiD.', ['allowances', 'allowanceDates'], 'allowances'),
    kids && task('childbenefit', 'Claim child benefit', 'Soon after you move',
      'Most parents who live or work here can claim kinderbijslag (child benefit) for children under 18. It is paid every quarter.',
      'BSN for you and your children, and DigiD.', ['childBenefit'], 'allowances'),
    bring.includes(5) && task('licence', 'Check how long your driving licence is valid', `Within ${limit.licence} for most licences from outside the EU`,
      'Apply to exchange it well before the date. An application does not give you extra time. Some countries’ licences cannot be exchanged, and then you take the Dutch tests.',
      'Original licence, passport photo and ID.', ['licenceUse', 'licenceSwap']),
    foreign && reason === 2 && task('integration', 'Find out if you must do civic integration', `Within ${limit.integrate}`,
      'People who come for a partner or family often have to. If it applies to you, DUO sends a letter and your municipality makes a plan with you.',
      'Residence card and any diplomas.', ['integrate'], 'civic-integration'),
    task('tax', 'File your first tax return', 'In the year after you move',
      'Use the return for people who moved during the year. You report income from before and after the move.',
      'Income statements from here and abroad, and your moving date.', ['mForm'], 'tax-return'),
  ];

  const steps = [before, arrival, settling].map((tasks, index) => ({...stages[index], tasks: tasks.filter(Boolean)}));
  // The warning about the time limit only fits people who need Dutch insurance.
  if (studyOnly || (short && reason > 1)) steps[1].trap = 'Register where you really live. Never buy an address online.';
  return steps;
}

/** Every task someone could get, for progress data and search. */
export const allTasks = [...new Map([{}, {passport:2, reason:2, who:3, bring:[0,1,2,3,4,5]}, {reason:0}]
  .flatMap(answers => movingStages(answers).flatMap((stage, index) => stage.tasks.map(item => [item.id, {...item, stage: index}])))).values()];

export const stageIndex = answers => answers.stage ?? 0;

// What to look back over: everything up to where they are now.
export function keyTasks(answers, steps = movingStages(answers)) {
  const now = stageIndex(answers);
  return steps.flatMap((stage, index) => index > now ? [] : stage.tasks
    .filter(item => !item.travel || now === 0).map(item => ({...item, stage: index})));
}
