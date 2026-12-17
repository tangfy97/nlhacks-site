// Guides for living here, keyed by guide ID. A guide sends people to the right
// official page: what this is and whether it applies, then links named after
// the question they answer, then the mistakes that cost money or a right.
// It does not explain the rules. Links and time limits come from official.js.
import { figure, limit, signpost as guide, year } from './official.js';

export const guideText = {
  'residence-permit': guide(
    `With an EU, EEA or Swiss passport you do not need one. Everyone else needs a permit to stay longer than ${limit.shortStay}. Your employer, your university or a family member here usually applies for you.`,
    [
      ['Find your permit', 'skilled', 'blueCard', 'student', 'partner', 'business', 'orientation', 'permits', 'euStay'],
      ['Before you apply', 'sponsors', 'mvv', 'permitIncome', 'permitFees', 'permitTime'],
      ['After the decision', 'biometrics', 'collect', 'tb', 'permitChange'],
    ], [
      `For a highly skilled migrant permit, your employer has to be a recognised sponsor. A Blue Card needs no sponsor, but a contract of at least ${limit.blueContract} and a higher-education degree.`,
      'The amount on the day you apply counts, and it changes every 1 January. Holiday pay does not count. A 13th month counts only if it is paid monthly.',
      'You may also need an MVV (entry visa). Wait for the decision before you travel.',
      `Report a new job, a lost job or the end of a relationship within ${limit.permitChange}.`,
    ],
    {title: `Gross salary per month in ${year.skilled}`, head: ['Permit', 'At least'], source: ['permitIncome'], rows: [
      ['Highly skilled migrant, 30 or older', figure.skilled],
      ['Highly skilled migrant, under 30', figure.skilledYoung],
      [`Highly skilled migrant, during an orientation year or within ${limit.graduate} of graduating`, figure.skilledGraduate],
      ['European Blue Card', figure.blueCard],
      [`European Blue Card, within ${limit.graduate} of graduating`, figure.blueGraduate],
      ['Scientific researcher or doctor in training, without holiday pay', figure.researcher],
    ]}),

  documents: guide(
    'Collect originals before you leave: birth certificates for everyone, and any marriage, divorce, adoption or custody papers. Some also need a translation, or a stamp that proves they are real.',
    [['Check your documents', 'foreignPapers', 'apostille', 'translation']], [
      'Only the country that issued a document can legalise it.',
      `A declaration that you are unmarried cannot be older than ${limit.unmarried}.`,
      'Your municipality can have its own rules. Ask before you pay for a translation.',
    ]),

  bsn: guide(
    `You get your BSN (citizen service number) when you register. If you stay ${limit.stay} or longer, go to the municipality where you live. For a shorter stay, go to a desk for non-residents.`,
    [
      ['Register', 'brp', 'council', 'rni', 'amsterdam', 'hague'],
      ['If something is in the way', 'landlord', 'postal', 'anonymous'],
    ], [
      `Register within ${limit.register} of arriving. If there is no appointment in time, book anyway and keep the confirmation.`,
      'Everyone who moved with you has to come along.',
      'Register only where you really live. Never buy an address online.',
      `For a short stay without a European passport, you can only go to ${limit.shortDesk}.`,
    ]),

  digid: guide(
    'DigiD is your login for the government, health insurance and your pension. You need a BSN, a registered address and a phone that gets text messages.',
    [['Get DigiD', 'digid', 'digidCode', 'digidAbroad']], [
      `The code comes by post. Activate within ${limit.digid}, or you have to start again.`,
      'The letter goes to your registered address. Update that first if you have moved.',
      'Never share your DigiD, not even with someone who helps you.',
    ]),

  'civic-integration': guide(
    'These are two separate duties. The exam abroad comes before you move and is mainly for people who join a partner. Civic integration comes after you arrive. DUO writes to you if it applies.',
    [
      ['Before you move', 'examAbroad', 'temporary', 'examBook'],
      ['After you arrive', 'mustIntegrate', 'turkish', 'integrate'],
    ], [
      'Being exempt from one does not mean you are exempt from the other.',
      `Apply for your MVV (entry visa) within ${limit.examValid} of passing the exam abroad.`,
      `You usually have ${limit.integrate} for civic integration. If you need more time, ask before the deadline.`,
    ]),

  renting: guide(
    'Ask your employer or university first. Private rentals are usually the quickest. Social housing often has a waiting list of years, so register early.',
    [
      ['Find a home', 'rentSteps', 'studentHome', 'social'],
      ['Search sites', 'funda', 'housingAnywhere', 'huurwoningen', 'kamernet', 'pararius'],
      ['Housing providers', 'duwo', 'holland2stay', 'studentExperience'],
      ['What an agent asks for', 'tenantData', 'workRecord', 'agentFees', 'maskcopy'],
      ['Check before you pay', 'fraud', 'owner', 'rentCheck', 'rentCosts'],
    ], [
      'Have PDFs ready: ID, recent payslips or a bank statement showing your salary, and a reference from your last landlord. Many agents also want a werkgeversverklaring (employer’s statement), and later your verzekeringsbericht from UWV.',
      'An agent may not ask for your BSN, so black it out on copies of your ID. Ask whether you can register at the address before you sign.',
      'An agent who works for the landlord cannot charge you. Nor can a landlord ask for key money or contract costs.',
      'Never pay before you, or someone you trust, has seen the home. Stop if you must pay at once to a foreign account.',
    ],
    {title: `Social housing in ${year.socialSingle}`, head: ['Household', 'Income per year, at most'], source: ['changes'], rows: [
      ['One person', figure.socialSingle],
      ['Two or more people', figure.socialMore],
    ]}),

  'rental-contract': guide(
    'A contract normally has no end date, and most homes have a maximum rent based on points. Your landlord has to give you the points list.',
    [
      ['Check your contract', 'rentCheck', 'endDate', 'deposit', 'serviceCosts'],
      ['If something is wrong', 'rentReview', 'rentIncrease', 'tribunalFee', 'legalAdvice', 'woon'],
    ], [
      `Ask the Huurcommissie (rent tribunal) to review your starting rent within ${limit.rentReview}.`,
      `A deposit can be at most ${limit.deposit}, without extras.`,
      'Take dated photos of every room when you get the keys.',
      'Keep paying your rent while a case is running.',
    ],
    {title: `Highest rent increase from 1 July ${year.riseFree}`, head: ['Kind of home', 'Increase, at most'], source: ['changes'], rows: [
      ['Social housing', figure.riseSocial],
      ['Mid-rent (middenhuur)', figure.riseMiddle],
      ['Free sector (vrije sector)', figure.riseFree],
    ]}),

  'moving-address': guide(
    'Tell the municipality you are moving to. It informs your old one. Tell your bank, employer and insurer yourself.',
    [['Report your move', 'newAddress', 'council', 'leaving']], [
      `Report it between ${limit.moveBefore} before and ${limit.moveAfter} after you move. Later can cost you a fine.`,
      `Deregister if you will be abroad for more than ${limit.leaving} in a year, even if you keep your home here.`,
    ]),

  'health-insurance': guide(
    'You usually need Dutch insurance if you live or work here. If you only study, were posted here by an employer abroad or are just visiting, you usually stay insured at home.',
    [
      ['Do you need it?', 'insure', 'workInsure', 'studentInsure', 'assess', 'cakFine'],
      ['Choose a policy', 'cover', 'premium', 'deductible', 'switchInsurer'],
      ['Compare policies', 'overstappenHealth', 'poliswijzer', 'pricewiseHealth', 'zorgwijzer', 'compareTips'],
    ], [
      `Take it out within ${limit.insure} of the day you have to be insured, often the day you move or start work. After that, you pay earlier medical bills yourself.`,
      `You can switch every year. Take out a new policy by ${limit.switchBy} and the new insurer cancels the old one. If you cancel yourself, you have until ${limit.newBy}.`,
      'Children need their own registration with an insurer, newborns too.',
      `Act on a letter from the CAK within ${limit.cakLetter}, even if you think you are exempt.`,
    ],
    {title: `Health insurance in ${year.deductible}`, head: ['What', 'Amount'], source: ['deductible', 'healthAllowance'], rows: [
      ['Deductible for adults, at most', figure.deductible],
      ['Income for healthcare allowance, single, at most', figure.allowanceSingle],
      ['Income for healthcare allowance, with a partner, at most', figure.allowanceCouple],
    ]}),

  gp: guide(
    'The huisarts (GP) is the first person you call about your health, and refers you to a specialist. Call practices near your home and ask whether they take new patients.',
    [
      ['Find care', 'findGP', 'urgent', 'dental'],
      ['For your family', 'midwife', 'maternity', 'vaccines'],
    ], [
      'If no practice takes you, ask your health insurer for help.',
      'Call before you go to a hospital, unless a life is in danger.',
      'Hospital care counts towards your deductible. GP care does not.',
    ],
    {title: 'Who to call', head: ['When', 'Call'], rows: [
      ['Opening hours', 'Your GP'],
      ['Evening, night or weekend, and it cannot wait', 'The huisartsenpost (out-of-hours GP)'],
      ['A life is in danger', '112'],
    ]}),

  'healthcare-allowance': guide(
    'This helps you pay for Dutch health insurance. You have to be 18 or older, with income and savings under the limits.',
    [
      ['Can you get it?', 'healthAllowance', 'healthSavings', 'healthForeign', 'healthPolicy'],
      ['Apply and update', 'allowances', 'allowanceDates', 'allowanceChange'],
    ], [
      'A student policy or insurance from abroad does not count.',
      `You get it in advance. Report changes within ${limit.allowanceChange}, or you may have to pay it back.`,
    ],
    {title: `Income limits in ${year.allowanceSingle}`, head: ['Household', 'Income per year, at most'], source: ['healthAllowance'], rows: [
      ['Single', figure.allowanceSingle],
      ['With a partner', figure.allowanceCouple],
    ]}),

  'tax-return': guide(
    'For the year you moved you file a special return, the M-aangifte (migration return). You can do it online with DigiD or on paper.',
    [['File your return', 'mForm', 'mustFile', 'foreignIncome']], [
      'The date in your letter is your deadline. If you need more time, ask before it passes.',
      'You may have to file even without a letter. Filing can also get you money back.',
      'Report income and savings from abroad too. That does not always mean you pay twice.',
      'Keep the date you moved, your yearly income statements and your balances on 1 January.',
    ],
    {title: `Tax in ${year.generalCredit}`, head: ['What', 'Amount'], source: ['taxRates'], rows: [
      ['General tax credit, at most', figure.generalCredit],
      ['Tax credit for working, at most', figure.labourCredit],
      ['Savings and investments without tax, per person', figure.savingsFree],
      ['With a tax partner', figure.savingsCouple],
    ]}),

  '30-percent': guide(
    'Your employer can pay part of your salary tax-free if you were recruited from abroad. It used to be called the 30% ruling. You apply together, and your employer decides whether to offer it.',
    [['Check and apply', 'expat', 'expatSalary', 'expatChanges', 'expatForm', 'licenceSwap']], [
      `Apply within ${limit.expat} of your first working day. Later, you lose the months before.`,
      'The salary limit applies to what is left after the tax-free part.',
      'Started on the scheme before these rules? The old part and salary limit can still apply to you.',
    ],
    {title: `The scheme in ${year.expatSalary}`, head: ['Rule', 'Amount'], source: ['expatChanges', 'payrollTables'], rows: [
      ['Tax-free part, at most', limit.expatNew],
      ['Taxable salary per year, at least', figure.expatSalary],
      ['Under 30 with a master’s degree, at least', figure.expatYoung],
    ]}),

  allowances: guide(
    'You may get help with health insurance, rent or children. Most of it comes from the Dienst Toeslagen (benefits office). Child benefit comes from the SVB.',
    [
      ['Find your allowance', 'healthAllowance', 'rentAllowance', 'childcareAllowance', 'childBudget', 'childBenefit'],
      ['Apply and update', 'allowances', 'allowanceDates', 'allowanceChange'],
    ], [
      `Allowances are paid in advance. Estimate your income on the high side and report changes within ${limit.allowanceChange}.`,
      `Apply for childcare within ${limit.childcare} of the start. The others have more time.`,
      'Your childcare provider has to be in the LRK (childcare register).',
    ]),

  'local-taxes': guide(
    'Expect separate bills from your gemeente (municipality) and your waterschap (water authority). Tenants usually pay for waste and water. Property tax is for owners.',
    [['Understand your bills', 'municipalTax', 'council', 'waterBoard', 'waterBill']], [
      'Check the number of people on the bill. Someone who lives alone pays less for waste water.',
      'If you cannot pay, ask about kwijtschelding (waiving part or all of the bill) before the last payment date.',
    ]),

  'bank-account': guide(
    'A euro account from another EU country works for your salary and rent. A Dutch account makes paying in shops and online easier, and several banks open one in their app in minutes.',
    [
      ['Open an account', 'abnOpen', 'bunqOpen', 'ingOpen', 'knabOpen', 'revolutIban'],
      ['Know your rights', 'iban', 'basicAccount', 'basicWhat'],
      ['Send a copy of your ID', 'maskcopy'],
    ], [
      `ABN AMRO and ING let you start without a BSN. Hand it in within ${limit.abnBsn} at ABN AMRO or ${limit.ingBsn} at ING.`,
      `ABN AMRO’s app needs a Dutch address from the start. With a passport from outside the EEA, ING needs it within ${limit.ingAddress}.`,
      'A current account usually costs a monthly fee. Each bank’s page shows its price.',
      'Have your ID, Dutch address and residence document ready. The bank can ask where your money comes from.',
    ]),

  payments: guide(
    'Most people pay with a debit card in shops and with iDEAL online, which is becoming Wero. On public transport you can tap in with your bank card.',
    [['How to pay', 'cards', 'ideal', 'ns', 'ovCard']], [
      'Some shops do not take credit cards. Carry another way to pay.',
      'You cannot reverse an iDEAL payment. Check the shop first.',
      'Tap in and out with the same card or phone. They count as two different cards.',
    ]),

  budget: guide(
    'Your first salary may arrive weeks after you do. Keep enough for rent, a deposit, travel, furniture and permit fees.',
    [['Work out your costs', 'deposit', 'serviceCosts', 'premium', 'permitFees', 'studentCosts']], [
      `A deposit can be up to ${limit.deposit}, on top of the first month.`,
      'Ask for the rent, service costs and energy as separate amounts.',
      'Waste and water taxes arrive as yearly bills.',
      'If you take out health insurance later, you pay the earlier months at once.',
    ]),
};
